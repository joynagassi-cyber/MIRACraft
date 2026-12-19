# Champ de l'agent

Saisie d'une demande, proposition simulée, acceptation, et bascule vers le moteur.

## Sous-fonctionnalités

- `saisie` : le champ accepte du texte, le bouton d'envoi reste désactivé tant qu'il est vide.
- `envoi` : Entrée envoie, Maj+Entrée ajoute une ligne, Entrée pendant une composition IME n'envoie pas.
- `proposition` : une carte annonce le changement, son résumé et l'état « en attente de décision ».
- `acceptation` : la proposition s'applique au document ; le résultat est annoncé (`role="status"`).
- `rejet` : la proposition est écartée, le document reste identique.
- `péremption` : si le document change après la proposition, la carte passe en `is-stale` et le texte
  de l'état change.
- `focus` : l'anneau dégradé et le halo ne s'affichent qu'au focus, sans déplacer la mise en page.

## Comment y accéder (point de vue utilisateur)

Ouvrir `#/studio/graphic`, le champ est en bas du panneau « Agent de création ». Taper une demande,
envoyer, lire la carte de proposition, accepter ou rejeter.

## Pilotage

```bash
node scripts/verify/drive.mjs run scripts/verify/scenarios/composer.mjs
```

Sélecteurs stables :

- champ : `#mc-agent-input` (textarea, `rows=1`)
- envoi : `.mc-send-button` (nom accessible « Envoyer à l'agent »)
- carte : `.mc-proposal-card`, bouton d'acceptation par nom accessible `/accepter/i`
- conteneur du champ : `.mc-agent-composer` (rayon 28 px, anneau `::before` masqué en `exclude`)

États à consigner : `isEnabled()` du bouton avant/après saisie, nombre de `.mc-proposal-card`, texte
de la carte, présence de `role="status"` après acceptation, nombre de nœuds `<text>` dans
`.mc-artboard-svg`, présence du `<canvas>` après bascule moteur.

## Pièges

- Le bouton d'envoi est désactivé tant que le champ est vide : un clic sans saisie ne prouve rien.
- La carte de proposition est un formulaire ; cliquer sur son texte ne l'accepte pas.
- Après acceptation, l'artboard change de format (A4) : un sélecteur qui suppose 1080 × 1350 casse.
- La bascule moteur laisse la couche SVG dans le DOM : compter `.mc-artboard-svg` ne prouve pas que le
  repli est affiché, il faut vérifier sa visibilité et l'absence de `engineNotice`.
- `node --test` ne charge pas les `.tsx` : la logique pure se teste en unité, ce panneau se vérifie
  dans le navigateur, pas par un test de composant.
