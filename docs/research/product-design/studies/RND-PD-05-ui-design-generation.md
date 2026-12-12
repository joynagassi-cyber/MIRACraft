# RND-PD-05 — UI Design Generation

**Document :** `RND-PD-05`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de génération d'interface visuelle  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-04`, `RND-PD-06` (Design Systems), `RND-PD-07` (Component Systems), `RND-PD-16` (accessibilité), `RND-PD-17` (responsive)  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Cette étude traite la transformation d'une structure validée (wireframe) en **interface visuelle
cohérente, accessible et éditable**, produite par un agent pour une personne qui n'est pas
designer.

Questions traitées :

- d'où vient le langage visuel quand l'utilisateur n'a pas de système de design ;
- comment une interface générée reste cohérente sur plusieurs écrans ;
- comment éviter la « bouillie générique » produite par les générateurs d'interface ;
- quel niveau de contrôle donner à l'utilisateur ;
- comment l'accessibilité devient une contrainte de génération, et non un audit final ;
- quelles technologies de rendu sont réalistes.

Hors périmètre : la création du système de design lui-même (`RND-PD-06`), le modèle de composants
(`RND-PD-07`), l'interaction et le prototype (`RND-PD-08`).

## 2. Faits et pratiques

[FAIT] **WCAG 2.2** est une recommandation W3C du 12 décembre 2024 ; elle définit des critères de
succès testables pour l'accessibilité Web (SRC v1.7, déjà au registre industrie).

[FAIT] **WAI-ARIA Authoring Practices Guide (APG)** décrit plus de trente patterns d'interaction
avec leur modèle clavier, leurs rôles, états et propriétés ARIA. L'APG **n'est pas normative** :
elle guide l'implémentation de WAI-ARIA, qui l'est (nouvelle source `SRC-054`).

[FAIT] Le format **Design Tokens 2025.10** du DTCG définit l'échange JSON de tokens, sans définir de
modèle de composants (SRC-017).

[FAIT] **Style Dictionary** (SRC-038) transforme des tokens vers des plateformes (CSS, iOS, Android).

[FAIT] **satori** (npm 0.64.3, MPL-2.0) convertit HTML/CSS en SVG sans navigateur, et **resvg-js**
(2.6.2, MPL-2.0) rend du SVG en image. **Playwright** (1.66.0, Apache-2.0) et **axe-core** (4.14.1,
MPL-2.0) permettent des contrôles automatisés en navigateur réel (vérifié le 2026-12-12).

[PRATIQUE] Les outils de génération d'interface par IA produisent fréquemment une esthétique
homogène et reconnaissable, faute de système de design propre. La différenciation perçue vient
rarement de la génération elle-même, mais du système qui la contraint.

## 3. Le problème central : d'où vient le langage visuel ?

Un non-designer n'a ni charte, ni tokens, ni composants. Trois sources possibles :

| Source | Avantage | Risque |
|---|---|---|
| **A. Système fourni par MIRACraft** | Résultat correct immédiat | Uniformité ; produit qui ressemble à MIRACraft |
| **B. Système dérivé d'une référence** (site existant, marque, capture, brand book) | Personnalisation réelle | Qualité dépendante de la référence ; questions de droits |
| **C. Système généré et validé par l'utilisateur** | Appropriation | Charge cognitive ; risque de mauvais choix sans expertise |

[PROPOSITION] MIRACraft doit proposer les trois, dans cet ordre de disponibilité, avec une règle :
**aucune interface n'est générée sans un système de tokens identifié**, même minimal (couleur
primaire, échelle typographique, espacement, rayons, densité). C'est la différence entre une
interface et un assemblage.

[PROPOSITION] Une capture ou un site existant peut servir de **source d'extraction**, jamais de
copie : le système extrait des tokens et des motifs, signale les ambiguïtés, et ne reproduit pas
une identité protégée sans droits. La question des droits est traitée en `RND-GB-09`.

## 4. Composition : ce que signifie « générer une interface »

### 4.1 Trois opérations distinctes

[PROPOSITION] Il faut séparer trois opérations que les produits de génération confondent :

| Opération | Entrée | Sortie | Déterminisme |
|---|---|---|---|
| **Sélection de pattern** | Tâche, données, contraintes | Pattern de composition (formulaire, liste, détail, tableau de bord) | Élevé, catalogable |
| **Instanciation de composants** | Pattern + design system | Arbre de composants avec variantes et états | Élevé, contraint |
| **Habillage** | Arbre + tokens | Styles appliqués | Total, calculable |

La génération par modèle de langage n'est réellement nécessaire que pour la première opération, et
même là, un catalogue de patterns couvre la majorité des cas. Les deux autres peuvent être
déterministes.

C'est une observation décisive : **une grande partie de la qualité d'interface vient de la
déterminisme, pas de la créativité**. Réserver l'IA à ce qui l'exige améliore la cohérence et
réduit le coût.

### 4.2 Modèle d'écran

```jsonc
{
  "id": "SCR-020",
  "state": "confirmed",
  "pattern": "detail_with_actions",
  "layout": {
    "grid": { "columns": 4, "gutter": "space.4", "margin": "space.5" },
    "regions": [
      { "id": "R-HEADER", "component": "AppHeader", "props": { "title": "Votre réservation" } },
      { "id": "R-MAIN", "component": "Stack", "props": { "gap": "space.4" },
        "children": [
          { "component": "SummaryCard", "props": { "data": "reservation" } },
          { "component": "ActionBar", "props": { "primary": "message", "secondary": "cancel" } }
        ]
      }
    ]
  },
  "designSystemRef": { "systemId": "DS-1", "release": "1.4.0", "mode": "pinned" },
  "states": ["default", "loading", "error", "disabled"],
  "a11y": { "landmarks": ["main"], "headings": [1], "focusOrder": ["R-HEADER", "R-MAIN"] }
}
```

Trois propriétés structurantes :

- **`designSystemRef` avec release et mode** : la même règle que celle d'ADR-038 pour la marque.
- **`pattern` explicite** : permet de comparer deux écrans, de détecter les incohérences, de
  proposer un remplacement de pattern.
- **`a11y` dans le modèle** : les points d'accessibilité structurels sont déclarés, pas laissés à
  l'implémentation.

## 5. Accessibilité comme contrainte de génération

[PROPOSITION] L'accessibilité doit intervenir à quatre endroits, non en fin de chaîne :

| Moment | Contrôle | Automatisable ? |
|---|---|---|
| Choix du pattern | Le pattern est-il adapté (pas de div cliquable pour une navigation, par exemple) ? | Oui, catalogue |
| Instanciation | Le composant a-t-il un nom accessible, un rôle, un état ? | Oui, schéma de composant |
| Application des tokens | Le contraste texte/fond respecte-t-il un seuil calculable ? | Oui, calcul de contraste |
| Rendu | Ordre de focus, landmarks, structure de titres | Partiellement (axe-core) |
| Usage réel | Navigation clavier complète, lecteur d'écran | Non — revue manuelle |

Contraintes chiffrées à fixer : le seuil de contraste dépend du niveau visé (AA ou AAA) et du
contenu. [QUESTION] `RND-Q-043` : quel niveau imposer par défaut, et comment le traduire en
contrainte de token plutôt qu'en alerte.

Le point clé : **un token de couleur qui produit un contraste insuffisant doit être refusé à la
création**, pas signalé après génération de cinquante écrans.

## 6. Cohérence entre écrans

Un générateur qui traite chaque écran isolément produit une interface incohérente. Cinq mécanismes
pour l'éviter :

1. **Un seul système de design référencé** par tous les écrans (`designSystemRef`).
2. **Un catalogue de patterns fermé** pour la V1, avec des règles d'usage.
3. **Une bibliothèque de composants instanciés**, jamais réinventés.
4. **Un contrôle de cohérence globale** : nombre de patterns distincts, variation de styles,
   répétition de structures équivalentes.
5. **Une mémoire du projet** : les décisions visuelles (densité, arrondi, ton) sont consignées et
   opposables aux générations suivantes.

[PROPOSITION] Le point 5 est le plus souvent absent des produits existants : rien n'empêche une
génération de changer la personnalité visuelle du produit entre deux écrans. Un **profil visuel de
projet**, dérivé du design system et des décisions de l'utilisateur, doit être consulté à chaque
génération.

## 7. Niveau de contrôle à donner au non-designer

[PROPOSITION] Quatre leviers suffisent, à condition qu'ils soient stables et prévisibles :

| Levier | Effet | Représentation pour le non-designer |
|---|---|---|
| **Personnalité** | Densité, arrondi, contraste, ton | Curseur textuel (sobre → expressif) |
| **Structure** | Ordre et groupement des blocs | Déplacement de blocs |
| **Emphase** | Action principale, hiérarchie | Sélection d'une action principale |
| **Marque** | Couleurs, typographies, logo | Référence au Brand System |

Tout le reste — espacements précis, tailles de police, rayons — doit être dérivé, pas manipulé. Un
non-designer qui règle des valeurs en pixels produit une interface incohérente ; il faut lui donner
des choix de **sens**, pas de **valeur**.

## 8. Technologies de rendu : ce qui est réaliste

| Approche | Avantages | Limites | Verdict |
|---|---|---|---|
| **DOM HTML/CSS** | Accessible nativement, inspectable, exportable, débogable | Fidélité de rendu variable ; pas un canvas de design | [PROPOSITION] Cible V1 pour le Product Design |
| **Canvas (WebGL/WebGPU)** | Contrôle total du rendu, performance | Accessibilité à reconstruire, sélection et texte complexes | Réservé au Graphic/Brand |
| **SVG** | Vectoriel, imprimable | Texte complexe, interaction pauvre | Réservé aux visuels et exports |
| **Rendu serveur (satori/resvg)** | Génération d'images et de PDF reproductible | Pas interactif | Complément pour export |

[PROPOSITION] Le DOM est le bon substrat pour le Product Design : il rend l'accessibilité mesurable,
l'export possible, et l'inspection par un agent réalisable. Construire un moteur canvas pour du
Product Design revient à réimplémenter le navigateur sans en avoir les bénéfices.

Les outils vérifiés pour l'export et le contrôle : `satori` + `resvg-js` pour la production d'images,
`Playwright` + `axe-core` pour les tests en navigateur réel (SRC-055).

## 9. Évaluation de la qualité visuelle

[QUESTION] Comment mesurer qu'une interface générée est « bonne » ? Trois familles de mesures :

| Famille | Exemples | Limite |
|---|---|---|
| **Objectives** | Contraste, tailles minimales, nombre de styles distincts, cohérence de tokens | Ne disent rien de la qualité perçue |
| **Structurelles** | Couverture des patterns, cohérence entre écrans, hiérarchie | Mesurent la cohérence, pas l'élégance |
| **Humaines** | Revue par un designer, test utilisateur | Coût, subjectivité |

[PROPOSITION] MIRACraft doit afficher des **indicateurs objectifs** et ne jamais prétendre à une
note de qualité visuelle. Une interface peut être parfaitement cohérente et laide. L'étude
`RND-PD-15` traitera l'évaluation plus largement.

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-05-C01` | Aucun écran n'est généré sans `designSystemRef` résolu | Validation de schéma |
| `RND-PD-05-C02` | Tous les composants instanciés existent dans la release référencée | Vérification de référence |
| `RND-PD-05-C03` | Tous les contrastes de texte respectent le seuil configuré | Calcul automatisé |
| `RND-PD-05-C04` | Chaque écran déclare ses landmarks et sa hiérarchie de titres | Validation de schéma |
| `RND-PD-05-C05` | Un même pattern n'est pas instancié de deux façons incohérentes sans justification | Analyse de cohérence |
| `RND-PD-05-C06` | Les tokens non conformes (contraste, taille) sont refusés à la création | Test de validation |
| `RND-PD-05-C07` | Le rendu exporté est visuellement identique au rendu à l'écran (seuil de tolérance défini) | Comparaison d'images |
| `RND-PD-05-C08` | Un utilisateur peut changer la personnalité visuelle d'un écran sans casser sa structure | Test fonctionnel |

## 11. Ce que cette étude ne prouve pas

- Aucune interface n'a été générée ni évaluée.
- La taxonomie de patterns n'est pas établie ; elle demande une étude (`RND-PD-19` pour les
  données et formulaires).
- Le rendu DOM exporté n'a pas été comparé à un rendu écran.
- Aucun test d'accessibilité n'a été exécuté.
- La préférence utilisateur entre les quatre leviers n'est pas testée.

## 12. Questions ouvertes

`RND-Q-040` (éditeur natif ou intégré), `RND-Q-041` (expressivité de mise en page), `RND-Q-042`
(tokens en build ou à l'exécution), `RND-Q-043` (accessibilité automatique), `RND-Q-053`.

## 13. Recommandation

[PROPOSITION] Générer l'interface en trois opérations séparées (pattern, instanciation, habillage),
rendre les deux dernières déterministes, imposer un design system référencé et un profil visuel de
projet, porter l'accessibilité dans les tokens et les schémas de composants, et cibler le DOM comme
substrat de rendu.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Sources du langage visuel, trois opérations, modèle d'écran, accessibilité par contrainte, technologies. |
