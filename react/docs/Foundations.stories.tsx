// Foundations — generated views of the three Figma collections (__root · responsive · theme) and the 56 text styles.
// Every name shown is the Figma variable name; the CSS variable is --m- + name with « / » → « - ».
// Data: tokens/*.tokens.json (the same files build/tokens.css is generated from). Nothing here is typed by hand.
import type { Meta, StoryObj } from "@storybook/react";
import { useState, type CSSProperties, type ReactNode } from "react";
import root from "../../tokens/root.tokens.json";
import desktop from "../../tokens/responsive.desktop.tokens.json";
import mobile from "../../tokens/responsive.mobile.tokens.json";
import compact from "../../tokens/responsive.desktop-compact.tokens.json";
import light from "../../tokens/theme.light.tokens.json";
import dark from "../../tokens/theme.dark.tokens.json";
import textStyles from "../../tokens/text-styles.json";

type Node = { [k: string]: unknown };
type Tok = { name: string; value: unknown };

function flat(node: Node, path: string[] = [], out: Tok[] = []): Tok[] {
  for (const [k, v] of Object.entries(node ?? {})) {
    if ((k.startsWith("$") && k !== "$root") || !v || typeof v !== "object") continue;
    const p = k === "$root" ? path : [...path, k];
    if ("$value" in (v as Node)) out.push({ name: p.join("/"), value: (v as Node).$value });
    flat(v as Node, p, out);
  }
  return out;
}
const cssVar = (name: string) => `--m-${name.replace(/\//g, "-")}`;
const v = (name: string) => `var(${cssVar(name)})`;
const alias = (val: unknown) => (typeof val === "string" && val.startsWith("{") ? val.slice(1, -1).replace(/\./g, "/") : null);
const show = (val: unknown): string => {
  const a = alias(val);
  if (a) return a;
  if (val && typeof val === "object" && "hex" in (val as Node)) return String((val as Node).hex);
  if (val && typeof val === "object" && "value" in (val as Node)) return `${(val as Node).value}${(val as Node).unit ?? ""}`;
  if (Array.isArray(val)) return val.join(", ");
  return String(val);
};

const ROOT = flat(root as Node);
const RESP = { desktop: flat(desktop as Node), mobile: flat(mobile as Node), "desktop-compact": flat(compact as Node) };
const THEME = { light: flat(light as Node), dark: flat(dark as Node) };
const valueIn = (list: Tok[], name: string) => list.find((t) => t.name === name)?.value;

// ---------- layout helpers (v2 tokens only) ----------
const page: CSSProperties = { display: "grid", gap: v("spacing/gap/2xl"), maxWidth: 1180, color: v("color/text/default"), font: v("text/body/md/regular") };
const h1: CSSProperties = { font: v("text/heading/xl/bold"), margin: 0 };
const h2: CSSProperties = { font: v("text/heading/lg/semibold"), margin: 0 };
const lead: CSSProperties = { font: v("text/body/md/regular"), color: v("color/text/subtle"), margin: 0, maxWidth: 760 };
const code: CSSProperties = { font: v("text/code/regular"), color: v("color/text/default") };
const sub: CSSProperties = { font: v("text/caption/regular"), color: v("color/text/subtle") };
const card: CSSProperties = { background: v("color/background/surface"), border: `${v("border/width/sm")} solid ${v("color/border/default")}`, borderRadius: v("radius/lg"), padding: v("spacing/padding/lg") };
const Section = ({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) => (
  <section style={{ display: "grid", gap: v("spacing/gap/lg") }}>
    <h2 style={h2}>{title}</h2>
    {intro ? <p style={lead}>{intro}</p> : null}
    {children}
  </section>
);
const Name = ({ name }: { name: string }) => (
  <span style={{ display: "grid", gap: 2 }}>
    <code style={code}>{name}</code>
    <code style={sub}>{`var(${cssVar(name)})`}</code>
  </span>
);

// ---------- Overview ----------
function Overview() {
  const box = (title: string, sub2: string, n: number, text: string) => (
    <div style={{ ...card, display: "grid", gap: v("spacing/gap/xs") }}>
      <code style={{ ...code, color: v("color/text/main") }}>{title}</code>
      <strong style={{ font: v("text/label/md/semibold") }}>{sub2}</strong>
      <span style={sub}>{n} variables</span>
      <span style={{ font: v("text/body/sm/regular") }}>{text}</span>
    </div>
  );
  return (
    <div style={page}>
      <h1 style={h1}>Foundations</h1>
      <p style={lead}>
        Three collections, each one aliases the one before. A component never reads a raw value: it reads a role (theme or responsive),
        the role points to a primitive (__root), the primitive holds the value. Names are the Figma variable names; in CSS they become
        <code style={code}> --m-</code> + name with « / » → « - ».
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: v("spacing/gap/lg") }}>
        {box("__root", "Primitives · no modes", ROOT.length, "Colour scales 50–950 (OKLCH, brand 500 exact), ink, opacity, sizes, radii, font sizes, durations, easings.")}
        {box("responsive", "Dimensions · desktop · mobile · desktop-compact", RESP.desktop.length, "Spacing, radius, control and icon sizes, the type scale. The value changes with the mode, the name never does.")}
        {box("theme", "Colour roles · light · dark", THEME.light.length, "color / element / role / modifier / state. Every text and icon role is checked for contrast on its background.")}
        {box("text styles", "role / size / weight", textStyles.styles.length, "14 roles × 4 weights (regular, medium, semibold, bold), bound to the responsive typography variables.")}
      </div>
      <Section title="Modes in code">
        <div style={{ ...card, display: "grid", gap: v("spacing/gap/sm") }}>
          <code style={code}>{'<html data-theme="light | dark">'}</code>
          <code style={code}>{'<html data-mode="mobile | desktop | desktop-compact">  (empty: mobile below 1024 px, desktop above)'}</code>
          <span style={sub}>Use the Theme and Mode buttons in the toolbar to switch them here.</span>
        </div>
      </Section>
    </div>
  );
}

// ---------- Colors ----------
const SCALES = ["sun", "lagoon", "tangerine", "iris", "red", "ink"];
function Colors() {
  const roles = THEME.light.map((t) => t.name);
  return (
    <div style={page}>
      <h1 style={h1}>Colors</h1>
      <Section title="theme · colour roles" intro="What components use. Each row shows the role in light and dark, side by side, whatever the toolbar says.">
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          {roles.map((name, i) => (
            <div key={name} style={{ display: "grid", gridTemplateColumns: "1fr 220px 220px", alignItems: "center", gap: v("spacing/gap/md"), padding: `${v("spacing/padding/sm")} ${v("spacing/padding/lg")}`, borderTop: i ? `${v("border/width/sm")} solid ${v("color/border/default")}` : undefined }}>
              <Name name={name} />
              {(["light", "dark"] as const).map((mode) => (
                <div key={mode} data-theme={mode} style={{ display: "flex", alignItems: "center", gap: v("spacing/gap/sm"), padding: v("spacing/padding/xs"), borderRadius: v("radius/sm"), background: v("color/background/default") }}>
                  <span style={{ width: 32, height: 32, flex: "none", borderRadius: v("radius/sm"), background: v(name), border: `${v("border/width/sm")} solid ${v("color/border/default")}` }} />
                  <span style={{ display: "grid" }}>
                    <span style={{ ...sub, color: v("color/text/subtle") }}>{mode}</span>
                    <code style={{ ...code, color: v("color/text/default") }}>{show(valueIn(THEME[mode], name))}</code>
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>
      <Section title="__root · colour scales" intro="Primitives. Never used directly by a component. 500 is the brand colour; text starts at 600 on white (ink: 700).">
        {SCALES.map((fam) => (
          <div key={fam} style={{ display: "grid", gap: v("spacing/gap/xs") }}>
            <code style={code}>color/{fam}</code>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(76px, 1fr))", gap: v("spacing/gap/xs") }}>
              {ROOT.filter((t) => t.name.startsWith(`color/${fam}/`)).map((t) => (
                <div key={t.name} style={{ display: "grid", gap: 4 }}>
                  <span style={{ height: 48, borderRadius: v("radius/sm"), background: v(t.name), border: `${v("border/width/sm")} solid ${v("color/border/default")}` }} />
                  <code style={sub}>{t.name.split("/").pop()} · {show(t.value)}</code>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: v("spacing/gap/md") }}>
          {["color/cotton", "color/white"].map((n) => (
            <div key={n} style={{ display: "grid", gap: 4, width: 120 }}>
              <span style={{ height: 48, borderRadius: v("radius/sm"), background: v(n), border: `${v("border/width/sm")} solid ${v("color/border/default")}` }} />
              <code style={sub}>{n} · {show(valueIn(ROOT, n))}</code>
            </div>
          ))}
        </div>
      </Section>
      <Section title="__root · opacity" intro="Translucent versions of the brand colours, for halos and dark-mode tints (color/opacity/{base}/{5…80}).">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(76px, 1fr))", gap: v("spacing/gap/xs") }}>
          {ROOT.filter((t) => t.name.startsWith("color/opacity/")).map((t) => (
            <div key={t.name} style={{ display: "grid", gap: 4 }}>
              <span style={{ height: 36, borderRadius: v("radius/sm"), background: v(t.name), border: `${v("border/width/sm")} solid ${v("color/border/default")}` }} />
              <code style={sub}>{t.name.replace("color/opacity/", "")}</code>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

// ---------- Typography ----------
function Typography() {
  const roles = Object.entries((textStyles as unknown as { roles: Record<string, Node> }).roles);
  return (
    <div style={page}>
      <h1 style={h1}>Typography</h1>
      <p style={lead}>
        {textStyles.styles.length} text styles: role / size / weight. Size and line height follow the responsive mode (switch Mode in the toolbar).
        In code: <code style={code}>font: var(--m-text-body-md-regular)</code>. Playfair Display for display and xl headings, DM Sans for the rest, Google Sans Code for code.
      </p>
      {roles.map(([role, info]) => {
        const styles = textStyles.styles.filter((s) => s.role === role);
        const m = (k: string) => (info[k] as { size: number; lineHeight: number });
        return (
          <div key={role} style={{ ...card, display: "grid", gap: v("spacing/gap/sm") }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: v("spacing/gap/md"), alignItems: "baseline" }}>
              <code style={{ ...code, color: v("color/text/main") }}>{role}</code>
              <span style={sub}>desktop {m("desktop").size}/{m("desktop").lineHeight} · mobile {m("mobile").size}/{m("mobile").lineHeight} · compact {m("desktop-compact").size}/{m("desktop-compact").lineHeight}</span>
              <span style={sub}>{String(info.use ?? "")}</span>
            </div>
            {styles.map((s) => (
              <div key={s.name} style={{ display: "grid", gridTemplateColumns: "220px 1fr", alignItems: "baseline", gap: v("spacing/gap/md") }}>
                <code style={sub}>{s.name}{s.default ? " · default" : ""}</code>
                <span style={{ font: v(`text/${s.name}`), letterSpacing: s.letterSpacingPercent ? `${s.letterSpacingPercent / 100}em` : undefined, textTransform: s.textCase === "upper" ? "uppercase" : undefined }}>
                  Avance sur ton mémoire sans cesser d’en être l’auteur
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Dimensions ----------
function Dimensions() {
  const group = (prefix: string) => RESP.desktop.filter((t) => t.name.startsWith(prefix));
  const vals = (name: string) => (["desktop", "mobile", "desktop-compact"] as const).map((m) => show(valueIn(RESP[m], name))).filter((x, i, a) => a.indexOf(x) === i).join(" · ");
  const row = (name: string, visual: ReactNode) => (
    <div key={name} style={{ display: "grid", gridTemplateColumns: "280px 1fr 200px", alignItems: "center", gap: v("spacing/gap/md"), padding: `${v("spacing/padding/xs")} 0` }}>
      <Name name={name} />
      <div>{visual}</div>
      <code style={sub}>{vals(name)}</code>
    </div>
  );
  return (
    <div style={page}>
      <h1 style={h1}>Dimensions</h1>
      <p style={lead}>Responsive roles with t-shirt names. The right column is the __root primitive each one points to (one value when it is the same in every mode).</p>
      <Section title="spacing/gap and spacing/padding">
        <div style={card}>{[...group("spacing/gap/"), ...group("spacing/padding/")].map((t) => row(t.name, <span style={{ display: "block", height: 12, width: v(t.name), background: v("color/text/main"), borderRadius: 2 }} />))}</div>
      </Section>
      <Section title="radius">
        <div style={card}>{group("radius/").map((t) => row(t.name, <span style={{ display: "block", width: 64, height: 40, borderRadius: v(t.name), border: `${v("border/width/md")} solid ${v("color/text/main")}` }} />))}</div>
      </Section>
      <Section title="size/control" intro="Fixed control heights. Fields: lg 48 (mobile, tablet) · md 40 (desktop) · sm 32 (desktop-compact). xs 24 is the inner chip of a sm field.">
        <div style={card}>{group("size/control/").map((t) => row(t.name, <span style={{ display: "block", width: 160, height: v(t.name), borderRadius: v("radius/sm"), background: v("color/background/subtle"), border: `${v("border/width/sm")} solid ${v("color/border/default")}` }} />))}</div>
      </Section>
      <Section title="size/icon" intro="Allowed icon sizes: 16 (next to small text), 20, 24, 32, 48.">
        <div style={card}>{group("size/icon/").map((t) => row(t.name, <span style={{ display: "block", width: v(t.name), height: v(t.name), borderRadius: v("radius/xs"), background: v("color/text/main") }} />))}</div>
      </Section>
      <Section title="border/width">
        <div style={card}>{group("border/width/").map((t) => row(t.name, <span style={{ display: "block", width: 160, borderTop: `${v(t.name)} solid ${v("color/text/default")}` }} />))}</div>
      </Section>
    </div>
  );
}

// ---------- Motion ----------
function Motion() {
  const [on, setOn] = useState(false);
  const durations = ROOT.filter((t) => t.name.startsWith("duration/") && t.name !== "duration/0");
  const easings = ROOT.filter((t) => t.name.startsWith("easing/"));
  const track = (key: string, duration: string, easing: string, label: ReactNode) => (
    <div key={key} style={{ display: "grid", gridTemplateColumns: "300px 1fr", alignItems: "center", gap: v("spacing/gap/md") }}>
      {label}
      <div style={{ position: "relative", height: 24, borderRadius: v("radius/full"), background: v("color/background/subtle") }}>
        <span style={{ position: "absolute", top: 4, left: on ? "calc(100% - 20px)" : 4, width: 16, height: 16, borderRadius: v("radius/full"), background: v("color/text/main"), transition: `left ${duration} ${easing}` }} />
      </div>
    </div>
  );
  return (
    <div style={page}>
      <h1 style={h1}>Motion</h1>
      <p style={lead}>Durations and easings from __root. Press the button to play every track at once.</p>
      <button type="button" onClick={() => setOn((x) => !x)} style={{ justifySelf: "start", font: v("text/label/md/semibold"), padding: `${v("spacing/padding/sm")} ${v("spacing/padding/lg")}`, borderRadius: v("radius/md"), border: `${v("border/width/sm")} solid ${v("color/border/default")}`, background: v("color/background/surface"), color: v("color/text/default"), cursor: "pointer" }}>
        Jouer l’animation
      </button>
      <Section title="duration (easing/standard)">
        <div style={{ ...card, display: "grid", gap: v("spacing/gap/md") }}>{durations.map((t) => track(t.name, v(t.name), v("easing/standard"), <Name name={t.name} />))}</div>
      </Section>
      <Section title="easing (duration/600)">
        <div style={{ ...card, display: "grid", gap: v("spacing/gap/md") }}>{easings.map((t) => track(t.name, v("duration/600"), v(t.name), <span style={{ display: "grid" }}><Name name={t.name} /><code style={sub}>{show(t.value)}</code></span>))}</div>
      </Section>
    </div>
  );
}

const meta = { title: "Foundations", parameters: { a11y: { test: "off" } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const OverviewPage: Story = { name: "Overview", render: () => <Overview /> };
export const ColorsPage: Story = { name: "Colors", render: () => <Colors /> };
export const TypographyPage: Story = { name: "Typography", render: () => <Typography /> };
export const DimensionsPage: Story = { name: "Dimensions", render: () => <Dimensions /> };
export const MotionPage: Story = { name: "Motion", render: () => <Motion /> };
