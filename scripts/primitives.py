"""
Martha Design System — primitives (collection `__root`).

Writes tokens/root.tokens.json (DTCG). These values have no modes and are
never used directly by components: the `theme` and `responsive` collections
alias them.

Colour rule (decided 15 Dec 2026, option B):
  - Each brand hue keeps its brand-book 500 exactly.
  - Every other step is placed on a shared OKLCH lightness target, so a step
    number means the same thing in every hue:
        50–200  calm backgrounds
        500     >= 3:1 on white  (icons, borders, meters)       — except sun.500
        600+    >= 4.5:1 on white (text)
  - sun.500 is the bright brand yellow (1.78:1): fill only, ink text on it.
  - tangerine lights lean orange (+4° to +11° hue), as in the brand book.
  - red has no brand anchor; it follows the same rule as the brand hues.
  - ink is Kage's perceptual grey scale, with brand Encre (#212121) at 900 and
    two light greys added (100, 200). Text starts at ink.700.

Run: python3 scripts/primitives.py
"""
import json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# --- OKLCH helpers ---------------------------------------------------------
def _s2l(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def _l2s(c): return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def hex2rgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def rgb2hex(c): return "#" + "".join(f"{round(min(1, max(0, x)) * 255):02X}" for x in c)

def rgb2oklch(rgb):
    r, g, b = [_s2l(x) for x in rgb]
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = [math.copysign(abs(x) ** (1 / 3), x) for x in (l, m, s)]
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360

def _oklch2lin(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]

def oklch(L, C, H):
    """OKLCH → sRGB, reducing chroma until the colour fits the gamut."""
    while C > 0 and not all(-1e-4 <= x <= 1 + 1e-4 for x in _oklch2lin(L, C, H)):
        C -= 0.001
    return [_l2s(max(0, min(1, x))) for x in _oklch2lin(L, max(C, 0), H)]

def luminance(rgb): r, g, b = [_s2l(x) for x in rgb]; return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contrast(a, b):
    x, y = sorted([luminance(a), luminance(b)], reverse=True)
    return round((x + 0.05) / (y + 0.05), 2)

WHITE = [1, 1, 1]

# --- Colour scales ----------------------------------------------------------
STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"]
TARGET_L = {"50": .975, "100": .945, "200": .895, "300": .83, "400": .75, "500": .665,
            "600": .555, "700": .475, "800": .395, "900": .315, "950": .245}
CHROMA = {"50": .12, "100": .24, "200": .45, "300": .72, "400": .92, "500": 1,
          "600": .95, "700": .85, "800": .72, "900": .58, "950": .45}
ANCHORS = {"sun": "#F7B801", "lagoon": "#0FA3B1", "tangerine": "#F35B04", "iris": "#7678ED", "red": None}
RED_SEED = (0.58, 0.20, 27)  # from the hue of the former red.700 (#B42318)

def build_hue(name, anchor):
    L0, C0, H0 = rgb2oklch(hex2rgb(anchor)) if anchor else RED_SEED
    peak = C0 / CHROMA["500"]
    tl, cp = dict(TARGET_L), dict(CHROMA)
    if anchor and L0 > TARGET_L["400"] - 0.01:          # light brand colour (sun)
        ups = ["50", "100", "200", "300", "400"]
        for i, st in enumerate(ups):
            t = i / len(ups); tl[st] = 0.975 - (0.975 - L0) * t; cp[st] = 0.22 + 0.7 * t
    out = {}
    for i, st in enumerate(STEPS):
        L, H = tl[st], H0
        if name == "tangerine" and i < 5: H = H0 + [11, 10, 9, 7, 4][i]   # orange-leaning lights
        if name == "sun" and i > 5: H = H0 - (i - 5) * 4                   # ochre darks, no khaki
        col = oklch(L, peak * cp[st], H)
        k = 0
        while i >= 6 and contrast(col, WHITE) < 4.5 and k < 60: L -= 0.005; col = oklch(L, peak * cp[st], H); k += 1
        while st == "500" and contrast(col, WHITE) < 3 and k < 60: L -= 0.005; col = oklch(L, peak * cp[st], H); k += 1
        out[st] = rgb2hex(col)
    if anchor: out["500"] = anchor.upper()
    return out

COLORS = {name: build_hue(name, anchor) for name, anchor in ANCHORS.items()}
COLORS["ink"] = {  # Kage's grey scale (gris-1 … gris-10), Encre exact at 900
    "50": "#F5F5F5", "100": "#E9E9E9", "200": "#DEDEDE", "300": "#D3D3D3", "400": "#B3B3B3",
    "500": "#939393", "600": "#7B7B7B", "700": "#646464", "800": "#4D4D4D", "850": "#383838",
    "900": "#212121", "950": "#121212"}
SINGLES = {"cotton": "#FAF8F5", "white": "#FFFFFF"}   # single colours, no scale
# Semi-transparent colours (validated 17 Dec 2026): Figma cannot alias a colour with an opacity,
# so these are primitives. color/opacity/{base}/{percent}.
OPACITY_BASES = {"ink": ("ink", "950"), "white": None, "tangerine": ("tangerine", "500"), "iris": ("iris", "500"),
                 "sun": ("sun", "500"), "lagoon": ("lagoon", "500"), "red": ("red", "500")}
OPACITY_STEPS = [5, 10, 20, 40, 60, 80]
BRAND = {("sun", "500"), ("lagoon", "500"), ("tangerine", "500"), ("iris", "500"), ("ink", "900"), ("cotton", None)}

# --- Other primitives (named by value) --------------------------------------
SIZE = [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96]
RADIUS = {"0": 0, "4": 4, "8": 8, "12": 12, "16": 16, "24": 24, "full": 9999}
BORDER_WIDTH = [1, 2, 4]
OPACITY = [0, 5, 10, 20, 40, 60, 80, 100]
FONT_FAMILY = {
    "playfair-display": ["Playfair Display", "Georgia", "Times New Roman", "serif"],
    "dm-sans": ["DM Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
    "google-sans-code": ["Google Sans Code", "ui-monospace", "SFMono-Regular", "monospace"],
}
FONT_WEIGHT = [400, 500, 600, 700]   # regular, medium, semibold, bold only
FONT_SIZE = [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56]
LINE_HEIGHT = [16, 20, 24, 26, 28, 30, 34, 38, 42, 46, 54, 62]
DURATION = [0, 150, 250, 400, 600]   # slower scale, validated 15 Dec 2026
EASING = {"standard": [0.2, 0, 0, 1], "enter": [0, 0, 0, 1], "exit": [0.3, 0, 1, 1],
          "emphasized-enter": [0.05, 0.7, 0.1, 1], "emphasized-exit": [0.3, 0, 0.8, 0.15],
          "spring": [0.34, 1.56, 0.64, 1], "linear": [0, 0, 1, 1]}

def px(v): return {"value": v, "unit": "px"}

def build():
    color = {"$type": "color"}
    def tok(hx, brand=False):
        rgb = hex2rgb(hx)
        ext = {"onWhite": contrast(rgb, WHITE), "onCotton": contrast(rgb, hex2rgb(SINGLES["cotton"]))}
        if brand: ext["brand"] = True
        return {"$value": {"colorSpace": "srgb", "components": [round(x, 4) for x in rgb], "hex": hx},
                "$extensions": {"com.martha": ext}}
    color["opacity"] = {}
    for base, src in OPACITY_BASES.items():
        hx = SINGLES["white"] if src is None else COLORS[src[0]][src[1]]
        rgb = hex2rgb(hx)
        color["opacity"][base] = {str(o): {"$value": {"colorSpace": "srgb", "components": [round(x, 4) for x in rgb],
                                                      "alpha": o / 100, "hex": hx + f"{round(o / 100 * 255):02X}"},
                                           "$description": f"{base} at {o}%"} for o in OPACITY_STEPS}
    for name, hx in SINGLES.items():
        color[name] = tok(hx, (name, None) in BRAND)
    for fam, steps in COLORS.items():
        color[fam] = {}
        for st, hx in steps.items():
            color[fam][st] = tok(hx, (fam, st) in BRAND)
    t = {
        "$description": "Martha — __root. Primitives, no modes. Never used directly by components: theme and responsive alias them.",
        "color": color,
        "size": {"$type": "dimension", **{str(v): {"$value": px(v)} for v in SIZE}},
        "radius": {"$type": "dimension", **{k: {"$value": px(v)} for k, v in RADIUS.items()}},
        "border-width": {"$type": "dimension", **{str(v): {"$value": px(v)} for v in BORDER_WIDTH}},
        "opacity": {"$type": "number", **{str(v): {"$value": v / 100} for v in OPACITY}},
        "font": {
            "family": {"$type": "fontFamily", **{k: {"$value": v} for k, v in FONT_FAMILY.items()}},
            "weight": {"$type": "fontWeight", **{str(v): {"$value": v} for v in FONT_WEIGHT}},
            "size": {"$type": "dimension", **{str(v): {"$value": px(v)} for v in FONT_SIZE}},
            "line-height": {"$type": "dimension", **{str(v): {"$value": px(v)} for v in LINE_HEIGHT}},
        },
        "duration": {"$type": "duration", **{str(v): {"$value": {"value": v, "unit": "ms"}} for v in DURATION}},
        "easing": {"$type": "cubicBezier", **{k: {"$value": v} for k, v in EASING.items()}},
    }
    return t

def check(t):
    """The colour rule must hold, or the build stops."""
    errors = []
    for fam, steps in COLORS.items():
        text_from = "700" if fam == "ink" else "600"
        for st, hx in steps.items():
            c = contrast(hex2rgb(hx), WHITE)
            if int(st) >= int(text_from) and c < 4.5: errors.append(f"{fam}.{st} {c} < 4.5 (text)")
            if st == "500" and fam != "sun" and c < 3: errors.append(f"{fam}.500 {c} < 3 (UI)")
        Ls = [rgb2oklch(hex2rgb(steps[s]))[0] for s in steps]
        if any(Ls[i] >= Ls[i - 1] for i in range(1, len(Ls))): errors.append(f"{fam}: lightness not monotonic")
    return errors

if __name__ == "__main__":
    t = build()
    errs = check(t)
    if errs:
        raise SystemExit("✗ primitives: " + "; ".join(errs))
    path = os.path.join(ROOT, "tokens", "root.tokens.json")
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(t, ensure_ascii=False, indent=2) + "\n")
    n = sum(len(v) for v in COLORS.values()) + len(SINGLES) + len(OPACITY_BASES) * len(OPACITY_STEPS)
    print(f"✓ tokens/root.tokens.json — {n} colours, {len(SIZE)} sizes, {len(RADIUS)} radii, "
          f"{len(BORDER_WIDTH)} border widths, {len(OPACITY)} opacities, {len(FONT_FAMILY)} families, "
          f"{len(FONT_WEIGHT)} weights, {len(FONT_SIZE)} font sizes, {len(LINE_HEIGHT)} line heights, "
          f"{len(DURATION)} durations, {len(EASING)} easings")
