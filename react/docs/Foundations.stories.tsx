import type { Meta, StoryObj } from "@storybook/react";
import light from "../../tokens/semantic.light.tokens.json";
import primitives from "../../tokens/primitives.tokens.json";
import typography from "../../tokens/typography.tokens.json";

type Node = { [k: string]: unknown };

function flatten(node: Node, path: string[] = [], out: { path: string; node: Node }[] = []) {
  if (node && typeof node === "object" && "$value" in node) {
    out.push({ path: path.join("."), node });
    return out;
  }
  for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith("$") && v && typeof v === "object") flatten(v as Node, [...path, k], out);
  return out;
}

const cssVar = (p: string) => `--m-${p.replace(/\./g, "-")}`;

function Swatch({ name, desc }: { name: string; desc?: string }) {
  return (
    <div style={{ display: "grid", gap: 6, width: 160 }}>
      <div style={{ height: 48, borderRadius: "var(--m-radius-sm)", background: `var(${cssVar(name)})`, border: "1px solid var(--m-color-border-subtle)" }} />
      <code className="m-caption" style={{ color: "var(--m-color-text-primary)" }}>{name}</code>
      {desc ? <span className="m-caption">{desc}</span> : null}
    </div>
  );
}

function Colors() {
  const prims = flatten((primitives as Node).color as Node, ["color"]);
  const roles = flatten((light as Node).color as Node, ["color"]);
  const families = [...new Set(prims.map((p) => p.path.split(".")[1]))];
  return (
    <div className="sb-stack" style={{ maxWidth: "none" }}>
      <h1 className="m-heading-xl">Colors</h1>
      <p className="m-body-md" style={{ color: "var(--m-color-text-secondary)", maxWidth: 640 }}>
        Components read semantic roles only. Primitives come from the brandbook: sun (Soleil), lagoon (Lagon), tangerine (Mandarine), iris, ink (Encre), cotton (Coton). Switch the theme in the toolbar to see dark values.
      </p>
      <h2 className="m-heading-lg">Semantic roles</h2>
      <div className="sb-row" style={{ alignItems: "flex-start" }}>
        {roles.map((r) => <Swatch key={r.path} name={r.path} desc={r.node.$description as string} />)}
      </div>
      <h2 className="m-heading-lg">Primitives</h2>
      {families.map((f) => (
        <div key={f} className="sb-row" style={{ alignItems: "flex-start" }}>
          {prims.filter((p) => p.path.split(".")[1] === f).map((p) => <Swatch key={p.path} name={p.path} />)}
        </div>
      ))}
    </div>
  );
}

const samples: Record<string, string> = {
  "display-lg": "Ton mémoire, ta voix.", "display-md": "Avance sur ton mémoire.", "heading-xl": "Trouve tes sources",
  "heading-lg": "Chapitre 2 · Revue de littérature", "heading-md": "Ta problématique", "heading-sm": "Sources vérifiées",
  "body-lg": "Martha te propose des articles sérieux, avec un lien pour chacun.", "body-md": "Tu peux les vérifier et les montrer à ton encadrant.",
  "body-sm": "Dernière modification il y a 3 minutes.", "label-md": "Continuer mon mémoire", "label-sm": "Source vérifiée",
  caption: "Proposé par Martha", overline: "Étape 2 sur 6",
};

function Typography() {
  const styles = Object.keys((typography as Node).typography as Node).filter((k) => !k.startsWith("$"));
  return (
    <div className="sb-stack" style={{ maxWidth: 900 }}>
      <h1 className="m-heading-xl">Typography</h1>
      <p className="m-body-md" style={{ color: "var(--m-color-text-secondary)" }}>
        Playfair Display for large titles (display-*, heading-xl): one strong title per screen. DM Sans for text and interface. Google Sans Code for code and keys. GC North Sans is reserved for the wordmark, which ships as an image.
      </p>
      {styles.map((s) => (
        <div key={s} style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 24, alignItems: "baseline", borderTop: "1px solid var(--m-color-border-subtle)", paddingTop: 12 }}>
          <code className="m-caption">{s}</code>
          <span style={{ font: `var(--m-type-${s})`, letterSpacing: `var(--m-type-${s}-tracking)`, textTransform: s === "overline" ? "uppercase" : undefined, color: "var(--m-color-text-primary)" }}>{samples[s] ?? s}</span>
        </div>
      ))}
    </div>
  );
}

const meta = { title: "Foundations", parameters: { a11y: { test: "off" } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const ColorsPage: Story = { name: "Colors", render: () => <Colors /> };
export const TypographyPage: Story = { name: "Typography", render: () => <Typography /> };
