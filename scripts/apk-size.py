#!/usr/bin/env python3
"""Print what fills an APK, and fail if it is over a limit.

Usage: python3 scripts/apk-size.py app.apk [--max-mb 20]
"""
import argparse
import collections
import os
import sys
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument("apk")
parser.add_argument("--max-mb", type=float)
args = parser.parse_args()

packed = collections.Counter()
unpacked = collections.Counter()
files = []
with zipfile.ZipFile(args.apk) as apk:
    for info in apk.infolist():
        top = info.filename.split("/")[0]
        group = "/".join(info.filename.split("/")[:2]) if top == "lib" else top
        if info.filename.endswith(".dex"):
            group = "dex (Java/Kotlin)"
        packed[group] += info.compress_size
        unpacked[group] += info.file_size
        files.append((info.compress_size, info.file_size, info.filename))

mb = lambda size: f"{size / 1e6:.2f}"
total = os.path.getsize(args.apk)
print(f"### {os.path.basename(args.apk)}: {mb(total)} MB\n")
print("| Part | In the download (MB) | Unpacked (MB) |\n| --- | ---: | ---: |")
for group, size in packed.most_common(8):
    print(f"| {group} | {mb(size)} | {mb(unpacked[group])} |")
print("\n<details><summary>Biggest files</summary>\n\n| File | Download | Unpacked |\n| --- | ---: | ---: |")
for size, raw, name in sorted(files, reverse=True)[:25]:
    print(f"| `{name}` | {mb(size)} | {mb(raw)} |")
print("\n</details>\n")

if args.max_mb and total > args.max_mb * 1e6:
    print(f"The app is over its {args.max_mb:g} MB limit.", file=sys.stderr)
    sys.exit(1)
