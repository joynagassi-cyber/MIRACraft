# RND-GB-12 — Déclinaison multi-format

**Document :** `RND-GB-12`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-01` (constat), `RND-GB-03` (multipage), `RND-GB-11` (composants), `RND-PD-12` (impact)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment produire vingt supports à partir d'un contenu et d'un système, en garantissant
que chacun reste juste — et en rendant la reprise après correction supportable ?**

`RND-GB-01` a identifié la déclinaison comme le principal multiplicateur de travail d'un studio. Cette
étude en fait un objet de conception.

Hors périmètre : le prépresse de chaque format (`RND-GB-13`), le rendu (`RND-GB-08`).

## 2. Le problème posé concrètement

[PRATIQUE] Une campagne réelle produit typiquement :

| Support | Format | Contrainte dominante |
|---|---|---|
| Affiche A3 / A4 | 297×420 / 210×297 mm | Lecture à distance, hiérarchie forte |
| Post LinkedIn | 1200×627 px | Zone de sécurité pour les overlays |
| Post Instagram carré | 1080×1080 px | Lisibilité mobile, texte limité |
| Story | 1080×1920 px | Zones occupées par l'interface |
| Bannière site | 1920×600 px | Recadrage dynamique, poids |
| Carton d'invitation | 105×148 mm | Recto/verso, fonds perdus |
| Courriel | variable | HTML contraint, images bloquées |
| Présentation | 16:9 | Gabarit de diapositive |

Ce ne sont pas huit variations de la même image : ce sont **huit problèmes de composition** avec le même
contenu.

## 3. Trois stratégies de déclinaison

[PROPOSITION]

| Stratégie | Fonctionnement | Avantage | Limite |
|---|---|---|---|
| **Recadrage** | Le même document est recadré dans un nouveau format | Trivial | Ne tient pas si la composition doit changer |
| **Gabarit** | Un gabarit par format, rempli avec le contenu | Contrôle local | Vingt gabarits à maintenir ; dérive |
| **Composition contrainte** | Un modèle de contenu + des règles de composition par format | Cohérence, reprise | Le plus complexe à concevoir |

[PROPOSITION] Le produit doit offrir **les trois**, mais la troisième est la seule qui règle le problème
de reprise. C'est la position soutenue par cette étude.

## 4. Proposition : un contenu, des variantes de composition

[PROPOSITION]

```jsonc
{
  "contentId": "CAMP-1",
  "elements": [
    { "id": "E-title", "role": "title", "text": "Concert du 12 mars" },
    { "id": "E-sub",   "role": "subtitle", "text": "Quatuor — 20 h" },
    { "id": "E-img",   "role": "keyImage", "asset": "asset://photo-7" },
    { "id": "E-logo",  "role": "logo", "ref": "MARK-1/V-horizontal" },
    { "id": "E-cta",   "role": "cta", "text": "Réserver" }
  ],
  "compositions": [
    { "format": "A3", "template": "TPL-poster",
      "mapping": { "E-title": "hero", "E-img": "background", "E-logo": "corner" } },
    { "format": "IG-square", "template": "TPL-social",
      "mapping": { "E-title": "center", "E-img": "background", "E-cta": "chip" } }
  ]
}
```

Le **mapping** est le cœur : il déclare où chaque élément de contenu va dans chaque composition. Une
modification de `E-title` recalcule toutes les compositions qui le contiennent.

### 4.1 La règle de dégradation

[PROPOSITION] Certains éléments n'existent pas dans certains formats (pas de CTA sur une affiche
imprimée). La règle est déclarée, jamais implicite :

| Élément absent | Comportement |
|---|---|
| Facultatif | Omis, la composition se rééquilibre |
| Obligatoire | Erreur bloquante, format non produisible |
| Obligatoire avec substitut | Substitut substitué et déclaré |

Cette discipline évite la situation où un format est produit « en apparence complet » alors qu'il
manque une mention légale.

## 5. Le problème de la hiérarchie à travers les formats

[PRATIQUE] Sur une affiche A3, le titre domine. Sur un post carré vu sur un téléphone, l'image peut
dominer et le titre doit rester lisible en petit. La hiérarchie n'est pas transposable telle quelle.

[PROPOSITION] Chaque composition déclare ses **priorités de lecture** :

```jsonc
{ "format": "IG-square",
  "readingOrder": ["E-img", "E-title", "E-sub", "E-cta"],
  "maxTextRatio": 0.2 }
```

`maxTextRatio` traduit une pratique de réseaux sociaux (limiter la part de texte pour éviter la
pénalisation de portée, recommandation d'usage et non règle absolue). C'est un exemple de **repère
déclaré comme repère**, pas comme norme.

## 6. La reprise après correction

[PRATIQUE] Le scénario qui fait perdre le plus de temps : une faute dans le titre est corrigée après
production de vingt supports. Sans lien de contenu, il faut rouvrir vingt fichiers.

[PROPOSITION] La correction suit le mécanisme d'impact de `RND-PD-12` :

```text
Modification de E-title
  ├─► compositions affectées : A3, IG-square, LI, story, email, …  (8)
  ├─► compositions non affectées : invitation (titre absent)
  ├─► overrides locaux invalidés : 2 placements manuels
  └─► rapport : 8 à recomposer, 2 à relire, 1 à vérifier
```

Le rapport est produit **avant** d'appliquer, avec la possibilité d'appliquer en lot.

## 7. Ce que la déclinaison ne doit pas faire

| Piège | Conséquence | Garde-fou |
|---|---|---|
| Copier le contenu dans chaque format | Désynchronisation immédiate | Référence au contenu, jamais copie |
| Recadrer aveuglément une composition | Sujet coupé, texte hors cadre | Recadrage assisté avec détection de zone d'intérêt, ou recadrage manuel déclaré |
| Générer un format dont un élément obligatoire manque | Support juridiquement incomplet | Règle de dégradation obligatoire |
| Recomposer tous les formats à chaque frappe | Lenteur, perte de contrôle | Recomposition à la demande ou différée |

## 8. Ce que cette étude ne prouve pas

- Aucun prototype de mapping multi-format n'a été construit ; la faisabilité est argumentée.
- Aucune mesure du gain de temps réel par rapport à une copie manuelle.
- La qualité du recadrage automatique (détection de zone d'intérêt) n'a pas été évaluée.
- Les repères de réseaux sociaux (`maxTextRatio`) sont indicatifs et évoluent avec les plateformes :
  ils doivent être paramétrables, pas codés en dur.
- L'acceptation par les utilisateurs d'une recomposition différée plutôt qu'immédiate n'est pas testée.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-12-C01` | Une composition référence des éléments de contenu, elle n'en contient pas de copie | Inspection de schéma |
| `RND-GB-12-C02` | Modifier un élément produit un rapport d'impact sur toutes les compositions | Test fonctionnel |
| `RND-GB-12-C03` | Un élément obligatoire absent bloque la production du format | Test fonctionnel |
| `RND-GB-12-C04` | Un recadrage automatique est soit vérifié visuellement, soit déclaré manuel | Revue de l'interface |
| `RND-GB-12-C05` | Les overrides de placement invalidés sont listés, pas silencieusement perdus | Test fonctionnel |
| `RND-GB-12-C06` | Les repères de plateforme sont paramétrables, jamais codés en dur | Revue du code et de la configuration |

## 10. Questions ouvertes

- `RND-Q-075` (niveau de liaison entre compositions) — cette étude propose une réponse : liaison par
  référence au contenu et par mapping déclaré.
- Nouvelle `RND-Q-093` : faut-il produire automatiquement **toutes** les compositions à la demande, ou
  laisser l'utilisateur choisir un sous-ensemble (coût de calcul, contrôle) ?

## 11. Recommandation

[PROPOSITION] Traiter la déclinaison comme un **mapping déclaré entre un contenu unique et des
compositions par format**, avec règles de dégradation, priorités de lecture par composition, et rapport
d'impact avant application. Refuser la copie de contenu et la recomposition systématique.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois stratégies, mapping, dégradations, hiérarchie, reprise, pièges. |
