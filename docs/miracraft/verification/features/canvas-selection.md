# Sélection et transformation sur l'artboard

Hit-test avec rotation défaite, neuf poignées, redimensionnement à coin opposé fixe, rotation,
annulation exacte.

## Sous-fonctionnalités

- `sélection` : un clic dans la boîte d'un objet le sélectionne ; un clic dans le vide désélectionne.
- `poignées` : neuf poignées autour de la boîte, positions cohérentes avec la rotation.
- `déplacement` : glisser le corps déplace l'objet, la boîte suit.
- `redimensionnement` : glisser une poignée garde le coin opposé fixe.
- `rotation` : la poignée de rotation fait tourner autour du centre, sans déplacer le centre.
- `annulation` : l'état antérieur est restauré exactement (centre, rayons, rotation).
- `formats` : les cinq formats (carré, portrait, story, A4, paysage) acceptent les mêmes gestes.
- `tactile` : un glissement tactile déplace l'objet comme un glissement souris.
- `tracé` : un tracé créé puis édité puis annulé revient à l'absence de tracé.

## Comment y accéder (point de vue utilisateur)

Ouvrir `#/studio/graphic`, cliquer sur l'artboard, puis glisser le corps, une poignée ou la poignée
de rotation. `Ctrl+Z` annule.

## Pilotage

```bash
CHROMIUM_PATH=/usr/bin/chromium npm run verify:interaction
```

Ce smoke conduit le vrai navigateur et publie un JSON par étape : `initial`, `moved`, `resized`,
`rotated`, `restored`, `touch`, `pathCreated`, `pathEdited`, `pathRestored`, plus un passage sur les
cinq formats. C'est la référence de cette zone ; ne pas la dupliquer dans un scénario `drive.mjs`
sans raison.

## Pièges

- La géométrie est en coordonnées de scène, pas de pixels écran : à 10 % de zoom, une poignée fait
  quelques pixels à l'écran.
- Un déplacement doit laisser `rotation` inchangée ; un test qui ne lit que le centre ne détecte pas
  une rotation parasite.
- L'annulation doit restaurer la valeur exacte, pas une valeur approchée : comparer les triplets.
