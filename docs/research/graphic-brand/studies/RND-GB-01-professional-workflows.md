# RND-GB-01 — Workflows des studios graphiques professionnels

**Document :** `RND-GB-01`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de compréhension métier  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-02` (branding), `RND-GB-03` (composition éditoriale), `RND-GB-13` (export)  
**Sources :** voir [`../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Première étude du domaine Graphic & Brand. Elle répond à : **comment un studio graphique
professionnel travaille-t-il réellement — qui fait quoi, dans quel ordre, avec quels livrables et
quels critères de qualité ?**

Sans cette compréhension, toute conception d'outil produit une interface qui imite les logiciels
(calques, outil plume, nuancier) sans reproduire le **travail**, c'est-à-dire la suite de décisions.

Cette étude pose le vocabulaire métier du domaine. Elle ne traite pas :

- la construction d'identité de marque (→ `RND-GB-02`) ;
- les technologies de rendu (→ `RND-GB-14`) ;
- le modèle de données du document (→ études 04 à 08).

## 2. Les métiers du studio graphique

[PRATIQUE] Un studio graphique professionnel réunit généralement cinq familles de rôles, dont la
frontière varie selon la taille de la structure :

| Rôle | Responsabilité principale | Livrable typique |
|---|---|---|
| **Directeur artistique (DA)** | Intention visuelle, cohérence d'ensemble, arbitrage | Direction, moodboard, choix typographiques |
| **Designer graphique** | Conception et exécution des supports | Affiche, flyer, mise en page, déclinaisons |
| **Illustrateur / iconographe** | Production d'images originales | Illustration, jeu d'icônes |
| **Typographe / spécialiste de mise en page** | Hiérarchie, grille, composition de texte long | Maquette éditoriale, feuille de styles |
| **Chef de fabrication / prépresse** | Faisabilité d'impression, profils, contraintes techniques | Fichier prêt à imprimer, contrôle des fonds perdus |

Dans une petite structure, une seule personne cumule les cinq rôles. C'est précisément le cas
d'usage de MIRACraft : **un utilisateur non-professionnel doit pouvoir assumer cette combinaison
sans en avoir les compétences**, et doit donc être soutenu là où les rôles se contredisent.

### 2.1 Les tensions entre rôles

[PROPOSITION] Reconnaître ces tensions est plus utile que de lister les rôles. Chacune produit un
point de décision dans le produit :

| Tension | Exemple | Point de décision MIRACraft |
|---|---|---|
| DA ↔ Designer | Une composition plus expressive mais moins lisible | Proposer deux variantes avec leur coût de lisibilité |
| Designer ↔ Prépresse | Un dégradé superbe mais impossible en CMJN | Alerter au moment du choix, pas à l'export |
| DA ↔ Marque | Une couleur hors charte mais plus juste | Signaler l'écart, permettre la dérogation tracée |
| Illustrateur ↔ DA | Un style d'illustration qui diverge du reste | Référencer la direction, pas imposer |
| Typographe ↔ Contenu | Un texte trop long pour la composition | Adapter la composition, jamais couper le texte sans décision |

## 3. Le déroulé réel d'un projet graphique

[PRATIQUE] Un projet de support graphique (affiche, campagne, plaquette) suit généralement ces
étapes, avec des retours en arrière fréquents :

```text
1. Brief                → objectif, cible, message, contraintes, format, échéance
2. Recherche / veille    → références visuelles, concurrence, contexte culturel
3. Direction artistique  → territoire visuel, moodboard, choix de principes
4. Validation DA/client  → arbitrage de la direction avant exécution
5. Conception            → composition, typographie, couleur, image
6. Déclinaisons          → formats multiples, multipage, versions
7. Validation            → relecture, corrections, validation finale
8. Préparation           → fonds perdus, profils colorimétriques, résolution, polices incorporées
9. Production / export   → PDF/X, images, fichiers natifs
10. Archivage            → sources, versions, droits des images et des polices
```

[PRATIQUE] Trois propriétés de ce déroulé ont des conséquences directes sur la conception :

1. **L'étape 3 précède l'étape 5** et n'est pas facultative en pratique. Un outil qui commence par
   la composition produit des supports sans direction.
2. **L'étape 6 (déclinaisons) est un multiplicateur de travail.** Un même contenu doit exister en 8
   formats. C'est là que les outils professionnels font perdre le plus de temps.
3. **L'étape 8 est invisibilisée.** Les erreurs de prépresse coûtent cher et sont détectées tard.

## 4. Le problème spécifique de la déclinaison

[PRATIQUE] Une campagne réelle produit typiquement : une affiche A3, un format A4, un format
LinkedIn, un format Instagram, une story, une bannière, un carton d'invitation. Le contenu est le
même, la composition change.

Les outils professionnels gèrent cela de trois manières :

| Approche | Avantage | Limite |
|---|---|---|
| Copier-coller manuel | Contrôle total | Erreurs, désynchronisation, temps |
| Gabarits (« templates ») | Rapide | Rigide, casse si le contenu change |
| Contenu lié / données liées | Cohérence | Complexe, peu utilisé par les non-professionnels |

[PROPOSITION] MIRACraft doit traiter la déclinaison comme une relation de modèle : **un contenu, N
compositions, des règles de correspondance**. Une modification de contenu se propage aux compositions ;
une modification de composition reste locale à son format.

C'est exactement le mécanisme d'impact de `RND-PD-12`, appliqué au graphique. La réutilisation du
concept n'est pas un hasard : la cohérence est le même problème dans les deux studios.

[QUESTION] `RND-Q-075` : quel niveau de liaison entre compositions de formats différents est
compréhensible par un non-professionnel — partage de contenu, de styles, ou des deux ?

## 5. Les livrables et leurs critères de qualité

[PRATIQUE] Un livrable graphique professionnel est jugé selon des critères qui ne se voient pas
tous à l'écran :

| Critère | Vérifiable ? | Comment |
|---|---|---|
| Hiérarchie lisible | Partiellement | Taille, contraste, ordre de lecture |
| Cohérence typographique | Oui | Nombre de polices, échelle, alignements |
| Grille respectée | Oui | Positions et marges |
| Fonds perdus (bleed) | Oui | Débord de 3 mm minimum (valeur standard) |
| Résolution d'image | Oui | 300 dpi à la taille finale |
| Profil colorimétrique | Oui | Espace défini, conversion tracée |
| Polices incorporées | Oui | Présence dans le fichier d'export |
| Accessibilité du contraste | Oui | Calcul de contraste |
| Droits des images | Non automatiquement | Déclaration et provenance |
| Qualité du message | Non | Jugement humain |

**Ce qui est mesurable doit être contrôlé automatiquement.** Ce qui ne l'est pas ne doit pas être
présenté comme vérifié.

## 6. Ce que les outils professionnels imposent comme modèle mental

[PRATIQUE] Les logiciels de référence (Illustrator, InDesign, Photoshop, Affinity, Canva) imposent un
vocabulaire et une organisation : outils, panneaux, calques, plans de travail, pages, styles,
bibliothèques. Ce modèle mental est **appris**, pas naturel.

[PROPOSITION] MIRACraft doit distinguer deux niveaux d'interaction :

| Niveau | Public | Vocabulaire |
|---|---|---|
| **Intention** | Non-professionnel | « Je veux une affiche pour ce concert, avec le titre qui domine » |
| **Composition** | Utilisateur avancé | Plan de travail, calques, styles, grilles |

Le second niveau ne disparaît pas : il est accessible, mais il n'est pas le point d'entrée. C'est la
même stratégie que celle retenue pour les interactions de prototype (`RND-PD-09`).

## 7. Ce que cette étude ne prouve pas

- Aucune observation de studio réelle n'a été conduite. Les pratiques décrites sont documentaires et
  issues de la littérature professionnelle ; elles ne sont pas mesurées.
- Les seuils techniques (3 mm de fond perdu, 300 dpi) sont des valeurs standards de prépresse ;
  elles varient selon l'imprimeur et le pays.
- Aucune étude d'usage n'a été menée avec des non-professionnels.
- Le nombre de rôles et leur répartition varient selon les structures ; ce n'est pas un modèle
  universel.

## 8. Critères vérifiables pour la suite

Ces critères s'appliqueront aux propositions du domaine, pas à cette étude descriptive.

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-01-C01` | Le produit expose les dix étapes du déroulé, sans en omettre la direction artistique | Revue de la conception |
| `RND-GB-01-C02` | La déclinaison multi-format est une relation de modèle, pas une copie | Inspection du modèle de données |
| `RND-GB-01-C03` | Les critères mesurables de la section 5 sont contrôlés automatiquement | Test fonctionnel |
| `RND-GB-01-C04` | Une dérogation à la charte est signalée et tracée | Test fonctionnel |
| `RND-GB-01-C05` | Le vocabulaire d'intention est utilisé comme point d'entrée par défaut | Test utilisateur (non réalisé) |

## 9. Questions ouvertes

`RND-Q-075` (liaison entre déclinaisons), `RND-Q-066` (format natif multipage), `RND-Q-068`
(pipeline d'impression).

## 10. Recommandation

[PROPOSITION] Concevoir le Graphic Studio autour du **déroulé métier** (brief → direction →
conception → déclinaison → prépresse → export), et non autour des outils d'un logiciel. Traiter la
déclinaison comme une relation de contenu, et automatiser tous les critères mesurables de qualité.

## 11. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Rôles, tensions, déroulé en dix étapes, problème de déclinaison, critères de qualité, deux niveaux d'interaction. |
