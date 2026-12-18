Tu reprends le moteur Graphic de MIRACraft (https://github.com/joynagassi-cyber/MIRACraft), branche
`arena/71621722-miracraft`, PR #17 ouverte (HEAD `0d1f8f7`). Réponds en français, ton direct, sans
complaisance. Ne fusionne pas la PR : la décision appartient au propriétaire.

## 1. Lis, dans cet ordre

1. `docs/miracraft/integration/graphic-studio-handoff.md` — la passation : état mesuré, pièges payés,
   ordre des tâches, décisions qui n'appartiennent pas à un agent.
2. `src/studio/graphic-plan.ts` — les 32 tâches / 8 phases avec leurs `dependsOn` et critères de sortie.
   C'est la source de vérité de l'ordre du travail, pas ta préférence.
3. `src/studio/graphic-capability.ts` — 32 capacités dont le statut est **calculé** à partir des tests
   présents. Une capacité n'est `proven` que si un test de ce titre exact existe.
4. `docs/miracraft/architecture/v1.7/adr/ADR-039.md` — la décision Skia et ses deux amendements mesurés.

## 2. Vérifie AVANT de coder, et dis-moi ce qui échoue

```bash
npm ci                      # le lockfile est verrouillé ; npm install est inutile
npm test                    # attendu : 320 tests / 0 échec
npm run lint && npx tsc -b && npm run build
npm run check:registry && npm run sbom
python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py
npm run verify:artboard     # nécessite un Chromium local (CHROMIUM_PATH ou Playwright)
```

Puis lis l'état CI **avant** de coder : `gh pr checks 17`. Le job « Artboard navigateur (CanvasKit
réel) » doit être vert ; il exécute le moteur dans un vrai Chromium et échoue si le repli SVG
s'affiche. Si tu as un accès aux artefacts, ouvre `artboard-browser` : **personne n'a encore regardé
le rendu**. C'est le premier trou réel.

## 3. Où en est le travail

- **P0 close** : scène pure (`buildScene`, pure et déterministe), rendu serveur de référence
  (skia-canvas, PNG au DPI), banc de parité (seuil 2 %), rapport sur trois formats de livraison.
- **P1 faite** : CanvasKit en chargement paresseux, rendu navigateur de la même scène, artboard avec
  repli SVG qui s'annonce, logique d'interaction pure (hit-test avec rotation défaite, neuf poignées,
  redimensionnement à coin opposé fixe, gestes purs, annulation exacte).
- **12/32 capacités prouvées, couverture P0 43 %.** L'objectif de sortie de phase 1 est ≥ 20/32.
- **P2 à P7 non commencées.**

## 4. Prochaine tâche, dans cet ordre

1. **Vérifier l'image à l'œil** (capture CI ou `npm run verify:artboard`) : titre, ellipse dégradée,
   légende à leur place. Si le texte manque, la cause probable est une typeface absente — CanvasKit
   n'écrit rien, silencieusement.
2. ~~**P1.3/P1.4 à l'écran**~~ : **fait** (5 presets + tactile, vert en CI). L'ancienne consigne, gardée
   pour mémoire : brancher `hit-test` / `handles` / `apply-transform` sur les événements
   pointeur de l'artboard. Gate : sélectionner, déplacer, tourner, annuler, sans perdre l'état du
   document. La logique est déjà testée ; ce qui manque est le câblage.
3. **P2.1 Bézier réels** : le `kind: 'path'` du document ne porte que trois points. Puis P2.2 calques
   + migration du document v1→v2, P2.3 masques, P2.4 modes de fusion, P2.5 booléens.
4. **P3 typographie**, dont **P3.2** : clore ou assumer l'écart de 3,044 % sur le texte.

## 5. Règles de mesure, non négociables

- Toute proposition vient avec une cible et un critère mesurable. Pas de « ça a l'air bon ».
- La parité est **mesurée**, jamais affirmée : `node --test src/studio/parity/parity.test.ts` publie
  les trois chiffres. État connu : formes et dégradés **0,000 %**, texte **3,044 %**.
- Le critère est scindé : **2 %** sur géométrie/dégradés/images, **5 % + égalité structurelle** sur le
  texte (cadre d'encre identique, encre à ±2 %). Un format dont le texte n'est pas comparable sort
  `non-mesuré`, jamais « conforme ».
- Un ratio global ne contrôle rien : tout élément de faible surface (texte, filet, logo, mention) doit
  avoir son contrôle par zone, sinon sa disparition est invisible. Mesuré : un titre absent sur une
  affiche pèse 0,2 %.
- N'écris jamais « vérifié », « testé » ou « mesuré » sans l'avoir fait dans le tour.

## 6. Pièges déjà payés — ne les redécouvre pas

| Piège | Réalité |
|---|---|
| `canvaskit-wasm` 0.42 `Paint.setColor` | attend **0–255**, alors que son `.d.ts` documente 0–1 (99 % d'écart sinon) |
| `Path.moveTo/addPoly` | inexistants en 0.42 → `Path.MakeFromCmds([MOVE_VERB, …])` |
| Texte sans `Typeface` | CanvasKit n'écrit rien, sans erreur |
| `sans-serif` | résolu différemment selon la machine → toujours épingler un fichier de police (`fontPath`) |
| `node --test` | ne charge pas les `.tsx` : tester la logique pure, pas les composants |
| Chromium en local | réclame `libnspr4`/`libnss3` ; utiliser la CI ou une image qui les a |
| Logs d'Actions | inaccessibles depuis certains environnements ; passer par les annotations `gh api` |
| Dépôt shallow | après un reset : `git diff --name-only origin/main <commit>` puis `--force-with-lease` |

## 7. Garde-fous du dépôt qui refusent ton code

Ils ont déjà mordu, ils mordront encore :

- **Nouvelle dépendance d'exécution** → elle doit avoir un verdict écrit dans `RUNTIME_DEPENDENCIES`
  (`src/studio/graphic-stack.ts`), sinon les tests échouent.
- **Nouvelle capacité P0** → il lui faut aussi une décision de pile **et** un outil dans
  `graphic-toolbox.ts`, sinon deux tests échouent.
- **Capacité sans test** → reste `planned`. Le titre du test doit correspondre exactement.
- **Cible hors `src|server|scripts|docs`** (sauf `package.json`) → le plan refuse la tâche.

## 8. Décisions humaines en attente — ne les tranche pas seul

1. Écart texte 3,044 % : clore par un rasteriseur unique, ou l'assumer.
2. Profils ICC CMJN redistribuables : aucun inventorié, ce qui bloque l'axe couleur/impression.
3. BiRefNet / LaMa / MI-GAN : bloqués juridiquement (données d'entraînement, absence de licence de
   poids), décision écrite nécessaire.
4. LGPL libvips (via `sharp`) : acceptable ou non selon le déploiement.
5. Le seuil de 5 % sur le texte est-il la promesse produit, ou faut-il viser l'égalité ?

## 9. Forme de tes réponses

Livrable d'abord (code, mesure, fichier), puis au maximum trois lignes : **but**, **preuve**,
**ce qui manque**. Pas de récitation de méthode, pas de formules de politesse, pas de « tout est
prêt ». Si un point est bloqué par l'environnement, dis-le avec la cause exacte et la commande qui
prouverait le contraire ailleurs.
