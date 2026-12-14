# RND-AN-13 — Interopérabilité : OpenTimelineIO, glTF, Lottie

**Document :** `RND-AN-13`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-06` (modèle temporel), `RND-AN-08` (3D), `RND-AN-02` (Lottie), `RND-PD-20` (interop Product Design)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **avec quels formats MIRACraft peut-il réellement échanger des productions animées, et
quelle perte faut-il déclarer à chaque fois ?**

L'interopérabilité d'un studio d'animation est un problème asymétrique : les formats existants couvrent
chacun un **morceau** du modèle, aucun ne le couvre en entier. Cette étude inventorie les formats et
mesure l'écart avec le modèle proposé.

Hors périmètre : les formats internes de MIRACraft (proposés dans les études 06 à 12), l'import de
formats propriétaires de studio (hors de portée documentaire).

## 2. Faits

[FAIT] **OpenTimelineIO 0.18.1** (Apache-2.0, ASWF, créé chez Pixar) est le format ouvert de référence
pour l'information éditoriale : pistes, clips, gaps, transitions, marqueurs, métadonnées ouvertes. Le
fichier natif est du JSON (`.otio`), avec deux variantes avec médias (`.otiod` répertoire, `.otioz`
archive). Le schéma est versionné et permet d'écrire des versions antérieures (SRC-070).

Limites documentées : **pré-1.0** (numérotation en bêtas, 0.18.1 de novembre 2025) ; stade
*Incubating* à l'ASWF ; **pas de champ standard pour les niveaux audio** ; adaptateurs déplacés hors du
cœur depuis 0.17 ; l'adaptateur FCPXML ne gère pas les transitions ni les effets ; support inégal hors
DaVinci Resolve et la chaîne VFX (SRC-070).

[FAIT] **glTF 2.0** (Khronos) est le standard d'échange de scènes 3D : géométrie, matériaux PBR,
squelettes, animations. Il ne décrit **ni plans, ni montage, ni pipeline** — c'est un format d'asset, pas
de production.

[FAIT] **Lottie** est un format d'animation vectorielle de lecture (export Bodymovin depuis After
Effects), avec `lottie-web` 5.13.0 (MIT). C'est un format de **diffusion**, pas d'édition : écrire du
Lottie complexe à la main n'est pas réaliste (SRC-071).

[FAIT] **Remotion** (`remotion` 4.0.549) permet de produire des vidéos par code (React) ; sa licence est
« SEE LICENSE IN LICENSE.md » et n'est pas MIT — à vérifier avant tout usage (SRC-071).

## 3. Le tableau des couvertures

[PROPOSITION] Ce que chaque format couvre du modèle de production :

| Élément du modèle | OTIO | glTF | Lottie | Interne MIRACraft |
|---|---|---|---|---|
| Saison / épisode / séquence | Partiel (métadonnées) | Non | Non | Oui |
| Plan (cut) | Oui (via clip) | Non | Non | Oui (module d'animation) |
| Portes de contrôle | Non (métadonnées libres) | Non | Non | Oui |
| Timeline multi-pistes | Oui | Non | Mono-composition | Oui |
| Transitions | Oui | Non | Partiel | Oui |
| Temps source / montage | Oui | Non | Non | Oui |
| Quatre temps (scène/lecture) | Non | Non | Non | Oui |
| Animation par keyframes | Non | Oui (partiel) | Oui | Oui |
| Squelettes / rigs | Non | Oui | Non | Oui |
| Scène 3D / matériaux | Non | Oui | Non | Partiel |
| Audio | Oui (imparfait) | Non | Non | Oui |
| Caméra animée | Non | Non (animations génériques) | Non | Oui |
| Composition / VFX | Non | Non | Non | Oui |

[PROPOSITION] La conclusion est nette : **aucun format externe ne couvre plus de la moitié du modèle**.
La stratégie doit donc être un **échange par projection partielle**, avec un rapport de perte déclaré à
chaque export — exactement comme pour le document graphique (`RND-GB-03`, `RND-GB-13`) et l'animation de
logo (`RND-AN-02`).

## 4. Les quatre projections utiles

[PROPOSITION]

| Projection | Format | Ce qu'on transmet | Ce qu'on perd |
|---|---|---|---|
| **Éditorial** | OTIO | Ordre, durées, pistes, média référencé | Animation, rigs, contrôles |
| **Asset 3D** | glTF | Géométrie, matériaux, squelette, animations | Plans, montage, pipeline |
| **Diffusion web** | Lottie | Animation vectorielle jouable | Interactivité, effets avancés |
| **Vidéo master** | MP4 / WebM / ProRes | Image et son finaux | Tout le modèle |

[PROPOSITION] Une projection **n'est jamais un aller-retour**. Exporter puis réimporter un OTIO ne
reconstitue pas l'animation ; c'est un transfert d'information éditoriale, pas une sauvegarde.

C'est une distinction de vocabulaire qui a des conséquences réelles : un utilisateur qui croit faire un
« aller-retour » et qui perd son rig ne le découvre qu'au retour.

## 5. La version de schéma comme donnée

[PROPOSITION] OTIO versionne son schéma et permet d'écrire des versions compatibles. MIRACraft doit
faire de même et **déclarer la version cible** à l'export :

```jsonc
{
  "projection": "otio",
  "targetSchema": "OTIO_0.18",
  "sourceSchema": "miracraft-1",
  "losses": [
    "portes de contrôle non exportées",
    "niveaux audio stockés en métadonnées (non standard)",
    "temps de scène non représentable"
  ],
  "verifiedWith": null
}
```

Le champ `verifiedWith` est important : l'export peut être **validé** par un outil externe, et ce
résultat doit être attaché. `null` signifie « produit mais non vérifié » — le troisième état utilisé
partout dans le programme.

## 6. Ce que cette étude ne prouve pas

- Aucun export OTIO, glTF ou Lottie n'a été produit ni vérifié.
- Les couvertures du tableau de la section 3 sont établies par lecture de documentation, pas par test
  d'un cas réel.
- La licence de Remotion n'a pas été lue dans son texte.
- L'affirmation qu'OTIO est « le » standard éditorial ouvert est vraie en 2026 selon les sources, mais le
  paysage pourrait changer (AAF, FCPXML restent utilisés).
- Aucune mesure de la qualité de la perte par projection.

## 7. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-13-C01` | Chaque export déclare sa projection, son schéma cible et ses pertes | Validation de schéma |
| `RND-AN-13-C02` | Un export non vérifié par un outil externe est marqué comme tel | Test fonctionnel |
| `RND-AN-13-C03` | Aucune projection n'est présentée comme un aller-retour fidèle | Revue de l'interface |
| `RND-AN-13-C04` | Un import OTIO ne prétend pas reconstituer l'animation | Test fonctionnel |
| `RND-AN-13-C05` | La version de schéma cible est paramétrable | Test fonctionnel |
| `RND-AN-13-C06` | Les niveaux audio sortent en métadonnées explicites, pas implicites | Inspection d'export |

## 8. Questions ouvertes

- `RND-Q-106` (format d'échange temporel) reçoit ici une réponse partielle : OTIO pour l'éditorial, glTF
  pour les assets, Lottie pour la diffusion, sans couvrir les quatre temps.
- Nouvelle `RND-Q-120` : faut-il un format propre d'échange MIRACraft (lisible et documenté), ou
  uniquement des projections vers les formats existants ?

## 9. Recommandation

[PROPOSITION] Traiter l'interopérabilité comme une projection partielle, jamais comme un aller-retour ;
quatre projections utiles (OTIO, glTF, Lottie, vidéo) ; déclaration obligatoire des pertes et de la
version de schéma ; état « non vérifié » explicite ; et ne pas parier sur OTIO comme modèle interne, mais
l'utiliser comme format d'échange éditorial.

## 10. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Tableau de couverture, quatre projections, version de schéma, notion de projection vs aller-retour. |
