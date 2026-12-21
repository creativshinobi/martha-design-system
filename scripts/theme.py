"""
Martha Design System — collection `theme` (light / dark).

Grammar (decided 17 Dec 2026): color / element / role / modifier / state
  element   background · text · icon · border · shadow
  roles     default · surface · subtle · strong · placeholder · inverted
            main (Mandarine) · ai (Soleil) · author (Lagon) · progress (Iris)
            feedback/default · valid · invalid · attention · info · new
  modifier  subtle · solid · strong · contrast
  state     initial · hover · pressed · checked · focus · inactive · read-only · completed · visited · fetching
No hierarchy words (primary, secondary…). Every value aliases a __root primitive.

Step 1: only the roles used by input_password, input_text-field and _content
(Colour usage registry in Notion). Others are added as components are designed.

Each text / icon / border token declares the background it sits on. The script
stops if a pair fails its requirement in either mode, unless the token is
listed as accepted below threshold (a decision recorded in the registry).

Run after scripts/primitives.py:  python3 scripts/theme.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODES = ["light", "dark"]

# name: (light, dark, on-background token or None, requirement, accepted_below_threshold)
#   requirement: 4.5 text · 3 non-text · 0 decorative
T = {
    # backgrounds
    "background/default":                   ("cotton",            "ink/950",           None, 0, False),
    "background/surface":                   ("white",             "ink/900",           None, 0, False),
    "background/subtle":                    ("ink/50",            "ink/850",           None, 0, False),
    "background/subtle/inactive":           ("ink/100",           "ink/800",           None, 0, False),
    "background/feedback/valid/subtle":     ("lagoon/50",         "opacity/lagoon/20", None, 0, False),
    "background/feedback/invalid/subtle":   ("red/50",            "opacity/red/20",    None, 0, False),
    "background/feedback/attention/subtle": ("sun/50",            "opacity/sun/20",    None, 0, False),
    "background/subtle/pressed":            ("ink/100",           "ink/800",           None, 0, False),
    "background/main/solid":                ("tangerine/500",     "tangerine/500",     None, 0, False),
    "background/main/solid/hover":          ("tangerine/600",     "tangerine/600",     None, 0, False),
    "background/main/solid/pressed":        ("tangerine/700",     "tangerine/700",     None, 0, False),
    "background/inverted":                  ("ink/950",           "ink/50",            None, 0, False),
    "background/inverted/hover":            ("ink/800",           "ink/200",           None, 0, False),
    "background/inverted/pressed":          ("ink/700",           "ink/300",           None, 0, False),
    "background/feedback/invalid/subtle/hover":   ("red/100",     "opacity/red/40",    None, 0, False),
    "background/feedback/invalid/subtle/pressed": ("red/200",     "opacity/red/60",    None, 0, False),
    # text
    "text/default":            ("ink/950",       "ink/50",        "background/subtle",  4.5, False),
    "text/subtle":             ("ink/700",       "ink/400",       "background/surface", 4.5, False),
    "text/placeholder":        ("ink/600",       "ink/500",       "background/surface", 4.5, True),
    "text/main":               ("tangerine/600", "tangerine/400", "background/surface", 4.5, False),
    "text/feedback/valid":     ("lagoon/600",    "lagoon/300",    "background/surface", 4.5, False),
    "text/feedback/invalid":   ("red/600",       "red/300",       "background/surface", 4.5, False),
    # main-button (18-19 Dec 2026)
    "text/default/inactive":   ("ink/500",       "ink/600",       None, 0, False),          # disabled: exempt
    "text/main/contrast":      ("white",         "white",         "background/main/solid", 4.5, True),   # 3.3:1, accepted below threshold by Kage
    "text/inverted":           ("white",         "ink/950",       "background/inverted", 4.5, False),
    "text/feedback/invalid/strong": ("red/700",  "red/200",       "background/surface", 4.5, False),  # also checked on red 50/100/200 and red 20/40/60 %: ≥ 5.0:1
    # icons
    "icon/default":            ("ink/950",       "ink/50",        "background/surface", 3, False),
    "icon/subtle":             ("ink/700",       "ink/400",       "background/surface", 3, False),
    "icon/feedback/valid":     ("lagoon/600",    "lagoon/400",    "background/surface", 3, False),
    "icon/feedback/invalid":   ("red/600",       "red/400",       "background/surface", 3, False),
    "icon/feedback/attention": ("sun/600",       "sun/500",       "background/surface", 3, False),
    "icon/default/inactive":   ("ink/500",       "ink/600",       None, 0, False),
    "icon/main/contrast":      ("white",         "white",         "background/main/solid", 3, False),
    "icon/inverted":           ("white",         "ink/950",       "background/inverted", 3, False),
    "icon/feedback/invalid/strong": ("red/700",  "red/200",       "background/surface", 3, False),
    # borders
    "border/default":            ("ink/100",       "ink/800",       "background/surface", 3, True),
    "border/strong":             ("ink/300",       "ink/700",       "background/surface", 0, False),   # neutral button outline; the label identifies the button
    "border/default/hover":      ("tangerine/200", "tangerine/700", "background/surface", 0, False),
    "border/default/focus":      ("tangerine/200", "tangerine/500", "background/surface", 3, True),
    "border/feedback/valid":     ("lagoon/500",    "lagoon/400",    "background/surface", 3, False),
    "border/feedback/invalid":   ("red/600",       "red/400",       "background/surface", 3, False),
    "border/feedback/attention": ("sun/600",       "sun/500",       "background/surface", 3, False),
    # selection controls and link (21 Dec 2026)
    "border/control":            ("ink/300",       "ink/700",       "background/surface", 3, True),    # checkbox / radio rim at rest: 1.5:1, accepted below threshold by Kage (same primitives as border/strong, kept separate)
    "border/control/hover":      ("tangerine/500", "tangerine/400", "background/surface", 3, False),   # hover and focus rim
    "background/control":        ("ink/600",       "ink/600",       "background/surface", 3, False),   # switch track off
    "background/control/hover":  ("ink/700",       "ink/500",       None, 0, False),
    "background/control/thumb":  ("white",         "white",         "background/control", 3, False),   # switch thumb, radio dot
    "text/main/hover":           ("tangerine/700", "tangerine/300", "background/surface", 4.5, False), # link hover
    # badge and tag (21 Dec 2026)
    "background/main/subtle":                ("tangerine/50",  "opacity/tangerine/20", None, 0, False),   # badge main subtle, tag selected
    "background/main/subtle/hover":          ("tangerine/100", "opacity/tangerine/40", None, 0, False),
    "border/main":                           ("tangerine/500", "tangerine/400", "background/surface", 3, False),   # tag selected rim
    "icon/main":                             ("tangerine/600", "tangerine/400", "background/surface", 3, False),
    "text/feedback/valid/strong":            ("lagoon/700",    "lagoon/200",    "background/surface", 4.5, False),  # badge valid subtle
    "text/feedback/attention/strong":        ("sun/700",       "sun/200",       "background/surface", 4.5, False),  # badge attention subtle
    "background/neutral/solid":              ("ink/600",       "ink/400",       None, 0, False),
    "text/neutral/contrast":                 ("white",         "ink/950",       "background/neutral/solid", 4.5, True),           # 4.2:1 light, accepted by Kage
    "background/feedback/valid/solid":       ("lagoon/600",    "lagoon/400",    None, 0, False),
    "text/feedback/valid/contrast":          ("white",         "ink/950",       "background/feedback/valid/solid", 4.5, True),    # 4.4:1 light, accepted by Kage
    "background/feedback/attention/solid":   ("sun/500",       "sun/500",       None, 0, False),
    "text/feedback/attention/contrast":      ("ink/950",       "ink/950",       "background/feedback/attention/solid", 4.5, False),
    "background/feedback/invalid/solid":     ("red/600",       "red/400",       None, 0, False),
    "text/feedback/invalid/contrast":        ("white",         "ink/950",       "background/feedback/invalid/solid", 4.5, False),
    # alert (21 Dec 2026) — light border of the alert, tinted inner tile, info kind in Iris
    "border/main/subtle":                    ("tangerine/200", "opacity/tangerine/40", None, 0, False),
    "border/feedback/valid/subtle":          ("lagoon/200",    "opacity/lagoon/40",    None, 0, False),
    "border/feedback/attention/subtle":      ("sun/200",       "opacity/sun/40",       None, 0, False),
    "border/feedback/invalid/subtle":        ("red/200",       "opacity/red/40",       None, 0, False),
    "border/feedback/info/subtle":           ("iris/200",      "opacity/iris/40",      None, 0, False),
    "border/feedback/info":                  ("iris/600",      "iris/400",      "background/surface", 3, False),
    "background/neutral/muted":              ("ink/100",       "ink/800",              None, 0, False),
    "background/main/muted":                 ("tangerine/100", "opacity/tangerine/40", None, 0, False),
    "background/feedback/valid/muted":       ("lagoon/100",    "opacity/lagoon/40",    None, 0, False),
    "background/feedback/attention/muted":   ("sun/100",       "opacity/sun/40",       None, 0, False),
    "background/feedback/invalid/muted":     ("red/100",       "opacity/red/40",       None, 0, False),
    "background/feedback/info/muted":        ("iris/100",      "opacity/iris/40",      None, 0, False),
    "background/feedback/info/subtle":       ("iris/50",       "opacity/iris/20",      None, 0, False),
    "icon/feedback/info":                    ("iris/600",      "iris/400",      "background/surface", 3, False),
    # effects
    "shadow/focus":          ("opacity/tangerine/10", "opacity/tangerine/20", None, 0, False),
    "shadow/focus/solid":      ("tangerine/500", "tangerine/400", "background/default", 3, False),   # button focus ring
}
SCOPES = {"background": ["FRAME_FILL", "SHAPE_FILL"], "text": ["TEXT_FILL"], "icon": ["SHAPE_FILL"],
          "border": ["STROKE_COLOR"], "shadow": ["EFFECT_COLOR"]}

def load_root():
    return json.load(open(os.path.join(ROOT, "tokens", "root.tokens.json")))["color"]

def resolve(root, path):
    node = root
    for part in path.split("/"):
        node = node[part]
    return node["$value"]["hex"]

def _s(c): c /= 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def lum(h): h = h.lstrip("#")[:6]; r, g, b = [_s(int(h[i:i + 2], 16)) for i in (0, 2, 4)]; return .2126 * r + .7152 * g + .0722 * b
def contrast(a, b): x, y = sorted([lum(a), lum(b)], reverse=True); return round((x + .05) / (y + .05), 2)

def check(root):
    errors, report = [], []
    for name, (light, dark, on, req, accepted) in T.items():
        if not on or not req: continue
        for mi, mode in enumerate(MODES):
            fg = resolve(root, (light, dark)[mi]); bg = resolve(root, T[on][mi])
            c = contrast(fg, bg)
            report.append({"token": f"color/{name}", "mode": mode, "on": f"color/{on}", "ratio": c, "min": req, "accepted": accepted})
            if c < req and not accepted:
                errors.append(f"color/{name} [{mode}] {c} < {req} on color/{on}")
    return errors, report

def build(root, mi):
    out = {"$description": f"Martha — theme, mode « {MODES[mi]} ». Aliases to __root only.", "color": {}}
    for name, vals in T.items():
        node = out["color"]
        parts = name.split("/")
        for p in parts[:-1]:
            node = node.setdefault(p, {})
        if parts[-1] in node:                      # a role that also has sub-tokens (e.g. border/default + border/default/hover)
            node = node[parts[-1]]; key = "$root"
        else:
            key = parts[-1]
        ref = "{color." + vals[mi].replace("/", ".") + "}"
        node[key] = {"$type": "color", "$value": ref}
    return out

if __name__ == "__main__":
    root = load_root()
    errs, report = check(root)
    if errs: raise SystemExit("✗ theme: " + "; ".join(errs))
    for mi, m in enumerate(MODES):
        with open(os.path.join(ROOT, "tokens", f"theme.{m}.tokens.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(build(root, mi), ensure_ascii=False, indent=2) + "\n")
    os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
    with open(os.path.join(ROOT, "build", "theme-contrast.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(report, indent=2) + "\n")
    below = [r for r in report if r["ratio"] < r["min"]]
    print(f"✓ theme — {len(T)} tokens × {MODES}; {len(report)} contrast pairs checked, "
          f"{len(below)} accepted below threshold: " + ", ".join(sorted({r['token'] + ' [' + r['mode'] + ']' for r in below})))
