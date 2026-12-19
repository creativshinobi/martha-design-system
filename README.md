# Martha Design System

The design system for the Martha redesign (web, mobile, back-office), readable by humans **and** AI agents.

Brand source: *Brandbook v4 — Récit* (Kage · Adonis Simo, November 2026).

Code, tokens, component names and docs are in English. UI copy stays in French: see the voice rules in `AGENTS.md`.

**Documentation:** [Notion — 05 · Design system](https://app.notion.com/p/40c03fa6c7b4811b8cc3c84b7cef29eb) · **Figma:** [Martha Design System](https://www.figma.com/design/8pWaTi0h1pOKz8ZMYpcwKq)

## Contents

```
tokens/                    Tokens in DTCG 2025.10 format (W3C Design Tokens Community Group)
  primitives.tokens.json     Brandbook palette, spacing, radii, fonts, durations
  typography.tokens.json     13 typographic roles
  semantic.light.tokens.json Colour roles, light theme (aliases to primitives)
  semantic.dark.tokens.json  Same roles, dark theme
  density.*.tokens.json      Comfortable (web, mobile) / compact (back-office)
build/
  martha.css                 Generated CSS variables (themes and densities included)
  components.css             44 reference components, with no raw values
  contrast-report.json       46 pairs checked against WCAG AA, light and dark
manifest/components.json   Machine-readable spec of each component: props, tokens, a11y, copy rules
AGENTS.md                  Rules for agents: prohibitions, Martha's voice, logo
assets/                    Logo, symbols, 12 icons, 3 patterns (SVGs exported from Figma)
scripts/build.py           Single source → regenerates tokens, CSS and contrast report
scripts/validate.mjs       Guardrail: broken aliases, raw values, gradients, contrast, React exports, stories
scripts/gen_stories.py     Generates the Storybook stories from the manifest
react/                     React + TypeScript components, icons, stories, docs pages
mcp/server.mjs             Dependency-free MCP server for Claude Code, Cursor, Codex…
```

## Token architecture

**Primitive → Semantic → Component.** Components only read semantic roles. Switching theme or density means changing an attribute on the root (`data-theme`, `data-density`), never a component.

Primitive families use English names for the brandbook colours: `sun` (Soleil), `lagoon` (Lagon), `tangerine` (Mandarine), `iris` (Iris), `ink` (Encre), `cotton` (Coton). Each keeps the meaning the logo gives it: tangerine (frame) = action, iris (arrow) = progress, sun (star) = AI, lagoon (characters) = the author and mutual help.

## Usage in a React app

```bash
npm install github:creativshinobi/martha-design-system
```

```tsx
import "@martha/design-system/styles.css";
import { Button, CostSummary, ChatMessage } from "@martha/design-system";
// on <html>: data-theme="light" | "dark", data-density="comfortable" | "compact"
```

Load the three brand fonts once (Google Fonts) in the app's HTML head:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Playfair+Display:wght@400;600;700&family=Google+Sans+Code:wght@400;500&display=swap" rel="stylesheet">
```

## Storybook (free)

```bash
npm install
npm run storybook        # http://localhost:6006
npm run build-storybook  # static site in storybook-static/
```

Every component has a story with all its states, a Theme and a Density switch in the toolbar, and automatic accessibility checks (axe). Stories are generated from the manifest by `scripts/gen_stories.py`, so docs, stories and agents never drift.

**Published Storybook:** https://creativshinobi.github.io/martha-design-system/ — rebuilt on every push to `main` or `tokens-v2` by `.github/workflows/storybook-pages.yml` (GitHub Pages, source « GitHub Actions »).

Alternative with a preview per pull request: connect the repository to Netlify (free plan, private repos OK). `netlify.toml` already holds the build settings. Cloudflare Pages works too: build command from `netlify.toml`, output `storybook-static`.

## Usage without React

```html
<link rel="stylesheet" href="build/martha.css">
<link rel="stylesheet" href="build/components.css">
<body class="m-root" data-theme="light" data-density="comfortable">
  <button class="m-btn">Continuer mon mémoire</button>
</body>
```

To change a value, edit `scripts/build.py`, then run

```
python3 scripts/build.py && node scripts/validate.mjs
```

Then mirror the change in the Figma variables so both stay aligned.

The DTCG tokens import as-is into Style Dictionary, Tokens Studio or Terrazzo to generate Flutter, Swift, Kotlin or Tailwind.

## Connecting agents

```
claude mcp add martha-ds -- node /path/to/martha-ds/mcp/server.mjs
```

Tools exposed: `list_components`, `get_component`, `get_tokens`, `check_contrast`, `get_rules`. A component that does not exist returns an explicit refusal instead of an invention.

## Open decisions

- **Additions outside the brandbook**: `ink.400` (#5E5E5E; grey 300 fails AA as text) and a `red` family for destructive errors. Marked `brandAddition` in the tokens.
- **Labels of the 6 steps** (Sujet, Chercher, Plan, Rédiger, Relire, Soutenir): only « Chercher » comes from the brandbook, the rest are a proposal.
