# Boucle de travail : une demande, une mesure, une preuve

Le problème que cette boucle règle n'est pas la vitesse d'écriture du code, c'est l'absence de
condition d'arrêt. Une demande sans critère observable ne se termine jamais : chaque correction
appelle un avis, chaque avis appelle une correction. Ici, une demande devient un contrat mesurable
avant qu'une ligne de code soit écrite, et la preuve est archivée avant qu'on passe à la suivante.

## Le cycle, six étapes, dans cet ordre

| Étape | Sortie obligatoire | Commande |
|---|---|---|
| 1. Entrée | une entrée dans la carte des fonctionnalités, ou un refus explicite (« ce n'est pas une fonctionnalité, c'est une préférence ») | `docs/miracraft/verification/FEATURES.md` |
| 2. Critères | 3 à 7 assertions observables, chacune avec son sélecteur et son seuil | fiche `features/*.md` |
| 3. Référence | l'état **avant** mesuré, archivé | `node scripts/verify/drive.mjs run scripts/verify/scenarios/<nom>.mjs` |
| 4. Changement | le plus petit diff qui déplace la mesure | — |
| 5. Preuve | le même scénario rejoué, avec les captures et le JSON | même commande, dossier `artifacts/verify/<horodatage>/` |
| 6. Arrêt | critères atteints, ou critère démontré impossible avec sa cause | — |

Règle d'arrêt : **on ne rouvre pas un chantier sans une nouvelle référence mesurée.** Un chantier
rouvert sans chiffre d'entrée est une préférence déguisée ; il attend une décision humaine, pas un
commit.

## Les trois surfaces, un seul passage

| Surface | Ce qui est mesuré | Commande |
|---|---|---|
| Design | contraste, cibles tactiles, troncature, échelle des rayons | `npm run audit:design` |
| Frontend | états observables d'un parcours réel (DOM, canvas, texte de la scène) | `node scripts/verify/drive.mjs run …` |
| Backend / contrat | types, tests, contrat du moteur, parité pixel | `npm run verify:agent`, `node --test src/studio/parity/parity.test.ts` |

Un changement qui touche l'interface et le document est prouvé sur les trois : une capture ne prouve
pas qu'un document est sauvé, un test unitaire ne prouve pas qu'un bouton est visible.

## Piloter l'application au lieu de l'imaginer

`scripts/verify/drive.mjs` conduit l'application réelle et archive ce qu'il voit.

```bash
node scripts/verify/drive.mjs doctor                      # serveur, Chromium, dossier de preuves
node scripts/verify/drive.mjs info                        # titre, route, viewport
node scripts/verify/drive.mjs snapshot --goto '#/studios' # éléments visables, sans deviner de sélecteur
node scripts/verify/drive.mjs shot composer --goto '#/studio/graphic?project=p'
node scripts/verify/drive.mjs run scripts/verify/scenarios/composer.mjs
```

Un scénario est un module qui reçoit `{ page, goto, shot, snapshot, settle }` et retourne
`{ steps: [{ step, ok, detail }], ok }`. Les captures et `result.json` restent dans
`artifacts/verify/<horodatage>/`. Un scénario qui n'échoue jamais ne prouve rien : chaque étape doit
pouvoir être fausse.

## Ce que la méthode ne fait pas

Elle ne rend pas le design bon, elle le rend **décidable**. Le goût reste humain : la boucle empêche
de régresser et coupe les débats par des chiffres, elle ne remplace pas une direction artistique.

## Revue d'architecture (frontend et backend ensemble)

Quatre angles, à passer sur le sous-système touché, pas sur tout le dépôt :

- **Abstraction** — chaque couche porte-t-elle un concept réel ? Une indirection « au cas où » coûte
  plus qu'elle ne rapporte.
- **Modèle de données** — la géométrie vit-elle à un seul endroit (le nœud du document) ou est-elle
  recopiée dans le manifeste, l'aperçu, la sélection ?
- **Frontières** — la validation est-elle aux points d'entrée ? Le contrat moteur est-il versionné et
  sans type partagé entre les deux côtés ?
- **Évolutivité** — si la prochaine exigence probable arrive demain, combien de fichiers changent ?
  « Un » est la bonne réponse.

## Définition de « terminé » pour une demande

1. L'entrée de carte existe et ses critères sont écrits.
2. La mesure d'entrée est archivée.
3. `npm run verify:agent` passe, `npm run audit:design` passe, le scénario de la zone passe.
4. La preuve de sortie est archivée et citée dans le message de commit.
5. Ce qui n'a pas été couvert est nommé, avec la cause.

Sans les points 1, 2 et 4, le travail n'est pas terminé, même si l'écran semble bon.
