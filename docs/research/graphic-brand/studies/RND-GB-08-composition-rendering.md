# RND-GB-08 — Composition et moteur de rendu

**Document :** `RND-GB-08`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-03` (multipage), `RND-GB-05` (couleur), `RND-GB-07` (vectoriel), `RND-GB-14` (technologies)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment composer un document graphique et garantir que le rendu à l'écran est
fidèle à l'export — sachant que le navigateur n'est pas un moteur d'impression ?**

Cette étude pose la question du **chemin de rendu** : un seul chemin (écran = export) ou deux chemins
(écran rapide, export exact) avec test de parité. C'est la décision technique la plus lourde du
domaine après le modèle de document.

Hors périmètre : le rendu HTML d'interface (`RND-PD-05`), la 3D et l'animation (`RND-AN`), le choix
précis de bibliothèque (`RND-GB-14`).

## 2. Faits

[FAIT] **La composition graphique** repose sur un ensemble d'opérations normalisées par CSS/Web :
empilement et contextes d'empilement, alpha simple (Porter-Duff `source-over`), modes de fusion
(`mix-blend-mode`), isolation de groupe (`isolation: isolate`), masques et découpe. **Compositing and
Blending Level 1** (W3C) normalise ces opérations (SRC-068).

[FAIT] **Les navigateurs ne sont pas des moteurs d'impression.** Ils ne gèrent pas nativement les
fonds perdus, les traits de coupe, les tons directs, la surimpression, le sur-noir, l'imposition, ni les
profils de sortie. Ils rendent pour un écran, pas pour une presse.

[FAIT] **Les moteurs d'export** (PDF programmatique, rasterisation headless, moteur de mise en page
propriétaire) existent, avec des garanties différentes : un générateur de PDF programmatique contrôle
les objets PDF mais pas la composition complexe ; un rasteriseur headless (Chromium piloté) reproduit
la composition CSS mais produit une image ou un PDF sans structure typographique fiable.

[FAIT] **Le rendu peut varier entre navigateurs et versions** sur les cas limites : filtres, ombres
portées, dégradés coniques, fusion non séparable, arrondis de rastérisation. Cette variabilité est
documentée mais pas quantifiée de manière universelle : elle doit être traitée par le produit, pas
espérée.

## 3. La question du double rendu

[PROPOSITION] Trois architectures possibles :

| Architecture | Principe | Avantage | Risque |
|---|---|---|---|
| **A — Rendu unique navigateur** | Tout est CSS/SVG, export par rasterisation ou PDF généré | Simplicité, pas de divergence | Qualité d'impression limitée, pas de traits de coupe ni tons directs |
| **B — Double rendu** | Aperçu navigateur + export moteur dédié | Qualité d'export | Divergence entre les deux : le pire défaut possible en PAO |
| **C — Rendu unique moteur** | Le moteur dédié rend aussi l'écran (canvas rasterisé) | Parité garantie | Perte d'interactivité, coût d'un moteur complet |

[PRATIQUE] L'architecture **B** est celle de la plupart des outils professionnels modernes (aperçu
navigateur + export dédié), et c'est exactement là que naissent les surprises : ce que l'on voit n'est
pas ce qui sort.

[PROPOSITION] Pour MIRACraft, la direction recommandée est **A étendue**, avec un export PDF
programmatique qui ne reproduit pas la composition à l'identique mais **applique les mêmes primitives
au même modèle** :

```text
Modèle de document  ──►  Rendu écran (SVG/CSS)
                    └─►  Écriture PDF (objets PDF natifs, texte réel, courbes, images)
```

Les deux chemins ne partagent pas une image, ils partagent **les primitives du modèle** :
positions, couleurs, textes, images, transformations. L'écart possible est alors *calculable* : une
liste de primitives non supportées par l'écriture PDF doit être déclarée, et l'export doit en
**refuser l'approximation silencieuse**.

### 3.1 Pourquoi pas un seul rendu par rasterisation

Rasteriser l'écran pour produire un PDF donnerait une parité parfaite mais :
- détruit le texte (plus de sélection, plus d'accessibilité, plus de structure) ;
- fige à la résolution de rastérisation ;
- rend impossible l'incorporation de polices conforme et les tons directs ;
- produit des fichiers lourds.

C'est acceptable pour une vignette, inacceptable pour un livrable d'impression.

## 4. Les primitives de composition à supporter

[PROPOSITION]

| Primitive | Écran | PDF | Écart |
|---|---|---|---|
| Rectangle, ellipse, chemin | Oui | Oui | Aucun |
| Texte (avec fonctionnalités OpenType) | Oui | Partiel (dépend de l'écrivain) | **À tester** |
| Image matricielle | Oui | Oui | Gestion du profil |
| Dégradé linéaire / radial | Oui | Oui | Interpolation parfois différente |
| Dégradé conique | Oui | Souvent **non** | **Écart connu** |
| Opacité de groupe | Oui | Oui (transparence PDF 1.4+) | Aucun |
| Mode de fusion non séparable | Oui | Partiel (nécessite un PDF récent) | **Écart** |
| Masque par luminance | Oui | Oui (soft mask) | Aucun |
| Ombre portée | Oui | Approximation en PDF | **Écart** |
| Flou | Oui | Non natif, approximation | **Écart** |
| Trait pointillé, extrémités, jointures | Oui | Oui | Aucun |
| Surimpression, sur-noir | **Non** | Oui | Écart inverse |
| Tons directs | **Non** | Oui | Écart inverse |

[PROPOSITION] Ce tableau est un **contrat de rendu**. Il doit être :
- publié dans la documentation produit ;
- testé automatiquement par un jeu de documents de référence ;
- à l'origine d'avertissements d'export pour chaque primitive en écart.

## 5. Le test de parité

[PROPOSITION] Sans mesure, la parité est une intention. Il faut un **banc de parité** :

| Élément | Description |
|---|---|
| Jeu de documents | 10 à 20 documents couvrant chaque primitive |
| Rendu de référence | Rendu PDF converti en image à 300 ppp |
| Rendu candidat | Capture du rendu écran à la même échelle |
| Mesure | Différence perceptuelle moyenne + carte de différence |
| Seuils | Tolérance par primitive, pas globale |
| Verdict | Auto-approbation seulement si tous les seuils sont tenus |

Sans seuils par primitive, un document peut « passer » avec une moyenne flatteuse et un défaut localisé
catastrophique (une ombre portée absente).

## 6. Performance du rendu

[PRATIQUE] Un document de 32 pages avec images, effets et texte long ne peut pas être rendu
intégralement à chaque frappe. Les techniques usuelles :

| Technique | Effet |
|---|---|
| Rendu paresseux (pages visibles seulement) | Latence perçue acceptable |
| Cache de page invalidé par empreinte | Évite le recalcul inutile |
| Rendu basse résolution pendant l'édition, pleine résolution à l'export | Fluidité |
| Mise en cache des images transformées | Évite de recalculer les piles d'opérations |

[PROPOSITION] La clé de cache doit être une **empreinte du sous-graphe** (contenu + styles +
version de moteur), pas un identifiant mutable. Sinon un cache périmé produit un rendu faux, ce qui est
pire qu'un rendu lent.

## 7. Ce que cette étude propose

[PROPOSITION] Architecture **deux chemins, un modèle** :

1. Modèle de document unique (contenu + composition + styles).
2. Rendu écran par SVG/CSS, paresseux et mis en cache par empreinte.
3. Écriture PDF programmatique à partir du **même modèle**, avec texte réel et images incorporées.
4. Contrat de rendu publié, listant les primitives supportées de part et d'autre et leurs écarts.
5. Banc de parité automatique avec seuils par primitive.
6. Avertissements d'export pour chaque écart non silencieux.

Cette architecture n'exige pas d'écrire un moteur de rendu complet, mais elle exige de la discipline :
**toute primitive ajoutée doit être déclarée et testée sur les deux chemins**.

## 8. Ce que cette étude ne prouve pas

- Aucun prototype des deux chemins n'a été écrit ; la faisabilité est argumentée à partir des faits.
- Les écarts listés en section 4 sont issus de la spécification et de la pratique connue, non mesurés
  dans le cadre de MIRACraft.
- Le coût de développement de l'écriture PDF programmatique n'est pas chiffré.
- La performance du plan de cache n'est pas mesurée.
- L'hypothèse qu'un écart moyen perceptuel constitue un bon critère de parité n'est pas validée
  (elle peut masquer un défaut localisé ; d'où les seuils par primitive, qui restent à calibrer).

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-08-C01` | Le rendu écran et l'écriture PDF partent du même modèle | Inspection d'architecture |
| `RND-GB-08-C02` | Chaque primitive du contrat de rendu est testée sur les deux chemins | Banc de parité |
| `RND-GB-08-C03` | Une primitive non supportée en PDF produit un avertissement, jamais une approximation silencieuse | Test fonctionnel |
| `RND-GB-08-C04` | Le cache de page est invalidé par empreinte de sous-graphe | Test fonctionnel |
| `RND-GB-08-C05` | Le PDF exporté contient du texte réel, sélectionnable, avec polices incorporées | Inspection PDF |
| `RND-GB-08-C06` | Le seuil de parité est défini **par primitive**, pas globalement | Revue du banc |

## 10. Questions ouvertes

- `RND-Q-086` : quel écrivain PDF programmatique retenir (bibliothèque JS, générateur maison,
  service), et quel niveau de contrôle sur les tons directs et la surimpression ?
- `RND-Q-087` : quels seuils de parité sont acceptables pour chaque primitive — et qui les décide
  (produit, utilisateur, imprimeur) ?

## 11. Recommandation

[PROPOSITION] Deux chemins de rendu à partir d'un modèle unique, contrat de rendu publié et testé,
banc de parité à seuils par primitive, avertissements d'export pour chaque écart, caches invalidés par
empreinte. Refuser la rasterisation comme chemin d'export principal : elle détruit le texte et la
structure.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois architectures, contrat de rendu, banc de parité, cache par empreinte. |
