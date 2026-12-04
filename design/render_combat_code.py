"""Render eight original 2D combat poses per story without Blender.
Run: python3 design/render_combat_code.py
Uses the same original articulated pose design as render_combat.py.
Output is small transparent RGBA PNGs, 128x128, in nighttail/art/combat.
Only Python's standard library is needed.
"""
import math
import os
import struct
import zlib

W = H = 128
CX, CY, S = 64, 96, 28


def project(x, y):
    return (CX + x * S, CY - y * S)


def rgba(hex_color, alpha=255):
    value = hex_color.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4)) + (alpha,)


def blend(dst, src, coverage=1.0):
    a = (src[3] / 255.0) * coverage
    if a <= 0:
        return dst
    return tuple(round(src[i] * a + dst[i] * (1 - a)) for i in range(3)) + (255,)


def disk(pixels, x, y, radius, color):
    xmin = max(0, int(x - radius - 1))
    xmax = min(W - 1, int(x + radius + 1))
    ymin = max(0, int(y - radius - 1))
    ymax = min(H - 1, int(y + radius + 1))
    for yy in range(ymin, ymax + 1):
        for xx in range(xmin, xmax + 1):
            d = math.hypot(xx + 0.5 - x, yy + 0.5 - y)
            if d < radius + 0.7:
                pixels[yy * W + xx] = blend(pixels[yy * W + xx], color, min(1.0, radius + 0.7 - d))


def line(pixels, a, b, width, color):
    length = math.hypot(b[0] - a[0], b[1] - a[1])
    steps = max(1, int(length * 1.5))
    for i in range(steps + 1):
        t = i / steps
        disk(pixels, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, width, color)


def limb(pixels, a, b, color, width=0.12, outline=rgba("#1b142b")):
    line(pixels, a, b, (width + 0.065) * S, outline)
    line(pixels, a, b, width * S, color)


def polygon(pixels, points, color):
    ymin = max(0, int(min(y for _, y in points)))
    ymax = min(H - 1, int(max(y for _, y in points) + 1))
    for yy in range(ymin, ymax + 1):
        scan = yy + 0.5
        xs = []
        for i in range(len(points)):
            x1, y1 = points[i]
            x2, y2 = points[(i + 1) % len(points)]
            if (y1 <= scan < y2) or (y2 <= scan < y1):
                xs.append(x1 + (scan - y1) * (x2 - x1) / (y2 - y1))
        xs.sort()
        for i in range(0, len(xs), 2):
            if i + 1 >= len(xs):
                break
            for xx in range(max(0, int(xs[i])), min(W - 1, int(xs[i + 1]) + 1)):
                pixels[yy * W + xx] = blend(pixels[yy * W + xx], color)


def png(path, pixels):
    raw = b"".join(b"\x00" + b"".join(struct.pack("4B", *pixels[y * W + x]) for x in range(W)) for y in range(H))
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(data)


POSES = [
    {"body": 0, "lean": 0, "hip_l": (-0.16, 0.76, -0.04), "knee_l": (-0.25, 0.42, 0.03), "ankle_l": (-0.28, 0.1, 0.02), "hip_r": (0.16, 0.76, 0.16), "knee_r": (0.2, 0.43, 0.1), "ankle_r": (0.27, 0.1, 0.06), "shoulder": (0.23, 1.55, 0.03), "elbow": (0.37, 1.23, 0.05), "hand": (0.4, 0.98, 0.05), "blade": (0.48, 0.35, 0.02)},
    {"body": 0.04, "lean": 0.12, "hip_l": (-0.16, 0.8, -0.04), "knee_l": (-0.25, 0.42, 0.03), "ankle_l": (-0.48, 0.16, 0.02), "hip_r": (0.16, 0.8, 0.16), "knee_r": (0.48, 0.62, 0.1), "ankle_r": (0.72, 0.42, 0.06), "shoulder": (0.25, 1.59, 0.03), "elbow": (0.48, 1.26, 0.05), "hand": (0.6, 1.06, 0.05), "blade": (1.24, 0.92, 0.02)},
    {"body": 0.34, "lean": 0.16, "hip_l": (-0.16, 1.1, -0.04), "knee_l": (-0.38, 0.94, 0.03), "ankle_l": (-0.48, 0.68, 0.02), "hip_r": (0.16, 1.1, 0.16), "knee_r": (0.5, 0.88, 0.1), "ankle_r": (0.62, 0.66, 0.06), "shoulder": (0.25, 1.85, 0.03), "elbow": (0.48, 1.5, 0.05), "hand": (0.62, 1.2, 0.05), "blade": (0.72, 0.48, 0.02)},
    {"body": 0.04, "lean": -0.14, "hip_l": (-0.16, 0.8, -0.04), "knee_l": (-0.34, 0.46, 0.03), "ankle_l": (-0.48, 0.1, 0.02), "hip_r": (0.16, 0.8, 0.16), "knee_r": (0.3, 0.42, 0.1), "ankle_r": (0.38, 0.1, 0.06), "shoulder": (0.2, 1.59, 0.03), "elbow": (0.22, 1.98, 0.05), "hand": (0.12, 2.22, 0.05), "blade": (-0.22, 2.72, 0.02)},
    {"body": 0, "lean": 0.1, "hip_l": (-0.16, 0.76, -0.04), "knee_l": (-0.25, 0.42, 0.03), "ankle_l": (-0.28, 0.1, 0.02), "hip_r": (0.16, 0.76, 0.16), "knee_r": (0.2, 0.43, 0.1), "ankle_r": (0.27, 0.1, 0.06), "shoulder": (0.23, 1.55, 0.03), "elbow": (0.4, 1.92, 0.05), "hand": (0.56, 2.08, 0.05), "blade": (0.62, 2.72, 0.02)},
    {"body": -0.02, "lean": 0.25, "hip_l": (-0.16, 0.74, -0.04), "knee_l": (-0.34, 0.4, 0.03), "ankle_l": (-0.48, 0.1, 0.02), "hip_r": (0.16, 0.74, 0.16), "knee_r": (0.34, 0.43, 0.1), "ankle_r": (0.48, 0.1, 0.06), "shoulder": (0.24, 1.5, 0.03), "elbow": (0.56, 1.52, 0.05), "hand": (0.86, 1.48, 0.05), "blade": (1.58, 1.38, 0.02)},
    {"body": -0.04, "lean": 0.18, "hip_l": (-0.16, 0.72, -0.04), "knee_l": (-0.32, 0.4, 0.03), "ankle_l": (-0.42, 0.1, 0.02), "hip_r": (0.16, 0.72, 0.16), "knee_r": (0.32, 0.4, 0.1), "ankle_r": (0.42, 0.1, 0.06), "shoulder": (0.2, 1.46, 0.03), "elbow": (0.42, 1.22, 0.05), "hand": (0.76, 1.04, 0.05), "blade": (1.34, 0.64, 0.02)},
    {"body": -0.1, "lean": 0.32, "hip_l": (-0.16, 0.66, -0.04), "knee_l": (-0.36, 0.34, 0.03), "ankle_l": (-0.56, 0.1, 0.02), "hip_r": (0.16, 0.66, 0.16), "knee_r": (0.38, 0.36, 0.1), "ankle_r": (0.6, 0.1, 0.06), "shoulder": (0.2, 1.36, 0.03), "elbow": (0.52, 1.16, 0.05), "hand": (0.82, 0.9, 0.05), "blade": (1.38, 0.36, 0.02)},
]


def character(story, frame):
    p = POSES[frame]
    pixels = [(0, 0, 0, 0)] * (W * H)
    body = rgba("#704a36" if story != 2 else "#e8e4f0")
    shade = rgba("#4a2c2a" if story != 2 else "#b5accb")
    cloth = rgba("#274d77" if story != 2 else "#cf416f")
    scarf = rgba("#3a6ad0" if story != 2 else "#f47aab")
    blade = rgba("#6ff2ff" if story != 2 else "#f47aab")
    ink = rgba("#211836")
    def pt(name):
        x, y, z = p[name]
        return project(x, y)
    # Tail/scarf behind the silhouette.
    if story != 2:
        line(pixels, pt("hip_l"), project(-0.75, 1.12), 0.11 * S, body)
        line(pixels, project(-0.75, 1.12), project(-0.88, 1.62), 0.1 * S, body)
        disk(pixels, *project(-0.83, 1.66), 0.13 * S, body)
    else:
        line(pixels, pt("hip_l"), project(-0.86, 1.58), 0.07 * S, scarf)
    # Rear arm and legs, with real joint bends.
    limb(pixels, project(-0.23, 1.55 + p["body"]), project(-0.32, 1.2 + p["body"]), shade)
    limb(pixels, project(-0.32, 1.2 + p["body"]), project(-0.12, 0.95 + p["body"]), shade)
    for side in ("l", "r"):
        col = body if side == "l" else shade
        limb(pixels, pt("hip_" + side), pt("knee_" + side), col, 0.13)
        limb(pixels, pt("knee_" + side), pt("ankle_" + side), col, 0.12)
        foot = pt("ankle_" + side)
        line(pixels, foot, (foot[0] + 5, foot[1]), 3.5, cloth)
    # Torso: cloth body, chest, belt and a bright rim.
    hip = project(0, 0.78 + p["body"])
    shoulder = project(p["lean"] * 0.3, 1.56 + p["body"])
    polygon(pixels, [(hip[0] - 9, hip[1]), (hip[0] + 9, hip[1]), (shoulder[0] + 10, shoulder[1]), (shoulder[0] - 10, shoulder[1])], cloth)
    limb(pixels, hip, shoulder, body, 0.24)
    line(pixels, (hip[0] - 8, hip[1] - 5), (hip[0] + 8, hip[1] - 5), 1.8, rgba("#f2efff"))
    line(pixels, (shoulder[0] - 8, shoulder[1] + 2), (shoulder[0] + 5, shoulder[1] + 2), 1.4, rgba("#9befc1"))
    # Head, muzzle/visor, ears and readable eyes.
    hx, hy = project(p["lean"] * 0.3 + 0.04, 1.94 + p["body"])
    disk(pixels, hx, hy, 0.3 * S, ink)
    disk(pixels, hx, hy, 0.25 * S, body)
    disk(pixels, hx - 6, hy - 4, 3.5, shade)
    disk(pixels, hx + 5, hy - 4, 3.5, shade)
    if story != 2:
        disk(pixels, hx + 5, hy + 4, 4.2, rgba("#9c704e"))
        disk(pixels, hx + 4, hy - 2, 1.2, rgba("#f2efff"))
    else:
        polygon(pixels, [(hx - 7, hy - 2), (hx + 8, hy - 2), (hx + 7, hy + 3), (hx - 6, hy + 3)], rgba("#211836"))
        line(pixels, (hx - 5, hy), (hx + 6, hy), 1.2, blade)
    line(pixels, (shoulder[0] - 10, shoulder[1] + 3), (shoulder[0] + 12, shoulder[1] + 5), 3, scarf)
    line(pixels, (shoulder[0] - 8, shoulder[1] + 5), (shoulder[0] - 17, shoulder[1] + 13), 2.5, scarf)
    # Weapon arm, grip and a bright short sword.
    limb(pixels, pt("shoulder"), pt("elbow"), body, 0.12)
    limb(pixels, pt("elbow"), pt("hand"), body, 0.11)
    disk(pixels, *pt("hand"), 3.5, shade)
    hand, tip = pt("hand"), pt("blade")
    dx, dy = tip[0] - hand[0], tip[1] - hand[1]
    length = max(1, math.hypot(dx, dy))
    nx, ny = -dy / length * 3, dx / length * 3
    polygon(pixels, [(hand[0] - nx, hand[1] - ny), (hand[0] + nx, hand[1] + ny), (tip[0] + nx * 0.35, tip[1] + ny * 0.35), tip], ink)
    polygon(pixels, [(hand[0] - nx * 0.5, hand[1] - ny * 0.5), (hand[0] + nx * 0.5, hand[1] + ny * 0.5), tip], blade)
    line(pixels, (hand[0] - dy / length * 5, hand[1] + dx / length * 5), (hand[0] + dy / length * 5, hand[1] - dx / length * 5), 1.5, rgba("#ffd36b"))
    return pixels


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "nighttail", "art", "combat")
    os.makedirs(out, exist_ok=True)
    for story in range(3):
        for frame in range(8):
            path = os.path.join(out, f"story{story}-{frame:02d}.png")
            png(path, character(story, frame))
    print("Rendered 24 transparent 128x128 combat frames to", out)
