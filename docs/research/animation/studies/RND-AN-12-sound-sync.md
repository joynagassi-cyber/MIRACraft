# RND-AN-12 — Son, voix et synchronisation

**Document :** `RND-AN-12`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-06` (temps), `RND-AN-10` (pipeline), `RND-AN-05` (storyboard)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment intégrer le son à un studio d'animation sans le traiter comme un accessoire, et
comment supporter deux modèles de synchronisation opposés ?**

Le son est la moitié de la perception et la partie la moins outillée des produits d'animation. Cette
étude ne traite pas le son comme un produit séparé (mixage professionnel), mais comme une **piste
temporelle de première classe** avec ses contraintes.

Hors périmètre : la production musicale, le mixage de diffusion, le doublage multilingue.

## 2. Faits

[FAIT] **Deux modèles de synchronisation opposés** coexistent (SRC-074) :

| Modèle | Ordre | Ce qui s'adapte | Conséquence sur l'animation |
|---|---|---|---|
| **Occidental** | Dialogues enregistrés en préproduction, puis storyboard et animation | L'image s'adapte au son | Bouche animée sur le son enregistré |
| **Japonais** | Animation produite, puis voix enregistrées (アフレコ) | Le son s'adapte à l'image | Bouche animée par formes simplifiées, calées sur la durée du plan |

[FAIT] **Le son a sa propre horloge.** Un fichier audio est échantillonné à une fréquence fixe (48 kHz
est le standard de production audiovisuelle ; 44,1 kHz pour la musique). La synchronisation exacte exige
de raisonner en **échantillons**, pas en secondes flottantes — même raison que pour l'image
(`RND-AN-06`).

[FAIT] **Les niveaux audio ne sont pas normalisés par un champ standard dans les formats d'échange
éditoriaux** : OpenTimelineIO n'a pas de champ standard pour les niveaux, les outils les stockent en
métadonnées que le destinataire peut ignorer (SRC-070). Il faut donc les porter explicitement.

[PRATIQUE] Les normes de loudness de diffusion (EBU R128 en Europe, ATSC A/85 aux États-Unis) imposent
des niveaux cibles que les plateformes déclinent. Un master destiné à une plateforme sans mesure de
loudness est recalibré à l'aveugle.

## 3. Le son comme piste, pas comme fichier

[PROPOSITION] Une production animée manipule quatre catégories de son, avec des cycles de vie différents :

| Catégorie | Produite quand | Liée à | Stabilité |
|---|---|---|---|
| **Dialogue** | Avant (occidental) ou après (japonais) | Plan, personnage | Haute après validation |
| **Effets (SFX)** | Pendant le compositing | Plan, événement | Moyenne |
| **Ambiance** | Pendant le compositing | Séquence, décor | Haute |
| **Musique** | Variable | Séquence, montage | Variable |

[PROPOSITION] Chacune est une **piste** sur la timeline de `RND-AN-06`, avec les mêmes propriétés que les
pistes visuelles : décalage, vitesse, source, montage. Un son n'est pas un attribut du plan, c'est un
clip sur une piste — ce qui permet le chevauchement, le décalage et le montage.

```jsonc
{
  "id": "AUD-1",
  "kind": "dialogue" | "sfx" | "ambience" | "music",
  "asset": "asset://line-mika-014",
  "source": { "in": { "samples": 0 }, "out": { "samples": 720000 } },
  "timeline": { "in": { "num": 46, "den": 5 }, "out": { "num": 64, "den": 5 } },
  "sampleRate": 48000,
  "gainDb": -3.0,
  "linkedTo": "SHOT-S01E03-C0124"
}
```

## 4. Deux modèles de synchronisation dans un seul produit

[PROPOSITION] Le modèle doit supporter les deux sans imposer l'un :

| Élément | Modèle occidental | Modèle japonais |
|---|---|---|
| Ordre de production | Dialogue → storyboard → animation | Storyboard → animation → dialogue |
| Source de la durée du plan | L'audio enregistré | Le storyboard |
| Bouche | Synchronisée sur les phonèmes ou approximée | Formes simplifiées (ouvert / mi / fermé) calées sur la ligne |
| Réenregistrement | Rare, coûteux (refaire l'animation) | Courant, peu coûteux (adapter la voix) |

[PROPOSITION] Le champ décisif est `mouthSync` :

```jsonc
"mouthSync": {
  "mode": "phoneme" | "simplified" | "none",
  "shapes": ["closed", "half", "open"],
  "source": "audio" | "timing-sheet"
}
```

Un produit qui n'a que le mode « phonème » ne peut pas produire correctement en pipeline japonais, et
c'est une erreur fréquente dans les outils occidentaux.

## 5. La question de la synchronisation exacte

[PROFESSIONNEL] Trois niveaux de synchronisation, à ne pas confondre :

| Niveau | Précision | Coût |
|---|---|---|
| **Lip-sync phonétique** | Au phonème | Très élevé (bocaux, visèmes) |
| **Lip-sync approximatif** | À la syllabe / groupe de consonnes | Moyen |
| **Lip-flap** | À la ligne de dialogue, formes génériques | Faible, standard en anime TV |

[PROPOSITION] Le niveau doit être **déclaré par production** (voire par personnage : un personnage
principal en gros plan mérite mieux qu'un figurant). Imposer le niveau le plus élevé partout est
inutilisable ; ne pas offrir de choix est une limite du produit.

## 6. Le mixage et la normalisation

[PROPOSITION] Deux contrôles vérifiables :

| Contrôle | Mesure | Seuil |
|---|---|---|
| Loudness intégré | LUFS (EBU R128) | Cible par destination, pas universelle |
| Crête réelle | True peak (dBTP) | ≤ −1 dBTP est la valeur courante |

[PROPOSITION] Toujours le même principe : les seuils dépendent de la destination (diffusion, plateforme,
cinéma), donc ils sont **portés par un profil de destination** — exactement comme le profil d'imprimeur
de `RND-GB-13`.

Et toujours le même garde-fou : si l'outil ne peut pas mesurer correctement (par exemple sans
décodage audio complet), il **déclare** ne pas avoir mesuré plutôt que d'afficher un chiffre inventé.

## 7. Ce que cette étude ne prouve pas

- Aucun clip audio n'a été manipulé ni mesuré dans le cadre de cette étude.
- Les seuils de loudness cités sont des valeurs courantes, pas des normes reproduites.
- La faisabilité du décodage/encodage audio en flottant dans un navigateur n'est pas évaluée.
- L'affirmation qu'un produit sans mode `simplified` « ne peut pas » produire en pipeline japonais est un
  raisonnement, pas une démonstration.
- Aucune mesure de la qualité perçue des trois niveaux de lip-sync.

## 8. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-12-C01` | Un son est un clip sur piste, jamais un attribut du plan | Inspection de schéma |
| `RND-AN-12-C02` | Le mode de synchronisation buccale est déclarable parmi trois modes | Validation de schéma |
| `RND-AN-12-C03` | Une production peut choisir l'ordre de production du son sans changer de modèle | Test fonctionnel |
| `RND-AN-12-C04` | Les positions audio sont exprimées en échantillons, pas en flottants | Validation de schéma |
| `RND-AN-12-C05` | Un profil de destination porte les cibles de loudness et de crête | Validation de schéma |
| `RND-AN-12-C06` | Une mesure non réalisable est déclarée non mesurée, jamais inventée | Revue de l'interface |

## 9. Questions ouvertes

- `RND-Q-118` : faut-il supporter le **doublage multilingue** dès la V1 (plusieurs pistes voix sur une
  même image, avec des contraintes de durée différentes) ?
- `RND-Q-119` : quel moteur audio (Web Audio, WASM, serveur) pour tenir une mesure de loudness fiable à
  l'échelle d'un épisode ?

## 10. Recommandation

[PROPOSITION] Traiter le son comme une piste temporelle de première classe, en échantillons ; supporter
explicitement les deux modèles de synchronisation avec un mode `mouthSync` déclaré ; rendre le niveau de
lip-sync configurable par production voire par personnage ; porter les cibles de loudness dans un profil
de destination ; ne jamais afficher une mesure qui n'a pas été faite.

## 11. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Deux modèles de synchronisation, son comme piste, niveaux de lip-sync, loudness par destination. |
