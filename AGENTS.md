# AGENTS.md

MIRACraft est un studio graphique (React, TypeScript, Vite) dont le moteur de rendu est CanvasKit.
La scène, la parité de rendu et la logique de studio vivent dans `src/studio/` ; l'interface dans
`src/workspace/`.

## Lire l'état avant, l'écrire après

`docs/miracraft/integration/current-state.md` est la seule page qui fait foi : dernier incrément,
preuves, manques, prochaine unité. La lire avant toute tâche. La mettre à jour avant de rendre la main,
ou lancer `npm run state:write` pour les champs mesurés.

Un test échoue si les capacités déclarées ne correspondent plus au code (`src/agents/state.test.ts`).
Un état périmé ne peut pas être fusionné, donc il ne peut pas non plus être hérité par l'agent suivant.

## Preuve avant affirmation

Une affirmation sans commande ni sortie n'a pas de valeur ici. La preuve minimale est :

```bash
npm ci
npm run verify:agent          # état, types, lint, tests ; résumé dans artifacts/agent-verify/summary.json
VERIFY_BROWSER=1 npm run verify:agent   # ajoute les smokes navigateur (Chromium requis)
```

Un rendu ou un geste ne se prouve pas par le code, mais par un artefact : capture, JSON de mesure,
sortie de smoke. Les commandes existantes : `verify:artboard`, `verify:interaction`,
`verify:artboard:prod`, `npm test`, `npm run lint`.

## Règles du dépôt

- Ne jamais présenter un test qui n'a pas tourné comme une preuve. Dire « non exécuté » quand c'est
  le cas.
- Écrire la sortie d'un smoke dans `artifacts/` (déjà ignoré par Git et par ESLint).
- Une correction répétée deux fois devient un contrôle : test dans `src/**/*.test.ts`, règle ESLint
  dans `eslint.config.js`, ou étape CI dans `.github/workflows/ci.yml`. Pas une consigne de plus.
- Portes à sens unique (fusion sur `main`, migration Supabase, force-push, secret) : demander.
  Tout le reste est réversible, donc avancer et montrer le résultat.
- Les commentaires expliquent un *pourquoi* non évident. Pas de narration d'étapes.

## Compétences

Les savoir-faire réutilisables sont dans `.agents/skills/` (format Agent Skills). Lire la
compétence avant la tâche, pas après :

- `verify-mira` : prouver un changement dans ce dépôt.
- `interrogate-2` : revue adverse par un second modèle.
- `encode-lesson` : transformer une correction en garde-fou.
