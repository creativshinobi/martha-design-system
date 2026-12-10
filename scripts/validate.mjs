#!/usr/bin/env node
// Martha DS — guardrail. No dependencies. Usage: node scripts/validate.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const json = (p) => JSON.parse(read(p));
const errors = [];
const fail = (where, msg) => errors.push(`✗ ${where} — ${msg}`);

// 1. Token index (DTCG paths) ------------------------------------------
const index = new Map();      // key = file::path
const resolvable = new Set(); // paths visible to aliases
function walk(node, path, file) {
  if (node && typeof node === "object" && "$value" in node) { index.set(`${file}::${path.join(".")}`, { file, path: path.join("."), node }); resolvable.add(path.join(".")); return; }
  for (const [k, v] of Object.entries(node || {})) if (!k.startsWith("$") && typeof v === "object") walk(v, [...path, k], file);
}
const tokenFiles = readdirSync(join(ROOT, "tokens")).filter((f) => f.endsWith(".tokens.json"));
for (const f of tokenFiles) walk(json(`tokens/${f}`), [], f);

// 2. Resolved aliases ----------------------------------------------------------
const aliasRe = /^\{([^}]+)\}$/;
for (const { file, path, node } of index.values()) {
  const vals = typeof node.$value === "object" && !Array.isArray(node.$value) ? Object.values(node.$value) : [node.$value];
  for (const v of vals) {
    const m = typeof v === "string" && v.match(aliasRe);
    if (m && !resolvable.has(m[1])) fail(`${file} › ${path}`, `alias not found {${m[1]}}`);
  }
  if (file.startsWith("semantic") && typeof node.$value === "string" && !aliasRe.test(node.$value))
    fail(`${file} › ${path}`, "a semantic token must be an alias to a primitive");
  if (file.startsWith("semantic") && !node.$description) fail(`${file} › ${path}`, "missing description (agents need it)");
}
// Both themes declare exactly the same roles
const roles = (f) => [...index.values()].filter((t) => t.file === f).map((t) => t.path).sort().join("|");
if (roles("semantic.light.tokens.json") !== roles("semantic.dark.tokens.json")) fail("themes", "light and dark do not declare the same roles");

// 3. Component CSS ----------------------------------------------------------
const tokensCss = read("build/martha.css");
const defined = new Set([...tokensCss.matchAll(/(--m-[\w-]+)\s*:/g)].map((m) => m[1]));
const css = read("build/components.css");
// Strip multi-line comments while keeping line numbers
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.includes("allow-hard-stop") ? "/*allow-hard-stop*/" : c.replace(/[^\n]/g, " "));
cssNoComments.split("\n").forEach((line, i) => {
  const where = `components.css:${i + 1}`;
  const code = line.replace(/\/\*.*?\*\//g, "");
  if (/#[0-9a-fA-F]{3,8}\b/.test(code)) fail(where, "raw hex colour");
  if (/\b(rgb|rgba|hsl|hsla)\(/.test(code)) fail(where, "raw rgb/hsl colour");
  if (/gradient\(/.test(code) && !line.includes("allow-hard-stop")) fail(where, "gradient forbidden by the brandbook");
  if (/--m-color-(sun|lagoon|tangerine|iris|ink|cotton|white|red)-/.test(code)) fail(where, "primitive used directly in a component");
  for (const m of code.matchAll(/var\((--m-[\w-]+)/g)) if (!defined.has(m[1])) fail(where, `undefined variable ${m[1]}`);
});

// 4. Contrast -----------------------------------------------------------------
for (const r of json("build/contrast-report.json"))
  if (!r.pass) fail(`contrast ${r.theme}`, `${r.fg} sur ${r.bg} = ${r.ratio}:1 (min ${r.min})`);

// 5. Manifest -----------------------------------------------------------------
const manifest = json("manifest/components.json");
const names = new Set();
for (const c of manifest.components) {
  for (const k of ["name", "category", "class", "example", "figma"]) if (!c[k]) fail(`manifest › ${c.name ?? "?"}`, `missing field "${k}"`);
  if (names.has(c.name)) fail(`manifest › ${c.name}`, "duplicate name"); names.add(c.name);
  const cls = (c.class.match(/m-[\w-]+/) || [])[0];
  if (cls && !css.includes(`.${cls}`)) fail(`manifest › ${c.name}`, `class .${cls} missing from components.css`);
  for (const p of c.props || []) if (p.type === "enum" && p.default && !p.values.includes(p.default)) fail(`manifest › ${c.name}.${p.name}`, "default not among allowed values");
}

// 6. React package: every manifest component is exported and has a story -----
const reactIndex = read("react/index.ts");
const exported = new Set([...reactIndex.matchAll(/export \{([^}]+)\}/g)].flatMap((m) => m[1].split(",").map((x) => x.trim())));
for (const c of manifest.components) {
  if (!exported.has(c.name)) fail(`react › ${c.name}`, "not exported from react/index.ts");
  let story = "";
  try { story = read(`react/stories/${c.name}.stories.tsx`); } catch { fail(`react › ${c.name}`, "missing react/stories/" + c.name + ".stories.tsx (run scripts/gen_stories.py)"); }
  if (story && !story.includes(`component: ${c.name},`)) fail(`react › ${c.name}`, "story does not document this component");
}
// React components must not carry raw colours either
for (const f of readdirSync(join(ROOT, "react/components"))) {
  read(`react/components/${f}`).split("\n").forEach((line, i) => {
    if (/#[0-9a-fA-F]{3,8}\b|\brgba?\(/.test(line)) fail(`react/components/${f}:${i + 1}`, "raw colour in a React component");
  });
}

// Report ---------------------------------------------------------------------
if (errors.length) { console.error(errors.join("\n")); console.error(`\n${errors.length} problem(s).`); process.exit(1); }
console.log(`✓ ${index.size} tokens, ${manifest.components.length} components (CSS + React + stories), ${defined.size} CSS variables — all compliant.`);
