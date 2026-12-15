# Briefing agent — reprendre MIRACraft

## 0. Prompt de reprise (à coller dans une nouvelle session)

```text
Tu reprends MIRACraft (https://github.com/joynagassi-cyber/MIRACraft), suite créative web
React/TypeScript. La stratégie active est ADR-037 (agent-first, documents structurés, Graphic SVG,
Product Design DOM) et ADR-038 (studio visuel unifié Graphic + Brand, Brand System transversal).
ADR-031 est supersédé : FigCraft, PhotoCraft et VectorCraft ne sont ni la cible long terme ni le
chemin critique. Les ADR-037 et ADR-038 sont actifs pour la V1 mais leur validation formelle par le
propriétaire est en attente. Réponds en français.

1. Clone le dépôt et lis docs/miracraft/HANDOFF.md en entier : c'est le briefing de passation.
   Lis aussi ADR-037 et ADR-038 (actifs, validation formelle en attente) et le plan V1 agent-first :
   la V1 valide la boucle agentique avec un Brand System transversal, un document Graphic SVG et un
   document Product Design DOM. M0–M2 utilisent un agent simulé et des opérations déterministes,
   sans fournisseur LLM imposé ; le choix du fournisseur intervient à M3.
2. Installe et vérifie AVANT de coder : npm install (pas npm ci, qui échoue sur ce lockfile),
   puis npm test, npm run lint, npm run build, npm run check:registry,
   npm run smoke:pd-cor-02, npm run smoke:mvp-pillars et
   python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py.
   Si un de ces contrôles échoue, répare-le d'abord et dis-le-moi.
3. Ne construis pas FigCraft pour la V1 : il est hors chemin critique depuis ADR-037. Si tu
   réactives explicitement l'option historique, clone joynagassi-cyber/miracraft-figcraft au commit
   113ad665e38b dans <workspace>/engines/figcraft, puis construis engines/mira-engine-figcraft
   avec CARGO_PROFILE_DEV_DEBUG=0, -j 2, CARGO_TARGET_DIR=../../../engines/figcraft/target.
   Détails et pièges : HANDOFF.md §2 et §7.

État historique : gateway, conteneur .miracraft, stockage local, stockage Supabase (migration
appliquée et aller-retour réel vérifié) et panneau d'ouverture dans l'interface sont livrés et
testés. Ces briques ne sont pas le chemin critique de la V1 agent-first. La première tranche
agent-first est implémentée et testée : `BrandSystemV1`, `GraphicDocumentV1`, releases Brand
immuables, agent simulé de campagne, application explicite d'une release, puis `ProductProjectV1`,
agent Product Design déterministe, parcours React Flow, wireframes, écrans DOM/CSS, prototype
déclaratif, validation et handoff. La recette d'acceptation Product Design du 2026-12-11 est
**partielle** : la base technique est acceptée comme checkpoint, mais l'acceptation fonctionnelle
du Jalon 2 n'est pas prononcée. La chaîne d'artefacts est complète, mais une demande naturelle
produisait encore le scénario fixe « Carnet d'apprentissage » et la continuité agentique restait
scriptée. **PD-COR-01** est implémenté pour corriger la fidélité à l'intention : analyse
déterministe, blueprints lecture/rendez-vous/budget, clarification des demandes incomplètes et
refus transparent hors périmètre. **PD-COR-01 est accepté dans son périmètre depuis le
2026-12-11** ; le Jalon 2 reste non accepté. La V1 n'est
pas livrée dans son ensemble : Operation Bus, agent généralisé, export PDF, exports Product
HTML/PNG/PDF et e2e Playwright restent ouverts ; les exports Graphic SVG et PNG sont livrés, avec une
recette navigateur des trois piliers consignée dans
[`integration/mvp-pillars-validation-2026-12-11.md`](integration/mvp-pillars-validation-2026-12-11.md).
Voir §5,
[`integration/product-design-acceptance.md`](integration/product-design-acceptance.md) et
[`integration/pd-cor-01-intent-fidelity.md`](integration/pd-cor-01-intent-fidelity.md). La recette
complémentaire [`integration/pd-cor-01-final-review.md`](integration/pd-cor-01-final-review.md)
avait relevé deux écarts : reprise du contexte après clarification et signalement des dépendances.
**PD-COR-01-R1** (`3c51af7`, `e104e25`) les corrige : l'intention en attente est fusionnée avec la réponse et
les dépendants sont signalés `needs_review` sans réécriture ; une édition humaine ne lève plus le
drapeau, seule l'action explicite « Marquer comme revu » le fait. La recette ciblée est consignée dans
[`integration/pd-cor-01-r1.md`](integration/pd-cor-01-r1.md). **PD-COR-01 est accepté dans son
périmètre depuis le 2026-12-11.**

**PD-COR-02** (validation versionnée et résultats périmés) est implémenté et testé techniquement :
historique immuable, révision évaluée capturée, `validation_stale`, attestations humaines liées aux
révisions, interface et persistance restaurée. Il est **non accepté** : la décision du propriétaire
est attendue. Voir [`integration/pd-cor-02-validation-versioning.md`](integration/pd-cor-02-validation-versioning.md)
et [`integration/pd-corrections.md`](integration/pd-corrections.md). Le stockage Supabase n'est
plus une inconnue : migration appliquée sur `frhwxttcziluwwnnptnr`, 18 contrôles réels verts.
Détails et rejeu : §6 et [`integration/supabase-projects.md`](integration/supabase-projects.md).

Règles : une branche feat/* par jalon, merge --no-ff sur main, push immédiat (le conteneur peut
être détruit à tout moment), tests + lint + build + docs verts avant chaque merge. Toute
affirmation de progrès doit s'appuyer sur une exécution réelle. Ne présente jamais comme prouvé
ce que HANDOFF.md §5 liste comme non prouvé.
```

Document de passation. Il décrit l'état **réel** du dépôt au 2026-12-05, ce qui est prouvé,
ce qui ne l'est pas, et les pièges qui coûtent du temps quand on les découvre en route.

## 0 bis. Pivot actif au 2026-12-11 — architecture V1 agent-first (ADR-037/ADR-038)

Le propriétaire du produit a engagé une révision des priorités : la première version utile doit
valider la boucle **« décrire → l'agent crée un document structuré → l'utilisateur ajuste »** avant
d'investir dans FigCraft/WASM.

- Décisions actives : [ADR-037](architecture/v1.7/adr/ADR-037.md) (agent-first, documents
  structurés, FigCraft hors chemin critique) et [ADR-038](architecture/v1.7/adr/ADR-038.md) (studio
  visuel unifié Graphic + Brand, Brand System transversal) — statut **Actif pour la V1**, validation
  formelle explicite du propriétaire en attente. Ne pas les présenter comme « Accepté ».
- Plan d'exécution : [integration/v1-agent-first-plan.md](integration/v1-agent-first-plan.md).
- Maquette de référence : [miracraft-studios-v5.html](../../miracraft-studios-v5.html).
- **Un seul environnement visuel** : le Hub conserve deux portes d'entrée (Brand, Graphic) qui
  ouvrent le même environnement de création, avec un mode actif et des workflows distincts.
- **Modèles distincts** : Brand produit un `BrandSystemV1`, Graphic un `GraphicDocumentV1`. Ils
  partagent l'environnement et les composants d'édition, pas le modèle de document.
- Documents V1 : `BrandSystemV1`, `GraphicDocumentV1` (SVG, Fabric.js en première intention) et
  `ProductProjectV1` (documents produit typés, rendu HTML/CSS/React DOM).
- Le Brand System contient tokens, assets, composants, règles et releases. Les releases sont
  **immuables** (snapshot + empreintes). Les modes `pinned` / `follow-latest` / `selective` restent
  conçus ; l'implémentation initiale se limite à `pinned` et à l'application explicite d'une
  nouvelle release. Aucune mise à jour silencieuse.
- M0–M2 : **agent simulé** et opérations déterministes, aucun fournisseur LLM imposé ; le choix du
  fournisseur intervient à M3.
- FigCraft/WASM, PhotoCraft et VectorCraft : **ni cible long terme ni chemin critique** ; forks et
  preuves conservés sans engagement de réintégration. ADR-031 est supersédé comme stratégie active.

### Cible Graphic Studio au 2026-12-14 — mesurée, pas promise

Le propriétaire a demandé un Graphic Studio capable de produire **n'importe quel visuel** (affiche,
carte, post, étiquette, bannière, couverture, livre, retouche photo) : c'est-à-dire un « Photoshop +
Illustrator » utile. Le cadrage et les critères sont dans
[integration/graphic-studio-target.md](integration/graphic-studio-target.md).

Ce qui rend la cible opposable : `src/studio/graphic-capability.ts` liste 31 capacités (couche,
priorité P0/P1/P2, livrables servis, exigence sur le document, **test qui la prouve**). Le statut
est calculé en lisant les tests réellement présents ; une capacité sans preuve est `planned`. Le
tableau de bord s'affiche à chaque `npm test`.

État mesuré : **8/31 capacités prouvées, 32 % des P0** — la boucle agent est prête, le moteur ne
l'est pas. Livré dans la passe : noyau de rendu pur (`graphic-render.ts`), rotation, opacité et
dégradé portés par le document et exportés, `<defs>` émis dans l'artboard (donc dans l'export SVG).

Pile technologique : [integration/graphic-studio-stack.md](integration/graphic-studio-stack.md) —
**zéro WASM**, 2 dépendances navigateur (`fontkit`, `hyphen`) et 4 serveur (`sharp`, `resvg`,
`pdfkit`, `subset-font`), 22 capacités écrites dans le dépôt. `graphic-stack.ts` et son test
interdisent d'ajouter une dépendance d'exécution sans verdict écrit ; `three` et
`@grida/canvas-wasm` sont déclarés à retirer.

**Architecture et plan de codage** : [integration/graphic-studio-architecture.md](integration/graphic-studio-architecture.md)
— quatre couches (document → scène → rendu → sortie), modules et frontières, migration de
l'existant, et 32 tâches sur 8 phases (`graphic-plan.ts`, testé : 31/31 capacités planifiées).
P0 (parité) et P1 (moteur navigateur) bloquent le reste.

**Passation d'exécution (à lire avant de coder)** :
[integration/graphic-studio-handoff.md](integration/graphic-studio-handoff.md) — ce qui est mesuré,
ce qui est construit mais jamais exécuté (le rendu navigateur, faute de navigateur dans
l'environnement précédent), l'ordre des tâches restantes et les pièges déjà payés. **P0 est close** :
scène pure, deux rendus, banc de parité et rapport sur trois formats réels. P1 est partielle :
logique d'interaction testée, interface non vérifiée à l'écran.

**Licences des modèles hors boucle** : [integration/graphic-model-licenses.md](integration/graphic-model-licenses.md)
— la licence du code n'est pas celle des poids (`rembg` MIT peut tirer un modèle CC BY-NC 4.0).
`graphic-models.ts` enregistre licence de poids, provenance des données et empreinte SHA-256 ;
aucun modèle n'est `approved` sans empreinte, et aucun outil hors boucle ne dépend d'un modèle non
approuvé sans repli déclaré.

**Décision prise le 2026-12-12** : [ADR-039](architecture/v1.7/adr/ADR-039.md) est **accepté** —
Skia est le moteur unique de Graphic (CanvasKit 2,82 Mio gzip côté navigateur, skia-canvas côté
serveur), LittleCMS entre dès la phase 1, `resvg`/`pdfkit`/`fontkit`/`subset-font` sont supersédés.
La boîte à outils du designer et son ordonnancement sont dans
[integration/graphic-studio-toolbox.md](integration/graphic-studio-toolbox.md) : 44 outils, 10
étapes, trois règles (moteur au centre, rien de lent dans le rendu, tout non destructif et
contrôlé).

Revue du moteur : [integration/graphic-engine-review.md](integration/graphic-engine-review.md) —
six moteurs comparés sur faits mesurés (Skia 6,98 Mio brut / 2,82 Mio gzip, init 59 ms, rendu
3000×2000 chargé en 3,8 s CPU, texte paragraphe mesuré, PDF serveur avec police sous-ensemblée,
**aucun PDF dans la build WASM**, aucun OutputIntent donc pas de PDF/X). Recommandation : Skia
(CanvasKit + skia-canvas) avec decision `pending` dans `graphic-engine.ts` ; l'adoption exige
**ADR-039** qui supersède ADR-037 sur le seul périmètre Graphic.

Trois décisions attendues du propriétaire avant toute capacité supplémentaire : moteur (étendre
SVG/DOM ou passer à une scène Skia, ce qui tranche le sort de `src/canvas/PosterCanvas.tsx`,
orphelin), niveau d'exigence imprimeur, périmètre de la retouche photo.
  Le job CI `wasm` (~17 min) a été retiré du chemin bloquant : il ne tourne que sur demande
  (`workflow_dispatch`, entrée `wasm=true`). Les preuves WASM restent rejouables sans bloquer une PR.
- Polotno reste une référence fonctionnelle et concurrentielle, pas une dépendance technique
  approuvée ; toute intégration exigerait une autorisation commerciale écrite compatible avec
  MIRACraft.
- Tranches de code livrées pour ce pivot : schémas `BrandSystemV1`/`GraphicDocumentV1`, releases
  immuables, agent simulé de campagne, UI d'application de release, puis `ProductProjectV1`, agent
  Product Design déterministe, parcours React Flow, wireframes, écrans DOM/CSS, prototype,
  validation et handoff. La CI et les tests restent la référence ; la V1 complète n'est pas livrée.
- **Recette Product Design du 2026-12-11** : base technique acceptée comme checkpoint, acceptation
  fonctionnelle du Jalon 2 non prononcée. **PD-COR-01** corrige la fidélité à l'intention pour trois
  domaines supportés, avec clarification et refus hors périmètre. **PD-COR-01-R1** (`3c51af7`, `e104e25`)
  conserve l'intention entre les clarifications et signale les dépendants `needs_review`.
  **PD-COR-01 est accepté dans son périmètre depuis le 2026-12-11 ; PD-COR-02 est implémenté,
  non accepté.** Détail :
  [`integration/product-design-acceptance.md`](integration/product-design-acceptance.md),
  [`integration/pd-cor-01-intent-fidelity.md`](integration/pd-cor-01-intent-fidelity.md),
  [`integration/pd-cor-01-r1.md`](integration/pd-cor-01-r1.md) et
  [`integration/pd-cor-02-validation-versioning.md`](integration/pd-cor-02-validation-versioning.md).

- **Audit de préparation à la bêta privée du 2026-12-11** : recette navigateur
  `npm run smoke:private-beta` (15 captures, deux Brand, quatre demandes Graphic, trois projets
  Product, exports, persistance, clarification), consignée dans
  [`integration/private-beta/README.md`](integration/private-beta/README.md). Recommandation :
  **GO conditionnel** pour une bêta fermée, **NO-GO** pour une bêta ouverte. Défauts bloquants
  corrigés : contraste des boutons d'action, synchronisation du canvas Brand, rail de pages
  lisible, libellés de release sans identifiant interne.
Tant que ADR-037 et ADR-038 ne sont pas formellement validés, ne pas les présenter comme acceptés et
ne pas présenter la V1 agent-first comme livrée.

## 1. Mission

MIRACraft est une suite créative web : une interface unique, des documents structurés et un agent
qui propose des opérations. La stratégie active de la V1 est ADR-037 : agent-first, documents
structurés, Graphic SVG et Product Design DOM. ADR-038 définit le studio visuel unifié Graphic +
Brand et le Brand System transversal.

ADR-031 (FigCraft socle, PhotoCraft raster, VectorCraft vecteur) est **supersédé** : FigCraft,
PhotoCraft et VectorCraft ne sont ni la cible long terme ni le chemin critique. Les contrats
historiques restent disponibles pour les preuves : gateway JSON versionné (9 opérations) et
conteneur `.miracraft`.

Décisions structurantes : [`ADR-037`](architecture/v1.7/adr/ADR-037.md) et
[`ADR-038`](architecture/v1.7/adr/ADR-038.md). Décision historique :
[`ADR-031`](architecture/v1.7/adr/ADR-031.md). Contrat historique du gateway :
[`integration/engine-gateway.md`](integration/engine-gateway.md). Format historique de projet :
[`integration/project-format.md`](integration/project-format.md).

## 2. Démarrage

```bash
git clone https://github.com/joynagassi-cyber/MIRACraft && cd MIRACraft
npm install                     # npm ci échoue sur ce lockfile (binaires optionnels de plateforme)
npm test                        # doit être entièrement vert
npm run lint && npm run build
npm run smoke:pd-cor-02       # recette navigateur Product Design (Chromium local)
npm run smoke:mvp-pillars     # recette navigateur Brand + Graphic + Product Design
npm run dev                     # application, vue Projets = #/projects
```

Option historique uniquement, **hors chemin critique V1** : le moteur Rust se construit à part, et
**hors du dépôt** :

```bash
git clone https://github.com/joynagassi-cyber/miracraft-figcraft <workspace>/engines/figcraft
git -C <workspace>/engines/figcraft checkout 113ad665e38b
cd engines/mira-engine-figcraft
export PATH="$HOME/.cargo/bin:$PATH"
export CARGO_PROFILE_DEV_DEBUG=0          # sinon 10-15 Go de cible
export CARGO_TARGET_DIR=../../../engines/figcraft/target
cargo test -j 2                            # 13 tests unitaires + 12 de contrat
cargo build -j 2                           # binaire mira-engine-figcraft-stdio
```

Le crate gateway dépend du clone FigCraft par chemins relatifs (`../../../engines/figcraft`) :
sans ce clone au bon commit, il ne compile pas. Il réplique aussi le `[patch.crates-io] krilla`
de craft-libs, sinon `craft-pdf` échoue.

## 3. Où est quoi

> Les chemins `engines/*`, gateway et conteneur relèvent de l'option historique ADR-031. La V1
> active construit les documents structurés Brand/Graphic/Product ; elle ne dépend pas de ces
> moteurs.

| Chemin | Rôle |
|---|---|
| `src/engines/contract.ts` | Schémas Zod du contrat gateway 1.0.0 (9 opérations) |
| `src/engines/project.ts` | Manifeste `.miracraft`, `isSafeProjectPath`, versionnage |
| `src/engines/container.ts` | `packProject` / `unpackProject` / `readManifest`, ZIP `fflate`, SHA-256 |
| `src/engines/project-store.ts` | `FileProjectStore` (atomique, verrou, CAS) et `MemoryProjectStore` |
| `src/engines/project-store-supabase.ts` | Même contrat sur Supabase : CAS sur `(id, updated_at)`, objets adressés par contenu |
| `src/engines/supabase-backend.ts` | Mapping PostgREST/Storage, types structurels (aucune dépendance au paquet) |
| `src/engines/project-file.ts` | Ouverture/retéléchargement d'un fichier `.miracraft` côté navigateur |
| `src/components/ui/ProjectContainerPanel.tsx` | Panneau d'inspection dans la vue Projets |
| `scripts/verify-supabase.mjs` | Aller-retour réel contre une instance Supabase (18 contrôles) |
| `scripts/check-render.mjs` | Garde-fou du contrat Render (devDependencies sous `NODE_ENV=production`) |
| `scripts/sbom.mjs` | SBOM SPDX 2.3 déterministe des dépendances npm |
| `.github/workflows/ci.yml` | CI : TS, reproduction du build Render, gateway Rust, docs, SBOM. Job `wasm` suspendu (ADR-037) : rejouable à la demande par `workflow_dispatch` avec `wasm=true`, il ne bloque plus les PR |
| `engines/mira-engine-figcraft/` | Gateway Rust (lib + binaire stdio), versionné ici |
| `supabase/migrations/` | Schéma des projets sur Supabase (RLS + bucket) |
| `tools/figcraft-poc/` | Hôte de rejeu du POC headless |
| `docs/miracraft/` | ADR, specs v1.7, docs d'intégration |

## 4. Ce qui est prouvé

> Les preuves ci-dessous restent valides comme **historique technique** (option FigCraft). Elles ne
> constituent pas le chemin critique de la V1 agent-first.

- **Gateway** : 25 tests Rust (13 unitaires + 12 de contrat), 9 opérations, révisions,
  idempotence. POC headless : create→edit→save→reopen→PNG/SVG/PDF en 430-458 ms, artefacts
  identiques sur deux exécutions.
- **Conteneur** : 15 tests PF-001..PF-010, sortie reproductible (entrées triées, horodatage figé).
- **Stockage local** : 10 tests, écriture atomique, reprise après verrou périmé, conflits.
- **Stockage Supabase** : 12 tests hors ligne (CAS, adressage par contenu, triple contrôle en
  lecture) **et 18 contrôles réels** du 2026-12-05 contre `frhwxttcziluwwnnptnr` avec
  `@supabase/supabase-js` 2.120.0 et une session authentifiée : sauvegarde, relecture à empreinte
  identique, seconde révision, CAS périmé refusé par la base (ligne inchangée), liste, suppression,
  RLS anonyme (lecture vide, écriture refusée). Base laissée vide : 0 ligne, 0 objet.
- **Interface** : panneau d'ouverture vérifié au navigateur sur un conteneur réel de 10 916 octets.
- **Total** : 123 tests TS (état au 2026-12-10 : 81 au moment de la vague V1, +2 manifeste de polices,
  +5 import Graphic, +3 file d'annulation du worker, +4 conteneur importé, +3 registre d'import,
  +6 service d'import UI, +6 assets adressés par contenu, +1 résolveur d'image, +1 service asset,
  +11 journal de révisions et CAS),
  lint 0, build 0, vérificateur docs 0 erreur / 0 lien cassé.
- **V0 (2026-12-05)** : CI versionnée (`.github/workflows/ci.yml` — jobs `web`, `render`, `rust`) ;
  `render.yaml` corrigé et rejoué (`npm ci --include=dev`, build, `/healthz` → 200) ; ADR-032 à 036
  écrits ; specs 02/06/30/45/52/56/57 amendées ; feuille de route moteurs réécrite en V0–V12 ;
  Animation et Music affichés « Maquette ». Détail et empreintes :
  [`integration/v0-baseline-2026-12-05.md`](integration/v0-baseline-2026-12-05.md).
  CI **exécutée et verte sur GitHub** (run [47573104533](https://github.com/joynagassi-cyber/MIRACraft/actions/runs/47573104533),
  3/3 jobs : `web` 58 s, `render` 43 s, `rust` 4 min 13 s).

- **V1 (2026-12-05)** : moteur FigCraft **exécuté dans Chromium** via un Web Worker.
  - `engines/mira-engine-figcraft-wasm` (cdylib wasm-bindgen, `describe`/`handle`) : 20 imports
    tous `__wbindgen_*`, aucun WASI/fs/socket/thread ; 2 tests Rust natifs sur les polices.
  - Taille : 26 468 502 o brut, **9 402 814 o gzip** (`gzip -9 -n`), budget 10 Mo tenu.
    Mesure prise **avant** l'ajout du manifeste de polices ; l'état courant est 26 486 698 o brut /
    **9 411 377 o gzip** (`npm run check:wasm`, reproductible).
  - Polices : sous-ensemble DejaVu Sans de 34 780 o embarqué, manifeste adressé par contenu
    (`fonts/manifest.json`, SHA-256 vérifié en Rust et dans le smoke) ; métrique de texte 1 → 158 px.
  - Navigateur (Chromium 156 headless, `npm run smoke:wasm`) : cold start **1 030 ms** dont
    908 ms d'instanciation, scénario 119 ms, texte 158 px, **empreinte SVG identique à Node**.
  - Worker + client typés (`src/engines/wasm/`) : `npm run smoke:worker` (Vite + Chromium),
    descripteur validé par `parseEngineDescriptor` du contrat TS, 24 capacités.
  - **Banc moteur** `#/engine` (`src/pages/EngineLab.tsx`) : `npm run smoke:lab` crée un document,
    insère du texte et vérifie que l'aperçu change (2 626 → 5 750 caractères).
  - Rejeu complet : `npm run build:wasm` puis `smoke:wasm`, `smoke:worker`, `smoke:lab`.

- **V2 (2026-12-10, en cours)** : import Graphic → `.miracraft` et assets adressés par contenu.
  - Conteneur : `src/engines/import/import-project.ts` (create_document → plan → commandes →
    export_asset → render_preview → `packProject`), registre d'idempotence, 4 tests. `stroke.set`
    remplacé par `node.set {stroke, strokeWeight}`, image PNG réelle placée par `image.place`.
  - Interface : l'export du studio Graphic propose JSON et « Projet `.miracraft` »
    (`import-service.ts`, 7 tests), avec rapport des pertes et régénération sans doublon de
    `projectId`.
  - Assets : `src/workspace/asset-store.ts` (SHA-256, provenance, déduplication, refcount, refus
    de publication sans licence, 6 tests). L'éditeur stocke les images par hash, résout les
    références au rendu et à l'import, et l'export JSON embarque les assets référencés.
  - Autosave CAS + historique local : `src/workspace/revision-store.ts` (snapshots SHA-256
    canoniques, journal append-only de snapshots, conflit explicite, vérification de chaîne,
    rétention à 50 entrées, 11 tests). L'éditeur sérialise ses commits, hydrate l'historique
    depuis ce journal local et propose « recharger » ou « enregistrer comme copie » en cas de
    conflit. Ce n'est pas encore le journal de commandes ADR-033 dans le conteneur : l'undo/redo
    par moteur via le gateway et les entrées `commandId` restent à faire.
  - CI : run [48604394015](https://github.com/joynagassi-cyber/MIRACraft/actions/runs/48604394015)
    vert (4/4 jobs, dont WASM et smokes navigateur) sur `308ffb3`.
  - Exports Graphic SVG et PNG livrés dans l'interface. Reste : GC des assets non référencés,
    édition pilotée par le gateway, export PDF, exports Product HTML/PNG/PDF, e2e Playwright.

## 5. Ce qui n'est PAS prouvé

À ne pas présenter comme acquis :

- **V1 agent-first partiellement implémentée** : `BrandSystemV1`, `GraphicDocumentV1`, les releases
  immuables, l'agent simulé de campagne et l'application explicite d'une release existent et sont
  testés. `ProductProjectV1` et le studio Product Design existent et sont testés : agent
  déterministe, exigences, cas d'usage, parcours React Flow, wireframes, écrans DOM/CSS, composants,
  prototype déclaratif, validation et handoff. Les exports Graphic SVG et PNG sont livrés ; la
  recette navigateur des trois piliers est consignée dans
  [`integration/mvp-pillars-validation-2026-12-11.md`](integration/mvp-pillars-validation-2026-12-11.md).
  Restent non implémentés : l'Operation Bus, l'agent simulé généralisé hors scénario de démonstration,
  l'éditeur SVG complet de la V1, l'export PDF, les exports Product HTML/PNG/PDF et les e2e
  Playwright. **PD-COR-01 est accepté dans son périmètre depuis le 2026-12-11** ;
  **l'acceptation fonctionnelle du Jalon 2 n'est pas prononcée**. PD-COR-01 couvre trois domaines
  déterministes, pas la compréhension générale du langage ; PD-COR-01-R1 corrige la continuité de
  clarification et le signalement des dépendances, sans élargir ce périmètre. **PD-COR-02** fiabilise
  la traçabilité des validations et attestations humaines, sans modifier `needs_review`. Voir
  [`integration/product-design-acceptance.md`](integration/product-design-acceptance.md),
  [`integration/pd-cor-01-intent-fidelity.md`](integration/pd-cor-01-intent-fidelity.md),
  [`integration/pd-cor-01-r1.md`](integration/pd-cor-01-r1.md) et
  [`integration/pd-cor-02-validation-versioning.md`](integration/pd-cor-02-validation-versioning.md).
- **Isolation entre deux comptes authentifiés** : les politiques RLS reposent sur
  `owner = auth.uid()`, mais seul l'écart anonyme / authentifié a été mesuré.
- **Aucune authentification dans l'application** : `VITE_SUPABASE_*` n'est pas branché, le stockage
  cloud n'est pas accessible depuis l'interface.
- **Le moteur n'est branché que sur deux surfaces** : le banc moteur `#/engine` édite un document
  FigCraft en mémoire, et l'export du studio Graphic propose un import one-way vers `.miracraft`.
  L'édition Graphic, le stockage de projets, l'undo applicatif et les autres studios ne sont pas
  reliés au moteur.
- **Navigateur** : Chromium 156 headless uniquement. Safari et Firefox non testés ; cold start sur
  un vrai réseau non mesuré ; mémoire du module wasm non mesurée (`usedJSHeapSize` l'exclut) ;
  export PDF/WebP non exercé dans le navigateur.
- **Polices** : un seul sous-ensemble (DejaVu Sans, latin) avec manifeste adressé par contenu.
  Pas de police utilisateur, pas de CJK, pas de variantes (gras/italique) : le moteur synthétise
  ou se rabat.
- PhotoCraft et VectorCraft n'ont aucune liaison headless.
- Undo atomique multi-moteurs, export inter-moteurs, profil release : non traités.

## 6. Supabase (fait le 2026-12-05)

Le projet `frhwxttcziluwwnnptnr` porte la migration
`supabase/migrations/20261205163858_miracraft_projects.sql`, enregistrée sous la version
`20261205163858`. Contrôles : table vide, bucket `miracraft-projects` privé, 4 politiques sur la
table et 4 sur `storage.objects`.

Rejeu de l'aller-retour réel :

```bash
SUPABASE_URL=https://frhwxttcziluwwnnptnr.supabase.co \
SUPABASE_ANON_KEY=<clé publishable> \
SUPABASE_TEST_EMAIL=miracraft-verify@miracraft.dev \
SUPABASE_TEST_PASSWORD=<mot de passe local> \
npm run verify:supabase
```

Sans ces variables, la commande affiche `SKIP` et sort en 0. Le mot de passe du compte de test
n'est pas versionné. Recette de création du compte et détails :
[`integration/supabase-projects.md`](integration/supabase-projects.md) §6.3.

**Ne jamais écrire dans `hhgovvrnalibhgpakswi`** (« Lumina-project »), application de production
sans rapport, même si un jeton ambiant y donne accès.

Reste à faire : brancher l'authentification et `SupabaseProjectStore` dans l'interface (§6.4 du
document d'intégration).

## 7. Pièges

- `npm ci` échoue sur ce lockfile (binaires optionnels de plateforme absents) : utiliser
  `npm install`, puis `git checkout -- package-lock.json`. Piège Render distinct :
  `NODE_ENV=production` fait **omettre les devDependencies** par `npm ci`, donc `tsc` et `vite`
  manquent et le build échoue (exit 127). D'où `npm ci --include=dev` dans `render.yaml`,
  contrôlé par `npm run check:render`.
- Pas de toolchain Rust préinstallée : `rustup --profile minimal --default-toolchain 1.95.0`.
- Build Rust : `CARGO_PROFILE_DEV_DEBUG=0` et `-j 2`, sinon la cible atteint 10-15 Go et sature
  le disque. Lancer en arrière-plan avec un log (`nohup … > build.log 2>&1 &`) : un `cargo build`
  en avant-plan est refusé au-delà de ~1080 s.
- Le moteur ne scanne pas les polices seul : appeler `figcraft_text::scan_system_fonts_on_demand()`,
  sinon largeur 1.0 et glyphes vides.
- `src/pages/*.tsx` est du **code mort** : les vues sont rendues en ligne dans `src/App.tsx`.
  Modifier `src/pages/Projects.tsx` n'a aucun effet visible.
- `.sr-only` de `styles.css` s'appuie sur `--au-u-1`, variable non définie : l'élément reste
  visible. Utiliser une classe locale pour masquer un contrôle.
- `node --test` exécute les `.ts` en mode *strip-only* : pas de *parameter properties*
  (`constructor(private x)`), pas d'`enum`. Déclarer les champs explicitement.
- Conteneur éphémère : `/workspace` persiste, `$HOME` non. Après recréation, l'identité git et le
  jeton du remote disparaissent :
  `git config user.name openhands && git config user.email openhands@all-hands.dev`
  puis `git remote set-url origin https://${GITHUB_TOKEN}@github.com/joynagassi-cyber/MIRACraft.git`.
- Tout travail non poussé est perdu : committer et pousser à chaque étape.

## 8. Règles de travail

- Répondre en **français**.
- Une branche `feat/*` par jalon, merge `--no-ff` sur `main`, push immédiat.
- Avant chaque merge : `npm test`, `npm run lint`, `npm run build`, `npm run check:registry`,
  `npm run smoke:pd-cor-02`, `npm run smoke:mvp-pillars` et
  `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py`
  (0 erreur, 0 lien cassé).
- Le vérificateur docs exige **exactement 58 specs** (00-57) : ne pas en ajouter.
- Toute affirmation de progrès doit s'appuyer sur une exécution réelle, pas sur une relecture.
- Ne jamais écrire dans un projet Supabase qui n'appartient pas à MIRACraft.

## 9. Étape Supabase : critères atteints

- Migration appliquée sur `frhwxttcziluwwnnptnr` (version `20261205163858`) et quatre contrôles SQL
  conformes : table vide, bucket privé, 4 politiques table, 4 politiques objets.
- Aller-retour réel : sauvegarde puis relecture d'un conteneur à empreinte SHA-256 identique.
- Seconde écriture avec un jeton périmé refusée par la base, ligne inchangée.
- 18/18 contrôles de `npm run verify:supabase` verts ; base laissée vide (0 ligne, 0 objet).
- Les tests restent verts, lint/build/docs verts, documentation mise à jour.

Reste ouvert : brancher l'authentification et le stockage cloud dans l'interface (§6.4). Le
transport WASM FigCraft n'est plus le chemin critique depuis ADR-037.

## 10. GitHub Projects (fait le 2026-12-05)

Le secret `GITHUB_PROJECT_TOKEN` (classic PAT, scope `project`) est présent. Le Project
« MIRACraft — Développement » existe : https://github.com/users/joynagassi-cyber/projects/4

**Le board est le plan de référence.** 90 éléments au 2026-12-05 :

- 13 vagues V0–V12 et 6 portes G1–G6 ;
- 5 chantiers transverses (CI/qualité, assets/droits, agent, sécurité/observabilité, docs/ADR) ;
- 64 tâches livrables rattachées à leur vague, chacune avec une preuve vérifiable ;
- l'issue #6 rattachée comme suivi.

Champs : **Status** (À faire / En cours / En revue / Terminé / Bloqué), **Vague**, **Nature**
(Vague/Porte/Chantier/Tâche/Suivi), **Porte**, **Revue**, **Validation**, **HITL**, **Durée**,
**Preuve**, **Cible** (date). Un seul champ de statut : ne pas recréer un « Statut » en doublon, et
ne pas créer de champ « Type » (nom réservé par GitHub).

Six vues : `Toutes les tâches` (table), `Kanban — livraison` (board groupé par Status), `Revue — à
relire` (board, `status:"En revue"`), `HITL — validations humaines` (table), `Bloqués` (table),
`Roadmap des vagues` (roadmap, `nature:Vague`). Détail et procédure de recréation :
[`process/BOARD-VUES.md`](process/BOARD-VUES.md).

**Politique de revue et de validation** : [`process/REVUE-VALIDATION.md`](process/REVUE-VALIDATION.md).
Elle dit qui relit, qui valide, où l'humain doit s'arrêter (HITL), la définition de prêt et de
terminé, et ce que l'agent ne fait jamais seul. Les 13 vagues, 6 portes et 5 chantiers y sont
classés ; les tâches sensibles (licences, import, suppression, auth, release) exigent un HITL même
hors porte.

Règle de travail : tout travail en cours a un item, passé à « En cours » avant de commencer et à
« Terminé » seulement quand sa preuve est exécutée. Un jalon livré met à jour la vague et ses
tâches dans le même mouvement que le merge.

L'API REST classique des Projects est retirée : passer par GraphQL (`createProjectV2`,
`addProjectV2DraftIssue`, `updateProjectV2ItemFieldValue`, `updateProjectV2Field`,
`deleteProjectV2Field`).

Suite immédiate : **décision du propriétaire sur PD-COR-02**, sans rouvrir PD-COR-01. PD-COR-01 est
accepté dans son périmètre ; PD-COR-02 est implémenté et testé techniquement, non accepté. La base
technique est livrée, la fidélité à l'intention est corrigée pour trois domaines, la clarification
reprend son contexte, les dépendants sont signalés `needs_review`, et les validations/attestations
humaines sont désormais liées à une révision exacte. Voir
[`integration/pd-cor-01-r1.md`](integration/pd-cor-01-r1.md) et
[`integration/pd-cor-02-validation-versioning.md`](integration/pd-cor-02-validation-versioning.md).
Les autres travaux M0–M2 restent
ouverts : Operation Bus, agent simulé généralisé, éditeur SVG complet, export PDF, exports Product
HTML/PNG/PDF et e2e Playwright. Les exports Graphic SVG et PNG sont livrés et la recette navigateur
des trois piliers est consignée dans
[`integration/mvp-pillars-validation-2026-12-11.md`](integration/mvp-pillars-validation-2026-12-11.md).
Plan d'exécution détaillé :
[`integration/v1-agent-first-plan.md`](integration/v1-agent-first-plan.md). Le transport WASM
FigCraft ([`integration/v1-wasm-plan.md`](integration/v1-wasm-plan.md)) est historique et hors
chemin critique.
