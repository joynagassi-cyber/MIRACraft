# Preuves versionnées

Ces fichiers sont les sorties brutes des scénarios de vérification, copiées ici pour qu'elles ne
vivent pas seulement sur la machine qui les a produites. Chaque sous-dossier est une zone.

| Dossier | Commande | Contenu |
|---|---|---|
| `pages/` | `npm run drive:pages` | `result.json` (7 étapes), `01-pages.png` |
| `properties/` | `npm run drive:properties` | `result.json` (7 étapes), `01-proprietes.png` |
| `export/` | `npm run drive:export` | `result.json` (6 étapes), `01-export.png`, et les fichiers réellement téléchargés : `export.json`, `export.svg`, `export.png` |
| `design/` | `npm run audit:design` | `baseline.json` (référence), `design-audit.json` (dernière mesure) |

Un `result.json` porte, pour chaque étape, `step`, `ok`, `detail` et `measured`. Une étape
`measured: false` est une étape qui n'a pas pu être mesurée (par exemple l'export `.miracraft` sans
bundle WASM) : elle n'est jamais un succès.

## Régénérer

```bash
CHROMIUM_PATH=/usr/bin/chromium npm run drive:pages
CHROMIUM_PATH=/usr/bin/chromium npm run drive:properties
CHROMIUM_PATH=/usr/bin/chromium npm run drive:export
npm run audit:design
```

Les sorties vont dans `artifacts/` (ignoré par git). Pour publier une nouvelle référence, copier le
`result.json`, les captures et les fichiers exportés du dossier `artifacts/verify/<horodatage>/` vers
un nouveau `evidence/<date>/<zone>/`, puis mettre à jour ce tableau si la forme change.

## Ce qui est publié automatiquement

Le job CI « Artboard navigateur (CanvasKit réel) » exécute les trois scénarios à chaque poussée et
téléverse `artifacts/verify/` sous l'artefact `artboard-browser`. Le dossier versionné est donc une
référence datée ; la version courante est dans l'artefact du dernier run vert.
