# RND-GB-13 — Export, impression et prépresse

**Document :** `RND-GB-13`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-05` (couleur), `RND-GB-08` (rendu), `RND-GB-04` (polices), `RND-GB-12` (formats)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment produire un fichier réellement imprimable, et comment ne pas mentir sur sa
conformité ?**

C'est la dernière étape du déroulé métier de `RND-GB-01`, et celle où une erreur coûte le plus cher :
un fichier refusé par l'imprimeur, ou pire, accepté et mal imprimé.

Hors périmètre : la composition elle-même (`RND-GB-03`), les capacités du rendu (`RND-GB-08`).

## 2. Faits

[FAIT] **PDF/X** est le standard d'échange prépresse (ISO 15930). Niveaux actuels utiles :
PDF/X-4 (ISO 15930-7:2010, PDF 1.6, transparence vivante, CMJN + tons directs + RGB géré par profil)
et PDF/X-6 (ISO 15930-9:2020, PDF 2.0). PDF/X-1a interdit la transparence et n'accepte que CMJN et
tons directs (SRC-062).

[FAIT] **PDF/A** est le standard d'archivage (ISO 19005). PDF/A-2 (2011) et A-3 (2012) sur PDF 1.7,
PDF/A-4 (2020) sur PDF 2.0 avec niveaux `4f` (fichiers incorporés) et `4e` (ingénierie). PDF/A exige
polices incorporées, couleurs non ambiguës, et interdit chiffrement, JavaScript et références externes
(SRC-062).

[FAIT] **Une déclaration de conformité vit dans les métadonnées XMP** (`pdfaid:part`, `pdfaid:conformance`,
`GTS_PDFXVersion`) et **ne prouve rien** : l'outil de vérification (veraPDF, preflight) peut invalider un
fichier qui se déclare conforme. Confondre les deux est une faute de conception.

[FAIT] **Les contraintes d'impression de base** : fonds perdus (3 mm de débord standard), traits de
coupe, zone de sécurité, résolution d'image (300 ppp à la taille finale), polices incorporées, profil de
sortie déclaré.

[PRATIQUE] Les imprimeurs demandent souvent des choses différentes, et parfois contradictoires avec
le PDF/X. Un bon outil ne peut pas supposer un standard unique : il doit permettre de déclarer un
**profil de sortie d'imprimeur**.

## 3. Le problème de la confiance

[PROPOSITION] Trois positions possibles pour un produit sur la conformité :

| Position | Comportement | Conséquence |
|---|---|---|
| **Affirmer** | « Votre fichier est prêt à imprimer » | Faux tôt ou tard ; responsabilité |
| **Déclarer** | « Déclaré PDF/X-4 ; conformité non vérifiée » | Honnête, mais laisse l'utilisateur seul |
| **Vérifier et déclarer** | Contrôles structurels + déclaration du non-vérifié | Honnête et utile |

[PROPOSITION] MIRACraft doit tenir la troisième position. Concrètement :

- il exécute des **contrôles structurels qu'il sait faire** (présence de polices, résolution,
  fonds perdus, profil déclaré, tons directs déclarés) ;
- il **déclare explicitement** ce qu'il ne vérifie pas (validité complète PDF/X, surimpression,
  sur-noir) ;
- il permet à l'utilisateur de **téléverser un rapport de contrôle** (preflight) pour compléter.

C'est le même principe que partout dans MIRACraft : ne pas inventer, déclarer les limites.

## 4. Les contrôles prépresse réalisables

[PROPOSITION]

| Contrôle | Réalisable | Méthode |
|---|---|---|
| Fonds perdus présents | Oui | Dimensions page vs format fini |
| Traits de coupe | Oui | Présence et position |
| Zone de sécurité respectée | Oui | Contenu dans le rectangle de sécurité |
| Polices incorporées | Oui | Inspection du fichier PDF produit |
| Résolution effective des images | Oui | Taille placée vs pixels |
| Espace colorimétrique déclaré | Oui | Profil présent |
| Couleurs hors gamme signalées | Oui | Depuis `RND-GB-05` |
| Tons directs listés | Oui | Table des encres |
| Surimpression correcte | **Partiellement** | Déclaration seulement, pas de vérification de rendu |
| Sur-noir | Non garanti | Dépend du profil et de l'imprimeur |
| Validité PDF/X complète | Non | Exige un validateur externe |
| Épaisseur de trait minimale imprimable | Oui | Contrôle de seuil |
| Texte noir sur fond coloré | Oui | Détection |
| Total d'encrage (TAC) | Partiel | Somme CMJN vs seuil d'imprimeur |

[PROPOSITION] Chaque contrôle doit avoir trois états : **conforme**, **non conforme**, **non vérifié**.
Le troisième état est le plus important : c'est celui qui empêche de prétendre à une conformité qu'on
n'a pas calculée.

## 5. Le profil d'imprimeur

[PROPOSITION] Un export ne peut pas être correct sans savoir pour qui. Un **profil d'imprimeur** est
une donnée déclarée :

```jsonc
{
  "id": "PRINTER-1",
  "name": "Imprimerie locale",
  "bleedMm": 3,
  "safetyMm": 5,
  "profile": "PSOcoated_v3",
  "totalInkLimit": 300,
  "minStrokePt": 0.25,
  "blackTextOnly": true,
  "outputIntent": "FOGRA39",
  "acceptedFormats": ["PDF/X-4"],
  "notes": "Préfère les PDF sans transparence aplatie"
}
```

Ce profil est ce qui transforme les contrôles de la section 4 en verdicts contextualisés. Sans lui, un
contrôle de total d'encrage est arbitraire.

[PROPOSITION] Le produit doit fournir des profils **préréglés** (offset européen, numérique, en ligne)
et permettre un profil personnalisé. Un profil préréglé est un **repère**, pas une garantie : il doit
être présenté comme point de départ à ajuster avec l'imprimeur.

## 6. Le rapport d'export

[PROPOSITION] Tout export produit un **rapport** accompagnant le fichier :

```text
Export 2026-12-12T10:12Z — affiche-A3.pdf
Déclaré : PDF/X-4 (outputIntent FOGRA39)
Profil imprimeur : PRINTER-1

Conforme (9)   : fonds perdus, traits de coupe, zone de sécurité, polices incorporées ×3,
                 résolution ×4, profil déclaré
Non conforme (1): image IMG-3 à 184 ppp à la taille placée (requis 300)
Non vérifié (3) : conformité PDF/X complète, surimpression, TAC
Hors gamme (1)  : COL-accent (#1E4E8C) — ΔE estimé 4,2 en PSOcoated_v3

Avertissements de rendu : 1 dégradé conique approximé en PDF (§4 du contrat de rendu)
```

Le rapport est un **artefact versionné**, joint au document : il permet de savoir, six mois plus tard,
ce qui a été contrôlé et ce qui ne l'a pas été.

## 7. Formats de sortie

[PROPOSITION]

| Format | Usage | Mise en garde |
|---|---|---|
| PDF/X-4 | Impression courante | Nécessite un validateur externe pour la conformité complète |
| PDF/X-1a | Imprimeur ancien exigeant l'aplatissement | Aplatit la transparence, pertes visibles possibles |
| PDF/A-2b ou A-3 | Archivage | Interdit les tons directs hors profil ; ne pas utiliser pour imprimer |
| PDF standard | Partage écran | Ne pas appeler « prêt à imprimer » |
| PNG / WebP | Écran | Pas de CMJN |
| SVG | Vectoriel de travail | Pas de polices incorporées garanties |
| TIFF | Échange image | Poids |

[PROPOSITION] Le produit ne doit jamais proposer un bouton unique « Exporter ». Le choix du format est
un **choix de destination** (imprimer chez X, archiver, publier à l'écran), et le format en découle.

## 8. Ce que cette étude ne prouve pas

- Aucun PDF n'a été produit ni validé avec veraPDF dans le cadre de cette étude.
- La faisabilité d'un écrivain PDF respectant PDF/X-4 est argumentée, non démontrée.
- Les seuils (3 mm, 300 ppp, 300 % TAC, 0,25 pt) sont des valeurs de pratique courante, variables selon
  les imprimeurs et les pays ; ils ne sont pas normatifs.
- La liste des contrôles n'a pas été confrontée à des fichiers d'imprimeurs réels.
- La question des tons directs et de la surimpression reste partiellement hors de portée d'un outil
  navigateur : elle est déclarée, pas résolue.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-13-C01` | Aucun export n'affirme une conformité non vérifiée | Revue de l'interface et du rapport |
| `RND-GB-13-C02` | Tout contrôle a trois états : conforme / non conforme / non vérifié | Inspection du rapport |
| `RND-GB-13-C03` | Les contrôles dépendant de l'imprimeur utilisent un profil déclaré | Test fonctionnel |
| `RND-GB-13-C04` | Le rapport d'export est joint au document et versionné | Test fonctionnel |
| `RND-GB-13-C05` | Le format de sortie découle de la destination choisie, pas d'un bouton unique | Revue de parcours |
| `RND-GB-13-C06` | Les avertissements de rendu de `RND-GB-08` figurent dans le rapport | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-068` (pipeline d'impression RVB puis CMJN) — cette étude propose : le document reste en
  projections multiples et l'export choisit la projection selon la destination.
- `RND-Q-086` (écrivain PDF) reste ouverte.
- Nouvelle `RND-Q-094` : faut-il intégrer un validateur PDF/X (ou appeler un service) pour passer de
  « déclaré » à « vérifié », et à quel coût ?

## 11. Recommandation

[PROPOSITION] Trois positions de confiance, toujours la troisième : contrôler ce qui est contrôlable,
déclarer ce qui ne l'est pas. Profil d'imprimeur déclaré et préréglés présentés comme repères. Rapport
d'export versionné avec trois états. Choix de destination plutôt que bouton d'export unique.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Faits PDF/X et PDF/A, trois positions de confiance, contrôles à trois états, profil d'imprimeur, rapport d'export. |
