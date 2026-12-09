#!/usr/bin/env python3
"""Capture a preview still for each prototype that has none: prototypes/<name>/preview.jpg.

    python3 tools/capture-previews.py            # prototypes without a preview.jpg
    python3 tools/capture-previews.py keyhole    # only these, replacing their stills

Each still is the prototype's first screen, taken with headless Chrome at 1280 x 800, the most detailed of three
shots, and saved as a 960 x 600 JPEG. A still added or replaced by hand is kept: only missing ones are captured, unless named.
Run python3 tools/update-index.py afterwards, so lab.json lists them. Needs Google Chrome and macOS's sips.
"""
import pathlib
import socket
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTOTYPES = ROOT / "prototypes"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PREVIEW = "preview.jpg"


def serve():
    """A separate server process: served from this process, heavy prototypes load too slowly to capture."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(ROOT)],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    return server, port


def capture(port, name):
    with tempfile.TemporaryDirectory() as tmp:
        # Heavy prototypes are sometimes still loading when Chrome takes the shot. A loading screen compresses small,
        # so take three and keep the one with the most detail: the largest file.
        shots = [pathlib.Path(tmp, f"shot-{i}.png") for i in range(3)]
        for shot in shots:
            shoot(port, name, shot)
        png = max(shots, key=lambda shot: shot.stat().st_size)
        out = PROTOTYPES / name / PREVIEW
        subprocess.run(
            ["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-z", "600", "960", str(png), "--out", str(out)],
            check=True, capture_output=True,
        )
    return out


def shoot(port, name, png):
    subprocess.run(
        [CHROME, "--headless", "--hide-scrollbars", "--mute-audio", "--window-size=1280,800",
         "--virtual-time-budget=40000",
         # WebGL in headless Chrome needs the software renderer.
         "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
         f"--screenshot={png}", f"http://127.0.0.1:{port}/prototypes/{name}/index.html"],
        check=True, capture_output=True, timeout=120,
    )


def main():
    named = sys.argv[1:]
    folders = sorted(p.name for p in PROTOTYPES.iterdir() if (p / "index.html").is_file())
    unknown = [n for n in named if n not in folders]
    if unknown:
        print(f"error: no prototype named {', '.join(unknown)}", file=sys.stderr)
        return 1
    todo = named or [n for n in folders if not (PROTOTYPES / n / PREVIEW).is_file()]
    if not todo:
        print("Every prototype has a preview.")
        return 0
    server, port = serve()
    try:
        for name in todo:
            print(f"Captured {capture(port, name).relative_to(ROOT)}")
    finally:
        server.terminate()
    return 0


if __name__ == "__main__":
    sys.exit(main())
