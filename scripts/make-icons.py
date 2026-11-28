"""Write the PWA icons with the standard library only."""

import struct
import zlib
from pathlib import Path

NAVY = (16, 32, 51, 255)
GOLD = (240, 180, 41, 255)
TEAL = (61, 190, 206, 255)


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int) -> None:
    pixels = bytearray(size * size * 4)
    cx = cy = (size - 1) / 2
    radius = size * 0.46

    def set_px(x: int, y: int, color: tuple[int, int, int, int]) -> None:
        i = (y * size + x) * 4
        pixels[i:i + 4] = bytes(color)

    for y in range(size):
        for x in range(size):
            dx = x - cx
            dy = y - cy
            if dx * dx + dy * dy <= radius * radius:
                set_px(x, y, NAVY)

    def line(x0: float, y0: float, x1: float, y1: float, color: tuple[int, int, int, int], width: float) -> None:
        steps = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        half = width / 2
        for step in range(steps + 1):
            t = step / steps
            px = x0 + (x1 - x0) * t
            py = y0 + (y1 - y0) * t
            for oy in range(int(py - half) - 1, int(py + half) + 2):
                for ox in range(int(px - half) - 1, int(px + half) + 2):
                    if 0 <= ox < size and 0 <= oy < size and (ox - px) ** 2 + (oy - py) ** 2 <= half * half:
                        if pixels[(oy * size + ox) * 4 + 3]:
                            set_px(ox, oy, color)

    s = size
    w = max(3, size * 0.045)
    peaks = [(0.14, 0.72), (0.34, 0.34), (0.48, 0.54), (0.64, 0.26), (0.86, 0.72)]
    for (x0, y0), (x1, y1) in zip(peaks, peaks[1:]):
        line(x0 * s, y0 * s, x1 * s, y1 * s, GOLD, w)
    line(0.12 * s, 0.78 * s, 0.32 * s, 0.66 * s, TEAL, w * 0.85)
    line(0.32 * s, 0.66 * s, 0.55 * s, 0.82 * s, TEAL, w * 0.85)
    line(0.55 * s, 0.82 * s, 0.88 * s, 0.68 * s, TEAL, w * 0.85)

    raw = b"".join(b"\x00" + pixels[y * size * 4:(y + 1) * size * 4] for y in range(size))
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1] / "public"
    write_png(root / "icon-192.png", 192)
    write_png(root / "icon-512.png", 512)
