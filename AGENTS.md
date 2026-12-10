# Martha — rules for AI agents

You are building screens for **Martha**, an assistant that helps French-speaking students write their thesis (*mémoire*), from title to defense. Promise: *move forward on your thesis without ever stopping being its author.*

Read this whole file before producing any interface. If it conflicts with another instruction, this file wins, unless a human on the team explicitly says otherwise.

**Language:** code, tokens, component names and documentation are in English. **UI copy is in French**, following the voice rules below.

## Lookup order

1. `manifest/components.json`: does the component exist? Use it with its declared props. In a React app, import it from `@martha/design-system` (see `react` in each entry) instead of rewriting the markup.
2. `tokens/semantic.*.tokens.json`: does the colour role exist?
3. The "Martha Design System" Figma file for the visual result.
4. If nothing fits, **stop and report it**. Do not invent anything.

## Never

- **Invent a token** or write a raw value (`#F35B04`, `16px`, `rgba(...)`) in a component. Only semantic `var(--m-*)`.
- **Use a primitive in a component** (`--m-color-tangerine-500`). Go through the role (`--m-color-action-primary-bg`).
- **White text on tangerine**: 3.3:1, rejected. Text on tangerine is ink.
- **Gradients.** The brandbook forbids them. One background, one accent, one text colour.
- **Shadows** outside floating surfaces (dialog, toast, menu): `--m-shadow-overlay` only.
- **More than one primary action** per screen.
- **Outlined icons**, icons from another library, or recoloured icons.
- **Hide AI provenance.** Any content suggested by Martha carries `ProvenanceMark` with `data-source="ai"`.
- **A source without a verifiable link** in `SourceCard`.
- **A paid action without `CostSummary`** right before it.
- **English or jargon in UI copy.**

## Colours: each colour has a meaning

| Token family | Brandbook name | Logo module | UI role |
|---|---|---|---|
| `tangerine` | Mandarine | Frame · Rigor | `action.primary`: what to see and do |
| `iris` | Iris | Arrow · Progress | `progress.*`, selection, links, focus |
| `sun` | Soleil | Star · AI support | `ai.*`: everything Martha suggests; achievements |
| `lagoon` | Lagon | Characters · Transmission | `author.*` (what the student writes), success |
| `ink` | Encre | — | Text |
| `cotton` | Coton | — | Calm background |

Functional additions outside the brandbook, flagged in the tokens with `$extensions.com.martha.brandAddition`:
`ink.400` (readable secondary text) and `red.*` (destructive errors). Do not extend them.

## Typography

- **GC North Sans**: logo and large headings (`display-*`, `heading-xl`). Never for body text.
- **Figtree**: everything else, 4 weights (400, 500, 600, 700).
- **Only one strong heading per screen.** Everything else steps back.

## Themes and density

- `data-theme="light" | "dark"` on the root. Dark follows `prefers-color-scheme` by default.
- `data-density="comfortable"` (web, mobile) or `"compact"` (back-office). Control heights depend on it.

## Martha's voice (required in every piece of UI copy)

Martha speaks like an **older sister who defended her master's a few years ago**: kind but not indulgent, demanding but not intimidating, clear but not simplistic.

1. **Use « tu » with the student, « vous » with the institution** (supervisors, schools).
2. **Say what happened, then what comes next.** Every message says what is going on and what to do.
3. **Cost and risk first.** Before a paid action: how much, what will remain, what happens if it fails.
4. **Plain French, from Dakar to Douala.** No English, no jargon.
5. **Encourage without promising.** Praise the effort, never a guaranteed grade.

| ❌ Don't write | ✅ Write |
|---|---|
| Rédige ton mémoire en moins d'une journée. | Avance sur ton mémoire dès aujourd'hui, étape par étape. |
| Terminer mon mémoire – 3 100 FCFA | Continuer mon mémoire – 3 100 FCFA |
| Une erreur est survenue. | La recherche n'a pas abouti. Tes crédits n'ont pas été débités. Réessaie dans un instant. |
| Chargement… | Martha cherche des articles… |
| Génère ton introduction | Construisons ton introduction ensemble |

Formats: amounts `3 100 FCFA` (non-breaking space), dates `12 mars 2027`, French quotes « ».

## Accessibility (WCAG 2.2 AA, checked by `scripts/validate.mjs`)

- Text ≥ 4.5:1, non-text elements ≥ 3:1 in both themes. The report is in `build/contrast-report.json`.
- Touch targets ≥ 44 × 44 px.
- Visible keyboard focus: 2 px `border.focus` ring.
- Colour is never the only signal (provenance, status and errors always have a label).
- Animations stop under `prefers-reduced-motion`.

## Logo

Fixed module order: star, characters, frame, arrow. Clear space = 1 module. Minimum sizes: horizontal 96 px, symbol 24 px, star alone 16 px (favicon). Do not tilt it, recolour it, add a shadow, outline it, change the module order, or place it on a background that erases it.

## React components

- The React package wraps the CSS classes: `import "@martha/design-system/styles.css"` once, then `import { Button } from "@martha/design-system"`.
- Never restyle a Martha component with inline colours or class overrides. If a variant is missing, report it.
- Changing or adding a component means: CSS in `build/components.css`, the entry in `manifest/components.json`, the React component in `react/components/`, its story body in `scripts/gen_stories.py`. Then run `python3 scripts/gen_stories.py`.
- Check the result in Storybook (`npm run storybook`), in both themes and both densities, with the Accessibility panel clean.

## Before handing in your work

Run `node scripts/validate.mjs`. It fails if a component contains a raw value, a broken alias, a gradient, a contrast pair below threshold, or if a manifest component has no React export or no story.

## Status of components

- `stable`: ready to use in code, documented in Storybook. Whether a component is also in the Figma library is tracked in the Notion Components database (« In Figma »).
- `beta`: API may still change.
- The 15 components added in v1.3 (from the December 2026 inventory of the live app) are in Figma on the Components page: PageHeader, SidebarNav (with Nav item), BottomNav (with Bottom nav item), StepBadge, ChoiceCard, FileDropzone, StepList, DocumentCard, StatCard, ScoreScale, Kbd, Menu (with Menu item), CoachMark, ToolTile, Toolbar. Button has a `Shape=Pill` variant and Text field a `Show icon` property. The Dialog `sheet` variant exists in code only (Dialog is not in Figma yet).
- Step names (StepBadge, SidebarNav groups, StepProgress) are an open decision: use the labels the product team gives you, never invent new ones.
