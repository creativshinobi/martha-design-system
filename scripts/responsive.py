"""
Martha Design System — collection `responsive` (step 1: typography).

Modes: desktop (default), mobile, desktop-compact (back-office).
Every value is an alias to a `__root` primitive; nothing here is a raw value.

Writes:
  tokens/responsive.<mode>.tokens.json   one DTCG file per mode
  tokens/text-styles.json                the text styles to create (role × weight)

Run after scripts/primitives.py:  python3 scripts/responsive.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODES = ["desktop", "mobile", "desktop-compact"]

# Families (alias → __root font/family/*) and the weights each one really has.
FAMILIES = {
    "display": {"root": "playfair-display", "name": "Playfair Display", "weights": [400, 500, 600, 700]},
    "body":    {"root": "dm-sans",          "name": "DM Sans",          "weights": [400, 500, 600, 700]},
    "code":    {"root": "google-sans-code", "name": "Google Sans Code", "weights": [400, 500, 600, 700]},
}
WEIGHT_NAMES = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold"}   # the 4 weights kept (15 Dec 2026)

# Type scale validated 15 Dec 2026. (size, line-height) per mode, in px, both must exist in __root.
# default = the weight the role uses when nothing else is said.
ROLES = {
    "display/lg": {"family": "display", "default": 700, "tracking": -1, "use": "Home hook, chapter opening",
                   "desktop": (56, 62), "mobile": (40, 46), "desktop-compact": (56, 62)},
    "display/md": {"family": "display", "default": 700, "tracking": -1, "use": "Key phrase",
                   "desktop": (40, 46), "mobile": (32, 38), "desktop-compact": (40, 46)},
    "heading/xl": {"family": "display", "default": 700, "tracking": -1, "use": "Page title, one per screen",
                   "desktop": (32, 38), "mobile": (28, 34), "desktop-compact": (28, 34)},
    "heading/lg": {"family": "body", "default": 700, "tracking": 0, "use": "Section title",
                   "desktop": (24, 30), "mobile": (20, 26), "desktop-compact": (20, 26)},
    "heading/md": {"family": "body", "default": 600, "tracking": 0, "use": "Card title",
                   "desktop": (20, 26), "mobile": (18, 24), "desktop-compact": (18, 24)},
    "heading/sm": {"family": "body", "default": 600, "tracking": 0, "use": "Subtitle",
                   "desktop": (18, 24), "mobile": (16, 24), "desktop-compact": (16, 20)},
    "body/lg":    {"family": "body", "default": 400, "tracking": 0, "use": "Long reading, editor",
                   "desktop": (18, 28), "mobile": (18, 28), "desktop-compact": (16, 24)},
    "body/md":    {"family": "body", "default": 400, "tracking": 0, "use": "Running text",
                   "desktop": (16, 24), "mobile": (16, 24), "desktop-compact": (14, 20)},
    "body/sm":    {"family": "body", "default": 400, "tracking": 0, "use": "Secondary text",
                   "desktop": (14, 20), "mobile": (14, 20), "desktop-compact": (12, 16)},
    "label/md":   {"family": "body", "default": 600, "tracking": 0, "use": "Buttons, tabs",
                   "desktop": (16, 20), "mobile": (16, 20), "desktop-compact": (14, 20)},
    "label/sm":   {"family": "body", "default": 600, "tracking": 0, "use": "Field labels, badges",
                   "desktop": (14, 20), "mobile": (14, 20), "desktop-compact": (12, 16)},
    "caption":    {"family": "body", "default": 500, "tracking": 0, "use": "Metadata, hints",
                   "desktop": (12, 16), "mobile": (12, 16), "desktop-compact": (12, 16)},
    "overline":   {"family": "body", "default": 700, "tracking": 8, "case": "upper", "use": "Eyebrow, uppercase",
                   "desktop": (12, 16), "mobile": (12, 16), "desktop-compact": (12, 16)},
    "code":       {"family": "code", "default": 400, "tracking": 0, "use": "Code, keyboard keys",
                   "desktop": (14, 20), "mobile": (14, 20), "desktop-compact": (12, 16)},
}

# Dimension roles (decided 17 Dec 2026): t-shirt names, aliases to __root size/radius/border-width.
# Same value in every mode for now; the modes are there to diverge later (e.g. compact padding).
# Control heights are fixed on purpose: a field is 48 px tall on every screen.
DIMENSIONS = {
    "spacing/gap":     {"2xs": 2, "xs": 4, "sm": 8, "md": 12, "lg": 16, "xl": 24, "2xl": 32},
    "spacing/padding": {"2xs": 2, "xs": 4, "sm": 8, "md": 12, "lg": 16, "xl": 24, "2xl": 32},
    "radius":          {"none": "0", "xs": "4", "sm": "8", "md": "12", "lg": "16", "xl": "24", "full": "full"},
    "size/control":    {"xs": 24, "sm": 32, "md": 40, "lg": 48},   # xs: inner chip of a sm field only
    "size/icon":       {"xs": 16, "sm": 20, "md": 24, "lg": 32, "xl": 48},   # 16 added for icons next to small text
    "border/width":    {"sm": 1, "md": 2, "lg": 4},
}
DIM_SOURCE = {"spacing/gap": "size", "spacing/padding": "size", "radius": "radius", "size/control": "size",
              "size/icon": "size", "border/width": "border-width"}

def ref(path): return "{" + path + "}"

def check(root):
    sizes = set(root["font"]["size"]); lhs = set(root["font"]["line-height"]); weights = set(root["font"]["weight"])
    errs = []
    for name, r in ROLES.items():
        for m in MODES:
            s, lh = r[m]
            if str(s) not in sizes: errs.append(f"{name}/{m}: font/size/{s} missing in __root")
            if str(lh) not in lhs: errs.append(f"{name}/{m}: font/line-height/{lh} missing in __root")
            if m == "mobile" and name.startswith("body/") and name != "body/sm" and s < 16:
                errs.append(f"{name}: body text under 16 px on mobile")
    for group, scale in DIMENSIONS.items():
        for k, v in scale.items():
            if str(v) not in root[DIM_SOURCE[group]]: errs.append(f"{group}/{k}: {DIM_SOURCE[group]}/{v} missing in __root")
    for f in FAMILIES.values():
        for w in f["weights"]:
            if str(w) not in weights: errs.append(f"font/weight/{w} missing in __root")
    return errs

def build(mode):
    t = {"$description": f"Martha — responsive, mode « {mode} ». Aliases to __root only.",
         "typography": {
            "family": {"$type": "fontFamily", **{k: {"$value": ref(f"font.family.{f['root']}")} for k, f in FAMILIES.items()}},
            "weight": {"$type": "fontWeight", **{str(w): {"$value": ref(f"font.weight.{w}")} for w in WEIGHT_NAMES}},
         }}
    for group, scale in DIMENSIONS.items():
        node = t
        for part in group.split("/"):
            node = node.setdefault(part, {})
        for k, v in scale.items():
            node[k] = {"$type": "dimension", "$value": ref(f"{DIM_SOURCE[group]}.{v}")}
    for name, r in ROLES.items():
        s, lh = r[mode]
        node = t["typography"]
        for part in name.split("/"):
            node = node.setdefault(part, {})
        node["size"] = {"$type": "dimension", "$value": ref(f"font.size.{s}")}
        node["line-height"] = {"$type": "dimension", "$value": ref(f"font.line-height.{lh}")}
    return t

def styles():
    out = []
    for name, r in ROLES.items():
        fam = FAMILIES[r["family"]]
        for w in fam["weights"]:
            out.append({"name": f"{name}/{WEIGHT_NAMES[w].lower()}", "role": name, "family": r["family"], "fontFamily": fam["name"],
                        "weight": w, "fontStyle": WEIGHT_NAMES[w], "default": w == r["default"],
                        "letterSpacingPercent": r["tracking"], "textCase": r.get("case", "original"), "use": r["use"]})
    return out

if __name__ == "__main__":
    root = json.load(open(os.path.join(ROOT, "tokens", "root.tokens.json")))
    errs = check(root)
    if errs: raise SystemExit("✗ responsive: " + "; ".join(errs))
    for m in MODES:
        with open(os.path.join(ROOT, "tokens", f"responsive.{m}.tokens.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(build(m), ensure_ascii=False, indent=2) + "\n")
    st = styles()
    with open(os.path.join(ROOT, "tokens", "text-styles.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps({"$description": "Text styles: one per role × available weight. Bound to responsive typography/* variables.",
                            "roles": {k: {kk: vv for kk, vv in v.items() if kk not in MODES} | {m: {"size": v[m][0], "lineHeight": v[m][1]} for m in MODES} for k, v in ROLES.items()},
                            "styles": st}, ensure_ascii=False, indent=2) + "\n")
    print(f"✓ responsive — {sum(len(v) for v in DIMENSIONS.values())} dimension roles, {len(ROLES)} type roles × modes {MODES}; {len(st)} text styles")
