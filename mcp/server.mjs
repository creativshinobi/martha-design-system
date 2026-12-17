#!/usr/bin/env node
// Martha DS — MCP server (stdio, JSON-RPC 2.0, no dependencies).
// Gives agents (Claude Code, Cursor, Codex…) machine-readable access to the design system.
//   claude mcp add martha-ds -- node /chemin/vers/martha-ds/mcp/server.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const json = (p) => JSON.parse(read(p));

const manifest = json("manifest/components.json");
const themes = { light: json("tokens/semantic.light.tokens.json"), dark: json("tokens/semantic.dark.tokens.json") };
const primitives = json("tokens/primitives.tokens.json");

function flatten(node, path = [], out = {}) {
  if (node && typeof node === "object" && "$value" in node) { out[path.join(".")] = { value: node.$value, description: node.$description }; return out; }
  for (const [k, v] of Object.entries(node || {})) if (!k.startsWith("$") && typeof v === "object") flatten(v, [...path, k], out);
  return out;
}
const flatPrim = flatten(primitives);
function resolveHex(v) {
  if (v && typeof v === "object" && v.hex) return v.alpha != null && v.alpha < 1 ? `${v.hex} @ ${Math.round(v.alpha * 100)} %` : v.hex;
  const m = typeof v === "string" && v.match(/^\{(.+)\}$/);
  return m && flatPrim[m[1]] ? resolveHex(flatPrim[m[1]].value) : v;
}
const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const TOOLS = [
  { name: "list_components", description: "Lists the Martha design system components with their category and purpose. Call before building any interface.",
    inputSchema: { type: "object", properties: { category: { type: "string", description: "Filter: action, input, ai, feedback, progress, commerce, layout, overlay, navigation, data, display" } } } },
  { name: "get_component", description: "Returns a component's full spec: props, allowed values, tokens, accessibility, content rules, HTML example.",
    inputSchema: { type: "object", properties: { name: { type: "string" } }, required: ["name"] } },
  { name: "get_tokens", description: "Returns the semantic tokens (role, resolved value, description) for a theme. Never use a value outside this list.",
    inputSchema: { type: "object", properties: { theme: { type: "string", enum: ["light", "dark"], default: "light" }, prefix: { type: "string", description: "E.g. \"action\", \"ai\", \"feedback.danger\"" } } } },
  { name: "check_contrast", description: "Computes the WCAG contrast ratio between two hex colours and says whether AA is met.",
    inputSchema: { type: "object", properties: { fg: { type: "string" }, bg: { type: "string" }, largeText: { type: "boolean", default: false } }, required: ["fg", "bg"] } },
  { name: "get_contract", description: "Returns a component contract (YAML): the source of truth shared by Figma, code and docs — properties with the Figma names, anatomy with the Figma layer names, tokens with the Figma variable names, sizes, states, French copy, accessibility. Read it before using or changing a component that has one.",
    inputSchema: { type: "object", properties: { name: { type: "string", description: "Contract name (text-field, password-field…) or React name (TextField…). Empty: list the contracts." } } } },
  { name: "get_rules", description: "Returns the agent rules (prohibitions, Martha's voice, accessibility, logo). Read before writing any UI copy.",
    inputSchema: { type: "object", properties: {} } },
];

function call(name, args = {}) {
  switch (name) {
    case "list_components":
      return manifest.components.filter((c) => !args.category || c.category === args.category)
        .map((c) => `${c.name} [${c.category}] — ${c.purpose ?? ""}`).join("\n");
    case "get_component": {
      const c = manifest.components.find((x) => x.name.toLowerCase() === String(args.name).toLowerCase());
      if (!c) return `Component "${args.name}" does not exist. Do not create a new one: report the need to the design team. Available: ${manifest.components.map((x) => x.name).join(", ")}`;
      return JSON.stringify(c, null, 2);
    }
    case "get_tokens": {
      const flat = flatten(themes[args.theme || "light"].color, ["color"]);
      return Object.entries(flat).filter(([k]) => !args.prefix || k.startsWith("color." + args.prefix))
        .map(([k, t]) => `--m-${k.replace(/\./g, "-")}  ${resolveHex(t.value)}  · ${t.description}`).join("\n");
    }
    case "check_contrast": {
      const [a, b] = [lum(args.fg), lum(args.bg)].sort((x, y) => y - x);
      const r = (a + 0.05) / (b + 0.05), min = args.largeText ? 3 : 4.5;
      return `${r.toFixed(2)}:1 — ${r >= min ? "passes" : "FAILS"} AA (minimum ${min}:1)`;
    }
    case "get_contract": {
      const files = readdirSync(join(ROOT, "contracts")).filter((f) => f.endsWith(".contract.yaml"));
      if (!args.name) return "Contracts: " + files.map((f) => f.replace(".contract.yaml", "")).join(", ");
      const byReact = manifest.components.find((c) => c.name.toLowerCase() === String(args.name).toLowerCase() && c.contract);
      const file = byReact ? byReact.contract.replace("contracts/", "") : `${String(args.name).toLowerCase()}.contract.yaml`;
      if (!files.includes(file)) return `No contract for "${args.name}". Available: ${files.map((f) => f.replace(".contract.yaml", "")).join(", ")}`;
      return read(`contracts/${file}`);
    }
    case "get_rules": return read("AGENTS.md");
    default: throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32601 });
  }
}

const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let req; try { req = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "Invalid JSON" } }); }
  const { id, method, params } = req;
  try {
    if (method === "initialize") return send({ id, result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "martha-ds", version: manifest.version } } });
    if (method === "notifications/initialized" || id === undefined) return;
    if (method === "ping") return send({ id, result: {} });
    if (method === "tools/list") return send({ id, result: { tools: TOOLS } });
    if (method === "tools/call") return send({ id, result: { content: [{ type: "text", text: call(params.name, params.arguments) }] } });
    send({ id, error: { code: -32601, message: `Unknown method: ${method}` } });
  } catch (e) { send({ id, error: { code: e.code ?? -32603, message: e.message } }); }
});
