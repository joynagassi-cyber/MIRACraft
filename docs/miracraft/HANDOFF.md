# Briefing agent — reprendre MIRACraft

## 0. Prompt de reprise (à coller dans une nouvelle session)

```text
Tu reprends MIRACraft (https://github.com/joynagassi-cyber/MIRACraft), suite créative web
React/TypeScript. La cible long terme est FigCraft (Rust) ; la première version utile suit
ADR-037 et ADR-038 (proposés) : agent-first, documents structurés, studio visuel unifié,
FigCraft suspendu. Réponds en français.

1. Clone le dépôt et lis docs/miracraft/HANDOFF.md en entier : c'est le briefing de passation.
   Lis aussi ADR-037 et ADR-038 (proposés) et le plan V1 agent-first : la première version utile
   suspend FigCraft/WASM, unifie Graphic + Brand et valide la boucle agentique avec un Brand System
   transversal, un document Graphic SVG et un document Product Design DOM.
2. Installe et vérifie AVANT de coder : npm ci, puis npm test (123 tests),
   npm run lint, npm run build, npm run check:registry, et
   python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py.
   Si un de ces contrôles échoue, répare-le d'abord et dis-le-moi.
3. Le moteur Rust vit HORS du dépôt : clone joynagassi-cyber/miracraft-figcraft au commit
   113ad665e38b dans <workspace>/engines/figcraft, puis construis engines/mira-engine-figcraft
   avec CARGO_PROFILE_DEV_DEBUG=0, -j 2, CARGO_TARGET_DIR=../../../engines/figcraft/target.
   Détails et pièges : HANDOFF.md §2 et §7.

État : gateway, conteneur .miracraft, stockage local, stockage Supabase (migration appliquée et
aller-retour réel vérifié) et panneau d'ouverture dans l'interface sont livrés et testés. Rien ne
fonctionne encore dans le navigateur côté moteur (pas de transport WASM) : on ouvre, inspecte et
retélécharge un projet, on ne l'édite pas.

Prochaine étape ouverte : voir §5. Le stockage Supabase n'est plus une inconnue : migration appliquée
sur `frhwxttcziluwwnnptnr`, 18 contrôles réels verts. Détails et rejeu : §6 et
[`integration/supabase-projects.md`](integration/supabase-projects.md).

Règles : une branche feat/* par jalon, merge --no-ff sur main, push immédiat (le conteneur peut
être détruit à tout moment), tests + lint + build + docs verts avant chaque merge. Toute
affirmation de progrès doit s'appuyer sur une exécution réelle. Ne présente jamais comme prouvé
ce que HANDOFF.md §5 liste comme non prouvé.
```

Document de passation. Il décrit l'état **réel** du dépôt au 2026-12-05, ce qui est prouvé,
ce qui ne l'est pas, et les pièges qui coûtent du temps quand on les découvre en route.

## 0 bis. Pivot proposé au 2026-12-10 — architecture V1 agent-first (ADR-037/ADR-038)

Le propriétaire du produit a engagé une révision des priorités : la première version utile doit
valider la boucle **« décrire → l'agent crée un document structuré → l'utilisateur ajuste »** avant
d'investir dans FigCraft/WASM.

- Décisions proposées : [ADR-037](architecture/v1.7/adr/ADR-037.md) (agent-first, documents
  structurés, FigCraft suspendu) et [ADR-038](architecture/v1.7/adr/ADR-038.md) (studio visuel
  unifié Graphic + Brand, Brand System transversal) — statut **Proposé**, pas encore accepté.
- Plan d'exécution : [integration/v1-agent-first-plan.md](integration/v1-agent-first-plan.md).
- Maquette de référence : [miracraft-studios-v5.html](../../miracraft-studios-v5.html).
- **Un seul environnement visuel** : Brand construit le Brand System ; Graphic produit des
  documents multipages/multiformats ; Product Design consomme les tokens.
- Documents V1 : `BrandSystemV1`, `GraphicDocumentV1` (SVG, Fabric.js en première intention) et
  `ProductDocumentV1` (HTML/CSS/React DOM).
- Le Brand System contient tokens, assets, composants, règles et releases. Les documents le
  référencent avec un mode `pinned` / `follow-latest` / `selective` ; aucune mise à jour silencieuse.
- FigCraft/WASM, PhotoCraft et VectorCraft : **suspendus pour la V1**, forks et preuves conservés.
  Le job CI `wasm` (~17 min) ne bloque plus les PR : il ne tourne que sur demande
  (`workflow_dispatch`, entrée `wasm=true`).
- Aucun code produit n'a encore été modifié pour ce pivot ; la CI et les tests existants restent la
  référence.

Tant que ADR-037 et ADR-038 ne sont pas acceptés, ne pas présenter la V1 agent-first comme décidée.

## 1. Mission

MIRACraft est une suite créative web : une interface unique, plusieurs moteurs de composition.
FigCraft (Rust) sert de socle de composition, PhotoCraft traitera le raster, VectorCraft le
vecteur. Le navigateur ne voit jamais les types internes d'un moteur : tout passe par un
gateway JSON versionné (9 opérations), et les projets sont des conteneurs `.miracraft`.

Décision structurante : [`architecture/v1.7/adr/ADR-031.md`](architecture/v1.7/adr/ADR-031.md).
Contrat du gateway : [`integration/engine-gateway.md`](integration/engine-gateway.md).
Format de projet : [`integration/project-format.md`](integration/project-format.md).

## 2. Démarrage

```bash
git clone https://github.com/joynagassi-cyber/MIRACraft && cd MIRACraft
npm ci                          # lockfile complet ; npm install si tu modifies les dépendances
npm test                        # 123 tests, doit être entièrement vert
npm run lint && npm run build
npm run dev                     # application, vue Projets = #/projects
```

Le moteur Rust se construit à part, et **hors du dépôt** :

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
  - Reste : GC des assets non référencés, édition pilotée par le gateway, exports PNG/SVG/PDF
    dans l'interface, e2e Playwright.

## 5. Ce qui n'est PAS prouvé

À ne pas présenter comme acquis :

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

- `npm ci` fonctionne (vérifié sur clone neuf le 2026-12-05). Le vrai piège Render :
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
  et `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` (0 erreur, 0 lien cassé).
- Le vérificateur docs exige **exactement 58 specs** (00-57) : ne pas en ajouter.
- Toute affirmation de progrès doit s'appuyer sur une exécution réelle, pas sur une relecture.
- Ne jamais écrire dans un projet Supabase qui n'appartient pas à MIRACraft.

## 9. Étape Supabase : critères atteints

- Migration appliquée sur `frhwxttcziluwwnnptnr` (version `20261205163858`) et quatre contrôles SQL
  conformes : table vide, bucket privé, 4 politiques table, 4 politiques objets.
- Aller-retour réel : sauvegarde puis relecture d'un conteneur à empreinte SHA-256 identique.
- Seconde écriture avec un jeton périmé refusée par la base, ligne inchangée.
- 18/18 contrôles de `npm run verify:supabase` verts ; base laissée vide (0 ligne, 0 objet).
- Les 76 tests restent verts, lint/build/docs verts, documentation mise à jour.

Reste ouvert : brancher l'authentification et le stockage cloud dans l'interface (§6.4), puis le
transport WASM (§5).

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

Suite immédiate : V1 — crate `mira-engine-figcraft-wasm`, worker, `describe()` dans le navigateur,
puis mesures G1. Plan d'exécution détaillé, arborescence, protocole worker, points durs, budgets,
découpage en 4 semaines et checklist de sortie :
[`integration/v1-wasm-plan.md`](integration/v1-wasm-plan.md).
