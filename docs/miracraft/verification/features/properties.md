# Zone : panneau Propriétés / Objets

## Sous-fonctionnalités

- Sélectionner un objet par l'arbre (onglet Objets) ou par la scène.
- Déplacer et redimensionner par saisie numérique (`X`, `Y`, `Largeur`, `Hauteur`), bornes appliquées.
- Renommer l'objet sélectionné.
- Masquer / afficher, verrouiller / déverrouiller un calque ; un calque verrouillé ignore les
  modifications.
- Annuler (`Ctrl+Z`) restaure la valeur précédente en une seule pression, sans révision fantôme.
- Persistance : nom et verrou survivent au rechargement.

## Comment y accéder (point de vue utilisateur)

Studio Graphic → panneau de droite → onglet « Objets » pour l'arbre, onglet « Propriétés » pour les
champs de l'objet sélectionné.

## Pilotage

- `npm run drive:properties` — sept étapes : sélection par l'arbre, déplacement par saisie,
  annulation exacte, absence de révision fantôme, renommage, verrou, persistance.
- Sélecteurs : `.mc-object-row`, `.mc-object-select`, `.mc-object-action`,
  `getByLabel('Verrouiller le calque')` / `('Déverrouiller le calque')`,
  `getByLabel('Renommer l’objet')`, `.mc-property-section` filtré sur « Position ».
- Preuves : `result.json` et `01-proprietes.png` dans `artifacts/verify/<horodatage>/`.

## Pièges

- Les champs de propriétés n'existent que dans l'onglet « Propriétés » ; l'arbre n'existe que dans
  l'onglet « Objets ». Un scénario qui reste sur un onglet ne voit pas l'autre.
- `NumberControl` valide sur `Enter` et sur `blur` : deux validations produisaient deux entrées
  d'historique, donc un premier `Ctrl+Z` sans effet visible. Corrigé : `Enter` déclenche le blur, et
  un commit sans changement de contenu ne crée ni révision ni entrée.
- Un objet verrouillé ignore `updateObject` : vérifier `aria-pressed` sur le bouton de verrou, pas
  seulement l'état visuel.
- L'apostrophe de « Renommer l’objet » est typographique (`’`), pas `'`.
