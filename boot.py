import gzip
import json
import os
import shutil
import time

DESIGN = r"C:\Users\caleb\Documents\projects\bootstrap\golden-wings-site.bsdesign"
PAGES = ("stewardess-college-1968.html", "caleb-blog-preview.html")

copy = DESIGN.replace(".bsdesign", time.strftime(" (copy %Y-%m-%d %H%M%S).bsdesign"))
shutil.copy2(DESIGN, copy)
print("Copy saved:", copy)

with gzip.open(DESIGN, "rb") as f:
    data = json.loads(f.read().decode("utf8"))


def nav_items(node, found):
    if isinstance(node, dict):
        if node.get("class") == "NavItem":
            found.append(node)
        for value in node.values():
            nav_items(value, found)
    elif isinstance(node, list):
        for value in node:
            nav_items(value, found)
    return found


for page in data["design"]["pages"]["children"]:
    if page["name"] not in PAGES:
        continue
    print()
    print(page["name"])
    for item in nav_items(page["html"], []):
        link = next((c for c in item.get("children", []) if isinstance(c, dict) and c.get("class") == "Anchor"), None)
        label = " ".join(c for c in (link or {}).get("children", []) if isinstance(c, str)) or "(no text)"
        was = item["properties"].get("active")

        item["properties"]["active"] = False
        if link:
            css = link.setdefault("cssClasses", {})
            css["parent"] = " ".join(w for w in str(css.get("parent", "")).split() if w != "active")
            link.get("overrides", {}).get("/", {}).pop("aria-current", None)

        print(f"   {label:<12} highlight was {was}  ->  now False")

tmp = DESIGN + ".tmp"
with gzip.open(tmp, "wb", compresslevel=6) as f:
    f.write(json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode("utf8"))
os.replace(tmp, DESIGN)

print()
print("SAVED:", DESIGN)
print("Open it in Bootstrap Studio to see it.")
