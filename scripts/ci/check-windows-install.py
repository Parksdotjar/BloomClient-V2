"""Round-trip the real NSIS installer on a fresh GitHub-hosted Windows VM only."""
import ctypes as c
from ctypes import wintypes as w
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
import winreg

if (not __debug__ or os.getenv("GITHUB_ACTIONS") != "true"
        or os.getenv("RUNNER_ENVIRONMENT") != "github-hosted"
        or os.getenv("RUNNER_OS") != "Windows"
        or os.getenv("GITHUB_REPOSITORY") != "Parksdotjar/BloomClient-V2"):
    raise SystemExit("Requires an isolated GitHub-hosted Windows runner")

# Use control messages on the installer's own dialogs. No desktop input.
ui = c.WinDLL("user32")
callback = c.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
ui.SendMessageW.argtypes = ui.PostMessageW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM]
ui.SendMessageW.restype = w.LPARAM
ui.GetDlgItem.argtypes = [w.HWND, c.c_int]
ui.GetDlgItem.restype = w.HWND
ui.EnumChildWindows.argtypes = [w.HWND, callback, w.LPARAM]
ui.EnumWindows.argtypes = [callback, w.LPARAM]
ui.IsWindowVisible.argtypes = ui.IsWindowEnabled.argtypes = [w.HWND]
ui.GetWindowTextW.argtypes = [w.HWND, w.LPWSTR, c.c_int]


def windows(parent=None):
    result = []

    @callback
    def collect(hwnd, _):
        if ui.IsWindowVisible(hwnd):
            result.append(hwnd)
        return True

    if parent:
        ui.EnumChildWindows(parent, collect, 0)
    else:
        ui.EnumWindows(collect, 0)
    return result


def title(hwnd, child=False):
    value = c.create_unicode_buffer(2048)
    if child:
        ui.SendMessageW(hwnd, 13, len(value), c.addressof(value))  # WM_GETTEXT
    else:
        ui.GetWindowTextW(hwnd, value, len(value))
    return value.value


def dialogs():
    return [h for h in windows() if "Delight" in title(h)]


def wait_for(probe, step, timeout=60):
    start = time.monotonic()
    while time.monotonic() - start < timeout:
        result = probe()
        if result:
            return result
        time.sleep(.2)
    for dlg in dialogs():
        print(title(dlg), [title(h, True)[:180] for h in windows(dlg)][:15])
    raise RuntimeError("Timed out waiting for " + step)


def click(hwnd):
    assert hwnd and ui.IsWindowEnabled(hwnd) and ui.IsWindowVisible(hwnd)
    assert ui.PostMessageW(hwnd, 0xF5, 0, 0)  # BM_CLICK


roaming = Path(os.environ["APPDATA"])
local = Path(os.environ["LOCALAPPDATA"])
app = local / "Delight Client"
binary = app / "bloomclient.exe"
uninstaller = app / "uninstall.exe"
anchor = roaming / "Delight Client"
settings = local / "dev.bloomclient.app"
key = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\Bloom Client"
installer = Path("release-handoff/installer.exe").resolve()


def registered():
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key) as registration:
            return Path(winreg.QueryValueEx(registration, "InstallLocation")[0].strip('"'))
    except FileNotFoundError:
        return None


def install():
    assert not registered() and not binary.exists()
    subprocess.run([installer, "/S"], timeout=150, check=True)
    assert registered() == app and binary.is_file() and uninstaller.is_file()
    print("Installed and registered", binary.name, flush=True)


def confirmation():
    for dialog in dialogs():
        for h in windows(dialog):
            if title(h, True).startswith("Also delete local worlds"):
                return dialog, h


def uninstall(delete):
    subprocess.Popen([uninstaller])
    dialog, checkbox = wait_for(confirmation, "uninstall page")
    assert ui.SendMessageW(checkbox, 0xF0, 0, 0) == 0  # BM_GETCHECK
    if delete:
        click(checkbox)
        wait_for(lambda: ui.SendMessageW(checkbox, 0xF0, 0, 0) == 1, "delete opt-in")
    click(ui.GetDlgItem(dialog, 1))
    if delete:
        review = wait_for(lambda: next((h for h in dialogs() if title(h) ==
                           "Delete Delight data on this PC?"), None), "local confirmation")
        text = "\n".join(title(h, True) for h in windows(review))
        assert str(library) in text and str(anchor) in text and str(settings) in text
        assert str(shared) not in text
        click(ui.GetDlgItem(review, 6))  # IDYES after reviewing exactly the disposable paths
    wait_for(lambda: not registered() and not binary.exists() and not uninstaller.exists(),
             "application removal")
    if ui.IsWindowVisible(dialog):
        button = wait_for(lambda: not ui.IsWindowVisible(dialog) or
                          (ui.IsWindowEnabled(ui.GetDlgItem(dialog, 1)) and ui.GetDlgItem(dialog, 1)),
                          "Close")
        if button is not True:
            click(button)
    wait_for(lambda: not ui.IsWindowVisible(dialog), "uninstaller exit")
    print("Uninstalled", "delete local data" if delete else "keep data", flush=True)


assert not registered()
assert not any(p.exists() for p in (app, anchor, settings, roaming / "BloomClient",
                                    roaming / "dev.bloomclient.app", roaming / ".minecraft"))
assert hashlib.sha256(installer.read_bytes()).hexdigest() == installer.with_suffix(".sha256").read_text().strip().lower()
install()
sandbox = Path(tempfile.mkdtemp(dir=os.environ["RUNNER_TEMP"])).resolve()
library = sandbox / "Delight Client"
world = library / ".minecraft" / "saves" / "Example" / "level.dat"
shared = roaming / ".minecraft" / "saves" / "Unrelated" / "level.dat"
export = sandbox / "backup.zip"
files = {
    anchor / "storage-location-v1.json": json.dumps(str(library)).encode(),
    library / ".delight-storage": b"1",
    library / "instances" / "example.json": json.dumps(
        {"id": "example", "directory": str(library / ".minecraft")}).encode(),
    world: b"local world",
    settings / "example-settings": b"saved preferences",
}
for path, content in {**files, shared: b"shared world", export: b"export"}.items():
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)


def check_files(delete):
    if delete:
        assert not any(path.exists() for path in (library, anchor, settings))
    else:
        assert all(path.read_bytes() == content for path, content in files.items())
    assert shared.read_bytes() == b"shared world" and export.read_bytes() == b"export"


for delete in (False, True):
    uninstall(delete)
    check_files(delete)
    install()
    check_files(delete)
    print("Reinstall verified", "clean start" if delete else "preserved library",
          "shared world and export intact", flush=True)
