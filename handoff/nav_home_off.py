"""Turn OFF the 'Home' highlight in the nav on the two video pages of golden-wings-site.bsdesign.

Run with Bootstrap Studio's design CLOSED:
    python C:\\Users\\caleb\\Documents\\projects\\bootstrap\\handoff\\nav_home_off.py

It always writes. Every run: makes a dated copy next to the design, sets the value, saves,
then re-reads the saved file from disk and prints PASSED or FAILED.
"""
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

# ---- SELF-CHECK: read the saved file back off the disk and prove it.
print()
print("SELF-CHECK (re-reading the saved file from disk)")
with gzip.open(DESIGN, "rb") as f:
    saved = json.loads(f.read().decode("utf8"))

problems = []
pages_seen = []
for page in saved["design"]["pages"]["children"]:
    name = page["name"]
    if name not in PAGES and name != "index.html":
        continue
    pages_seen.append(name)
    for item in nav_items(page["html"], []):
        link = next((c for c in item.get("children", []) if isinstance(c, dict) and c.get("class") == "Anchor"), None)
        label = " ".join(c for c in (link or {}).get("children", []) if isinstance(c, str)) or "(no text)"
        href = (link or {}).get("overrides", {}).get("/", {}).get("href", "")
        on = (item["properties"].get("active") is True
              or "active" in str((link or {}).get("cssClasses", {}).get("parent", "")).split()
              or "aria-current" in (link or {}).get("overrides", {}).get("/", {}))
        if name in PAGES and on:
            problems.append(f"{name}: '{label}' is still highlighted")
        if name == "index.html" and href == "/index.html" and not on:
            problems.append("index.html: Home lost its highlight (it should keep it)")
        if name in PAGES or href == "/index.html":
            print(f"   {name:<32} {label:<12} highlighted: {on}")

for name in PAGES + ("index.html",):
    if name not in pages_seen:
        problems.append(f"page missing from the design: {name}")
if len(saved["design"]["pages"]["children"]) != len(data["design"]["pages"]["children"]):
    problems.append("page count changed during save")

print()
if problems:
    print("RESULT: FAILED")
    for line in problems:
        print("   -", line)
    print("The copy from before this run is at:", copy)
    raise SystemExit(1)
print("RESULT: PASSED. Home is not highlighted on either video page, and is still highlighted on the home page.")
print("Pages in the design:", len(saved["design"]["pages"]["children"]))
print("Open it in Bootstrap Studio to see it.")
