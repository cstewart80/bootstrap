"""Recover the article-native videos from the local Browsertrix capture.

Run from the repository root with Python, ffmpeg and ffprobe on PATH.
Only the final MP4 and original WebP poster go into the static site.
"""
import gzip
import html
import json
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit

COLLECTION = Path("collections/golden-wings-full")
ARTICLES = Path("site-archive-raw/www.golden-wings-robyn.com/indie-doc-journey")
ASSETS = Path("index.html/assets")


def body(record):
    with (COLLECTION / "archive" / record["filename"]).open("rb") as warc:
        warc.seek(int(record["offset"]))
        raw = gzip.decompress(warc.read(int(record["length"])))
    header, response = raw.split(b"\r\n\r\n", 1)
    length = int(re.search(rb"(?im)^Content-Length: (\d+)", header)[1])
    http, payload = response[:length].split(b"\r\n\r\n", 1)
    if record["status"] == "206":
        # A one-segment clip can be captured as a single complete byte range.
        match = re.search(rb"(?im)^Content-Range: bytes 0-(\d+)/(\d+)", http)
        assert match and int(match[1]) + 1 == int(match[2]) == len(payload)
    else:
        assert http.startswith(b"HTTP/1.1 200")
    return payload


def local_track(records, base, codec, tmp):
    path = next(p for p in records if p.startswith(f"{base}/segments/mpegts-{codec}") and p.endswith(".m3u8"))
    playlist = body(records[path]).decode()
    assert "#EXT-X-ENDLIST" in playlist
    key_url = re.search(r'URI="([^"]+)"', playlist)[1]
    (tmp / f"{codec}.bin").write_bytes(body(records[urlsplit(key_url).path]))
    playlist = playlist.replace(key_url, f"{codec}.bin")
    blob = body(records[path[:-5]])

    def segment(match):
        length, offset = map(int, match.group(1, 2))
        assert urlsplit(match[3]).path == path[:-5] and offset + length <= len(blob)
        name = f"{codec}-{offset}.ts"
        (tmp / name).write_bytes(blob[offset:offset + length])
        return name

    playlist = re.sub(r"#EXT-X-BYTERANGE:(\d+)@(\d+)\r?\n([^\r\n]+)", segment, playlist)
    assert "https://" not in playlist
    name = f"{codec}.m3u8"
    (tmp / name).write_text(playlist, encoding="utf8")
    return ["-protocol_whitelist", "file,crypto", "-allowed_extensions", "ts,m3u8,bin", "-i", name]


def restore(meta, records):
    base = urlsplit(meta["alexandriaUrl"]).path.rsplit("/", 1)[0]
    name = meta["systemDataId"][:8]
    target = ASSETS / "video/journey" / f"{name}.mp4"
    poster = ASSETS / "img/journey/video-posters" / f"{name}.webp"
    thumb = body(records[base + "/thumbnail"])
    assert thumb[:4] == b"RIFF" and thumb[8:12] == b"WEBP"
    with tempfile.TemporaryDirectory() as work:
        tmp = Path(work)
        inputs = local_track(records, base, "h264", tmp) + local_track(records, base, "aac", tmp)
        video = ["-c:v", "copy"]
        if name == "8009c1dd":  # The captured teaser exceeds the static host's per-file limit.
            video = ["-c:v", "libx264", "-crf", "18", "-maxrate", "920k", "-bufsize", "1840k",
                     "-preset", "slow"]
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", *inputs, "-map", "0:v:0",
                        "-map", "1:a:0", "-map_metadata", "-1", *video, "-c:a", "copy",
                        "-movflags", "+faststart", "output.mp4"], cwd=tmp, check=True)
        mp4 = tmp / "output.mp4"
        info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams",
                                                   "-show_format", "-of", "json", mp4]))
        assert [s["codec_name"] for s in info["streams"]] == ["h264", "aac"]
        for stream in info["streams"]:
            assert abs(float(stream["duration"]) - meta["durationSeconds"]) < 0.3
        assert mp4.stat().st_size < 25 * 1024**2
        subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", mp4, "-f", "null", "-"], check=True)
        for path, data in [(target, mp4.read_bytes()), (poster, thumb)]:
            path.parent.mkdir(parents=True, exist_ok=True)
            if path.exists():
                if path.read_bytes() != data:
                    raise ValueError(f"Refusing to overwrite different asset: {path}")
            else:
                with path.open("xb") as out:
                    out.write(data)
        print(name, info["format"]["duration"], mp4.stat().st_size, flush=True)


if __name__ == "__main__":
    with gzip.open(COLLECTION / "indexes/index.cdx.gz", "rt", encoding="utf8") as index:
        rows = (json.loads(line.split(" ", 2)[2]) for line in index if "video.squarespace-cdn.com" in line)
        records = {urlsplit(r["url"]).path: r for r in rows if r["status"] in ("200", "206")}
    for article in ARTICLES.rglob("index.html"):
        text = article.read_text(encoding="utf8").partition('class="blog-item-content e-content">')[2]
        text = text.partition('class="blog-item-author-profile-wrapper')[0]
        for data in re.findall(r'="(\{&quot;systemDataSourceType.*?})"', text):
            restore(json.loads(html.unescape(data)), records)
