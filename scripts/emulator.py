import re, subprocess, sys, time, os
import xml.etree.ElementTree as ET
APK = "app/android/app/build/outputs/apk/release/app-release.apk"
PKG = "com.anonymous.cashsplitterv2"
os.makedirs("out", exist_ok=True)
def adb(*a, raw=False):
    r = subprocess.run(["adb", *a], capture_output=True)
    return r.stdout if raw else r.stdout.decode(errors="replace") + r.stderr.decode(errors="replace")
def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/u.xml")
    x = adb("exec-out", "cat", "/sdcard/u.xml", raw=True)
    try: return list(ET.fromstring(x).iter("node"))
    except ET.ParseError: return []
def words(): return [t for n in nodes() for t in (n.get("text"), n.get("content-desc")) if t]
n = 0
def shot(name):
    global n; n += 1
    open(f"out/{n}-{name}.png", "wb").write(adb("exec-out", "screencap", "-p", raw=True))
    print(f"[{name}]", words(), "alive:", bool(adb("shell", "pidof", PKG).strip()), flush=True)
def tap(label, tries=8):
    for _ in range(tries):
        for e in nodes():
            if label.lower() in ((e.get("text") or "").lower(), (e.get("content-desc") or "").lower()) or (label.endswith("*") and (e.get("content-desc") or "").startswith(label[:-1])):
                a, b, c, d = map(int, re.findall(r"\d+", e.get("bounds")))
                adb("shell", "input", "tap", str((a + c) // 2), str((b + d) // 2)); return True
        time.sleep(2)
    print("NOT FOUND", label, flush=True); return False
print(adb("install", "-r", APK)); adb("logcat", "-c")
print(adb("shell", "am", "start", "-W", "-n", f"{PKG}/.MainActivity"))
time.sleep(8); shot("home")
tap("Scan a receipt"); time.sleep(5); shot("ask-camera")
if tap("Allow camera", 2) or tap("Allow the camera", 1): time.sleep(3); shot("system-dialog")
tap("While using the app", 3); time.sleep(6); shot("camera")
print("labels", words())
tap("Take the photo", 2)
time.sleep(3); shot("after-shutter"); time.sleep(20); shot("result")
tap("Add items by hand", 2); time.sleep(3); shot("by-hand")
tap("Add an item", 2); time.sleep(3); shot("sheet")
f = [e for e in nodes() if e.get("class") == "android.widget.EditText"]
for e, t in zip(f, ("Olive%soil", "8.50")):
    a, b, c, d = map(int, re.findall(r"\d+", e.get("bounds"))); adb("shell", "input", "tap", str((a + c) // 2), str((b + d) // 2)); time.sleep(1); adb("shell", "input", "text", t); time.sleep(1)
shot("typed"); adb("shell", "input", "keyevent", "111"); time.sleep(1)
tap("Add item", 1) or tap("Save item", 1) or tap("Add to the bill", 1); time.sleep(2); shot("items")
tap("Get the link", 2); time.sleep(3); shot("link")
tap("Share the link", 2); time.sleep(4); shot("share-sheet")
adb("shell", "input", "keyevent", "4"); adb("shell", "cmd", "uimode", "night", "yes"); time.sleep(3); shot("dark")
adb("shell", "am", "force-stop", PKG); print(adb("shell", "am", "start", "-W", "-n", f"{PKG}/.MainActivity")); time.sleep(5); shot("home-dark")
adb("push", "scripts/receipt.png", "/sdcard/Pictures/receipt.png")
adb("shell", "am", "broadcast", "-a", "android.intent.action.MEDIA_SCANNER_SCAN_FILE", "-d", "file:///sdcard/Pictures/receipt.png"); time.sleep(3)
tap("Choose a photo", 2); time.sleep(5); shot("picker")
tap("Photo taken*", 3); time.sleep(2); shot("reading"); time.sleep(25); shot("read-items")
tap("Get the link", 2); time.sleep(3); shot("read-link")
log = adb("logcat", "-d"); open("out/logcat.txt", "w").write(log)
bad = [l for l in log.splitlines() if "FATAL EXCEPTION" in l or "ReactNativeJS" in l or "ClassNotFound" in l or "AndroidRuntime: " in l]
print("\n".join(bad[:60]))
