# RND-GB-09 — Logos et systèmes de marque

**Document :** `RND-GB-09`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-02` (processus), `RND-GB-07` (vectoriel), `RND-GB-10` (tokens), `RND-GB-11` (composants)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **qu'est-ce qu'un système de marque du point de vue technique — au-delà du logo — et
comment le rendre exécutable ?**

`RND-GB-02` a traité le processus et les limites humaines. Cette étude traite la **construction** :
versions du signe, zones de protection, déclinaisons, verrouillages, contraintes, et articulation avec
les tokens et les composants.

Hors périmètre : la décision esthétique (humaine), la génération d'images (transverse).

## 2. Faits

[FAIT] **ADR-038** fixe la chaîne Brand → Brand System → Creative Project → Creative Document, avec
trois modes de liaison (`pinned`, `follow-latest`, `selective`) et releases versionnées. Le Brand System
contient tokens, assets, composants, règles, guidelines.

[FAIT] **Canva Brand Kit** organise logos, couleurs, polices, images et « brand voice » en catégories,
et les injecte dans des gabarits (SRC-065). Il n'expose ni versions du signe, ni zones de protection,
ni matrice de compatibilité.

## 3. Le logo n'est pas un fichier, c'est un système

[PRATIQUE] Un logo professionnel livré comprend systématiquement plusieurs versions, parce qu'une
seule ne fonctionne jamais partout :

| Version | Usage | Contrainte |
|---|---|---|
| Principal (horizontal) | En-têtes, documents | Zone de protection large |
| Secondaire (vertical / empilé) | Formats carrés, réseaux | Même zone, autre encombrement |
| Symbole seul | Avatar, favicon, application | Reconnaissable sans le nom |
| Monochrome noir | Fond clair, un seul ton | Trait lisible |
| Monochrome blanc | Fond photographique, fond sombre | Trait lisible |
| Version en réserve (négatif) | Aplats de couleur de marque | Contraste vérifié |
| Version simplifiée | Très petite taille | Détails supprimés |

[PROPOSITION] Le modèle doit représenter **un signe et ses variantes**, pas N fichiers indépendants :

```jsonc
{
  "id": "MARK-1",
  "name": "Signe principal",
  "master": "asset://mark-primary.svg",
  "variants": [
    { "id": "V-horizontal", "usage": ["header", "document"],
      "minWidthPx": 120, "clearSpace": { "ratio": 0.5, "relativeTo": "capHeight" } },
    { "id": "V-symbol", "usage": ["avatar", "favicon"],
      "minWidthPx": 16, "clearSpace": { "ratio": 0.25, "relativeTo": "width" } },
    { "id": "V-mono-black", "usage": ["single-ink"], "minWidthPx": 24 },
    { "id": "V-mono-white", "usage": ["photo", "dark-bg"], "minWidthPx": 24 },
    { "id": "V-simplified", "usage": ["tiny"], "minWidthPx": 8 }
  ]
}
```

Chaque variante porte ses **contraintes propres**. C'est ce qui rend la règle vérifiable : une
insertion de logo en 90 px avec une variante dont `minWidthPx` vaut 120 est une violation détectable.

## 4. La zone de protection

[PRATIQUE] La zone de protection s'exprime rarement en millimètres absolus mais en **proportion** d'un
élément du signe (hauteur de capitale, hauteur du symbole, largeur totale). C'est la seule façon de
rester correcte à toutes les tailles.

[PROPOSITION]

```jsonc
"clearSpace": { "ratio": 0.5, "relativeTo": "capHeight" }
```

Trois contrôles en découlent :

| Contrôle | Mesure |
|---|---|
| Respect de la zone | Distance aux autres objets ≥ ratio × référence |
| Taille minimale | Largeur placée ≥ `minWidthPx` |
| Contraste sur fond | Calcul selon `RND-GB-05` |

Le contrôle de zone est géométrique et donc exact. Il est aussi celui que les outils grand public ne
font jamais — et qui distingue une composition soignée d'un collage.

## 5. La matrice de compatibilité

[PRATIQUE] Toutes les combinaisons de fond et de version ne sont pas permises. La matrice est souvent
livrée en page de charte, sous forme de tableau.

[PROPOSITION] La matrice est **une donnée exécutable**, ce qui permet de bloquer ou d'avertir au moment
de l'insertion :

| Version ↓ / Fond → | Blanc | Clair | Couleur de marque | Sombre | Photo |
|---|---|---|---|---|---|
| Couleur | ✅ | ✅ | ⚠️ si contraste | ❌ | ⚠️ |
| Monochrome noir | ✅ | ⚠️ | ❌ | ❌ | ❌ |
| Monochrome blanc | ❌ | ❌ | ⚠️ | ✅ | ✅ si zone calme |
| Réserve | ❌ | ❌ | ✅ | ⚠️ | ⚠️ |

Les valeurs ✅/⚠️/❌ correspondent à `allowed` / `allowedWithWarning` / `forbidden`. Une matrice sans
troisième état est irréaliste : la plupart des cas réels sont des avertissements.

## 6. Le verrouillage typographique

[PRATIQUE] Beaucoup de logos ont été construits comme texte + signe, avec un interlettrage et une
relation optique entre les deux. Il n'existe pas de règle unique de distance : elle est **optique**, ce
qui rend l'automatisation limitée.

[PROPOSITION] Traiter le verrouillage comme un **groupe contraint** :

- le texte du nom est une propriété (changeable pour les déclinaisons de marque) ;
- la distance optique est une valeur calibrée manuellement, stockée, non recalculée ;
- la conversion de texte en courbes reste explicite (`RND-GB-07`) ;
- une modification de la police du nom invalide la calibration et déclenche une demande de revue.

C'est le point où le système doit **s'arrêter** et renvoyer à l'humain sans prétendre recalculer.

## 7. Du signe au système : ce qui vient après

[PROPOSITION] Le système de marque articule quatre niveaux, avec des dépendances à sens unique :

```text
Identité (stratégie, territoire)         ← RND-GB-02
   └── Signe et variantes                ← cette étude
        └── Tokens (couleur, type, espace)   ← RND-GB-10
             └── Composants (en-tête, pied, mention) ← RND-GB-11
                  └── Applications (documents)        ← RND-GB-12
```

Règle : un niveau supérieur ne référence jamais un niveau inférieur (un logo ne contient pas de
composant). C'est le même principe que le « un écran ne référence jamais une primitive » de
`RND-PD-06`, appliqué à la marque.

## 8. Ce que l'IA peut faire et ne pas faire sur un signe

[PROPOSITION]

| Tâche | Faisable | Condition |
|---|---|---|
| Produire des variantes monochromes, simplifiées, en réserve | Oui | Depuis le master, mécaniquement |
| Calculer zones, tailles minimales, contrastes | Oui | Exact |
| Vérifier la matrice de compatibilité | Oui | Exact |
| Reproduire un signe depuis un PNG basse résolution | Non fiable | Vectorisation approximative, annoncée |
| Créer le signe | Exploration seulement | Validation humaine (`RND-GB-02`) |
| Recalibrer le verrouillage après un changement de police | Non | Revient à l'humain |

## 9. Ce que cette étude ne prouve pas

- Aucun remplissage réel de matrice de compatibilité n'a été observé sur des cas clients.
- La faisabilité de la simplification automatique d'un signe pour très petite taille n'a pas été
  testée ; elle dépend fortement du dessin d'origine.
- Aucune mesure de l'effort de constitution d'un système de marque complet.
- La validité juridique d'un signe n'est évidemment pas traitée (question `RND-Q-076`).

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-09-C01` | Un signe et ses variantes sont représentés comme un tout, pas comme des fichiers indépendants | Inspection de schéma |
| `RND-GB-09-C02` | Une insertion de logo sous la taille minimale de sa variante produit un avertissement | Test fonctionnel |
| `RND-GB-09-C03` | La zone de protection est exprimée en proportion, pas en valeur absolue | Validation de schéma |
| `RND-GB-09-C04` | La matrice de compatibilité comporte trois états et est appliquée à l'insertion | Test fonctionnel |
| `RND-GB-09-C05` | Changer la police du nom invalide la calibration du verrouillage et exige une revue | Test fonctionnel |
| `RND-GB-09-C06` | Aucune variante générée n'est présentée comme un accord du porteur de marque | Revue de l'interface |

## 11. Questions ouvertes

`RND-Q-076` (similarité de signes), et nouvelle `RND-Q-088` : **comment versionner un signe** —
une modification du master est-elle une nouvelle release du Brand System, une nouvelle variante, ou une
nouvelle marque ?

## 12. Recommandation

[PROPOSITION] Représenter le signe comme un système de variantes contraintes ; exprimer zone, taille
minimale et compatibilité comme données exécutables ; traiter le verrouillage typographique comme une
calibration humaine conservée ; ne jamais recalculer silencieusement une relation optique.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Signe comme système, variantes, zone proportionnelle, matrice à trois états, verrouillage calibré. |
