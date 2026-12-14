# RND-AN-10 — Pipeline manga/anime : épisodes, séquences, plans, continuité

**Document :** `RND-AN-10`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01`, `RND-AN-03` (2D), `RND-AN-05` (storyboard), `RND-AN-12` (son)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment modéliser une production sérielle japonaise — saison, épisode, séquence,
plan — avec ses points de contrôle nommés et ses contraintes propres ?**

Cette étude répond à une demande explicite du porteur du projet. Elle est aussi l'occasion d'un
constat qui dépasse l'anime : **le pipeline japonais nomme ce que le pipeline occidental laisse
implicite**, et cette explicitation est une bonne base de modèle.

Hors périmètre : le son (`RND-AN-12`), le compositing (`RND-AN-09`).

## 2. Faits : le pipeline japonais nommé

[FAIT] Le pipeline d'anime japonais découpe la production en étapes **nommées et vérifiées
séparément**, là où le pipeline occidental les regroupe en quatre phases (rough, tie-down, clean-up +
in-between, coloring) sans nommer les contrôles (SRC-074) :

| Étape | Nom japonais | Contenu |
|---|---|---|
| **Layout** | レイアウト | Premier passage : cadrage caméra, placement des personnages, zone de décor |
| **Contrôle production** | 制作チェック (seisaku) | Vérification administrative et de complétude |
| **Contrôle réalisation** | 演出チェック (enshutsu) | Le réalisateur d'épisode vérifie mise en scène, jeu, **continuité** |
| **Contrôle animation** | 作監チェック (sakkan) | Le directeur d'animation corrige les poses, garde les personnages *on-model* |
| **Contrôle animation en chef** | 総作監 (sō sakkan) | Révision majeure du style, souvent par le character designer |
| **Animation clé** | 原画 (genga) | Finalisation des dessins clés après corrections |
| **Deuxième animation clé** | 第二原画 (nigen) | Sous-traitance du genga quand le planning dérape, avec crédit distinct |
| **Intercalaires** | 動画 (dōga) | Nettoyage des traits et dessin des images intermédiaires |
| **Contrôle des intercalaires** | 動画検査 (dōga kensa) | Dernier contrôle des traits finaux |
| **Colorisation** | 仕上げ (shiage) | Remplissage selon le modèle de couleurs |
| **Compositing** | — | Assemblage |
| **Montage** | 編集 (henshū) | Assemblage final, souvent jusqu'à la deadline de diffusion |

[FAIT] **Différence structurante sur le son.** En production occidentale, les dialogues sont
enregistrés en préproduction et les animateurs dessinent **sur l'audio**. En production japonaise, les
voix sont enregistrées **après** l'animation (アフレコ, *afureko*, « after-recording ») : les acteurs
s'adaptent à la durée du plan. Conséquence directe : la bouche des personnages est animée avec
**quelques formes simplifiées synchronisées à la ligne**, pas au son (SRC-074).

[FAIT] **Le travail est découpé par plan (cut), pas par personnage.** Un même personnage peut être
dessiné par plusieurs mains dans un même épisode, souvent des freelances ou des studios partenaires. C'est
précisément pourquoi les contrôles `enshutsu` et `sakkan` existent : ils rattrapent les écarts de style
et de mise en scène avant le travail coûteux image par image.

[FAIT] **La sous-traitance en gros** (*gross*) confie à un studio partenaire un bloc entier de production
d'animation : layout, sakkan, genga, dōga et colorisation, parfois sans le contrôle réalisation qui reste
au studio principal.

[PRATIQUE] Deux artefacts de coordination apparaissent dans les descriptions de production : la
**feuille de répartition** (割り振り表, *warifuri hyō*) qui attribue les plans aux équipes, et le
**dossier de plan** (cut bag) qui contient les matériaux nécessaires. Le **timesheet** (x-sheet) porte
les indications de caméra, de compositing et de minutage.

## 3. Ce que ce pipeline apprend au modèle

[PROPOSITION] Le pipeline japonais est plus explicite que l'occidental sur un point : il **nomme des
portes de contrôle**. Chacune a un responsable, un critère et un effet (corriger, renvoyer, approuver).

Un modèle qui ne représente pas ces portes ne peut pas représenter une production japonaise ; et un
modèle qui les représente **peut aussi représenter une production occidentale** (il suffit de ne pas
activer certaines portes).

C'est un argument d'économie : modéliser le cas le plus explicite, rendre les autres configurables.

[PROPOSITION]

```jsonc
{
  "id": "SHOT-S01E03-C0124",
  "episode": "S01E03",
  "sequence": "SEQ-B",
  "cutNumber": 124,
  "gates": [
    { "gate": "layout",   "owner": "animator",    "status": "approved", "at": "2026-11-04" },
    { "gate": "seisaku",  "owner": "production",  "status": "passed" },
    { "gate": "enshutsu", "owner": "director",    "status": "approved", "notes": "raccord regard à corriger" },
    { "gate": "sakkan",   "owner": "animation-director", "status": "corrections" },
    { "gate": "genga",    "owner": "key-animator","status": "in-progress" },
    { "gate": "douga",    "owner": "in-betweener","status": "todo" },
    { "gate": "shiage",   "owner": "colorist",    "status": "todo" }
  ],
  "subcontractedTo": "STUDIO-B",
  "creditSplit": { "genga": "STUDIO-B", "nigen": "STUDIO-A" }
}
```

Trois choix importants :

- **`gates` est une liste ordonnée avec responsable et statut** : c'est ce qui permet de savoir où en est
  un plan sans demander ;
- **`creditSplit`** n'est pas un détail : la distinction genga/nigen existe **pour le crédit**, et
  l'ignorer rend le modèle incapable de produire un générique ;
- **`cutNumber`** est distinct de l'ordre de montage : un plan peut être renuméroté après montage.

## 4. La continuité inter-épisodes

[PROPOSITION] `RND-AN-01` a posé que la continuité est une donnée. Une série ajoute trois niveaux :

| Niveau | Portée | Exemple |
|---|---|---|
| **Intra-plan** | Une image à l'autre | Poids, volume |
| **Inter-plans** | Un épisode | Tenue, accessoire, blessure |
| **Inter-épisodes** | La saison | Évolution du personnage, décors modifiés |

[PROPOSITION] Le troisième niveau exige un **état de production par épisode** : chaque épisode déclare
l'état initial et final de chaque personnage et décor. Une incohérence devient détectable par
comparaison :

```text
S01E02 fin  : Mika — tenue A, cheveux longs
S01E03 ébut : Mika — tenue B, cheveux longs     ← incohérence si aucun événement ne la justifie
```

C'est un contrôle **impossible** sans déclaration, et **trivial** avec. C'est le meilleur rapport
coût/valeur identifié dans tout le domaine.

## 5. Les objets propres au pipeline japonais

[PROPOSITION] Quatre types d'objets à ajouter au modèle commun :

| Objet | Définition | Raison |
|---|---|---|
| `bank_shot` | Séquence réutilisée (transformation, attaque) | Évite la redessiner, crée un risque de répétition non déclarée |
| `sakuga_plan` | Plan à animation exceptionnelle, identifié | Budget et planning différents, valorisation |
| `genga_layer` / `doga_layer` | Calques séparés clés / intercalaires | Correspond au pipeline réel (`RND-AN-03`) |
| `manga_reference` | Planche source liée au storyboard | L'adaptation d'un manga contraint le découpage |

[PROPOSITION] Le `bank_shot` mérite une attention particulière : sa réutilisation est **légitime** mais
doit être **déclarée**, faute de quoi la même séquence apparaît plusieurs fois sans que personne ne
puisse le savoir — et la continuité (blessures, vêtements) devient fausse.

## 6. La coordination de plusieurs épisodes

[PROPOSITION] Une saison se produit avec plusieurs épisodes en parallèle, des équipes différentes et des
dépendances croisées (un décor réutilisé, un bank shot, un personnage secondaire).

| Besoin | Ce que le modèle doit fournir |
|---|---|
| Attribution | Plan → équipe / studio, avec historique |
| Charge | Nombre de plans et secondes par équipe, mis à jour |
| Dépendances | Un plan qui dépend d'un asset d'un autre épisode |
| Conflits | Deux épisodes qui modifient le même asset |
| Livraison | État d'avancement agrégé par épisode |

[PROPOSITION] Le **conflit d'asset entre épisodes** est le cas le plus coûteux et le plus mal outillé
aujourd'hui. Il se traite exactement comme le conflit de composant de `RND-PD-07` : conserver les deux
versions, signaler, demander un arbitrage.

## 7. Ce que cette étude ne prouve pas

- Aucune production japonaise n'a été observée ; les informations viennent de sources documentaires
  (wiki communautaire, blogs de studios), pas d'une enquête de terrain.
- La terminologie peut varier selon les studios ; la liste n'est pas exhaustive.
- L'affirmation sur le découpage par plan plutôt que par personnage est documentée, non vérifiée.
- Le modèle `gates` est proposé, non testé : le nombre et l'ordre des portes varient par studio.
- La faisabilité du contrôle de continuité inter-épisodes dépend entièrement de la qualité des
  déclarations, qui n'est pas mesurée.
- Les sources sont hétérogènes en fiabilité et devront être complétées par des entretiens.

## 8. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-10-C01` | Un plan porte une liste ordonnée de portes de contrôle avec responsable et statut | Validation de schéma |
| `RND-AN-10-C02` | Le crédit genga/nigen est représentable et exportable | Test fonctionnel |
| `RND-AN-10-C03` | Chaque épisode déclare l'état initial et final des personnages et décors | Validation de schéma |
| `RND-AN-10-C04` | Une réutilisation de bank shot est déclarée, jamais implicite | Test fonctionnel |
| `RND-AN-10-C05` | Un conflit d'asset entre épisodes conserve les deux versions et demande un arbitrage | Test fonctionnel |
| `RND-AN-10-C06` | La charge par équipe est calculable en plans et en secondes | Test fonctionnel |
| `RND-AN-10-C07` | Les portes de contrôle sont configurables (une production occidentale peut en désactiver) | Test fonctionnel |

## 9. Questions ouvertes

- `RND-Q-096` (document par épisode vs document de saison) reste ouverte et structurante.
- `RND-Q-105` (structure narrative du script) conditionne le niveau « inter-épisodes ».
- Nouvelle `RND-Q-115` : comment reprendre une production sous-traitée (gross) — quelles données le
  studio partenaire voit-il, et comment éviter les divergences de version ?

## 10. Recommandation

[PROPOSITION] Modéliser les **portes de contrôle nommées** (configurables), le crédit genga/nigen, les
quatre objets propres au pipeline japonais, l'état de production par épisode pour la continuité
inter-épisodes, et la coordination multi-épisodes avec conservation des conflits d'asset. Le pipeline
japonais sert de **cas le plus explicite** ; les autres productions le simplifient sans le contredire.

## 11. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Étapes nommées du pipeline japonais, différence de production sonore, portes de contrôle, continuité inter-épisodes, objets spécifiques, coordination multi-épisodes. |
