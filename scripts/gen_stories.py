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
 "MainButton": ("MainButton, UiIconArrowRight, UiIconFlag, UiIconDownload, UiIconFile, UiIconSparkle, UiIconTrash, UiIconSend, UiIconBook, UiIconPlus, UiIconEdit", {"children": "Continuer mon mémoire", "kind": "main"}, {
   "Kinds": '<div className="sb-row"><MainButton iconEnd={<UiIconArrowRight />}>Continuer mon mémoire</MainButton><MainButton kind="inverted" iconStart={<UiIconSparkle />}>Suggestions de Martha</MainButton><MainButton kind="neutral">Enregistrer le brouillon</MainButton><MainButton kind="ghost">Plus tard</MainButton><MainButton kind="destructive" iconStart={<UiIconTrash />}>Supprimer le chapitre</MainButton></div>',
   "Sizes": '<div className="sb-row"><MainButton size="lg" iconEnd={<UiIconArrowRight />}>Continuer (lg · mobile)</MainButton><MainButton size="md" iconEnd={<UiIconArrowRight />}>Continuer (md · desktop)</MainButton><MainButton size="sm" iconEnd={<UiIconArrowRight />}>Continuer (sm · compact)</MainButton></div>',
   "States": '<div className="sb-stack"><div className="sb-row"><MainButton iconEnd={<UiIconArrowRight />}>Survole-moi</MainButton><MainButton loading>Continuer mon mémoire</MainButton><MainButton disabled iconEnd={<UiIconArrowRight />}>Continuer mon mémoire</MainButton></div><div className="sb-row"><MainButton kind="ghost" loading>Plus tard</MainButton><MainButton kind="neutral" disabled>Enregistrer le brouillon</MainButton><MainButton kind="destructive" loading iconStart={<UiIconTrash />}>Supprimer le chapitre</MainButton></div></div>',
   "Icons": '<div className="sb-stack"><div className="sb-row"><MainButton iconEnd={<UiIconArrowRight />}>Continuer mon mémoire</MainButton><MainButton kind="neutral" iconEnd={<UiIconDownload />}>Télécharger le PDF</MainButton><MainButton kind="inverted" iconEnd={<UiIconSend />}>Envoyer au directeur</MainButton></div><div className="sb-row"><MainButton kind="ghost" iconStart={<UiIconFlag />}>Signaler une source</MainButton><MainButton kind="neutral" iconStart={<UiIconBook />}>Ouvrir le chapitre 2</MainButton><MainButton iconStart={<UiIconFile />} iconEnd={<UiIconDownload />}>Exporter mon mémoire</MainButton></div></div>',
   "Combinations": '<div className="sb-stack"><div className="sb-row"><MainButton kind="ghost">Plus tard</MainButton><MainButton iconEnd={<UiIconArrowRight />}>Continuer – 3 100 FCFA</MainButton></div><div className="sb-row"><MainButton kind="ghost">Annuler</MainButton><MainButton kind="destructive" iconStart={<UiIconTrash />}>Supprimer le chapitre</MainButton></div><div className="sb-row"><MainButton kind="neutral" size="md" iconStart={<UiIconPlus />}>Ajouter une source</MainButton><MainButton kind="neutral" size="md" iconStart={<UiIconEdit />}>Relire</MainButton><MainButton kind="inverted" size="md" iconStart={<UiIconSparkle />}>Martha</MainButton></div></div>',
 }),
 "IconButton": ("IconButton, UiIconClose, UiIconMore, UiIconEdit, UiIconSend, UiIconSparkle, UiIconTrash", None, {
   "Kinds": '<div className="sb-row"><IconButton kind="main" label="Envoyer" icon={<UiIconSend />} /><IconButton kind="inverted" label="Suggestions de Martha" icon={<UiIconSparkle />} /><IconButton kind="neutral" label="Modifier" icon={<UiIconEdit />} /><IconButton label="Plus d’options" icon={<UiIconMore />} /><IconButton kind="destructive" label="Supprimer le chapitre" icon={<UiIconTrash />} /></div>',
   "Sizes": '<div className="sb-row"><IconButton kind="neutral" size="lg" label="Modifier" icon={<UiIconEdit />} /><IconButton kind="neutral" size="md" label="Modifier" icon={<UiIconEdit />} /><IconButton kind="neutral" size="sm" label="Modifier" icon={<UiIconEdit />} /></div>',
   "States": '<div className="sb-row"><IconButton label="Modifier" icon={<UiIconEdit />} /><IconButton label="Modifier" icon={<UiIconEdit />} pressed /><IconButton label="Modifier" icon={<UiIconEdit />} disabled /><IconButton label="Envoyer" kind="main" icon={<UiIconSend />} loading /></div>',
   "CloseADialog": '<div className="sb-row"><IconButton label="Fermer" icon={<UiIconClose />} /></div>',
 }),
 "Link": ("Link", {"children": "Voir la charte de ton école", "href": "#"}, {
   "Kinds": '<div className="sb-row"><Link href="#">Voir la charte de ton école</Link><Link kind="subtle" href="#">Mentions légales</Link></div>',
   "InASentence": '<p className="m-body-md" style={{ maxWidth: 520 }}>Avant de déposer ton mémoire, <Link href="#" inline>lis la charte de ton école</Link> : elle fixe la mise en page attendue.</p>',
   "Sizes": '<div className="sb-stack"><Link size="lg" href="#">Voir tous mes documents (lg)</Link><Link size="md" href="#">Voir tous mes documents (md)</Link><Link size="sm" href="#">Voir tous mes documents (sm)</Link><Link size="xs" href="#">Voir tous mes documents (xs)</Link></div>',
   "States": '<div className="sb-row"><Link href="#">Survole-moi</Link><Link href="https://scholar.google.com" external>Ouvrir Google Scholar</Link><Link href="#" disabled>Bientôt disponible</Link></div>',
 }),
 "Tag": ("Tag, TagGroup, Link, UiIconBook", {"children": "Articles", "pressed": True}, {
   "Filters": '<TagGroup label="Filtrer par type"><Tag pressed>Articles</Tag><Tag>Thèses</Tag><Tag>Ouvrages</Tag><Tag pressed>Moins de 5 ans</Tag><Link href="#" size="sm">Tout effacer</Link></TagGroup>',
   "Keywords": '<TagGroup label="Mots-clés de ton mémoire"><Tag onRemove={() => {}}>intelligence artificielle</Tag><Tag onRemove={() => {}}>éthique</Tag><Tag onRemove={() => {}}>Afrique de l’Ouest</Tag></TagGroup>',
   "States": '<TagGroup label="États"><Tag>Survole-moi</Tag><Tag pressed>Sélectionné</Tag><Tag disabled>Aucune thèse</Tag><Tag icon={<UiIconBook />}>Livres</Tag></TagGroup>',
   "Sizes": '<div className="sb-stack"><TagGroup><Tag size="lg" pressed>lg · mobile</Tag><Tag size="lg">Thèses</Tag></TagGroup><TagGroup><Tag size="md" pressed>md · desktop</Tag><Tag size="md">Thèses</Tag></TagGroup><TagGroup><Tag size="sm" pressed>sm · compact</Tag><Tag size="sm">Thèses</Tag></TagGroup></div>',
   "MobileScroll": '<div style={{ maxWidth: 320 }}><TagGroup label="Filtrer" scroll><Tag size="lg" pressed>Articles</Tag><Tag size="lg">Thèses</Tag><Tag size="lg">Ouvrages</Tag><Tag size="lg">Rapports</Tag><Tag size="lg">Moins de 5 ans</Tag><Tag size="lg">En français</Tag></TagGroup></div>',
 }),
 "TextField": ("TextField", {"label": "Nom complet", "hint": "Indique ton nom tel qu’il figure sur ta carte d’étudiant.", "placeholder": "Ex. : Awa Ndiaye"}, {
   "Sizes": '<div className="sb-stack"><TextField size="lg" label="Nom complet (lg · mobile)" placeholder="Ex. : Awa Ndiaye" /><TextField size="md" label="Nom complet (md · desktop)" placeholder="Ex. : Awa Ndiaye" /><TextField size="sm" label="Nom complet (sm · desktop-compact)" placeholder="Ex. : Awa Ndiaye" /></div>',
   "States": '<div className="sb-stack"><TextField label="Nom complet" defaultValue="Mirai Lhiam" optional /><TextField label="Nom complet" defaultValue="Mirai" error="Nom incomplet : ajoute ton nom de famille." /><TextField label="Nom complet" placeholder="Ex. : Awa Ndiaye" disabled /><TextField label="Nom complet" defaultValue="Mirai Lhiam" readOnly /></div>',
 }),
 "PasswordField": ("PasswordField", {"kind": "new", "strength": "fair", "guessTime": "31 ans"}, {
   "Strength": '<div className="sb-stack"><PasswordField strength="weak" guessTime="1 jour" defaultValue="Ben" /><PasswordField strength="fair" guessTime="31 ans" defaultValue="Benjamin" /><PasswordField strength="strong" guessTime="des siècles" defaultValue="Benjamin1242024" /></div>',
   "Confirm": '<div className="sb-stack"><PasswordField kind="confirm" /><PasswordField kind="confirm" feedback="valid" defaultValue="Benjamin1242024" /><PasswordField kind="confirm" feedback="invalid" defaultValue="Benj" /></div>',
   "SignIn": '<div className="sb-stack"><PasswordField kind="current" /><PasswordField kind="current" defaultValue="Kribi2024!" /><PasswordField kind="current" feedback="invalid" defaultValue="kribi" /></div>',
 }),
 "PhoneField": ("PhoneField", {"optional": True}, {
   "States": '<div className="sb-stack"><PhoneField defaultValue="6 97 32 58 69" /><PhoneField defaultValue="6 97 32" error="Numéro invalide : vérifie les 9 chiffres." /><PhoneField disabled /><PhoneField defaultValue="6 96 89 58 36" readOnly /></div>',
   "Sizes": '<div className="sb-stack"><PhoneField size="lg" /><PhoneField size="md" /><PhoneField size="sm" /></div>',
 }),
 "EmailField": ("EmailField", {}, {
   "States": '<div className="sb-stack"><EmailField defaultValue="awa.ndiaye@gmail.com" /><EmailField defaultValue="awa.ndiaye@" error="Adresse invalide : vérifie le @ et le domaine." /><EmailField disabled /><EmailField defaultValue="awa.ndiaye@gmail.com" readOnly /></div>',
   "Sizes": '<div className="sb-stack"><EmailField size="lg" /><EmailField size="md" /><EmailField size="sm" /></div>',
 }),
 "CodeField": ("CodeField", {"labelHidden": False}, {
   "Feedback": '<div className="sb-stack"><CodeField /><CodeField defaultValue="482" /><CodeField defaultValue="482917" error="Ce code ne correspond pas." /><CodeField defaultValue="482917" valid /></div>',
   "Sizes": '<div className="sb-stack"><CodeField size="lg" label="Code (lg · mobile)" /><CodeField size="md" label="Code (md · desktop)" /><CodeField size="sm" label="Code (sm · desktop-compact)" /></div>',
   "OnTheVerifyScreen": '<div className="sb-stack" style={{ maxWidth: 304 }}><p className="m-body-md">On a envoyé un code à 6 chiffres à awa.ndiaye@gmail.com.</p><CodeField labelHidden hint={false} /></div>',
 }),
 "TextArea": ("TextArea", {"label": "Ta problématique", "hint": "Une question, pas une affirmation.", "defaultValue": "En quoi le mobile money modifie-t-il les pratiques d’épargne des ménages urbains au Cameroun ?", "maxLength": 400}, {}),
 "Select": ("Select", {"label": "Norme de citation de ton école", "options": [{"value": "apa", "label": "APA 7"}, {"value": "iso", "label": "ISO 690"}, {"value": "chicago", "label": "Chicago"}]}, {}),
 "Checkbox": ("Checkbox", {"label": "J’ai vérifié mes sources", "defaultChecked": True}, {
   "Values": '<div className="sb-stack"><Checkbox label="J’ai vérifié mes sources" /><Checkbox label="J’ai vérifié mes sources" defaultChecked /><Checkbox label="Tous les chapitres" indeterminate /><Checkbox label="Partager mon plan avec mon encadrant" description="Il verra ton plan, pas tes brouillons." defaultChecked /></div>',
   "States": '<div className="sb-stack"><Checkbox label="Survole-moi, puis Tab pour le focus" /><Checkbox label="J’accepte les conditions d’utilisation" invalid description="Coche la case pour continuer." /><Checkbox label="J’ai vérifié mes sources" invalid defaultChecked /><Checkbox label="Exporter en Word" disabled description="Disponible après ta première relecture." /><Checkbox label="J’ai vérifié mes sources" disabled defaultChecked /></div>',
   "Sizes": '<div className="sb-stack"><Checkbox size="lg" label="lg · mobile" defaultChecked /><Checkbox size="md" label="md · desktop" defaultChecked /><Checkbox size="sm" label="sm · desktop-compact" defaultChecked /></div>',
 }),
 "Radio": ("Radio, RadioGroup", None, {
   "Group": '<RadioGroup legend="Ton niveau"><Radio value="licence" label="Licence" /><Radio value="m1" label="Master 1" /><Radio value="m2" label="Master 2" description="Mémoire de recherche, 80 pages environ" defaultChecked /></RadioGroup>',
   "Row": '<RadioGroup legend="As-tu déjà un sujet ?" direction="row"><Radio value="oui" label="Oui" /><Radio value="non" label="Non" defaultChecked /></RadioGroup>',
   "States": '<div className="sb-stack"><RadioGroup legend="Format du rendu" error="Choisis un format pour continuer."><Radio value="pdf" label="PDF" /><Radio value="word" label="Word" /></RadioGroup><RadioGroup legend="Niveau (inactif)" disabled><Radio value="l" label="Licence" defaultChecked /><Radio value="m" label="Master" /></RadioGroup></div>',
   "Sizes": '<div className="sb-row"><RadioGroup legend="lg" size="lg"><Radio value="a" label="Option A" defaultChecked /><Radio value="b" label="Option B" /></RadioGroup><RadioGroup legend="md" size="md"><Radio value="a" label="Option A" defaultChecked /><Radio value="b" label="Option B" /></RadioGroup><RadioGroup legend="sm" size="sm"><Radio value="a" label="Option A" defaultChecked /><Radio value="b" label="Option B" /></RadioGroup></div>',
 }),
 "Switch": ("Switch", {"label": "Me rappeler chaque soir", "defaultChecked": True}, {
   "Values": '<div className="sb-stack"><Switch label="Me rappeler chaque soir" /><Switch label="Me rappeler chaque soir" defaultChecked description="Un message à 20 h pour avancer un peu chaque jour" /></div>',
   "States": '<div className="sb-stack"><Switch label="Mode sombre" invalid description="Impossible de l’activer pour l’instant. Réessaie." /><Switch label="Notifications (inactif)" disabled /><Switch label="Notifications (inactif)" disabled defaultChecked /></div>',
   "Sizes": '<div className="sb-stack"><Switch size="lg" label="lg · mobile" defaultChecked /><Switch size="md" label="md · desktop" defaultChecked /><Switch size="sm" label="sm · desktop-compact" defaultChecked /></div>',
   "SettingsRow": '<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: 420 }}><span id="sw-row">Me rappeler chaque soir</span><Switch label="Me rappeler chaque soir" hideLabel aria-labelledby="sw-row" defaultChecked /></div>',
 }),
 "Divider": ("Divider, MainButton, IconButton, UiIconEdit, UiIconMore", None, {
   "Default": '<div className="sb-stack" style={{ width: 360 }}><p className="m-body-md" style={{ margin: 0 }}>Chapitre 1 · Introduction</p><Divider /><p className="m-body-md" style={{ margin: 0 }}>Chapitre 2 · Revue de littérature</p></div>',
   "WithLabel": '<div className="sb-stack" style={{ width: 320 }}><MainButton>Se connecter</MainButton><Divider label="ou continuer avec" /><div className="sb-row"><MainButton kind="neutral">Google</MainButton><MainButton kind="neutral">Facebook</MainButton></div></div>',
   "Emphasis": '<div className="sb-stack" style={{ width: 360 }}><Divider /><Divider emphasis="strong" /><Divider label="ou" emphasis="strong" /></div>',
   "Vertical": '<div style={{ display: "flex", alignItems: "center", gap: 8 }}><IconButton label="Modifier" icon={<UiIconEdit />} /><Divider orientation="vertical" /><IconButton label="Plus d’options" icon={<UiIconMore />} /></div>',
 }),
 "Badge": ("Badge, UiIconCheck, UiIconSparkle", {"children": "Source vérifiée", "kind": "valid"}, {
   "Kinds": '<div className="sb-row"><Badge>Brouillon</Badge><Badge kind="main">Conseillé</Badge><Badge kind="valid">Source vérifiée</Badge><Badge kind="attention">À vérifier</Badge><Badge kind="invalid">Lien inaccessible</Badge></div>',
   "Solid": '<div className="sb-row"><Badge emphasis="solid">Brouillon</Badge><Badge kind="main" emphasis="solid">Conseillé</Badge><Badge kind="valid" emphasis="solid">Envoyé</Badge><Badge kind="attention" emphasis="solid">À vérifier</Badge><Badge kind="invalid" emphasis="solid">Échec</Badge></div>',
   "Sizes": '<div className="sb-row"><Badge kind="valid">md · Source vérifiée</Badge><Badge kind="valid" size="sm">sm · Source vérifiée</Badge></div>',
   "WithIcon": '<div className="sb-row"><Badge kind="valid" icon={<UiIconCheck />}>Source vérifiée</Badge><Badge kind="main" emphasis="solid" icon={<UiIconSparkle />}>Nouveau</Badge></div>',
   "OnATitle": '<div style={{ display: "flex", alignItems: "center", gap: 8 }}><h2 className="m-heading-lg" style={{ margin: 0 }}>Chapitre 2</h2><Badge>Brouillon</Badge></div>',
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
 "CostSummary": ("CostSummary, Dialog, MainButton", {"cost": 3100, "balanceAfter": 9300}, {
   "InADialog": '<Dialog title="Lancer la recherche de sources ?" actions={<><MainButton kind="ghost">Annuler</MainButton><MainButton>Lancer – 3 100 FCFA</MainButton></>}><CostSummary cost={3100} balanceAfter={9300} failurePolicy="Si la recherche échoue, tes crédits ne sont pas débités." /></Dialog>',
 }),
 "CreditBalance": ("CreditBalance, IconCredits", None, {
   "Default": '<CreditBalance amount={12400} icon={<IconCredits size={28} />} />',
 }),
 "Card": ("Card, IconPlan, IconDefense", None, {
   "Default": '<div className="sb-row" style={{ alignItems: "stretch" }}><Card style={{ width: 300 }} icon={<IconPlan size={36} />} title="Ton plan"><p className="m-body-sm" style={{ color: "var(--m-color-text-secondary)" }}>3 parties, 8 sous-parties. Modifié hier.</p></Card><Card style={{ width: 300 }} interactive icon={<IconDefense size={36} />} title="Préparer ta soutenance"><p className="m-body-sm" style={{ color: "var(--m-color-text-secondary)" }}>Entraîne-toi avec les questions du jury.</p></Card></div>',
 }),
 "Alert": ("Alert", {"kind": "attention", "title": "Plus que 2 crédits", "children": "Recharge pour continuer à utiliser les outils de Martha."}, {
   "Kinds": '<div className="sb-stack"><Alert title="Ton directeur a commenté le chapitre 2">3 commentaires à lire avant de continuer.</Alert><Alert kind="info" title="Martha analyse ton titre">Ça prend une vingtaine de secondes. Tu peux continuer à écrire.</Alert><Alert kind="main" title="Nouveau : la revue de littérature">Martha te propose des sources pour ton chapitre 2.</Alert><Alert kind="valid" title="Mémoire envoyé">Ton directeur a reçu le chapitre 2.</Alert><Alert kind="attention" title="Plus que 2 crédits">Recharge pour continuer à utiliser les outils de Martha.</Alert><Alert kind="invalid" title="La recherche n’a pas abouti">Tes crédits n’ont pas été débités. Réessaie dans un instant.</Alert></div>',
   "WithActions": '<div className="sb-stack"><Alert kind="attention" title="Plus que 2 crédits" action={{ label: "Recharger" }} ghostAction={{ label: "Plus tard" }}>Recharge pour continuer à utiliser les outils de Martha.</Alert><Alert title="Ton directeur a commenté le chapitre 2" action={{ label: "Lire les commentaires" }} onClose={() => {}}>3 commentaires à lire avant de continuer.</Alert></div>',
   "InAForm": '<div className="sb-stack" style={{ width: 320 }}><Alert kind="attention" size="sm" action={{ label: "Changer mon mot de passe" }}>Trop de tentatives. Réessaie dans 5 minutes, ou change ton mot de passe.</Alert><Alert kind="invalid" size="sm">La connexion a échoué. Vérifie ta connexion internet et réessaie.</Alert><Alert size="sm" action={{ label: "Créer un compte" }}>Tu n’as pas encore de compte Martha avec cette adresse.</Alert></div>',
   "ExternalLink": '<div className="sb-stack" style={{ width: 320 }}><Alert kind="main" size="sm" link={{ label: "Ouvrir le site de la faculté", href: "https://example.org" }}>Ta charte d’école est sur le site de ta faculté.</Alert></div>',
 }),
 "Toast": ("Toast", {"message": "Plan enregistré.", "actionLabel": "Annuler"}, {}),
 "Dialog": ("Dialog, MainButton, TextArea", None, {
   "BottomSheet": '<div style={{ width: 375, background: "var(--m-color-bg-sunken)", paddingTop: 120 }}><Dialog variant="sheet" title="Démarrer avec Martha" actions={<MainButton fullWidth size="lg">Proposer un plan</MainButton>}><TextArea label="Ton sujet" hint="Le sujet, la question que tu te poses, ton terrain." rows={4} /></Dialog></div>',
   "Destructive": '<Dialog title="Supprimer le chapitre 3 ?" actions={<><MainButton kind="ghost">Garder</MainButton><MainButton kind="destructive">Supprimer</MainButton></>}><p className="m-body-md">Le texte et ses 4 sources seront supprimés. Tu ne pourras pas les récupérer.</p></Dialog>',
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
 "EmptyState": ("EmptyState, MainButton, IconSearch", None, {
   "NoSources": '<EmptyState icon={<IconSearch size={72} />} title="Pas encore de sources" text="Lance une recherche à partir de ta problématique. Martha te propose des articles que tu pourras vérifier." action={<MainButton>Chercher des sources</MainButton>} />',
 }),
 "Skeleton": ("Skeleton", None, {
   "Lines": '<div className="sb-stack"><Skeleton height={20} width="55%" /><Skeleton height={14} /><Skeleton height={14} width="85%" /></div>',
 }),
 "DataTable": ("DataTable, Badge", None, {
   "Students": '<div data-density="compact" style={{ maxWidth: 720 }}><DataTable rowKey={(r) => r.id} selected={["2"]} columns={[{ key: "name", header: "Étudiant" }, { key: "school", header: "École" }, { key: "step", header: "Étape", render: (r) => <Badge kind={r.step === "Soutenir" ? "valid" : "neutral"}>{r.step}</Badge> }, { key: "credits", header: "Crédits", numeric: true }]} rows={[{ id: "1", name: "Aminata K.", school: "Université de Douala", step: "Rédiger", credits: "12 400 FCFA" }, { id: "2", name: "Junior M.", school: "ESSEC Douala", step: "Chercher", credits: "3 100 FCFA" }, { id: "3", name: "Ibrahim D.", school: "UCAD Dakar", step: "Soutenir", credits: "0 FCFA" }]} /></div>',
 }),
 "PageHeader": ("PageHeader, StepBadge, MainButton, IconSearch", None, {
   "ToolPage": '<PageHeader breadcrumbs={[{ label: "Cadrer", href: "#" }, { label: "Analyse de titre" }]} eyebrow={<StepBadge index={1} label="Cadrer" />} title="Vérifie ton titre avant d’écrire" description="Martha relève ses points forts et ses points d’attention, puis te propose des reformulations. Gratuit, une vingtaine de secondes." actions={<MainButton iconStart={<IconSearch size={20} />}>Analyser un titre</MainButton>} />',
   "ListPage": '<PageHeader breadcrumbs={[{ label: "Rédiger", href: "#" }, { label: "Mes documents" }]} title="Mes documents" description="1 document" actions={<><MainButton kind="neutral">Importer</MainButton><MainButton>Nouveau document</MainButton></>} />',
 }),
 "SidebarNav": ("SidebarNav, CreditBalance, Badge, Avatar, IconAssistant, IconSearch, IconPlan, IconDocument, IconCitation, IconStandards, IconDefense, IconMessage, IconCredits, MarthaSymbol", None, {
   "AppShell": '<div style={{ height: 760, display: "flex", background: "var(--m-color-bg-canvas)" }}><SidebarNav header={<div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 12px 8px" }}><MarthaSymbol size={28} /><strong>Martha</strong></div>} groups={[{ items: [{ label: "Accueil", href: "#accueil", icon: <IconAssistant size={22} />, current: true }, { label: "Mes documents", href: "#docs", icon: <IconDocument size={22} /> }] }, { label: "Cadrer", items: [{ label: "Générateur de sujets", href: "#sujets", icon: <IconPlan size={22} />, badge: <Badge kind="neutral">Nouveau</Badge> }, { label: "Analyse de titre", href: "#titre", icon: <IconSearch size={22} /> }] }, { label: "Chercher", items: [{ label: "Revue de littérature", href: "#revue", icon: <IconCitation size={22} /> }] }, { label: "Perfectionner", items: [{ label: "Relecture", href: "#relecture", icon: <IconStandards size={22} /> }] }, { label: "Soutenir", items: [{ label: "Soutenance orale", href: "#oral", icon: <IconDefense size={22} /> }] }, { label: "Bientôt", items: [{ label: "Coaching humain", href: "#coaching", icon: <IconMessage size={22} />, disabled: true }] }]} footer={<><CreditBalance amount={12400} icon={<IconCredits size={28} />} /><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Avatar size="sm" initials="SE" label="Serge E." /><span className="m-body-sm">Serge E.</span></div></>} /></div>',
 }),
 "BottomNav": ("BottomNav, IconAssistant, IconDocument, IconPlan, IconCommunity", None, {
   "Mobile": '<div style={{ width: 375, border: "1px solid var(--m-color-border-subtle)" }}><BottomNav items={[{ label: "Accueil", href: "#a", icon: <IconAssistant size={24} />, current: true }, { label: "Documents", href: "#d", icon: <IconDocument size={24} /> }, { label: "Outils", href: "#o", icon: <IconPlan size={24} /> }, { label: "Compte", href: "#c", icon: <IconCommunity size={24} /> }]} /></div>',
 }),
 "StepBadge": ("StepBadge", {"label": "Chercher", "index": 2}, {
   "Journey": '<div className="sb-row"><StepBadge index={1} label="Cadrer" /><StepBadge index={2} label="Chercher" /><StepBadge index={3} label="Enquêter" /><StepBadge index={4} label="Rédiger" /><StepBadge index={5} label="Perfectionner" /><StepBadge index={6} label="Soutenir" /></div>',
 }),
 "ChoiceCard": ("ChoiceCard, Badge, IconSearch, IconPlan, IconDocument, IconStandards, IconDefense", None, {
   "Onboarding": '<fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12, maxWidth: 520 }}><legend className="m-heading-md" style={{ marginBottom: 12 }}>Où en es-tu dans ton mémoire ?</legend><ChoiceCard name="etape" icon={<IconSearch size={36} />} title="Je fais mes recherches" description="Je lis des articles, je construis ma bibliographie" defaultChecked /><ChoiceCard name="etape" icon={<IconPlan size={36} />} title="Je rédige mon plan" description="Je structure ma méthodologie avant d’écrire" /><ChoiceCard name="etape" icon={<IconDocument size={36} />} title="Je suis en pleine rédaction" description="J’écris les chapitres" /><ChoiceCard name="etape" icon={<IconStandards size={36} />} title="Je relis et je corrige" description="Mon mémoire est presque fini" /><ChoiceCard name="etape" icon={<IconDefense size={36} />} title="Je prépare ma soutenance" description="Mémoire déposé, je prépare l’oral" /></fieldset>',
   "WithCost": '<fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12, maxWidth: 420 }}><legend className="m-heading-sm" style={{ marginBottom: 8 }}>Niveau d’analyse</legend><ChoiceCard name="niveau" title="Rapide" description="Environ 25 phrases testées. Dit s’il y a un risque, sans montrer les sources." cost="Gratuit" /><ChoiceCard name="niveau" title="Complète" description="Chaque paragraphe, sources visibles, correction en un clic." cost="1 crédit par phrase" meta={<Badge kind="valid">Conseillé</Badge>} defaultChecked /></fieldset>',
 }),
 "FileDropzone": ("FileDropzone, IconDocument", None, {
   "Default": '<div style={{ maxWidth: 560 }}><FileDropzone icon={<IconDocument size={40} />} hint="Word, PDF, ODT, RTF · 50 Mo max" accept=".docx,.pdf,.odt,.rtf" /></div>',
   "Error": '<div style={{ maxWidth: 560 }}><FileDropzone icon={<IconDocument size={40} />} hint="Word, PDF, ODT, RTF · 50 Mo max" error="Ce fichier dépasse 50 Mo. Exporte-le en PDF ou coupe-le en deux." /></div>',
 }),
 "StepList": ("StepList", None, {
   "WhatHappensNext": '<div className="m-card" style={{ maxWidth: 340 }}><h3 className="m-card__title" style={{ marginBottom: 12 }}>Ce qui suit</h3><StepList steps={[{ title: "Trouver", text: "articles et thèses pertinents" }, { title: "Lire", text: "méthodes et résultats extraits, sources citées à la page" }, { title: "Synthétiser", text: "comparer les études et les regrouper en thèmes" }, { title: "Rédiger", text: "la synthèse, dans la norme de citation de ton école" }]} /></div>',
 }),
 "DocumentCard": ("DocumentCard, Badge, MainButton", None, {
   "Resume": '<div style={{ maxWidth: 880 }}><DocumentCard eyebrow="Reprendre" title="Mobile money et épargne des ménages urbains au Cameroun" meta="Économie · Master · modifié il y a 2 h" status={<><Badge>En rédaction</Badge><Badge kind="neutral">Chapitre 2 sur 5</Badge></>} action={<MainButton>Ouvrir le document</MainButton>} shortcuts={<><MainButton kind="neutral" size="sm">Relire</MainButton><MainButton kind="neutral" size="sm">Anti-plagiat</MainButton><MainButton kind="neutral" size="sm">Soutenance orale</MainButton></>} /></div>',
 }),
 "StatCard": ("StatCard, IconCredits, IconProgress, IconDocument", None, {
   "Billing": '<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12, maxWidth: 960 }}><StatCard icon={<IconCredits size={36} />} label="Solde" value="12 400 FCFA" /><StatCard icon={<IconProgress size={36} />} label="Dépensé ce mois" value="3 100 FCFA" hint="1 chapitre rédigé" /><StatCard icon={<IconDocument size={36} />} label="Offre" value="Premium" hint="Renouvelée le 5 janvier" /></div>',
 }),
 "ScoreScale": ("ScoreScale", {"value": 82, "label": "Indice d’originalité"}, {
   "ReadTheIndex": '<div style={{ maxWidth: 360 }}><ScoreScale label="Lire l’indice" /></div>',
 }),
 "Kbd": ("Kbd", None, {
   "InHelpText": '<p className="m-body-md">Écris, puis fais une pause : Martha propose la suite. <Kbd>Tab</Kbd> pour la garder, <Kbd>Échap</Kbd> pour l’ignorer.</p>',
 }),
 "Menu": ("Menu, MenuItem, MenuLabel, MenuSeparator, Kbd", None, {
   "OnSelection": '<div style={{ width: 280 }}><Menu label="Actions sur la sélection"><MenuLabel>Avec Martha</MenuLabel><MenuItem hint="2 crédits">Reformuler</MenuItem><MenuItem hint="2 crédits">Développer</MenuItem><MenuItem hint="1 crédit">Corriger l’orthographe</MenuItem><MenuItem hint="2 crédits">Traduire en anglais</MenuItem><MenuSeparator /><MenuItem hint={<Kbd>⌘ C</Kbd>}>Copier</MenuItem></Menu></div>',
   "Account": '<div style={{ width: 240 }}><Menu label="Mon compte"><MenuItem>Mon profil</MenuItem><MenuItem>Facturation</MenuItem><MenuItem>Aide</MenuItem><MenuSeparator /><MenuItem tone="danger">Se déconnecter</MenuItem></Menu></div>',
 }),
 "CoachMark": ("CoachMark", None, {
   "Tour": '<div className="sb-row" style={{ alignItems: "flex-start" }}><CoachMark title="Ton document en cours" step={1} total={5}>Reprends là où tu t’es arrêté, ou lance la relecture.</CoachMark><CoachMark title="Tes crédits" step={5} total={5}>Le coût de chaque action s’affiche avant que tu la lances.</CoachMark></div>',
 }),
 "ToolTile": ("ToolTile, Badge, IconSearch, IconCitation, IconStandards, IconMessage", None, {
   "Panel": '<div style={{ maxWidth: 340, display: "grid", gap: 12 }}><span className="m-overline">Chercher</span><div className="m-tool-grid"><ToolTile icon={<IconSearch size={32} />} label="Recherche web" cost="5 crédits" /><ToolTile icon={<IconCitation size={32} />} label="Citations" cost="Gratuit" /><ToolTile icon={<IconStandards size={32} />} label="Vérification des faits" cost="1 crédit par fait" /></div><span className="m-overline">Bientôt</span><div className="m-tool-grid"><ToolTile icon={<IconMessage size={32} />} label="Coaching humain" badge={<Badge>Bientôt</Badge>} disabled /></div></div>',
 }),
 "Toolbar": ("Toolbar, ToolbarSeparator, IconButton, IconPlan, IconCitation, IconExport, IconSearch", None, {
   "Editor": '<Toolbar label="Mise en forme"><IconButton label="Plan" icon={<IconPlan size={22} />} pressed /><IconButton label="Insérer une citation" icon={<IconCitation size={22} />} /><ToolbarSeparator /><IconButton label="Rechercher dans le document" icon={<IconSearch size={22} />} /><IconButton label="Exporter" icon={<IconExport size={22} />} /></Toolbar>',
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
