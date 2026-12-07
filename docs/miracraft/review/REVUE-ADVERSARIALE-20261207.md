# Revue adversariale indépendante — MIRACraft

**Date d’exécution de cette revue :** 2026-11-30 (UTC, date système Arena)  
**Livrable demandé :** `docs/miracraft/review/REVUE-ADVERSARIALE-20261207.md`  
**Cible examinée :** `joynagassi-cyber/MIRACraft`, HEAD `57b83267f6c399ad8c05d0c6ea2e47aa654b65a2` (`origin/main`)  
**Branche d’intégration Arena imposée par l’environnement :** `arena/e76caa16-aurora-official`, base `ce0112803045a796293326d3c82d47f28ded528c`. Le nom `review/adversarial-20261207` demandé ne peut pas être créé/sélectionné dans cette session; le livrable est donc déposé sur la branche active, sans PR.  
**Périmètre de modification :** ce rapport seulement dans le checkout Arena. Aucune modification produit dans le clone MIRACraft; les trois mutations de test ont été effectuées dans `/tmp/adversarial-mutations`, puis annulées.

> **Note de traçabilité sur A1–A20.** Le dépôt ne contient pas de registre nommé A1–A20. Le tableau ci-dessous numérote les affirmations auditées à partir des preuves et engagements explicitement documentés dans `HANDOFF.md`, le spike WASM, ADR-032/034/036 et le rapport d’import. Les références plus haut font foi si un libellé A1–A20 original différait.

## Verdict exécutif

**V1 : NO-GO à prononcer comme décision de porte; état réel : G1 non prononcée. V2 import : prototype technique partiel, pas une livraison d’import conforme à ADR-036.** Le code web soumis aux contrôles locaux passe tests, lint, build, registre et vérificateur documentaire. Cela prouve un socle TypeScript/documentaire vert sur cette révision, pas l’exécution actuelle de WASM dans un navigateur, ni les budgets G1, ni l’intégration du moteur au studio Graphic.

La preuve CI GitHub consultée affiche une conclusion `success` pour le SHA ciblé, y compris un job Rust natif et un test de déploiement Render. **Réserve temporelle importante :** l’API GitHub renvoie pour ce run des horodatages `2026-12-07T22:05–22:06Z`, postérieurs à la date système de cette revue, 2026-11-30. Le statut `success` est observé dans la réponse de `gh`; la chronologie future est incohérente et doit être expliquée avant de traiter ce run comme preuve datée contemporaine.

Les démonstrations WASM, Worker, EngineLab et import Graphic du HANDOFF sont des résultats historiques rapportés, pas des reproductions de ce tour. Ce tour n’a pas accès à Cargo/Rust/wasm-bindgen ni à Chromium; les quatre smokes navigateur et le build WASM ont échoué à l’étape de prérequis, sans atteindre le scénario applicatif. Le HANDOFF §5 interdit justement de transformer ces absences de preuve en acquis.

## État A1–A20

| ID | Affirmation examinée | Verdict adversarial | Preuve et limite |
|---|---|---|---|
| A1 | Le gateway Rust natif et son contrat ont des tests exécutables | **PROUVÉ pour le CI du commit, non reproduit localement** | `gh run view 47930169512 --repo joynagassi-cyber/MIRACraft --json …` rapporte `Gateway Rust et contrat` success, tests (13 unitaires + 12 contrat), binaire stdio success. CI `.github/workflows/ci.yml:71–103`. Run SHA `57b8326…`; réserve sur l’horodatage futur ci-dessus. |
| A2 | Le crate `mira-engine-figcraft-wasm` compile et ses tests passent | **NON VÉRIFIABLE ICI; non couvert par le CI observé** | `npm run build:wasm` → exit 1, `outil manquant : cargo`. Dans le workflow, le job Rust se place dans `engines/mira-engine-figcraft` et ne build que `mira-engine-figcraft-stdio` (`.github/workflows/ci.yml:94–103`); aucune étape WASM n’y figure. |
| A3 | Le module optimisé et compressé tient 10 Mo | **DOCUMENTÉ, non reproduit; seuil à repréciser** | Spike §§9.1/9.4 rapporte 9 402 814 octets gzip avec `gzip -9 -n`; HANDOFF §4 L121 l’arrondit à 9 402 814. Le profil navigateur rapporte cependant 9 584 010 octets transférés (§10 L169), non égal à la mesure locale annoncée. Aucun module n’a été généré ici (`cargo` absent); le test reste historique. |
| A4 | La police embarquée est licenciée et son manifeste couvre les octets par hash | **PARTIELLEMENT PROUVÉ** | Cette exécution a vérifié `sha256sum`: police `28ad03c160035efbf78397da532d3ee4b61543590e4f7de422a5e47b47c7a482`, 34 780 octets; le manifeste donne même taille/hash et licence. Le code Rust vérifie aussi hash et longueur (`engines/mira-engine-figcraft-wasm/src/fonts.rs:71–95`); le fichier de licence est présent. La compilation/exécution des tests Rust et l’exhaustivité des glyphes/attributions ne sont pas reproduites ici. |
| A5 | Le renderer WASM a été mesuré dans Chromium et donne le rendu/temps annoncé | **NON VÉRIFIABLE ICI** | `npm run smoke:wasm` → exit 1 : Chromium absent à `/usr/bin/chromium`. Les 1 030 ms, 158 px et empreintes identiques de HANDOFF §4 L124–125/§10 sont donc des preuves historiques uniquement. Safari/Firefox/mobile, réseau réel et mémoire linéaire WASM sont explicitement exclus par HANDOFF §5 L142–144 et spike §10 L182–183. |
| A6 | Le client typé et le worker valident le contrat et sérialisent les requêtes | **CODE + tests doubles prouvés; exécution worker réelle non vérifiable ici** | Les 5 tests du client figurent dans `src/engines/wasm/client.test.ts`; `npm test` passe. `npm run smoke:worker` → exit 1 : Chromium absent. L’assertion historique des 24 capacités n’est pas rejouée. |
| A7 | EngineLab permet un parcours moteur utilisable | **EXISTENCE DU CODE prouvée; parcours navigateur NON VÉRIFIABLE ICI** | `src/pages/EngineLab.tsx` contient create/text/rectangle/preview/export. `npm run smoke:lab` → exit 1 : Chromium absent. Le code n’établit pas que le studio Graphic ou le stockage de projets l’utilisent; HANDOFF §5 L140–141 dit explicitement que ce n’est relié ni au stockage, ni à l’undo applicatif, ni aux studios. |
| A8 | Le planificateur Graphic convertit les formes/pages et rend visibles les pertes | **PROUVÉ au niveau des tests unitaires du plan** | `npm test` : 88/88. `src/engines/import/graphic-import.test.ts` couvre stats, pertes, captures de pages/cadres, visibilité/verrouillage et références. Trois mutations indépendantes du planificateur ont chacune fait échouer un test ciblé dans le worktree isolé (détails ci-dessous). Cela ne prouve pas un import moteur réel. |
| A9 | L’import Graphic complet passe dans un navigateur | **NON VÉRIFIABLE ICI** | `npm run smoke:import` → exit 1 : Chromium absent à `/usr/bin/chromium`. Le script est bien déclaré dans `package.json` L24 et exécute Playwright; son résultat JSON présent dans le rapport d’import n’a pas été reproduit. |
| A10 | Les pages et objets de l’import ont la structure attendue dans FigCraft | **PLAN partiellement prouvé; scène moteur seulement documentée** | Tests unitaires vérifient `page.add`, `frame.create`, parent capturé et statistiques du plan. Le rapport `v2-import-graphic-2026-12-05.md` annonce 2 pages/9 nœuds, mais ce résultat est le smoke historique; aucune exécution Chromium/WASM actuelle. |
| A11 | Les images d’un document Graphic sont réellement importées avec leurs octets | **NON PROUVÉ** | Le rapport d’import §48–52 reconnaît qu’aucun `image.place` avec vrais octets n’a été exercé dans le smoke. Les tests vérifient surtout le plan; les données embarquées ne sont pas validées par un round-trip visible. |
| A12 | `stroke.set` est accepté par FigCraft | **NON PROUVÉ** | Le rapport d’import §48–50 l’admet : aucun `stroke.set` accepté observé; le jeu smoke n’émet pas les contours. Le test unitaire d’échec vérifie un refus simulé, pas une réussite moteur. |
| A13 | L’import crée un `.miracraft` ouvrable | **RÉFUTÉ pour l’état livré** | Le rapport d’import §53 dit qu’aucun conteneur n’est produit; `executeGraphicImport` ne fait qu’appeler le callback de commandes (`src/engines/import/graphic-import.ts:222–241`). ADR-036 attend pourtant un conteneur ouvrable (§44–56, §77–82). |
| A14 | L’import est idempotent en pratique | **NON PROUVÉ / pas implémenté** | `importKey()` calcule `documentId@revision` (`src/engines/import/graphic-import.ts:42–44`); le rapport d’import §55–56 constate l’absence de registre empêchant un second import. Une clé calculée et testée ne démontre pas l’effet idempotent. |
| A15 | G1 est GO car les budgets essentiels sont tenus | **NON : porte non prononcée** | ADR-032 reste « Proposé — à confirmer par G1 » (L3) et exige plusieurs navigateurs, mémoire, preview, export (L36–42, L72–76). Le plan de sortie réclame le rapport G1 et les quatre environnements (`docs/miracraft/integration/v1-wasm-plan.md:95–127`). Il manque le rapport de porte, Firefox/Safari/mobile, mémoire WASM et exports/browser complets. |
| A16 | Le worker répond aux contraintes d’annulation, de blobs transférables et de timeout | **ÉCART ADR-032** | Le client rejette un timeout puis retire l’ID pending, mais n’envoie aucune annulation (`client.ts` L50–64); le worker n’accepte que `handle/describe/fonts/fontsManifest` et n’a aucun protocole cancel (`protocol.ts` L4–14; worker L26–49). Une commande déjà dans la file peut donc muter le document après timeout côté client. Tous les messages restent JSON; l’import image base64 (`src/engines/import/graphic-import.ts:48–50, 107–110`) ne suit pas l’exigence `ArrayBuffer` transférable d’ADR-032 L52–58. |
| A17 | Les ADR-031/034/036 sont respectés par l’intégration produit | **PARTIEL / incohérence d’état** | La passerelle/worker reste une expérimentation: HANDOFF §5 L140–141 indique qu’elle n’est pas connectée aux studios. ADR-034 étend SHA-256, provenance/licence et suppression/refcount à chaque asset (§39–47), mais le chemin d’import image n’adresse pas le contenu par hash ni ne produit de provenance; les preuves refcount/publication sont reportées en V2 (§59–62). |
| A18 | Le registre docs reste à exactement 58 specs et sans liens cassés | **PROUVÉ dans ce tour** | Exécution du vérificateur : exit 0, 58 specs, 542 critères uniques, 122 liens locaux vérifiés, aucun lien cassé ni erreur. Le vérificateur impose bien 58 (HANDOFF §8 L208). |
| A19 | Le socle Supabase est sûr et l’état actuel est non invasivement vérifié | **ÉTAT actuel prouvé en lecture seule; isolation multi-compte non prouvée** | Dans le projet autorisé `frhwxttcziluwwnnptnr`, `list_migrations` a retourné `20261205163858/miracraft_projects`; `get_project_health` indique auth/db/storage healthy; deux requêtes `SELECT` ont constaté 0 ligne `miracraft_projects`, 0 objet `miracraft-projects`, quatre politiques propriétaires sur la table et quatre sur `storage.objects`. Aucun insert/update/delete, migration, login ni nettoyage n’a été lancé. La migration locale lie les politiques à `owner = auth.uid()` (SQL L26–62). Cela ne prouve pas le scénario négatif avec deux comptes; HANDOFF §5 L136–139 le classe non prouvé et l’app n’a pas d’auth cloud. Le projet `hhgovvrnalibhgpakswi` n’a pas été touché. |
| A20 | L’issue #6 reflète l’état courant et les sorties G1 sont acquises | **FAUX / issue ouverte et stale** | `gh issue view 6 --repo joynagassi-cyber/MIRACraft` renvoie `OPEN`. Son corps d’ouverture dit encore « `.github/` absent », « 76 tests » et que Render `npm ci` est cassé; ces déclarations sont contredites par les fichiers actuels, HANDOFF §4 (CI et Render réparés) et le run CI observé. Les tâches G1 restent une checklist non prononcée; le plan d’issue ne constitue pas une preuve d’exécution. URL: https://github.com/joynagassi-cyber/MIRACraft/issues/6 |

## Constats hiérarchisés et tests correctifs requis

### F-01 — Bloquant de décision : G1 reste indécidable, donc ne pas annoncer V1 GO

- **Éléments :** ADR-032 L3 et L72–80 laisse la décision au propriétaire après mesures. Les budgets exigent desktop/mobile, Chrome/Firefox/Safari, mémoire, aperçu et export. Le rapport spike précise lui-même les exclusions navigateur dans §5 et §10. Le présent environnement ne peut même pas relancer Chromium.
- **Risque :** confondre « wasm techniquement faisable sur une machine / un navigateur » avec conformité aux budgets produits et appareils nommés.
- **Test correctif :** CI (ou pipeline dédié) construit le crate WASM épinglé, génère le glue, exécute create → edit → preview → PNG/SVG → save/reopen avec hashes; mesure gzip selon unité décimale, cold start, mémoire linéaire WASM, A4 aperçu/export; matrice Chrome, Firefox, Safari et Android réel, résultats versionnés et examinés par le décideur G1. Échec d’un seuil = NO-GO explicite, pas une extrapolation.

### F-02 — Bloquant CI : le crate WASM et ses tests ne sont pas dans le workflow

- **Éléments :** `.github/workflows/ci.yml` vérifie seulement le gateway natif et le binaire stdio. Il ne compile pas `mira-engine-figcraft-wasm`, ne lance pas `tests/fonts.rs`, ne vérifie pas wasm-bindgen ni le résultat optimisé.
- **Risque :** les contrôles verts TypeScript et le job Rust natif peuvent coexister avec un WASM cassé ou des tests de police rouges.
- **Test correctif :** ajouter un job Rust/WASM avec toolchain/cible épinglées; `cargo test` natif du crate wasm, build release pour `wasm32-unknown-unknown`, vérification du glue/imports, hash/manifest, taille après `wasm-opt -Oz` et smoke navigateur. Une absence de navigateur ne doit pas produire un succès vert par `SKIP` silencieux.

### F-03 — Bloquant V2 : import Graphic n’est pas une migration/idempotence de projet

- **Éléments :** l’implémentation est un plan + exécuteur de commandes; pas de packaging `.miracraft`, de registre anti-doublon ni d’adressage/provenance des assets. Les propres limites du rapport d’import §§48–56 et les exigences ADR-036 §§44–64, 77–82 se contredisent comme état de sortie. `stroke.set` et les images réelles restent sans preuve de réussite.
- **Risque :** annoncer « import V2 » alors que des objets peuvent être manquants, des retries produire des doublons et la sauvegarde/réouverture n’est pas vérifiée.
- **Test correctif :** fixture gelée pour tous ObjectKind et plusieurs pages; image PNG/SVG réelle avec empreinte, stroke accepté/refusé, erreurs partielles et rapport utilisateur; produire un `.miracraft`, pack/unpack/reopen byte-identique; répéter l’import de la même clé et vérifier zéro nouveau nœud; prouver que la source prototype n’est jamais mutée. E2E Playwright avec Chromium et artefacts/hashes attachés.

### F-04 — Élevé : timeout n’est pas annulation et les gros blobs ne sont pas transférables

- **Éléments :** `FigcraftWasmClient.send()` supprime le pending au timeout, mais le message reste dans la file worker; aucune opération d’annulation n’existe. Le worker sérialise les corps JSON. C’est différent des exigences d’ADR-032 L52–58 (annulation coopérative, `ArrayBuffer` transférable). `EngineLab.tsx` contient aussi des casts de résultats (`as { blob… }`, lignes 64, 93, 111, 124) après validation de l’enveloppe, sans validation locale du payload métier.
- **Risque :** effets retardés invisibles après timeout; copies base64 et pression mémoire pour gros fichiers; casts peuvent masquer un payload mal formé.
- **Test correctif :** worker simulé qui bloque une commande puis la laisse reprendre après timeout; prouver annulation avant mutation et nettoyage des buffers; test de corrélation tardive et de worker error; `ArrayBuffer` transféré avec détachement côté expéditeur; schémas Zod des `result` consommés par EngineLab et tests de valeurs malformées.

### F-05 — Élevé UX/validation : les règles responsive sont documentées mais non validées visuellement

- **Éléments :** la spécification responsive exige revue à 360/600/900/~930/1279/1280 px et avertit qu’elle ne vaut pas validation d’usage (responsive-addendum L3, L19–21). La revue n’a pas pu lancer Chromium. L’utilisateur demandait un rail de pages de 120 px; le code conserve `--mc-page-rail:80px` (`studio-workspace.css` L11) et le document responsive dit aussi 80 px (L9–10): écart de décision explicite à arbitrer. Les règles 930px de canvas 240px, tiroir propriétés, agent centré max 720px et boutons 40px sont visibles dans CSS L114, L280–288 et agent L222–235; ce sont des règles source, pas des résultats d’écran.
- **Risque :** chevauchement/illisibilité à 930px, divergence du rail demandé, éléments accessibles au clavier seulement sur le papier; pas de preuve visuelle/a11y.
- **Test correctif :** captures automatisées des 6 largeurs et comparaison visuelle; test clavier pages/en-tête/tiroir/agent, focus trap des dialogs, états de focus, zoom-ajuster et canvas; audit axe/contraste distinct. Résoudre avant les captures l’écart 80 vs 120 px et enregistrer la décision. Le `aria-live`, labels et classes `.mc-sr-only` existent, mais ne remplacent pas ces tests.

## Angles d’attaque supplémentaires

- **Tests non ramassés :** `npm test` découvre 88 tests TypeScript dans 9 fichiers `*.test.ts`; il ne découvre pas les deux tests Rust des polices comme tests Node. Le CI ajoute des tests du gateway natif mais pas ceux du crate WASM. Le chiffre « 88 » ne doit pas être comparé sans qualification au « 81 tests TS » du HANDOFF §4 L109.
- **Mutations :** worktree jetable `/tmp/adversarial-mutations`, base `57b8326`; chacune a été appliquée, testée et restaurée. (1) suppression de la propriété `locked` → test « verrouillage et visibilité » échoue, exit 1; (2) rattachement du contenu page 2 à `${root}` au lieu du frame capturé → test du plan échoue, exit 1; (3) rejet de chaînes littérales dans la résolution de références → test de l’exécuteur échoue, exit 1. Chaque run a rapporté 4 pass / 1 fail; worktree final nettoyé. Ces mutations valident une part de la suite import, pas l’intégration moteur.
- **Contrat et timeouts :** le timeout est testé au niveau rejet du client (20 ms) seulement; le test ne vérifie pas que le worker n’exécute pas ensuite l’action. Voir F-04.
- **Casts :** des casts sont présents dans `figcraft.worker.ts` L12 et L19 (`DedicatedWorkerGlobalScope`, `GlueModule`), dans `graphic-import.ts` L213/L217 et `EngineLab.tsx` L64/L93/L111/L124. Ils ne sont pas nécessairement incorrects, mais la validation runtime du contenu moteur/du glue n’est pas complète. La phrase « aucun cast évident dans EngineLab » est donc infirmée par lecture directe.
- **Secrets/scripts :** aucun secret n’a été affiché ni soumis. Aucun script Supabase modifiant ni vérificateur `npm run verify:supabase` n’a été exécuté (ce dernier crée des données de test d’après son contrat/documentation). Les requêtes Supabase faites ici étaient exclusivement `SELECT`/list/health sur le projet autorisé. `npm ci` a signalé 35 vulnérabilités npm; aucune triage d’advisories n’a été faite dans cette revue, donc pas de conclusion de gravité.
- **Reproductibilité/outillage :** Node `v22.22.3`, alors que `package.json` L6–8 exige `>=24.22.3`; `npm ci` passe avec avertissement `EBADENGINE`. Le clone externe FigCraft n’est pas présent dans l’environnement d’audit; Rust/Cargo, wasm-bindgen et Chromium sont absents. Le succès local TS ne couvre pas ces outils.
- **CI :** run `47930169512` `success` sur le SHA audité; les trois jobs web, render et Rust sont success, selon `gh run view`. La vérification temporelle reste requise; ce run ne prouve pas WASM/browser. Run précédent consulté: `47928121815`, success, SHA `9d565df…`, même anomalie de date future.
- **Issue #6 :** ouverte. Le corps combine des constats de départ désormais anciens (CI absent, tests 76, Render cassé) et le plan V0–V12. L’issue ne constitue ni un registre d’état courant ni une preuve de sortie G1.

## Éléments solides effectivement prouvés

1. Sur le HEAD `57b8326…`, l’exécution `npm test` a produit **88 tests, 88 pass, 0 fail**; seconde exécution avec reporter spec: mêmes résultats (durée affichée 2,15 s).
2. `npm run lint` exit 0; `npm run build` exit 0. Le build Vite a produit le bundle web, mais aucun moteur WASM public généré n’était présent: le succès n’est pas preuve d’exécution WASM.
3. `npm run check:registry` exit 0, **7 contrôles PASS**.
4. `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` exit 0: **58 specs, 542 critères uniques, 122 liens locaux**, aucun lien cassé/erreur.
5. Les trois mutations import ont été tuées par au moins un test chacune, avec exit 1 attendu.
6. Les refs remote des six branches demandées ont été examinées: leurs commits de tête sont ancêtres de `origin/main` (merged): `feat/v1-fonts` `6b2a968…`, `feat/v1-browser-smoke` `caeb51e…`, `feat/v1-worker` `b90da5e…`, `feat/v1-engine-lab` `8b46d8f…`, `feat/v1-font-manifest` `f404ede…`, `feat/v2-graphic-import` `cb8581e…`. Les commits de merge correspondants apparaissent dans l’historique de `origin/main` jusqu’à `57b8326…`. Leur fusion ne transforme pas les rapports historiques en reproduction de cette revue.
7. État Supabase courant observé sans mutation sur le projet MIRACraft autorisé: migration version `20261205163858`, services auth/db/storage healthy, tables/objets à zéro, 4 politiques `owner` pour la table et 4 pour storage. La séparation entre deux comptes reste NON PROUVÉE selon HANDOFF §5.
8. Le manifeste de police correspond au hash et à la taille du fichier sur disque. Cela ne prouve ni la distribution complète des glyphes requis, ni un rendu navigateur actuel.

## Écarts documentaires vérifiables

- `docs/miracraft/HANDOFF.md` §4 L109 annonce **81 tests TS**; le `npm test` exécuté ici trouve **88**. Mettre à jour la référence historique ou indiquer clairement sa date et sa base.
- HANDOFF §4 L118–130 raconte déjà le rendu Chromium, les smokes Worker/Lab et une mesure V1; §5 L142–147 en borne correctement les limites. Les chiffres de §4 sont non reproduits ici; ne pas les porter au statut « preuve de cette revue ».
- Le spike WASM §§9–13 et le rapport d’import contiennent des limites utiles, mais leur statut opérationnel n’est pas rendu par un rapport récent de porte G1. Le `G1` reste une décision attendue, pas un résultat déduit des nombres.
- `v2-import-graphic-2026-12-05.md` §30 décrit correctement `npm run build:wasm && npm run smoke:import`; ce script existe dans `package.json` L20–24. Aucun écart de nommage n’a été trouvé pour `smoke:import`.
- ADR-036 demande un `.miracraft` ouvrable, une clé idempotente avec effet anti-doublon et couverture de tous les objets; le rapport d’import §§48–56 admet que conteneur, exécution d’image réelle, `stroke.set` accepté et registre d’idempotence manquent. Ce n’est pas une contradiction cachée: c’est un incrément partiel qui ne doit pas être présenté comme preuve de la sortie ADR.
- L’issue #6 contient des constats de départ périmés. HANDOFF §4 L110–116 et le workflow courant montrent une CI et une correction Render; le corps de l’issue doit être annoté avec les états et preuves actuels, sans écraser le plan historique.
- Le projet demande un rail de pages 120 px; le complément responsive et le code courant indiquent 80 px. Documenter une décision explicite (et corriger la spec ou le code) avant validation visuelle.
- Les horodatages du run GitHub `47930169512` sont postérieurs à la date système de ce rapport. Signaler l’anomalie au propriétaire plutôt que de normaliser silencieusement les dates.

## Cinq actions bloquantes, ordonnées

1. **Prononcer G1 seulement après mesures reproductibles complètes** : créer le rapport G1 versionné; couvrir taille décimale, cold start, mémoire WASM, A4 preview/export, Chrome/Firefox/Safari et appareil Android réel; décision GO/NO-GO par le propriétaire.
2. **Mettre WASM dans la CI** : toolchain et dépendances épinglées, `cargo test` du crate WASM, build wasm32, wasm-bindgen/wasm-opt, contrôle de manifeste/hash/budget; faire échouer la CI en cas d’absence d’artefact ou de test non exécuté.
3. **Fermer le contrat worker** : implémenter et tester annulation coopérative et sémantique de timeout (aucune mutation après timeout/annulation), transport `ArrayBuffer` transférable, validation des payloads de résultat; vérifier les erreurs/worker crash et réponses tardives.
4. **Compléter ADR-036 avant d’appeler cela V2** : image et contour exercés sur moteur réel, rapport de pertes visible, `.miracraft` réellement packé/réouvert, anti-doublon effectif, empreinte déterministe, tests source immuable et tous les ObjectKind; mise à jour du rapport avec les limites restantes.
5. **Valider UX et l’état documentaire avec preuve visuelle** : arbitrer 80/120 px; exécuter captures et clavier aux largeurs spécifiées, audit a11y/contraste distinct; aligner HANDOFF (81/88), issue #6 et rapports WASM/import sur les preuves datées et l’état G1. Réconcilier l’anomalie d’horodatage CI.

## Journal des commandes et contrôles

Durées mesurées par l’environnement; `—` signifie que le résumé d’exécution conservé ne donne pas de durée fiable. Codes de sortie explicités. Tous les contrôles de code ont été lancés dans le worktree détaché `/tmp/adversarial-main` sur le SHA indiqué.

| Contrôle / commande | Code | Durée / extrait vérifiable |
|---|---:|---|
| `npm ci` | 0 | 31,9 s; avertissement `EBADENGINE` Node 22.22.3 vs `>=24.22.3`; rapport npm mentionne 35 vulnérabilités. |
| `npm test` | 0 | 6,2 s; 88 pass, 0 fail. |
| `node --test --test-reporter=spec` | 0 | 2,15 s; 88 tests, 88 pass, 0 fail, 0 skipped. |
| `npm run lint` | 0 | 6,6 s. |
| `npm run build` | 0 | 12,9 s; Vite 8.4.0, JS 412,64 kB / 125,51 kB gzip. |
| `npm run check:registry` | 0 | 7 contrôles PASS. |
| `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` | 0 | 58 specs; 542 critères; 122 liens; aucun lien cassé/erreur. |
| `git ls-remote --heads origin …` pour les six branches demandées | 0 | refs distantes présentes; leurs commits ont ensuite été confirmés ancêtres de `origin/main`. |
| `git fetch origin refs/heads/<branche>:refs/remotes/origin/<branche>` ×6 + vérification d’ascendance/diff | 0 | les six branches sont mergées dans le HEAD de référence; aucune modification de fichiers du clone. |
| `gh run view 47930169512 …` | 0 | conclusion `success`, SHA exact; 3 jobs success. Horodatage API futur vs date système: anomalie. |
| `gh run view 47928121815 …` | 0 | success sur SHA précédent; même anomalie de date future. |
| `gh issue view 6 …` | 0 | Issue `OPEN`; texte plan V0–V12 et constats de départ périmés. |
| `sha256sum` police et manifeste; `wc -c` | 0 | police 34 780 octets, hash `28ad03c1…`; manifeste 832 octets, licence 3 859 octets. |
| `npm run build:wasm` | 1 | 128 ms; `outil manquant : cargo`. |
| `npm run smoke:wasm` | 1 | 501 ms; Playwright ne trouve pas `/usr/bin/chromium`. |
| `npm run smoke:worker` | 1 | 747 ms; Playwright ne trouve pas `/usr/bin/chromium`. |
| `npm run smoke:lab` | 1 | 794 ms; Playwright ne trouve pas `/usr/bin/chromium`. |
| `npm run smoke:import` | 1 | 789 ms; Playwright ne trouve pas `/usr/bin/chromium`. |
| `node --test src/engines/import/graphic-import.test.ts` mutation 1 | 1 attendu | 146 ms; suppression du traitement locked détectée par le test verrouillage/visibilité. |
| même test mutation 2 | 1 attendu | 126 ms; parent de page 2 incorrect détecté par le test du plan. |
| même test mutation 3 | 1 attendu | 126 ms; rejet de valeurs littérales détecté par le test exécuteur/références. |
| Requêtes Supabase `list_migrations`, `get_project_health`, `SELECT` des compteurs/politiques | success | lecture seule; migration 20261205163858, services healthy, 0 lignes/objets, 4+4 politiques. Aucun write, login ni migration. |

### Vérifications explicitement NON VÉRIFIABLE ICI

- **Tests Rust/WASM locaux :** Cargo/rustc absents; raison observée pour le build: `outil manquant : cargo`.
- **Smokes Chromium :** exécutable absent exactement à `/usr/bin/chromium`; les commandes s’arrêtent avant le test du scénario.
- **Safari, Firefox, Android réel, mesure réseau/mémoire WASM :** aucun de ces runtimes/appareils/outils n’est disponible dans le sandbox; HANDOFF §5 les distingue des résultats historiques Chromium.
- **Isolation Supabase de deux utilisateurs authentifiés :** aucune session de deux comptes n’a été créée ou utilisée; l’état table/policies a été lu sans écriture. HANDOFF §5 L136–139 confirme que cette isolation n’est pas prouvée.
- **Triage des 35 vulnérabilités npm :** le nombre est observé dans le résumé d’installation; les advisories, exploitabilité et sévérité n’ont pas été analysés, donc aucune conclusion de risque n’est portée ici.

---

**Décision de sortie de revue :** maintenir G1 et la promesse V1 en attente de preuves; qualifier l’import Graphic de tranche de planification/exécution partielle; ne pas modifier les fichiers produit sur la base de ce rapport sans décision du propriétaire. Aucun merge ni PR n’a été créé.