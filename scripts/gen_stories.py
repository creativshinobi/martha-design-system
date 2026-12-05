"""
Generates react/stories/<Component>.stories.tsx from the manifest + the story bodies below.
Docs (description, when to use, content rules, accessibility) come from manifest/components.json,
so the Storybook docs never drift from what agents read.
Run: python3 scripts/gen_stories.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
manifest = json.load(open(os.path.join(ROOT, "manifest/components.json"), encoding="utf-8"))
OUT = os.path.join(ROOT, "react/stories")
os.makedirs(OUT, exist_ok=True)

GROUP = {"action": "Actions", "input": "Fields", "ai": "AI", "commerce": "Credits", "feedback": "Feedback", "overlay": "Overlays",
         "navigation": "Navigation", "progress": "Progress", "display": "Display", "layout": "Layout", "data": "Back-office"}

# name -> (imports, args for Playground or None, extra stories as {name: jsx}, wrapper-free render for playground)
S = {
 "Button": ("Button, IconCredits", {"children": "Continuer mon mémoire", "variant": "primary", "size": "md"}, {
   "Variants": '<div className="sb-row"><Button>Continuer mon mémoire</Button><Button variant="secondary">Voir le plan</Button><Button variant="ghost">Plus tard</Button><Button variant="danger">Supprimer le chapitre</Button></div>',
   "Sizes": '<div className="sb-row"><Button size="sm">Envoyer</Button><Button>Continuer</Button><Button size="lg">Continuer – 3 100 FCFA</Button></div>',
   "States": '<div className="sb-row"><Button icon={<IconCredits size={20} />}>Acheter des crédits</Button><Button loading>Martha cherche…</Button><Button disabled>Indisponible</Button></div>',
 }),
 "IconButton": ("IconButton, IconExport, IconCitation, IconSearch, IconPlan", None, {
   "Toolbar": '<div className="sb-row"><IconButton label="Exporter" icon={<IconExport size={22} />} /><IconButton label="Citer" icon={<IconCitation size={22} />} /><IconButton label="Rechercher" icon={<IconSearch size={22} />} /><IconButton label="Plan" icon={<IconPlan size={22} />} /></div>',
 }),
 "Tag": ("Tag", {"children": "Articles", "pressed": True}, {
   "Filters": '<div className="sb-row"><Tag pressed>Articles</Tag><Tag>Thèses</Tag><Tag>Ouvrages</Tag><Tag>Moins de 5 ans</Tag></div>',
 }),
 "TextField": ("TextField", {"label": "Titre du mémoire", "hint": "Une phrase, 180 caractères max.", "placeholder": "Ex. L’impact du mobile money sur l’épargne des ménages", "maxLength": 180}, {
   "Error": '<div className="sb-stack"><TextField label="Adresse e-mail de ton encadrant" defaultValue="encadrant@univ" error="Il manque la fin de l’adresse. Vérifie-la, par exemple nom@univ-douala.cm." /></div>',
 }),
 "TextArea": ("TextArea", {"label": "Ta problématique", "hint": "Une question, pas une affirmation.", "defaultValue": "En quoi le mobile money modifie-t-il les pratiques d’épargne des ménages urbains au Cameroun ?", "maxLength": 400}, {}),
 "Select": ("Select", {"label": "Norme de citation de ton école", "options": [{"value": "apa", "label": "APA 7"}, {"value": "iso", "label": "ISO 690"}, {"value": "chicago", "label": "Chicago"}]}, {}),
 "Checkbox": ("Checkbox", {"label": "J’ai vérifié mes sources", "defaultChecked": True}, {
   "Group": '<div className="sb-stack"><Checkbox label="J’ai vérifié mes sources" defaultChecked /><Checkbox label="Partager mon plan avec mon encadrant" /></div>',
 }),
 "Radio": ("Radio", None, {
   "Group": '<fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12 }}><legend className="m-field__label" style={{ marginBottom: 8 }}>Ton niveau</legend><Radio name="niveau" label="Licence" /><Radio name="niveau" label="Master" defaultChecked /></fieldset>',
 }),
 "Switch": ("Switch", {"label": "Me rappeler chaque soir à 20 h", "defaultChecked": True}, {}),
 "Badge": ("Badge", {"children": "Source vérifiée", "tone": "success"}, {
   "Tones": '<div className="sb-row"><Badge>Brouillon</Badge><Badge tone="ai">Proposé par Martha</Badge><Badge tone="author">Écrit par toi</Badge><Badge tone="success">Source vérifiée</Badge><Badge tone="warning">À vérifier</Badge><Badge tone="danger">Lien cassé</Badge><Badge tone="info">Nouveau</Badge></div>',
 }),
 "ProvenanceMark": ("ProvenanceMark, Passage", {"source": "ai"}, {
   "AllSources": '<div className="sb-row"><ProvenanceMark source="author" /><ProvenanceMark source="ai" /><ProvenanceMark source="mixed" /></div>',
   "InTheEditor": '<div className="sb-stack"><Passage>Le mobile money s’est imposé dans les villes camerounaises en moins de dix ans.</Passage><Passage source="ai">Tu pourrais appuyer cette affirmation avec les données de la BEAC sur les comptes de monnaie électronique.</Passage></div>',
 }),
 "GeneratingIndicator": ("GeneratingIndicator", {"label": "Martha cherche des articles…"}, {}),
 "ChatMessage": ("ChatMessage, Thread, SourceCard, IconDocument", None, {
   "Conversation": '<Thread style={{ maxWidth: 640 }}><ChatMessage role="student">Je ne sais pas comment commencer ma revue de littérature.</ChatMessage><ChatMessage role="assistant">Commence par regrouper tes sources en trois ou quatre thèmes. Pour chacun, note ce que les auteurs disent, puis là où ils ne sont pas d’accord. C’est ce désaccord qui va justifier ta problématique.</ChatMessage><ChatMessage role="assistant" streaming streamingLabel="Martha prépare un exemple…" /></Thread>',
   "WithSources": '<Thread style={{ maxWidth: 640 }}><ChatMessage role="assistant" sources={<SourceCard title="Mobile money et inclusion financière en Afrique centrale" authors="Ndiaye, A. et Fotso, J." year={2023} publication="Revue d’économie du développement" url="https://example.org/article" status="verified" icon={<IconDocument size={36} />} />}>Voici un article solide pour ta première partie.</ChatMessage></Thread>',
 }),
 "PromptComposer": ("PromptComposer, IconButton, IconDocument", None, {
   "Default": '<div style={{ maxWidth: 560 }}><PromptComposer tools={<IconButton label="Joindre un document" icon={<IconDocument size={22} />} />} /></div>',
   "PaidRequest": '<div style={{ maxWidth: 560 }}><PromptComposer cost="500 FCFA" submitLabel="Lancer" /></div>',
 }),
 "SourceCard": ("SourceCard, IconDocument", None, {
   "Statuses": '<div className="sb-stack"><SourceCard title="Mobile money et inclusion financière en Afrique centrale" authors="Ndiaye, A. et Fotso, J." year={2023} publication="Revue d’économie du développement" url="https://example.org/article" status="verified" icon={<IconDocument size={36} />} /><SourceCard title="Épargne informelle et tontines à Douala" authors="Mbarga, P." year={2019} publication="Cahiers africains" url="https://example.org/tontines" status="unreachable" icon={<IconDocument size={36} />} /></div>',
 }),
 "CostSummary": ("CostSummary, Dialog, Button", {"cost": 3100, "balanceAfter": 9300}, {
   "InADialog": '<Dialog title="Lancer la recherche de sources ?" actions={<><Button variant="ghost">Annuler</Button><Button>Lancer – 3 100 FCFA</Button></>}><CostSummary cost={3100} balanceAfter={9300} failurePolicy="Si la recherche échoue, tes crédits ne sont pas débités." /></Dialog>',
 }),
 "CreditBalance": ("CreditBalance, IconCredits", None, {
   "Default": '<CreditBalance amount={12400} icon={<IconCredits size={28} />} />',
 }),
 "Card": ("Card, IconPlan, IconDefense", None, {
   "Default": '<div className="sb-row" style={{ alignItems: "stretch" }}><Card style={{ width: 300 }} icon={<IconPlan size={36} />} title="Ton plan"><p className="m-body-sm" style={{ color: "var(--m-color-text-secondary)" }}>3 parties, 8 sous-parties. Modifié hier.</p></Card><Card style={{ width: 300 }} interactive icon={<IconDefense size={36} />} title="Préparer ta soutenance"><p className="m-body-sm" style={{ color: "var(--m-color-text-secondary)" }}>Entraîne-toi avec les questions du jury.</p></Card></div>',
 }),
 "Alert": ("Alert", {"tone": "danger", "title": "La recherche n’a pas abouti.", "children": "Tes crédits n’ont pas été débités. Réessaie dans un instant."}, {
   "Tones": '<div className="sb-stack"><Alert title="Ton encadrant a commenté ton plan.">Ouvre le chapitre 2 pour voir ses remarques.</Alert><Alert tone="success" title="Chapitre 1 enregistré.">Tu peux passer à la revue de littérature.</Alert><Alert tone="warning" title="2 sources n’ont pas de lien.">Ajoute-les ou retire-les avant d’exporter.</Alert><Alert tone="danger" title="La recherche n’a pas abouti.">Tes crédits n’ont pas été débités. Réessaie dans un instant.</Alert></div>',
 }),
 "Toast": ("Toast", {"message": "Plan enregistré.", "actionLabel": "Annuler"}, {}),
 "Dialog": ("Dialog, Button", None, {
   "Destructive": '<Dialog title="Supprimer le chapitre 3 ?" actions={<><Button variant="secondary">Garder</Button><Button variant="danger">Supprimer</Button></>}><p className="m-body-md">Le texte et ses 4 sources seront supprimés. Tu ne pourras pas les récupérer.</p></Dialog>',
 }),
 "Tabs": ("Tabs, useState", None, {
   "Default": '<TabsDemo />',
 }),
 "Tooltip": ("Tooltip", {"children": "Exporter en Word ou en PDF"}, {}),
 "ProgressBar": ("ProgressBar", {"value": 40, "label": "Rédaction"}, {}),
 "StepProgress": ("StepProgress", {"current": 1}, {
   "Journey": '<div className="sb-stack"><StepProgress current={0} /><StepProgress current={3} /><StepProgress current={5} /></div>',
 }),
 "Avatar": ("Avatar", None, {
   "All": '<div className="sb-row"><Avatar size="sm" initials="AK" label="Aminata K." /><Avatar initials="AK" label="Aminata K." /><Avatar size="lg" initials="AK" label="Aminata K." /><Avatar kind="martha" /><Avatar kind="martha" size="lg" /></div>',
 }),
 "EmptyState": ("EmptyState, Button, IconSearch", None, {
   "NoSources": '<EmptyState icon={<IconSearch size={72} />} title="Pas encore de sources" text="Lance une recherche à partir de ta problématique. Martha te propose des articles que tu pourras vérifier." action={<Button>Chercher des sources</Button>} />',
 }),
 "Skeleton": ("Skeleton", None, {
   "Lines": '<div className="sb-stack"><Skeleton height={20} width="55%" /><Skeleton height={14} /><Skeleton height={14} width="85%" /></div>',
 }),
 "DataTable": ("DataTable, Badge", None, {
   "Students": '<div data-density="compact" style={{ maxWidth: 720 }}><DataTable rowKey={(r) => r.id} selected={["2"]} columns={[{ key: "name", header: "Étudiant" }, { key: "school", header: "École" }, { key: "step", header: "Étape", render: (r) => <Badge tone={r.step === "Soutenir" ? "success" : "info"}>{r.step}</Badge> }, { key: "credits", header: "Crédits", numeric: true }]} rows={[{ id: "1", name: "Aminata K.", school: "Université de Douala", step: "Rédiger", credits: "12 400 FCFA" }, { id: "2", name: "Junior M.", school: "ESSEC Douala", step: "Chercher", credits: "3 100 FCFA" }, { id: "3", name: "Ibrahim D.", school: "UCAD Dakar", step: "Soutenir", credits: "0 FCFA" }]} /></div>',
 }),
}

def md(c):
    L = [c.get("purpose", "")]
    if c.get("whenToUse"): L += ["", "**When to use**", ""] + [f"- {x}" for x in c["whenToUse"]]
    if c.get("whenNotToUse"): L += ["", "**When not to use**", ""] + [f"- {x}" for x in c["whenNotToUse"]]
    if c.get("content"): L += ["", "**UI copy (French)**", ""] + [f"- {x}" for x in c["content"]]
    if c.get("a11y"): L += ["", "**Accessibility**", ""] + [f"- {x}" for x in c["a11y"]]
    L += ["", f"CSS: `{c['class']}` · Figma: {c['figma']}"]
    return "\n".join(L)

made = []
for c in manifest["components"]:
    n = c["name"]
    imports, args, extra = S[n]
    names = [x.strip() for x in imports.split(",")]
    react_hooks = [x for x in names if x == "useState"]
    lib = [x for x in names if x != "useState"]
    lines = ["// Generated by scripts/gen_stories.py — edit the script, not this file.",
             'import type { Meta, StoryObj } from "@storybook/react";']
    if react_hooks: lines.append(f'import {{ {", ".join(react_hooks)} }} from "react";')
    lines.append(f'import {{ {", ".join(lib)} }} from "../index";')
    lines.append("")
    if n == "Tabs":
        lines += ['function TabsDemo() {', '  const [v, setV] = useState("plan");',
                  '  return <Tabs label="Ton mémoire" value={v} onChange={setV} items={[{ value: "sujet", label: "Sujet" }, { value: "plan", label: "Plan" }, { value: "redaction", label: "Rédaction" }, { value: "sources", label: "Sources" }]} />;', '}', ""]
    lines += ["const meta = {",
              f'  title: "{GROUP[c["category"]]}/{n}",',
              f"  component: {n},",
              '  tags: ["autodocs"],',
              f"  parameters: {{ docs: {{ description: {{ component: {json.dumps(md(c), ensure_ascii=False)} }} }} }},",
              f"}} satisfies Meta<typeof {n}>;", "", "export default meta;", f"type Story = StoryObj<typeof meta>;", ""]
    if args is not None:
        lines.append(f"export const Playground: Story = {{ args: {json.dumps(args, ensure_ascii=False)} }};")
    for sname, body in extra.items():
        argdef = " args: {} as never,"
        lines.append(f"export const {sname}: Story = {{{argdef} render: () => ({body}) }};")
    open(os.path.join(OUT, f"{n}.stories.tsx"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    made.append(n)
print(f"{len(made)} story files")
