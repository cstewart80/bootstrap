<#
Converts every PNG, JPG, and WebP under index.html\assets\img to AVIF with ffmpeg (libaom-av1),
rewrites every reference in the 33 pages, CSS, and JS to the .avif name, backs up the originals,
and deletes originals that nothing references any more.

Skips: SVG, files already .avif, files with no extension, and og:image / twitter:image meta tags
(Facebook and X cannot read AVIF previews, so those keep their PNG and the PNG is kept on disk).

Run from the repo root:  .\handoff\Convert-Avif.ps1
Optional:  -Crf 28   (lower = bigger and sharper, higher = smaller; 20-34 is the useful range)
#>
param(
    [string]$Root = "index.html",
    [int]$Crf = 28
)
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path $Root).Path
$imgDir = Join-Path $Root "assets\img"
$stamp = Get-Date -Format "yyyy-MM-dd-HHmmss"
$backup = Join-Path (Split-Path $Root) "_retired\img-originals-$stamp"
$log = Join-Path $PSScriptRoot "avif-log-$stamp.txt"

$sources = Get-ChildItem $imgDir -Recurse -File | Where-Object { $_.Extension -match '^\.(png|jpe?g|webp)$' }
$beforeMB = ($sources | Measure-Object Length -Sum).Sum / 1MB
Write-Host ("CONVERTING {0} images ({1:N1} MB) under {2}" -f $sources.Count, $beforeMB, $imgDir)

# 1. Back up every original first
New-Item -ItemType Directory -Force $backup | Out-Null
foreach ($s in $sources) {
    $dest = Join-Path $backup $s.FullName.Substring($imgDir.Length).TrimStart('\')
    New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
    Copy-Item $s.FullName $dest
}
Write-Host "BACKUP  $backup"

# 2. Convert
$converted = @{}
$n = 0
foreach ($s in $sources) {
    $n++
    $out = [IO.Path]::ChangeExtension($s.FullName, ".avif")
    $pix = (& ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 $s.FullName)
    $fmt = if ($pix -match 'a|pal') { "yuva444p" } else { "yuv420p" }   # keep transparency where it exists
    & ffmpeg -hide_banner -loglevel error -y -i $s.FullName -c:v libaom-av1 -still-picture 1 -crf $Crf -b:v 0 
-cpu-used 4 -pix_fmt $fmt $out
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $out)) { throw "ffmpeg failed on $($s.FullName). Nothing 
deleted. Backup: $backup" }
    $newLen = (Get-Item $out).Length
    Write-Host ("[{0}/{1}] {2}  {3:N0} -> {4:N0} bytes" -f $n, $sources.Count, $s.Name, $s.Length, $newLen)
    "OK  $($s.FullName)  $($s.Length) -> $newLen" | Out-File $log -Append
    $converted[$s.Name] = [IO.Path]::GetFileName($out)
}

# 3. Rewrite references (skip social preview meta tags)
$textFiles = Get-ChildItem $Root -File -Include *.html, *.css, *.js -Recurse | Where-Object { $_.FullName 
-notmatch '\\(node_modules|\.wrangler|handoff)\\' }
$edits = 0
foreach ($f in $textFiles) {
    $lines = Get-Content $f.FullName -Raw -Encoding UTF8
    $orig = $lines
    $outLines = foreach ($line in ($lines -split "`r?`n")) {
        if ($line -match 'property="og:image"|name="twitter:image"') { $line; continue }
        foreach ($k in $converted.Keys) { $line = $line.Replace($k, $converted[$k]) }
        $line
    }
    $new = $outLines -join "`n"
    if ($new -ne $orig) { [IO.File]::WriteAllText($f.FullName, $new, [Text.UTF8Encoding]::new($false)); $edits++ 
}
}
Write-Host "REWROTE references in $edits files"

# 4. Delete originals nothing references any more; keep the ones still in use (og:image etc.)
$allText = ($textFiles | ForEach-Object { Get-Content $_.FullName -Raw }) -join "`n"
$kept = @(); $deleted = 0
foreach ($s in $sources) {
    if ($allText.Contains($s.Name)) { $kept += $s.FullName } else { Remove-Item $s.FullName; $deleted++ }
}
$afterMB = ((Get-ChildItem $imgDir -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB
Write-Host ("DONE. {0} converted, {1} originals deleted, {2} kept because still referenced:" -f 
$converted.Count, $deleted, $kept.Count)
$kept | ForEach-Object { Write-Host "   KEPT  $_" }
Write-Host ("assets\img  {0:N1} MB  ->  {1:N1} MB.  Log: {2}" -f $beforeMB, $afterMB, $log)
