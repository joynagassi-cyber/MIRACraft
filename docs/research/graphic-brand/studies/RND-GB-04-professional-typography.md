# RND-GB-04 — Typographie professionnelle

**Document :** `RND-GB-04`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-03`, `RND-GB-05` (couleur), `RND-GB-13` (prépresse), `RND-PD-06` (tokens)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **qu'est-ce qui distingue une typographie professionnelle d'un texte simplement mis en
forme, quelles capacités doivent exister dans le produit, et où sont les pièges juridiques et
techniques ?**

La typographie porte l'essentiel de la qualité perçue d'un support graphique. C'est aussi le domaine
où les outils non professionnels produisent le plus d'erreurs invisibles à l'œil non averti : mauvaises
coupures, fausses italiques, hiérarchies incohérentes, polices non incorporées.

Hors périmètre : le choix esthétique (relève du territoire visuel, `RND-GB-02`) et le moteur de rendu
(`RND-GB-08`, `RND-GB-14`).

## 2. Faits

[FAIT] **OpenType** est le format de police contemporain, versionné par Microsoft (OpenType 1.9) et
normalisé ISO/IEC 14496-22 (Open Font Format). Il définit des fonctionnalités typographiques
optionnelles activables par étiquette (`liga`, `dlig`, `smcp`, `onum`, `tnum`, `frac`, `ss01`…) et des
tables de substitution (`GSUB`), de positionnement (`GPOS`) et de variation (`fvar`, `gvar`, `avar`).

[FAIT] **Les polices variables** (OpenType 1.8, 2016) remplacent des fichiers statiques par un fichier
contenant des axes (graisse, largeur, taille optique, axe personnalisé). Un seul fichier peut
représenter toute une famille. Le rendu de valeurs intermédiaires est défini par le format, mais
l'interpolation visuelle n'est pas garantie identique d'un moteur à l'autre pour les cas extrêmes.

[FAIT] **WOFF2** est une Recommendation W3C (8 août 2024) : même données OpenType, pré-traitement
spécifique (`glyf`/`loca`) puis compression Brotli. Elle supporte les polices variables. Ce n'est pas
un format d'édition, c'est un format de transport.

[FAIT] **Les polices couleur** (COLR/CPAL v1, SVG-in-OpenType) permettent des glyphes avec dégradés et
variations de couleur. Le support est **inégal** : COLRv1 est supporté par Chromium et Firefox mais
**pas par Safari** (état septembre 2026) ; SVG-in-OpenType n'est pas implémenté par Chromium
(SRC-063). Un rendu dépendant de ces tables n'est pas portable aujourd'hui.

[FAIT] **La licence SIL Open Font License 1.1** autorise l'incorporation dans des documents,
l'utilisation en `@font-face` et la conversion en WOFF/WOFF2 ; elle interdit la vente de la police
seule et impose de conserver les mentions. Les **noms réservés** (Reserved Font Names) interdisent de
nommer une version modifiée du même nom. Point crucial : l'OFL ne s'applique **pas au document**
créé avec la police — une affiche composée en Inter n'est pas sous OFL (SRC-066).

[PRATIQUE] Toutes les polices ne sont pas aussi permissives. Beaucoup de polices commerciales
interdisent l'incorporation dans un document PDF ou limitent le nombre de documents ; certaines
interdisent l'usage en `@font-face`. Cette information est rarement visible au moment du choix.

## 3. Ce que signifie « typographie professionnelle »

[PRATIQUE] Six compétences distinctes, souvent confondues :

| Compétence | Question posée | Ce qu'un outil doit offrir |
|---|---|---|
| **Sélection** | Quelle voix typographique pour ce message ? | Connaissance des familles, des contextes, des licences |
| **Hiérarchie** | Quel niveau se lit en premier, ensuite, enfin ? | Échelle typographique explicite et contrainte |
| **Composition** | Comment le texte occupe l'espace ? | Interlettrage, interlignage, justification, césure |
| **Détail** | Quelles fonctionnalités OpenType activer ? | Chiffres, ligatures, petites capitales, exposants |
| **Correction** | Où sont les veuves, orphelines, mauvaises coupures ? | Détection automatique |
| **Conformité** | Ai-je le droit d'utiliser et d'incorporer cette police ? | Information de licence et de droits |

Les trois dernières sont **vérifiables automatiquement**. Les outils grand public ne les vérifient
presque jamais.

## 4. Le problème de la substitution de polices

Quand une police manque, trois comportements possibles :

| Comportement | Résultat | Acceptable ? |
|---|---|---|
| Substituer silencieusement | Le document change d'apparence sans que personne ne le sache | Non |
| Bloquer l'ouverture | Le document devient inaccessible | Non pour un partage, oui pour un export |
| Signaler et proposer | L'utilisateur décide | Oui |

[PROPOSITION] MIRACraft doit appliquer un **principe de substitution déclarée**. Une police manquante
produit :

1. un état visible dans le document (`fontStatus: missing | substituted | available`) ;
2. une proposition de substitution par famille proche, avec justification (classification,
   proportions, licences disponibles) ;
3. un rapport d'impact sur les pages recomposées.

Cette règle est directement dérivée de l'invariant « rien d'inventé faute de données ».

## 5. Les contrôles typographiques vérifiables

[PROPOSITION] Liste des contrôles que MIRACraft peut exécuter, classés par nature :

| Contrôle | Mesure | Faux positifs |
|---|---|---|
| Nombre de familles dans un document | Comptage | Faible |
| Nombre de graisses par famille | Comptage | Faible |
| Échelle typographique | Ratio entre niveaux | Moyen |
| Interlignage minimal | Ratio interligne / corps | Faible |
| Longueur de ligne | Caractères par ligne (repères : 45–75) | Moyen |
| Veuves et orphelines | Dernière ligne < X % de la largeur ; première ligne de paragraphe isolée | Moyen |
| Césure abusive | Séparation en fin de ligne sans césure valide | Faible |
| Fausses italiques / faux gras | Détection de transformation synthétique | Faible |
| Ligatures incorrectes | Absence de `liga` en texte courant | Faible |
| Chiffres incohérents | Mélange `oldstyle` / `lining` | Moyen |
| Coupure de mot en fin de colonne | Dictionnaire de césure | Moyen (langue) |
| Police non incorporée à l'export | Inspection du PDF | Nul |
| Police sous licence restrictive à l'export | Table des droits | Faible |

Les repères chiffrés (45–75 caractères par ligne) sont des conventions typographiques
professionnelles, pas des normes. Ils doivent être présentés comme des repères, jamais comme des
règles absolues.

## 6. Le problème de la césure

[PRATIQUE] La césure dépend de la langue, et souvent de la variante régionale. Un texte en français
ne se coupe pas comme un texte en portugais du Brésil. Les dictionnaires de césure sont des données
lourdes et licenciées différemment selon les sources.

[PROPOSITION] Trois niveaux, dans cet ordre :

1. **Césure absente** par défaut sur les textes courts (titres, légendes) : c'est presque toujours le
   bon choix.
2. **Césure algorithmique** sur les textes longs, avec un dictionnaire ; signaler la langue détectée.
3. **Césure manuelle** (césure douce `U+00AD`) toujours honorée en priorité.

Un produit qui prétend composer sans dictionnaire de césure produit, en français, des coupures
fautives. Il faut soit assumer l'absence (justification désactivée), soit fournir le dictionnaire.

## 7. Les licences : ce qu'un studio doit savoir avant de proposer une police

[PROPOSITION] Toute police proposée par MIRACraft doit porter une **fiche de droits** :

```jsonc
{
  "fontId": "FONT-1",
  "family": "Inter",
  "license": "OFL-1.1",
  "embedding": { "document": true, "pdf": true, "web": true },
  "redistribution": "allowed-with-notice",
  "reservedNames": ["Inter"],
  "source": "https://github.com/rsms/inter",
  "verifiedAt": "2026-12-12",
  "confidence": "high"
}
```

Les valeurs de `embedding` doivent être **renseignées, pas supposées**. Une police inconnue doit être
traitée comme `embedding: unknown` et déclarée comme telle au moment de l'export (→ `RND-GB-13`).

C'est un point où un produit peut coûter cher à son utilisateur : un designer qui livre un PDF sans
droits d'incorporation s'expose juridiquement, et le studio qui l'a aidé aussi.

## 8. Serveur ou polices locales ?

[PROPOSITION] Comparaison des approches d'accès aux polices :

| Approche | Avantages | Risques |
|---|---|---|
| Polices open source embarquées avec le produit | Maîtrise, licences connues, rendu stable | Choix limité, poids |
| Polices de la machine de l'utilisateur | Choix illimité, pas de distribution | Rendu non reproductible, licences non vérifiées |
| Service de polices tiers | Catalogue large | Dépendance externe, disponibilité, vie privée, coût |
| Import par l'utilisateur | Liberté totale | Licences inconnues, rendu variable |

Aucune approche ne convient seule. La position raisonnable est : **un catalogue embarqué de polices
libres comme socle reproductible**, plus l'import utilisateur explicitement marqué comme non
reproductible.

[QUESTION] Nouvelle `RND-Q-079` : faut-il autoriser l'import de polices sans licence vérifiée, avec
avertissement, ou l'interdire pour garantir la portabilité ?

## 9. Ce que cette étude ne prouve pas

- Aucune mesure du rendu entre navigateurs n'a été faite ; les écarts de rendu sont documentés par la
  littérature et par le support inégal des fonctionnalités.
- La liste de contrôles de la section 5 n'a pas été implémentée ni testée sur des documents réels.
- Le coût d'un dictionnaire de césure (taille, licences) n'a pas été évalué.
- L'OFL et ses exceptions ont été lues dans une FAQ officielle ; les licences commerciales n'ont pas
  été inventoriées (elles exigent l'accès aux contrats, donc un travail de veille continue).

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-04-C01` | Toute police disponible porte une fiche de droits complète | Validation de schéma |
| `RND-GB-04-C02` | Une police manquante déclenche une substitution déclarée, jamais silencieuse | Test fonctionnel |
| `RND-GB-04-C03` | Les contrôles de la section 5 sont exécutables sur un document monté | Test fonctionnel |
| `RND-GB-04-C04` | L'export ne produit jamais un PDF avec une police non incorporée sans déclaration | Test d'export |
| `RND-GB-04-C05` | Les fonctionnalités OpenType demandées sont explicites dans le style, pas déduites | Inspection de schéma |
| `RND-GB-04-C06` | Une police de licence inconnue est signalée à l'export | Test fonctionnel |

## 11. Questions ouvertes

`RND-Q-079` (import de polices non vérifiées), et le lien avec `RND-Q-078` (moteur de composition,
qui détermine les capacités typographiques réellement atteignables).

## 12. Recommandation

[PROPOSITION] Traiter la typographie comme une compétence vérifiable, pas comme un réglage : fiche de
droits obligatoire par police, substitution déclarée, contrôles automatiques sur les douze points de
la section 5, césure en trois niveaux, et socle reproductible de polices libres.

Ne pas construire de rendu dépendant de COLRv1 ou de SVG-in-OpenType pour des éléments essentiels
(logo, titre) : le support n'est pas universel en 2026.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Six compétences, substitution déclarée, douze contrôles, césure, fiches de droits, accès aux polices. |
