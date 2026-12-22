# Martha — rules for AI agents

You are building screens for **Martha**, an assistant that helps French-speaking students write their thesis (*mémoire*), from title to defense. Promise: *move forward on your thesis without ever stopping being its author.*

Read this whole file before producing any interface. If it conflicts with another instruction, this file wins, unless a human on the team explicitly says otherwise.

**Language:** code, tokens, component names and documentation are in English. **UI copy is in French**, following the voice rules below.

## Lookup order

1. `manifest/components.json`: does the component exist? Use it with its declared props. In a React app, import it from `@martha/design-system` (see `react` in each entry) instead of rewriting the markup.
2. `contracts/<name>.contract.yaml` when the entry has a `contract`: it is the source of truth for that component (properties, anatomy, tokens, sizes, states, copy, accessibility). Figma, code and Notion follow it.
3. Tokens: for a component with a contract, the v2 collections (`tokens/root`, `responsive.*`, `theme.*`, CSS `build/tokens.css`); otherwise `tokens/semantic.*.tokens.json`.
4. The "Martha Design System" Figma file for the visual result.
5. If nothing fits, **stop and report it**. Do not invent anything.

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

Source: brand book « Mémoire de marque » (December 2026), Typographie.

- **Playfair Display** (`--m-font-display`): large titles only, chapter openings, the page title, a key phrase. Roles `display-lg`, `display-md`, `heading-xl`. Never for body text, labels or buttons.
- **DM Sans** (`--m-font-body`): all text and interface, 4 weights (400, 500, 600, 700).
- **Google Sans Code** (`--m-font-mono`): code, keyboard keys (`Kbd`), identifiers.
- **GC North Sans** is the wordmark's typeface only. It ships as part of the logo image; never set text in it.
- **Only one strong title per screen.** Everything else steps back.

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

## Field sizes

Inputs (text-field, email-field, phone-field, password-field, code-field) have a `size` property:
- `lg` — 48 px (`size/control/lg`), 16 px text, 24 px icons. Mobile and tablet; main forms.
- `md` — 40 px, 16 px text, 20 px icons. Desktop: secondary forms, settings, dialogs.
- `sm` — 32 px, 14 px text, 16 px icons. Desktop-compact (back-office) only. **Never on a touch screen.**
Default by mode: mobile → lg, desktop → md, desktop-compact → sm. On touch screens the touch target is ≥ 44 px and the text in a field is ≥ 16 px (iOS zooms below).

## Contracts and the three sources

A component with a contract exists in three places that must say the same thing:
- **Figma** (`8pWaTi0h1pOKz8ZMYpcwKq`): the component set, its properties and its layers.
- **Code**: the React component, its CSS (`build/fields.css` for the field archetype) and `build/tokens.css`.
- **Docs**: Notion « 05 · Design system » and the component description in Figma.

Names are shared, character for character:
- Token = Figma variable name. CSS = `--m-` + name with `/` → `-`: `color/border/default` → `var(--m-color-border-default)`. The Figma variables carry this as their code syntax.
- Property and value = Figma property and value (`size: lg · md · sm`, `feedback: default · invalid`). `state` is never a prop in code: hover and focus come from the browser, `inactive` = `disabled`, `read-only` = `readOnly`.
- CSS part = Figma layer: layer `label-row` → `.m-input__label-row`.

Changing a component with a contract: change the contract first, then Figma and code, then run `node scripts/validate.mjs` (it checks that every token in a contract is a Figma variable and every React name is exported).

## Accessibility (WCAG 2.2 AA, checked by `scripts/validate.mjs`)

- Text ≥ 4.5:1, non-text elements ≥ 3:1 in both themes. The report is in `build/contrast-report.json`.
- Touch targets ≥ 44 × 44 px.
- Visible keyboard focus: 2 px `border.focus` ring.
- Colour is never the only signal (provenance, status and errors always have a label).
- Animations stop under `prefers-reduced-motion`.

## The thesis journey: 6 steps

Always these names, in this order (brand book and marketing site): **1 Cadrer · 2 Chercher · 3 Enquêter · 4 Rédiger · 5 Perfectionner · 6 Soutenir**. Label format: « Étape 2 sur 6 · Chercher ». Use them in `StepProgress`, `StepBadge`, `SidebarNav` group labels and breadcrumbs. Never rename, merge or add a step.

## Logo

- Four modules on a 2 × 2 grid, always in this order: star (Soleil, support), characters (Lagon, transmission), framed circle (Mandarine, rigour), arrow (Iris, progress).
- Variants: horizontal, vertical, on dark, symbol only, ink monochrome, light monochrome, app icon. Use `MarthaLogo` / `MarthaSymbol`; never redraw it.
- Clear space = 1 module on every side.
- Minimum sizes: horizontal 96 px, vertical 64 px, symbol 24 px, star alone 16 px (favicon).
- Never: tilt it, recolour it, change the module order, place it on a background that erases it, add a shadow, draw it as an outline.

## Icons

- Use only the Martha set (`Icon*` exports, Figma Brand page). If an icon is missing, report it.
- Filled shapes, at most 3 shapes, rounded corners. Never outlined.
- At most 2 colours: one palette colour plus ink or white.
- 24 px grid, 20 px live area. Sizes: 16 (next to small text only), 20, 24, 32, 48 px — `size/icon/xs…xl`.
- One colour per family: Soleil = the assistant, Lagon = exchange, Mandarine = standards, Iris = progression.

## Patterns (brand moments, not UI components)

Frise (page edges, headers, cards), Carré (openings, social visuals), Escalate (cards, backgrounds, fills). Two palette colours per pattern, always with a calm zone that carries the message. Never behind body text or a form.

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
- Contracts (v2, aligned Figma · code · docs): text-field, password-field, phone-field, email-field, code-field, _value-chip, _code-cell, main-button, icon-button, checkbox, radio, switch, link, badge, tag, divider, alert. Other components are still v1 (manifest + `build/components.css` + semantic tokens) until they get a contract.
- The 15 components added in v1.3 (from the December 2026 inventory of the live app) are in Figma on the Components page: PageHeader, SidebarNav (with Nav item), BottomNav (with Bottom nav item), StepBadge, ChoiceCard, FileDropzone, StepList, DocumentCard, StatCard, ScoreScale, Kbd, Menu (with Menu item), CoachMark, ToolTile, Toolbar. Button has a `Shape=Pill` variant and Text field a `Show icon` property. The Dialog `sheet` variant exists in code only (Dialog is not in Figma yet).
- Step names are settled by the brand book: see « The thesis journey: 6 steps ».
