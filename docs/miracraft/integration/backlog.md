# Ce qui reste, dans l'ordre

État au 2026-12-18, PR #18 ouverte, branche `arena/71621722-miracraft`. Les chiffres de capacités se
recalculent : `npm run backlog` (inventaire des 17 capacités ouvertes) et `npm run state:check` (état
courant). Aucune ligne ci-dessous n'est une opinion sur ce qui serait joli : chacune débloque une
capacité déjà déclarée dans `src/studio/graphic-capability.ts`, ou rend utilisable ce qui est déjà
prouvé.

**Mesure de départ** : 15/32 capacités `proven`, 17 ouvertes, couverture P0 57 %, 401 tests, parité
formes/dégradés/courbes 0,000 %, masques 0,162 %, texte 3,044 %.

## 1. Ce qui est bloqué par une décision humaine

Ces cinq points ne se codent pas : ils attendent un arbitrage écrit. Tant qu'ils sont ouverts, trois
capacités restent `planned` par construction.

| Décision | Ce qu'elle bloque |
|---|---|
| Écart texte 3,044 % : clore par un rasteriseur unique, ou assumer | `type.*`, la promesse de parité |
| Profils ICC CMJN redistribuables : aucun inventorié | `pixel.cmyk`, toute la chaîne impression |
| BiRefNet / LaMa / MI-GAN : licence de poids incertaine | `pixel.cutout` |
| LGPL libvips via `sharp` : acceptable selon le déploiement | `pixel.filters`, traitement d'image |
| Seuil de 5 % sur le texte = promesse produit, ou viser l'égalité | le gate de `type.*` |

## 2. L'ordre proposé

| Rang | Sujet | Débloque | Effort | Pourquoi maintenant |
|---|---|---|---|---|
| 1 | **Panneau de calques et de masque** | rend utilisables `vector.mask`, `vector.blend`, le groupe et la visibilité | M | C'est le motif qui revient depuis quatre passes : prouvé dans le document, inatteignable à l'écran. Le masque se pose en éditant le JSON. Sans panneau, chaque nouvelle capacité de composition naît inutilisable. |
| 2 | **Typographie P0** : `type.paragraph`, `type.fit`, `type.embed` | 3 capacités P0 d'un coup | L | Le texte est la seule chose à 3,044 % : c'est aussi le seul endroit où la parité n'est pas tenue. Traiter la typographie force à trancher la décision n° 1 avec des chiffres. |
| 3 | **Image P0** : `pixel.import`, `pixel.crop`, `pixel.adjust`, `pixel.mask` | 4 capacités P0 | L | Rien du volet « Photoshop » n'existe : l'image est un data-URL brut. Dépend de P4 (rastérisation) pour `adjust` et `mask`. |
| 4 | **Sortie P0** : `out.print`, `out.dpi-guard`, `out.multisize` + **écrivain PDF** | 3 capacités P0 et le gate « survit à l'export PNG **et** PDF » | L | Le gate du plan est tenu à moitié faute d'écrivain PDF. Une affiche qui n'a pas de fond perdu ni de repères n'est pas une affiche. |
| 5 | **P2.4** : `vector.blend` (modes de fusion, isolation de groupe) | 1 capacité P1, et l'alpha des masques | M | Déjà spécifié comme prochaine unité dans l'état courant. Gate : un mode non séparable donne le même pixel des deux côtés, plus un test d'intention au pixel. |
| 6 | **Vector P1** : `vector.stroke` (pointillés, bouts, jonctions), `vector.boolean` | 2 capacités P1 | M | `stroke` est le plus petit manque visible dans toute la boîte à outils vectorielle. `boolean` demande une géométrie propre, donc après `stroke`. |
| 7 | `pixel.filters`, `pixel.cutout`, `pixel.cmyk`, `type.onpath` | 2 P1, 2 P2 | L | Tous bloqués soit par une décision humaine, soit par la pile image. À reprendre après le rang 3. |

## 3. Dettes de mesure et de structure, à ne pas laisser grossir

| Dette | Effet mesuré | Ce qu'il faudrait |
|---|---|---|
| Les poignées apparaissent dans un tick ultérieur à la sélection | un smoke a dû attendre au lieu de supposer (`8415830`) | comprendre la cause ; aujourd'hui c'est une attente dans un test, pas une explication |
| Coût d'un clic : 17 ms marginal à 2 000 objets | le dev ment (38 % `jsxDEV`), la production est le seul juge | `memo(CanvasObjectView)` avec rappels stables (`resolveImage`, `onPointerDown`) ; quatre passes mémoïsées = aucun effet, mesuré |
| Télécharger un stockage illisible déplace le problème | octets sauvés, document irrécupérable dans le produit | un import qui relit un document refusé, et une erreur qui pointe l'objet fautif |
| L'atelier ne dit rien quand l'écriture est bloquée | bandeau présent dans `App.tsx` seulement | porter le bandeau et le lien de secours dans `StudioWorkspace` |
| Le contrôle d'état compare la PR nommée dans la page | ne protège pas d'une page qui nomme une ancienne PR | comparer aussi `gh pr list --head <branche>` |
| Pas de registre de 26 formats | 5 presets dans le code, un catalogue annoncé | écrire le registre, ou corriger la promesse |

## 4. Les trois prochaines unités, une phrase chacune

1. **Panneau de calques + masque** : lister l'arbre, cocher visibilité et verrou, poser un masque
   depuis la sélection. Gate : `verify:editor-mask` cesse de semer le document avant chargement et
   agit par l'interface.
2. **`type.paragraph`** : `lineHeight`, `letterSpacing`, alignement et césure dans le document, rendus
   par les trois moteurs. Gate : parité texte mesurée avant/après, et décision n° 1 instruite.
3. **Écrivain PDF** : un fichier PDF avec le fond perdu et les repères, ouvert et inspecté. Gate : le
   masque, le dégradé et le chemin survivent au PDF, vérifié sur le binaire produit.

## 5. Ce qui n'est pas dans cette liste

- **L'objectif « 20/32 »** n'est pas un plan : c'est un compteur. Les rangs 2 à 4 en donnent 10 d'un
  coup ; les rangs 1 et 5 n'en donnent aucune mais rendent les autres utilisables.
- **Les 26 formats**, la retouche photo complète et le multi-agent ne sont pas des incréments : ce sont
  des programmes. Le découpage se fait dans `graphic-studio-architecture.md`, pas ici.

## 6. Réordonnancement du 2026-12-19 : la cible devient le LLM

La cible datée (`creatiposter-deadline.md`) change l'ordre : ce n'est plus « rendre utilisables les
capacités prouvées » (panneaux) mais « permettre à un LLM générique de tout produire ». Le rang 1
devient la typographie P0 et la surface d'outils ; le panneau de calques et de masque descend en
reportable, juste après M3 si la date tient sans lui.

Ordre courant : **typographie P0** → surface d'outils → image P0 → re-layout → impression et PDF →
P2.4 → vector P1 → le reste.
