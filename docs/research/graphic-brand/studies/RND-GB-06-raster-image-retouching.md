# RND-GB-06 — Image matricielle et retouche

**Document :** `RND-GB-06`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-05` (couleur), `RND-GB-13` (export), `RND-GB-14` (rendu)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **de quelle retouche un studio graphique a-t-il réellement besoin, et où se situe la
frontière avec un éditeur d'images généraliste ?**

Photoshop est l'outil de référence de la retouche. Reproduire son interface serait une erreur de
conception ; ignorer les besoins qu'il couvre en serait une autre. Cette étude cherche la juste
frontière.

Hors périmètre : le rendu (`RND-GB-14`), l'export print (`RND-GB-13`), la génération d'images par
modèle (question transverse, `RND-PL`).

## 2. Faits

[PRATIQUE] Une retouche non destructive procède par **opérations empilées** :
- ajustements (niveaux, courbes, saturation, balance des blancs) ;
- transformations (recadrage, rotation, déformation) ;
- sélections et masques ;
- corrections locales (retouche, nettoyage) ;
- filtres (netteté, flou, grain).

Chaque opération est une fonction appliquée à une image source. L'ordre compte, et le résultat n'est
définitif qu'à l'export.

[FAIT] Les formats de travail matriciels compressés sans perte (PNG, TIFF) conservent la qualité ;
le JPEG en revanche est **destructif** : chaque enregistrement dégrade. Un traitement « JPEG en
entrée, JPEG en sortie » accumule les pertes. C'est une erreur extrêmement fréquente dans les
workflows non professionnels.

[FAIT] Les métadonnées EXIF contiennent l'orientation, le profil colorimétrique, les droits, l'appareil
et parfois la **géolocalisation**. Elles survivent souvent aux exports et n'ont rien à faire dans un
document publié sans décision explicite.

[PRATIQUE] En impression, une image doit atteindre **300 ppp à la taille finale** pour un rendu de
qualité (valeur standard, variable selon le support et la distance de lecture). Une image de 1200 px
de large placée sur 20 cm de large offre moins de 150 ppp : c'est visible.

## 3. Ce qui relève du studio graphique

[PROPOSITION] Trois niveaux de besoin, à traiter différemment :

| Niveau | Besoin | Réponse MIRACraft |
|---|---|---|
| **Adéquation** | L'image convient-elle au support (résolution, cadrage, couleur) ? | Contrôle automatique + recadrage assisté |
| **Harmonisation** | L'image s'accorde-t-elle au reste (couleur, contraste, style) ? | Opérations préréglées, non destructives, réversibles |
| **Création** | Faut-il produire une image nouvelle (composition, montage, illustration) ? | Hors périmètre du retoucheur — relève de l'illustration ou de la génération |

Le niveau 2 est le cœur de la valeur : c'est là qu'un non-professionnel échoue le plus souvent et
qu'un outil guidé peut aider sans le noyer.

## 4. Proposition : la pile d'opérations déclarative

[PROPOSITION] Une retouche est une **liste ordonnée d'opérations reproductibles**, appliquée à une
source immuable. Aucune opération ne modifie la source.

```jsonc
{
  "id": "IMG-1",
  "source": { "asset": "asset://photo-1", "hash": "sha256:…", "w": 4032, "h": 3024 },
  "ops": [
    { "op": "autoLevels" },
    { "op": "whiteBalance", "mode": "preset", "value": "daylight" },
    { "op": "curves", "points": [[0,0],[64,58],[192,200],[255,255]] },
    { "op": "crop", "x": 0.1, "y": 0.05, "w": 0.8, "h": 0.9, "aspect": "4:5" },
    { "op": "mask", "kind": "subject" },
    { "op": "exposure", "value": 0.3, "mask": "subject" },
    { "op": "sharpen", "amount": 0.4, "radius": 0.8 }
  ],
  "output": { "intent": "print", "dpi": 300 }
}
```

Quatre conséquences :

1. **Reproductibilité** : la même pile appliquée à la même source donne le même résultat (à moteur
   constant) — donc vérifiable comme dans `RND-GB-03`.
2. **Réversibilité** : retirer une opération ne détruit rien.
3. **Explicabilité** : on peut dire *pourquoi* l'image a changé, ce qu'un calque de réglage opaque ne
   permet pas toujours.
4. **Coût de calcul** : une pile longue doit être évaluée à la résolution d'affichage, puis à pleine
   résolution à l'export uniquement. Sans cette séparation, l'édition devient lente.

### 4.1 Une limite honnête

Les opérations **créatives** (netteté subjective, retouche de peau, montage par sélection complexe)
ne se réduisent pas à une pile déclarative. Une masque « sujet » peut échouer ; une retouche de
peau guidée par IA est un service, pas une opération déterministe.

[PROPOSITION] Deux régimes assumés :

| Régime | Nature | Vérifiable |
|---|---|---|
| **Déterministe** | Opérations paramétriques sur la source | Oui |
| **Assisté** | Modèle fournit un masque ou un résultat ; **le résultat devient un asset** | Non — mais il est figé, daté et tracé |

Un masque produit par un modèle doit être **matérialisé comme asset** avec sa provenance, jamais
recalculé silencieusement à chaque ouverture. Sinon un document change d'apparence sans action.

## 5. La question du format de travail

[PROPOSITION] Comparaison des formats dans un studio :

| Format | Nature | Usage dans MIRACraft |
|---|---|---|
| PNG / WebP sans perte | Matriciel compressé sans perte | Asset exporté, captures |
| TIFF | Matriciel, options multiples | Éventuellement export print |
| JPEG | Matriciel **destructif** | Uniquement export final, jamais intermédiaire |
| PSD / XCF / AFPHOTO | Formats propriétaires de retouche | Import possible, jamais source de vérité |
| OpenEXR | Haute dynamique (HDR) | Hors périmètre sauf mention |
| HEIC / AVIF | Encodage moderne | Entrée utilisateur, à convertir |

[PROPOSITION] Le studio doit **refuser le JPEG comme format intermédiaire** et le signaler. C'est une
règle simple, vérifiable et qui évite une perte de qualité invisible.

## 6. Les contrôles automatiques sur l'image

[PROPOSITION]

| Contrôle | Mesure | Seuil |
|---|---|---|
| Résolution effective | ppp à la taille placée | ≥ 300 ppp en print |
| Échelle de placement acceptable | ppp | 150–300 ppp : avertissement |
| Profil colorimétrique présent | présence | Absent : avertissement |
| Espace cohérent avec la sortie | comparaison | RVB pour écran, CMJN/profil pour print |
| Image agrandie au-delà de sa taille native | ratio | > 1 : signalement |
| Métadonnées personnelles présentes | EXIF (GPS, appareil) | Signalement et option de suppression |
| Poids de l'asset vs contexte | octets | Budget par document |
| Droits déclarés | fiche de droits | Absent : marqué |

Le contrôle de **résolution effective** est celui qui manque le plus souvent : il dépend de la taille
de placement, pas de la taille du fichier.

## 7. Provenance et droits

[PROPOSITION] Chaque asset matriciel porte les mêmes champs de provenance que tout artefact
(`RND-PD-01`), complétés par :

```jsonc
{
  "provenance": { "kind": "user-upload" | "generated" | "licensed-stock" | "unknown",
                  "model": "…", "prompt": "…", "license": "…", "verifiedAt": "…" }
}
```

Le cas `unknown` doit être visible et ne jamais être masqué à l'export. Un asset généré n'est pas
automatiquement libre de droits, et un asset « trouvé sur internet » ne l'est presque jamais.

## 8. Ce que cette étude ne prouve pas

- Aucune implémentation de pile d'opérations n'a été testée : la faisabilité en navigateur (Canvas,
  WebGL, WASM) est plausible mais non mesurée.
- Aucun budget de performance n'est établi pour une pile de dix opérations sur une image de 24 Mpx.
- La qualité des masques produits par modèle n'a pas été évaluée.
- La liste de contrôles n'a pas été confrontée à des fichiers réels.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-06-C01` | La source d'une image n'est jamais modifiée par une opération | Test d'intégrité (hash) |
| `RND-GB-06-C02` | Une pile d'opérations identique sur une source identique produit le même résultat | Test de déterminisme |
| `RND-GB-06-C03` | Un masque produit par un modèle est matérialisé comme asset daté et tracé | Inspection de données |
| `RND-GB-06-C04` | Le JPEG est refusé comme format intermédiaire | Test fonctionnel |
| `RND-GB-06-C05` | La résolution effective est contrôlée à la taille de placement | Test fonctionnel |
| `RND-GB-06-C06` | Une provenance `unknown` est visible à l'export | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-082` : faut-il prendre en charge un format de retouche propre (projection de la pile) pour
  l'échange, ou la pile JSON suffit-elle ?
- `RND-Q-083` : quel niveau de retouche assistée exposer sans transformer le studio en éditeur photo ?

## 11. Recommandation

[PROPOSITION] Retenir la retouche **par pile d'opérations déclaratives** sur une source immuable,
distinguer explicitement régime déterministe et régime assisté (dont les sorties deviennent des assets
tracés), refuser le JPEG en intermédiaire, contrôler la résolution effective, et ne pas construire
d'éditeur matriciel généraliste : le niveau « création d'image » n'appartient pas à ce studio.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois niveaux de besoin, pile d'opérations, formats, contrôles, provenance. |
