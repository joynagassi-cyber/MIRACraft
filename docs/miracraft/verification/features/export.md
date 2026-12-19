# Zone : export

## Sous-fonctionnalités

- Dialogue d'export à quatre formats : JSON (document + rapport), SVG, PNG (rasterisé au navigateur),
  `.miracraft` (conteneur du moteur FigCraft).
- Chaque export télécharge un fichier réel et referme le dialogue.
- Le JSON embarque `exportReport` ; le `.miracraft` affiche un rapport pages/objets/pertes.
- Sans moteur WASM, l'export `.miracraft` échoue avec un message explicite, sans blocage.

## Comment y accéder (point de vue utilisateur)

Studio Graphic → bouton « Exporter » de la barre supérieure → dialogue `#mc-export-title`.

## Pilotage

- `npm run drive:export` — six étapes : quatre formats proposés, JSON relu et compté, SVG contenant
  du texte, PNG à signature valide, `.miracraft` (rapport ou erreur explicite), fermeture par Échap.
- Sélecteurs : `#mc-export-title`, `.mc-export-option`, `.mc-export-report`, `.mc-inline-error`,
  boutons `Exporter en JSON`, `Télécharger le SVG`, `Télécharger le PNG`, `Exporter en .miracraft`.
- Preuves : les fichiers eux-mêmes dans `artifacts/verify/<horodatage>/` (`export.json`, `export.svg`,
  `export.png`, `export.miracraft`), plus `result.json`.

## Pièges

- Chaque export referme le dialogue : rouvrir avant chaque format.
- Le PNG passe par un `<img>` qui charge le SVG puis un canvas : un échec de chargement se traduit par
  un toast, pas par un fichier. Écouter l'événement `download` de Playwright, jamais le clic.
- Le `.miracraft` dépend du bundle WASM (`/engine/pkg/mira_engine_figcraft_wasm.js`), absent d'un
  build sans `npm run build:wasm`. L'erreur est alors explicite en moins d'une seconde : le scénario la
  consigne `measured: false`, jamais en succès.
- Un fichier de 0 octet peut arriver avant la fin de l'écriture : lire la taille après `saveAs`.
