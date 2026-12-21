"""
Martha Design System — build.
Single source of truth: this file. It generates
  tokens/*.tokens.json   (DTCG 2025.10 format)
  build/martha.css       (CSS variables: primitives, themes, densities)
  build/contrast-report.json
Run: python3 scripts/build.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------------------
# 1. PRIMITIVES — taken from the brand book (palette identical in v4 « Récit » and « Mémoire de marque »). Do not invent values.
#    Brandbook names: sun = Soleil, lagoon = Lagon, tangerine = Mandarine, iris = Iris, ink = Encre, cotton = Coton.
# ---------------------------------------------------------------------------
PALETTE = {
    "sun":    {"50": "#FEF8E6", "100": "#FDF1CC", "200": "#FCE399", "300": "#FAD15A", "500": "#F7B801", "700": "#B98A01", "900": "#6F5300"},
    "lagoon":     {"50": "#E7F6F7", "100": "#CFEDEF", "200": "#9FDAE0", "300": "#63C3CC", "500": "#0FA3B1", "700": "#0B7A85", "900": "#074950"},
    "tangerine": {"50": "#FEEFE6", "100": "#FDDECD", "200": "#FABD9B", "300": "#F7945C", "500": "#F35B04", "700": "#B64403", "900": "#6D2902"},
    "iris":      {"50": "#F1F2FD", "100": "#E4E4FB", "200": "#C8C9F8", "300": "#A6A7F3", "500": "#7678ED", "700": "#585AB2", "900": "#35366B"},
    # ink/400: functional ADDITION (the brandbook's 300 fails AA as text).
    "ink":     {"50": "#F4F4F4", "100": "#E6E6E6", "200": "#C7C7C7", "300": "#8A8A8A", "400": "#5E5E5E", "500": "#212121", "700": "#171717", "900": "#0D0D0D"},
    "cotton":     {"500": "#FAF8F5"},
    "white":     {"500": "#FFFFFF"},
    # red: functional ADDITION for destructive errors (not in the brandbook).
    "red":     {"50": "#FEF3F2", "200": "#FECDCA", "300": "#F97066", "700": "#B42318", "900": "#7A271A"},
}
BRAND_ADDITIONS = ["ink.400", "red.*"]

ROLE = {
    "sun": "Star · Support and AI (brandbook: Soleil). Highlights, achievements, everything Martha suggests.",
    "lagoon": "Characters · Transmission (brandbook: Lagon). Learning, mutual help, success.",
    "tangerine": "Frame · Rigor (brandbook: Mandarine). Action, what must be seen.",
    "iris": "Arrow · Progress (brandbook: Iris). The product, progress, selection.",
    "ink": "Text (brandbook: Encre).",
    "cotton": "Calm backgrounds (brandbook: Coton).",
}

SPACE = {"0": 0, "0-5": 2, "1": 4, "1-5": 6, "2": 8, "3": 12, "4": 16, "5": 20, "6": 24, "8": 32, "10": 40, "12": 48, "16": 64, "20": 80}
RADIUS = {"none": 0, "xs": 4, "sm": 8, "md": 12, "lg": 16, "xl": 24, "full": 9999}
FONT_FAMILY = {
    # Brand book « Mémoire de marque » (Dec 2026), Typographie: three families, all on Google Fonts.
    "display": ["Playfair Display", "Georgia", "Times New Roman", "serif"],
    "body": ["DM Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
    "mono": ["Google Sans Code", "ui-monospace", "SFMono-Regular", "monospace"],
}
FONT_WEIGHT = {"regular": 400, "medium": 500, "semibold": 600, "bold": 700}
# UI scale (~1.25 ratio), derived from the brandbook hierarchy (Poster/Title/Body/Caption)
TYPE = {
    "display-lg": ("display", 56, 62, "bold", -0.01),
    "display-md": ("display", 40, 46, "bold", -0.01),
    "heading-xl": ("display", 32, 38, "bold", 0),
    "heading-lg": ("body", 24, 30, "bold", -0.01),
    "heading-md": ("body", 20, 26, "semibold", 0),
    "heading-sm": ("body", 17, 24, "semibold", 0),
    "body-lg":    ("body", 18, 28, "regular", 0),
    "body-md":    ("body", 16, 24, "regular", 0),
    "body-sm":    ("body", 14, 20, "regular", 0),
    "label-md":   ("body", 15, 20, "semibold", 0),
    "label-sm":   ("body", 13, 16, "semibold", 0.01),
    "caption":    ("body", 12, 16, "medium", 0.02),
    "overline":   ("body", 12, 16, "bold", 0.08),
}
DURATION = {"instant": 0, "fast": 120, "base": 200, "slow": 320, "slower": 480}
EASING = {"standard": [0.2, 0, 0, 1], "enter": [0, 0, 0, 1], "exit": [0.3, 0, 1, 1]}

# ---------------------------------------------------------------------------
# 2. SEMANTIC — one alias per role, per theme.
#    Components read ONLY these tokens (never a primitive).
# ---------------------------------------------------------------------------
def a(ref):  # alias
    return "{color." + ref + "}"

SEMANTIC = {
  # name                        light                      dark                       description
  "bg.canvas":              (a("cotton.500"),           a("ink.900"),            "Page background."),
  "bg.surface":             (a("white.500"),           a("ink.700"),            "Cards, panels, fields."),
  "bg.surface-raised":      (a("white.500"),           a("ink.500"),            "Menus, dialogs, toasts."),
  "bg.sunken":              (a("ink.50"),            a("ink.900"),            "Recessed areas: code, tracks, list backgrounds."),
  "bg.inverse":             (a("ink.500"),           a("cotton.500"),            "Tooltips, inverted toasts."),
  "bg.hover":               (a("ink.50"),            "rgba:250,248,245,0.06",   "Hover on neutral elements."),
  "bg.selected":            (a("iris.50"),             "rgba:118,120,237,0.18",   "Selected row, tab or option."),

  "text.primary":           (a("ink.500"),           a("cotton.500"),            "Body text and headings."),
  "text.secondary":         (a("ink.400"),           a("ink.200"),            "Supporting text, metadata."),
  "text.disabled":          (a("ink.300"),           a("ink.400"),            "Disabled text (exempt from contrast)."),
  "text.inverse":           (a("cotton.500"),           a("ink.500"),            "Text on bg.inverse."),
  "text.link":              (a("iris.700"),            a("iris.300"),             "Links."),
  "text.selected":          (a("iris.700"),            a("iris.200"),             "Text of a selected element."),

  "border.subtle":          (a("ink.100"),           "rgba:250,248,245,0.08",   "Dividers."),
  "border.default":         (a("ink.200"),           "rgba:250,248,245,0.16",   "Field and card outlines."),
  "border.strong":          (a("ink.500"),           a("cotton.500"),            "Strong outlines, secondary button."),
  "border.focus":           (a("iris.500"),            a("iris.300"),             "Keyboard focus ring."),

  "action.primary.bg":       (a("tangerine.500"),      a("tangerine.500"),        "Primary action (only one per screen)."),
  "action.primary.bg-hover": (a("tangerine.300"),      a("tangerine.300"),        "Primary action hover."),
  "action.primary.bg-active":(a("tangerine.200"),      a("tangerine.200"),        "Primary action pressed."),
  "action.primary.fg":       (a("ink.500"),          a("ink.900"),            "Text/icon on primary action. Never white (3.3:1)."),
  "action.secondary.bg-hover":(a("ink.50"),          "rgba:250,248,245,0.08",   "Secondary action hover."),
  "action.secondary.fg":     (a("ink.500"),          a("cotton.500"),            "Secondary action text."),
  "action.danger.bg":        (a("red.700"),          a("red.300"),            "Destructive action."),
  "action.danger.fg":        (a("white.500"),          a("ink.900"),            "Text on destructive action."),
  "action.disabled.bg":      (a("ink.100"),          "rgba:250,248,245,0.08",   "Disabled action background."),

  "progress.fill":          (a("iris.500"),            a("iris.300"),             "Progress fill (the arrow)."),
  "progress.track":         (a("iris.50"),            a("iris.900"),             "Progress track."),
  "progress.fg":            (a("iris.700"),            a("iris.200"),             "Step text, counter."),

  "ai.bg":                  (a("sun.50"),           "rgba:247,184,1,0.12",     "Background of any content suggested by Martha (AI)."),
  "ai.fg":                  (a("sun.900"),          a("sun.200"),           "AI label text."),
  "ai.accent":              (a("sun.500"),          a("sun.500"),           "The star: AI marker, generation cursor."),
  "ai.on-accent":           (a("ink.500"),           a("ink.900"),            "Star or text placed on ai.accent (Martha's avatar)."),
  "ai.border":              (a("sun.300"),          "rgba:247,184,1,0.40",     "Outline of an AI block."),

  "author.bg":              (a("lagoon.50"),            "rgba:15,163,177,0.14",    "Background of text written by the student (provenance)."),
  "author.fg":              (a("lagoon.900"),           a("lagoon.200"),            "Label \"Écrit par toi\" (written by you)."),
  "author.accent":          (a("lagoon.500"),           a("lagoon.300"),            "Author marker."),

  "feedback.success.bg":    (a("lagoon.50"),            "rgba:15,163,177,0.14",    "Success background."),
  "feedback.success.fg":    (a("lagoon.900"),           a("lagoon.200"),            "Success text."),
  "feedback.success.icon":  (a("lagoon.500"),           a("lagoon.300"),            "Success icon."),
  "feedback.warning.bg":    (a("sun.50"),           "rgba:247,184,1,0.12",     "Warning background."),
  "feedback.warning.fg":    (a("sun.900"),          a("sun.200"),           "Warning text."),
  "feedback.warning.icon":  (a("sun.700"),          a("sun.500"),           "Warning icon."),
  "feedback.danger.bg":     (a("red.50"),            "rgba:249,112,102,0.14",   "Error background."),
  "feedback.danger.fg":     (a("red.700"),           a("red.300"),            "Error text."),
  "feedback.danger.icon":   (a("red.700"),           a("red.300"),            "Error icon."),
  "feedback.info.bg":       (a("iris.50"),             "rgba:118,120,237,0.16",   "Info background."),
  "feedback.info.fg":       (a("iris.900"),            a("iris.200"),             "Info text."),
  "feedback.info.icon":     (a("iris.500"),            a("iris.300"),             "Info icon."),
}

# Density: web/mobile = comfortable; back-office = compact
DENSITY = {
  "control.height-sm": (32, 28, "Small controls (interactive tags, filters)."),
  "control.height-md": (44, 36, "Standard button/field height. 44 = minimum touch target."),
  "control.height-lg": (52, 44, "Large mobile CTA."),
  "control.padding-x": (16, 12, "Horizontal inner padding of controls."),
  "layout.gutter":     (24, 16, "Grid gutter."),
  "layout.section-gap":(48, 32, "Space between sections."),
  "table.row-height":  (56, 40, "Table row height."),
}

# Pairs to check (text = 4.5, non-text = 3.0)
CONTRAST_PAIRS = [
  ("text.primary", "bg.canvas", 4.5), ("text.primary", "bg.surface", 4.5),
  ("text.secondary", "bg.canvas", 4.5), ("text.secondary", "bg.surface", 4.5),
  ("text.link", "bg.canvas", 4.5), ("text.link", "bg.surface", 4.5),
  ("text.inverse", "bg.inverse", 4.5),
  ("action.primary.fg", "action.primary.bg", 4.5), ("action.primary.fg", "action.primary.bg-hover", 4.5),
  ("action.danger.fg", "action.danger.bg", 4.5),
  ("ai.fg", "ai.bg", 4.5), ("ai.on-accent", "ai.accent", 4.5), ("author.fg", "author.bg", 4.5), ("progress.fg", "bg.surface", 4.5),
  ("feedback.success.fg", "feedback.success.bg", 4.5), ("feedback.warning.fg", "feedback.warning.bg", 4.5),
  ("feedback.danger.fg", "feedback.danger.bg", 4.5), ("feedback.info.fg", "feedback.info.bg", 4.5),
  ("text.selected", "bg.selected", 4.5),
  ("border.focus", "bg.canvas", 3.0), ("border.focus", "bg.surface", 3.0),
  ("progress.fill", "progress.track", 3.0), ("border.strong", "bg.surface", 3.0),
]

# ---------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------
def hex_to_rgb(h):
    h = h.lstrip("#"); return [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]

def dtcg_color(hexv, alpha=None):
    v = {"colorSpace": "srgb", "components": [round(c, 4) for c in hex_to_rgb(hexv)], "hex": hexv.upper()}
    if alpha is not None: v["alpha"] = alpha
    return v

def rgba_to_dtcg(s):
    r, g, b, al = s.split(":")[1].split(",")
    hexv = "#%02X%02X%02X" % (int(r), int(g), int(b))
    return dtcg_color(hexv, float(al))

def resolve(v):
    """Return (hex, alpha) of a semantic value."""
    if v.startswith("rgba:"):
        r, g, b, al = v.split(":")[1].split(",")
        return "#%02X%02X%02X" % (int(r), int(g), int(b)), float(al)
    fam, step = v.strip("{}").split(".", 1)[1].split(".")
    return PALETTE[fam][step], 1.0

def lum(rgb):
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = [f(c) for c in rgb]; return 0.2126 * r + 0.7152 * g + 0.0722 * b

def composite(fg, alpha, bg):
    return [alpha * f + (1 - alpha) * b for f, b in zip(fg, bg)]

def ratio(a_rgb, b_rgb):
    x, y = sorted([lum(a_rgb), lum(b_rgb)], reverse=True); return (x + 0.05) / (y + 0.05)

def dim(px): return {"value": px, "unit": "px"}

# ---------------------------------------------------------------------------
# 3. DTCG OUTPUT
# ---------------------------------------------------------------------------
def build_primitives():
    color = {}
    for fam, steps in PALETTE.items():
        grp = {}
        for s, hx in steps.items():
            tok = {"$value": dtcg_color(hx)}
            key = f"{fam}.{s}"
            if key in BRAND_ADDITIONS or f"{fam}.*" in BRAND_ADDITIONS:
                tok["$extensions"] = {"com.martha": {"brandAddition": True, "reason": "Functional addition outside the brandbook (accessibility)."}}
            grp[s] = tok
        if fam in ROLE: grp["$description"] = ROLE[fam]
        color[fam] = grp
    color["$type"] = "color"
    t = {
      "$description": "Martha — primitives. Raw Brandbook v4 values. Components never use them directly.",
      "color": color,
      "space": {"$type": "dimension", **{k: {"$value": dim(v)} for k, v in SPACE.items()}},
      "radius": {"$type": "dimension", **{k: {"$value": dim(v)} for k, v in RADIUS.items()},
                 "$description": "The logo modules are rounded squares: md (12) is the reference radius."},
      "font": {
        "family": {"$type": "fontFamily", **{k: {"$value": v} for k, v in FONT_FAMILY.items()}},
        "weight": {"$type": "fontWeight", **{k: {"$value": v} for k, v in FONT_WEIGHT.items()}},
      },
      "duration": {"$type": "duration", **{k: {"$value": {"value": v, "unit": "ms"}} for k, v in DURATION.items()}},
      "easing": {"$type": "cubicBezier", **{k: {"$value": v} for k, v in EASING.items()}},
    }
    t["font"]["family"]["display"]["$description"] = "Playfair Display: large titles only (chapter openings, page title, key phrase). One per screen."
    t["font"]["family"]["body"]["$description"] = "DM Sans: text and interface. Regular, Medium, SemiBold, Bold."
    t["font"]["family"]["mono"]["$description"] = "Google Sans Code: code, keyboard keys, identifiers."
    return t

def build_typography():
    out = {"$type": "typography", "$description": "Typographic roles. Only one strong heading per screen."}
    for name, (fam, size, lh, w, ls) in TYPE.items():
        out[name] = {"$value": {
            "fontFamily": "{font.family.%s}" % fam, "fontSize": dim(size),
            "fontWeight": "{font.weight.%s}" % w, "letterSpacing": {"value": ls, "unit": "em"} if False else dim(round(ls * size, 2)),
            "lineHeight": round(lh / size, 3)}}
    return {"typography": out}

def nest(flat, idx, desc_idx):
    root = {}
    for name, vals in flat.items():
        parts = name.split("."); node = root
        for p in parts[:-1]: node = node.setdefault(p, {})
        v = vals[idx]
        node[parts[-1]] = {"$value": rgba_to_dtcg(v) if v.startswith("rgba:") else v, "$description": vals[desc_idx]}
    return root

def build_semantic(theme):
    idx = 0 if theme == "light" else 1
    c = nest(SEMANTIC, idx, 2); c["$type"] = "color"
    return {"$description": f"Martha — semantic, {theme} theme.", "color": c}

def build_density(mode):
    idx = 0 if mode == "comfortable" else 1
    out = {}
    for name, vals in DENSITY.items():
        g, k = name.split(".")
        out.setdefault(g, {"$type": "dimension"})[k] = {"$value": dim(vals[idx]), "$description": vals[2]}
    return {"$description": f"Martha — {mode} density.", **out}

# ---------------------------------------------------------------------------
# 4. CSS
# ---------------------------------------------------------------------------
def css_var(name): return "--m-" + name.replace(".", "-")
# The v1 palette is internal to this file: its CSS names carry « legacy » so they
# never collide with the __root primitives of build/tokens.css (same names, new values).
def legacy_var(name): return "--m-legacy-" + name.replace(".", "-")

def css_value(v):
    if v.startswith("rgba:"):
        r, g, b, al = v.split(":")[1].split(","); return f"rgba({r}, {g}, {b}, {al})"
    return "var(%s)" % legacy_var("color." + v.strip("{}").split(".", 1)[1])

def build_css():
    L = ["/* Martha Design System — generated by scripts/build.py. Do not edit by hand. */", ":root {"]
    for fam, steps in PALETTE.items():
        for s, hx in steps.items(): L.append(f"  {legacy_var('color.'+fam+'.'+s)}: {hx};")
    for k, v in SPACE.items(): L.append(f"  --m-space-{k}: {v}px;")
    for k, v in RADIUS.items(): L.append(f"  --m-radius-{k}: {v}px;")
    for k, v in FONT_FAMILY.items(): L.append(f"  --m-font-{k}: " + ", ".join(f'"{f}"' if " " in f else f for f in v) + ";")
    for k, v in FONT_WEIGHT.items(): L.append(f"  --m-weight-{k}: {v};")
    for name, (fam, size, lh, w, ls) in TYPE.items():
        L.append(f"  --m-type-{name}: {FONT_WEIGHT[w]} {size}px/{lh}px var(--m-font-{fam});")
        L.append(f"  --m-type-{name}-tracking: {ls}em;")
    for k, v in DURATION.items(): L.append(f"  --m-duration-{k}: {v}ms;")
    for k, v in EASING.items(): L.append(f"  --m-easing-{k}: cubic-bezier({', '.join(map(str, v))});")
    L.append("  --m-shadow-overlay: 0 8px 24px rgba(13, 13, 13, 0.12), 0 0 0 1px rgba(13, 13, 13, 0.06);")
    L.append("}")
    def theme_block(selector, idx):
        out = [selector + " {"]
        out.append("  color-scheme: %s;" % ("light" if idx == 0 else "dark"))
        for name, vals in SEMANTIC.items(): out.append(f"  {css_var('color.'+name)}: {css_value(vals[idx])};")
        out.append("}")
        return out
    L += theme_block(':root, [data-theme="light"]', 0)
    L += theme_block('[data-theme="dark"]', 1)
    L.append('@media (prefers-color-scheme: dark) {')
    L += ["  " + x for x in theme_block(':root:not([data-theme="light"])', 1)]
    L.append("}")
    def dens(selector, idx):
        out = [selector + " {"]
        for name, vals in DENSITY.items(): out.append(f"  {css_var(name)}: {vals[idx]}px;")
        out.append("}"); return out
    L += dens(':root, [data-density="comfortable"]', 0)
    L += dens('[data-density="compact"]', 1)
    L.append("@media (prefers-reduced-motion: reduce) { :root { --m-duration-fast: 0ms; --m-duration-base: 0ms; --m-duration-slow: 0ms; --m-duration-slower: 0ms; } }")
    return "\n".join(L) + "\n"

# ---------------------------------------------------------------------------
# 5. CONTRAST
# ---------------------------------------------------------------------------
def contrast_report():
    rep = []
    for theme, idx in (("light", 0), ("dark", 1)):
        canvas_hex, _ = resolve(SEMANTIC["bg.canvas"][idx])
        for fg, bg, minimum in CONTRAST_PAIRS:
            bh, ba = resolve(SEMANTIC[bg][idx]); fh, fa = resolve(SEMANTIC[fg][idx])
            bgc = composite(hex_to_rgb(bh), ba, hex_to_rgb(canvas_hex)) if ba < 1 else hex_to_rgb(bh)
            fgc = composite(hex_to_rgb(fh), fa, bgc) if fa < 1 else hex_to_rgb(fh)
            r = round(ratio(fgc, bgc), 2)
            rep.append({"theme": theme, "fg": fg, "bg": bg, "ratio": r, "min": minimum, "pass": r >= minimum})
    return rep

def main():
    os.makedirs(os.path.join(ROOT, "tokens"), exist_ok=True); os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
    w = lambda p, d: open(os.path.join(ROOT, p), "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    w("tokens/primitives.tokens.json", build_primitives())
    w("tokens/typography.tokens.json", build_typography())
    w("tokens/semantic.light.tokens.json", build_semantic("light"))
    w("tokens/semantic.dark.tokens.json", build_semantic("dark"))
    w("tokens/density.comfortable.tokens.json", build_density("comfortable"))
    w("tokens/density.compact.tokens.json", build_density("compact"))
    open(os.path.join(ROOT, "build/martha.css"), "w", encoding="utf-8").write(build_css())
    # v2 tokens (the three Figma collections) → build/tokens.css
    import tokens_css; tokens_css.main()
    # One-file bundle for apps and the React package, in cascade order:
    #   martha.css (v1 roles, still used by the v1 components) → tokens.css (v2, wins on shared names)
    #   → components.css (v1 components) → fields.css (v2 field archetype, reads v2 tokens only) → buttons.css (v2 main-button) → controls.css (v2 checkbox, radio, switch, link) → badges.css (v2 badge, tag) → dividers.css (v2 divider) → alerts.css (v2 alert)
    part = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
    open(os.path.join(ROOT, "build/martha-all.css"), "w", encoding="utf-8").write(
        build_css() + "\n" + part("build/tokens.css") + "\n" + part("build/components.css") + "\n" + part("build/fields.css") + "\n" + part("build/buttons.css") + "\n" + part("build/controls.css") + "\n" + part("build/badges.css") + "\n" + part("build/dividers.css") + "\n" + part("build/alerts.css"))
    rep = contrast_report(); w("build/contrast-report.json", rep)
    fails = [r for r in rep if not r["pass"]]
    print(f"{len(rep)} pairs checked, {len(fails)} failure(s)")
    for r in fails: print("  FAIL", r)
    return 1 if fails else 0

if __name__ == "__main__":
    raise SystemExit(main())
