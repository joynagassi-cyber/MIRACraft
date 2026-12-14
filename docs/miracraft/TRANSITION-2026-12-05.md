# Transition — 2026-12-05

> **Document historique.** Cette transition décrit l'état et le plan FigCraft au 2026-12-05. Depuis
> ADR-037 et ADR-038 (2026-12-11), FigCraft, PhotoCraft et VectorCraft sont hors chemin critique.
> Ne pas suivre le prompt ci-dessous comme plan actif : la référence est
> [`HANDOFF.md`](HANDOFF.md) et le [plan V1 agent-first](integration/v1-agent-first-plan.md).

**Objet :** permettre à un autre agent de reprendre sans relire toute la conversation.
**État de `main` :** voir `git log -1` ; ce document a été mergé en `--no-ff`.

## Prompt à coller

```text
Tu reprends MIRACraft (https://github.com/joynagassi-cyber/MIRACraft), suite créative web
React/TypeScript dont le moteur de composition est FigCraft (Rust). Réponds en français.

1. Lis docs/miracraft/HANDOFF.md en entier, puis docs/miracraft/TRANSITION-2026-12-05.md.
2. Vérifie l'état avant de coder : npm install (PAS npm ci), npm test (76), npm run lint,
   npm run build, npm run check:registry, et
   python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py.
3. Le moteur Rust vit HORS du dépôt : clone joynagassi-cyber/miracraft-figcraft au commit
   113ad665e38b dans /workspace/project/engines/figcraft, puis construis
   engines/mira-engine-figcraft avec CARGO_PROFILE_DEV_DEBUG=0, -j 2,
   CARGO_TARGET_DIR=../../../engines/figcraft/target. Attendu : 13 tests unitaires +
   12 tests de contrat, binaire mira-engine-figcraft-stdio.
4. Le plan de développement complet V0–V12 est dans l'issue #6 :
   https://github.com/joynagassi-cyber/MIRACraft/issues/6
   Il doit être versé dans un GitHub Project « MIRACraft — Développement ». Le jeton
   GitHub App actuel n'a PAS la permission projects ; un classic PAT avec les scopes
   `project` + `public_repo` doit être enregistré par l'utilisateur comme secret
   GITHUB_PROJECT_TOKEN. Vérifie `echo ${#GITHUB_PROJECT_TOKEN}`. S'il est absent, ne
   bricole pas de contournement : demande à l'utilisateur de l'enregistrer, et en
   attendant commence V0 (CI + correction render.yaml/lockfile + ADR-032 à 036 +
   alignement des specs 02/06/30/45/52/56/57).
5. Règles : une branche feat/* par jalon, merge --no-ff sur main, push immédiat. Avant
   chaque merge : tests + lint + build + registry + docs verts. 58 specs exactement,
   ne pas ajouter de spec 58. Ne jamais écrire dans le projet Supabase
   hhgovvrnalibhgpakswi. Toute affirmation de progrès doit s'appuyer sur une exécution
   réelle. Ne présente jamais comme prouvé ce que HANDOFF.md §5 liste comme non prouvé.
6. Supabase : projet frhwxttcziluwwnnptnr, migration 20261205163858 appliquée, 18
   contrôles réels verts, base vide. `npm run verify:supabase` avec SUPABASE_URL,
   SUPABASE_ANON_KEY, SUPABASE_TEST_EMAIL, SUPABASE_TEST_PASSWORD (mot de passe local
   hors dépôt, /workspace/.miracraft-verify/env).
7. Ne pas relancer le comparatif CanvasKit/Paper/Fabric : ADR-031 remplace ADR-023/029
   pour Graphic. La feuille de route v1.7 phases 1–4 est périmée pour Graphic.
```

## État vérifié au 2026-12-05

| Élément | État |
|---|---|
| `main` | `bebf7c0` avant ce document ; merge `--no-ff` de la transition ensuite |
| Tests TS | 76/76 |
| Tests gateway Rust | 13 unitaires + 12 de contrat |
| Supabase | migration `20261205163858` appliquée, 18/18 contrôles réels, 0 ligne / 0 objet |
| Conteneur `.miracraft` | pack/unpack, stockage local, stockage Supabase, panneau d'ouverture |
| Navigateur | aucun moteur : pas de transport WASM, on ouvre/inspecte/retélécharge seulement |
| Auth | absente de l'interface |
| PhotoCraft / VectorCraft | aucun binding headless prouvé |
| Export inter-moteurs | non prouvé |
| CI | absente (`.github/` inexistant) |
| Render | `render.yaml` utilise `npm ci`, documenté cassé |

## Décisions et blocages

- **ADR-031** : FigCraft socle de composition ; PhotoCraft raster ; VectorCraft vecteur ;
  gateway JSON 9 opérations ; conteneur `.miracraft` ; pas de workspace Cargo commun.
- **D-PATER** : composition d'affiches déterministe, score + porte qualité, sorties éditables.
- **Supabase** : projet `frhwxttcziluwwnnptnr`, bucket privé, RLS 4+4, CAS sur `updated_at`.
- **GitHub Projects** : le jeton `GITHUB_TOKEN` est un GitHub App `openhands-ai` avec
  `issues: write` mais **sans `projects`**. Les Projects user-owned exigent un **classic
  PAT** (`project` + `public_repo`) ; les fine-grained PAT ne peuvent pas y accéder.
- **Secret manquant** : `GITHUB_PROJECT_TOKEN` n'est pas injecté dans l'environnement.
  Le plan est consigné dans l'issue #6 en attendant.

## Prochaine action

1. Si `GITHUB_PROJECT_TOKEN` est présent : créer le Project « MIRACraft — Développement »
   (`gh project create --owner joynagassi-cyber`), champs Vague/Statut/Porte/Durée/Preuve,
   puis importer les 13 vagues, 6 portes, chantiers et backlog des 30 jours depuis
   l'issue #6.
2. Sinon : V0 du plan — CI GitHub Actions (TS + Rust + docs), correction de
   `render.yaml`/lockfile, ADR-032 à 036, alignement des specs, gel du prototype.

## Pièges à ne pas redécouvrir

- `npm ci` échoue (lockfile sans binaires optionnels de plateforme) : `npm install`.
- Rust 1.95 / edition 2024 ; `CARGO_PROFILE_DEV_DEBUG=0` et `-j 2` pour tenir dans 25 Go.
- Le clone FigCraft doit être dans `/workspace/project/engines/figcraft`, pas
  `/workspace/engines` (chemins `../../../engines/figcraft` du crate).
- Répliquer `[patch.crates-io] krilla` de craft-libs, sinon `craft-pdf` ne compile pas.
- En navigateur, les polices ne sont pas scannées seules ; il faudra un sous-ensemble
  embarqué et licencié.
- `src/pages/*.tsx` est du code mort ; les vues sont dans `src/App.tsx`.
- `node --test` exécute les `.ts` en strip-only : pas de parameter properties, pas d'enum.
- Conteneur éphémère : `/workspace` persiste, `$HOME` non. Committer et pousser tôt.

## Non prouvé (HANDOFF §5)

Isolation entre deux comptes authentifiés, authentification dans l'interface, moteur dans
le navigateur, bindings PhotoCraft/VectorCraft, export inter-moteurs, undo atomique
multi-moteurs, polices WASM, profil release.
