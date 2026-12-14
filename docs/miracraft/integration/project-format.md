# Format de projet .miracraft

**Version de schéma :** 1
**Statut :** Conteneur historique de l'option FigCraft (ADR-031, supersédé par ADR-037) ; conteneur, stockage local et ouverture/retéléchargement dans l'interface implémentés et testés ; hors chemin critique V1 ; édition par moteur et adaptateur Supabase à faire
**Propriétaire :** MIRACraft
**Portée :** conteneur de projet, manifeste, liens entre documents natifs. Les schémas internes `.figcraft`, `.pcraft` et `.vectorcraft` restent la propriété de leurs moteurs.

## 1. Objectif et non-objectifs

Le conteneur conserve un projet MIRACraft complet et portable : composition FigCraft, documents raster PhotoCraft, documents vectoriels VectorCraft, assets et aperçus.

Il ne fusionne pas les trois modèles documentaires. Il ne remplace pas les formats natifs et ne permet pas à MIRACraft de modifier un document sans passer par le moteur propriétaire.

## 2. Arborescence

```
projet.miracraft                 (archive ZIP)
├── manifest.json
├── composition/
│   └── main.figcraft            document natif FigCraft
├── raster/
│   └── image-001.pcraft         document natif PhotoCraft
├── vector/
│   └── illustration-001.vectorcraft
├── assets/
│   ├── images/
│   ├── fonts/
│   └── resources/
└── previews/
    ├── composition-001.png
    └── raster-001.png
```

| Règle | Valeur |
|---|---|
| Encodage | ZIP, entrées en `store` pour les documents déjà compressés, `deflate` pour `manifest.json` |
| Écriture | fichier temporaire dans le même répertoire puis renommage atomique |
| Chemins | relatifs, séparateur `/`, sans `..`, sans chemin absolu, confinés à la racine |
| Noms | ASCII, minuscules, `[a-z0-9._-]` ; les identifiants stables sont dans le manifeste, pas dans le nom |
| Taille | limite par document et par projet annoncée par le gateway ; refus avant chargement complet |

## 3. Manifeste

```json
{
  "schemaVersion": 1,
  "projectId": "prj_01J8Z4K2",
  "title": "Affiche concert",
  "createdAt": "2026-12-04T17:00:00Z",
  "updatedAt": "2026-12-04T17:10:00Z",
  "canvas": { "width": 210, "height": 297, "unit": "mm", "colorProfile": "srgb" },
  "engines": [
    {
      "id": "figcraft",
      "version": "0.19.0",
      "commit": "113ad665e38b",
      "craftLibsRev": "d45308b704a4c60e3538c38294b911ba6fa514f0"
    },
    {
      "id": "photocraft",
      "version": "0.23.1",
      "commit": "e87789cb8d77",
      "craftLibsRev": "26ea14b755616bd184fa65709db5017f8d9c4e75"
    },
    {
      "id": "vectorcraft",
      "version": "0.25.1",
      "commit": "f22d0f0c41d4",
      "craftLibsRev": "77ade517ecb2a6ad86feb2f9983a098ad5738fc6"
    }
  ],
  "documents": [
    {
      "id": "doc_comp",
      "engine": "figcraft",
      "role": "composition",
      "path": "composition/main.figcraft",
      "schemaVersion": "1",
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
      "bytes": 123456
    }
  ],
  "links": [
    {
      "id": "lnk_01J8Z4K2",
      "documentId": "doc_raster_01",
      "compositionNodeId": "node_42",
      "previewAssetId": "asset_prev_01",
      "label": "Photo de scène"
    }
  ],
  "assets": [
    {
      "id": "asset_prev_01",
      "path": "previews/raster-001.png",
      "mimeType": "image/png",
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
      "bytes": 54321,
      "provenance": {
        "origin": "derived",
        "attribution": "Aperçu du document doc_raster_01",
        "license": "interne"
      }
    }
  ],
  "previews": []
}
```

### 3.1 Champs obligatoires

| Champ | Type | Règle |
|---|---|---|
| `schemaVersion` | entier | `1` pour cette version ; une majeure inconnue interdit l'ouverture en écriture |
| `projectId` | chaîne | `prj_` + identifiant stable, unique |
| `title` | chaîne | 1 à 160 caractères |
| `canvas` | objet | dimensions > 0, unité `px` ou `mm`, profil couleur déclaré |
| `engines` | tableau | une entrée par moteur utilisé, version, commit et révision craft-libs |
| `documents` | tableau | exactement une composition ; identifiants et chemins uniques |
| `links` | tableau | chaque lien référence un document existant et un nœud de composition |
| `assets` | tableau | chemins, empreintes et provenance |
| `previews` | tableau | aperçus de composition, distincts des aperçus de documents liés |

## 4. Modèle de liaison

Un objet raster ou vectoriel n'est pas copié dans le document FigCraft. La composition porte un nœud d'aperçu (image) qui référence un document par `linkId`.

**Décision de source de vérité :** la géométrie (position, taille, rotation, opacité, ordre d'empilement) est portée par le nœud FigCraft, pas dupliquée dans le manifeste. Le manifeste enregistre la liaison, l'aperçu courant et les empreintes. Cette règle évite deux sources de vérité concurrentes pour la mise en page.

| Situation | Comportement |
|---|---|
| Document lié modifié | Le moteur produit un nouvel aperçu ; MIRACraft remplace l'asset d'aperçu et conserve la géométrie du nœud. |
| Nœud déplacé dans FigCraft | Seul FigCraft change ; le document lié n'est pas modifié. |
| Document lié supprimé | La liaison devient orpheline ; le projet est refusé à l'ouverture jusqu'à réparation ou suppression du nœud. |
| Aperçu absent ou obsolète | MIRACraft régénère l'aperçu avant affichage ; il ne bloque pas l'ouverture. |
| Export | Chaque document lié est rendu à la résolution cible, puis la composition est exportée. |

Un lien vectoriel utilise un aperçu raster en version 1. La conservation du vecteur dans le PDF final est une option ultérieure, à prouver ; elle n'est pas promise par ce schéma.

## 5. Intégrité et concurrence

- Chaque entrée binaire a un `sha256` et une taille. Un écart bloque l'ouverture ; aucun document n'est chargé silencieusement dans un état différent.
- `manifest.json` est validé avant toute ouverture de moteur.
- Une écriture concurrente utilise `updatedAt` et un verrou de projet. Le dernier écrivain ne gagne pas implicitement : un conflit est signalé.
- Les chemins ne sont jamais résolus hors de la racine du conteneur, y compris après normalisation Unicode.

## 6. Versionnement et migration

| Cas | Règle |
|---|---|
| Mineure additive | Les champs inconnus sont préservés à la réécriture. |
| Majeure inconnue | Ouverture en lecture seule au mieux ; écriture refusée. |
| Migration de schéma de moteur | Le moteur migre son document ; MIRACraft conserve l'original, écrit une copie migrée et enregistre la version. |
| Mise à jour d'un moteur | Le commit et la révision craft-libs sont mis à jour uniquement après validation de compatibilité. |
| Rollback | Le conteneur précédent reste lisible tant que sa majeure est supportée. |

## 7. Orchestration des exports

1. MIRACraft résout le profil d'export (format, dimensions, DPI, profil couleur, fond perdu).
2. Chaque document lié est rendu par son moteur à la résolution requise.
3. Les aperçus du document de composition sont remplacés par les rendus haute résolution.
4. FigCraft exporte la composition dans le format demandé.
5. MIRACraft joint un rapport de pertes : vectoriel aplati, texte vectorisé, effets ignorés, profil converti.

Un export ne modifie jamais les documents sources ; il travaille sur une copie de session.

## 8. Critères d'acceptation

| ID | Critère |
|---|---|
| PF-001 | Un conteneur valide s'ouvre, se sauvegarde et se rouvre avec des empreintes identiques. |
| PF-002 | Un manifeste sans composition ou avec deux compositions est refusé. |
| PF-003 | Un chemin absolu ou contenant `..` est refusé avant toute lecture. |
| PF-004 | Un `sha256` incorrect bloque l'ouverture du document concerné. |
| PF-005 | Un lien vers un document absent est signalé et n'est pas ignoré silencieusement. |
| PF-006 | Une modification d'un document lié ne change pas la géométrie du nœud de composition. |
| PF-007 | Un déplacement du nœud de composition ne modifie pas le document lié. |
| PF-008 | Une majeure inconnue n'est jamais réécrite en silence. |
| PF-009 | L'export A4 300 DPI et 1080 × 1350 produit des fichiers non vides et un rapport de pertes. |
| PF-010 | Le conteneur ne contient aucun chemin absolu, secret ou identifiant de machine. |

## 9. Questions ouvertes

- **Compression** : `store` pour les documents natifs est simple mais gonfle les projets contenant des PNG déjà compressés ; mesurer avant d'ajouter du `deflate` sélectif.
- **Aperçus** : conserver les aperçus dans le conteneur (poids) ou les régénérer (temps) ? La version 1 les conserve pour l'ouverture hors ligne.
- **Liens vectoriels** : aperçu raster en version 1 ; faut-il importer le SVG dans FigCraft pour préserver le vecteur à l'export ?
- **Assets partagés** : un asset référencé par plusieurs documents est-il stocké une fois avec déduplication par `sha256` ? Recommandé, à spécifier avec le Resource Management.
- **Chiffrement et partage** : le conteneur n'est pas chiffré en version 1 ; le stockage Supabase et les URLs signées couvrent la confidentialité en transit et au repos.

## 10. Implémentation

| Élément | Valeur |
|---|---|
| Module | `src/engines/container.ts` — `packProject`, `unpackProject`, `sha256Hex`, `isSafeEntryName` |
| Validation | `src/engines/project.ts` (`validateProjectManifest`), réutilisée sans duplication |
| Compression | `fflate` : `deflate` pour `manifest.json`, `store` pour les documents natifs et les aperçus |
| Empreintes | SHA-256 synchrone sans dépendance, identique dans le navigateur et sous Node |
| Stockage | `src/engines/project-store.ts` — `FileProjectStore` (disque), `MemoryProjectStore` (mémoire) |
| Application | `src/engines/project-file.ts` (`openProjectContainer`, `saveProjectContainer`, `describeProject`) et panneau « Conteneur .miracraft » dans la vue Projets |
| Cloud | `src/engines/project-store-supabase.ts` + `src/engines/supabase-backend.ts`, migration `supabase/migrations/20261205163858_miracraft_projects.sql` — voir [supabase-projects.md](supabase-projects.md) |
| Tests | `src/engines/container.test.ts` (15) et `src/engines/project-store.test.ts` (10), `node --test` |

**Décisions d'implémentation.**

- *Reproductibilité.* L'horodatage des entrées est figé au 1980-01-01 et les entrées sont triées :
  deux sauvegardes du même projet produisent les mêmes octets, ce qui rend PF-001 vérifiable par
  comparaison d'empreintes.
- *Contrôle avant décompression.* Les noms, le nombre d'entrées et la taille déclarée de chaque
  entrée sont filtrés pendant la lecture de l'archive : une entrée `../` ou surdimensionnée est
  refusée avant d'être gonflée en mémoire.
- *Intégrité aux deux sens.* `packProject` refuse d'écrire un conteneur dont une empreinte ou une
  taille ne correspond pas aux octets fournis ; `unpackProject` refuse d'ouvrir un conteneur dont
  une entrée ne correspond pas au manifeste.
- *Majeure inconnue.* L'ouverture réussit en `readOnly: true` quand la seule anomalie est la
  version de schéma ; `packProject` refuse alors la réécriture (PF-008).
- *Module pur.* Aucune dépendance au système de fichiers : l'écriture atomique (fichier temporaire
  puis renommage) et le stockage relèvent de la couche appelante.

**Couverture des critères d'acceptation.**

| Critère | Test |
|---|---|
| PF-001 ouverture/sauvegarde/réouverture identiques | `PF-001 : un conteneur valide se sauvegarde et se rouvre à l'identique`, `PF-001 : deux sauvegardes…` |
| PF-002 composition absente ou double | `PF-002 : zéro ou deux compositions sont refusées` |
| PF-003 chemin absolu ou remontant | `PF-003 : chemins absolus et remontants refusés avant lecture`, `PF-003 : noms d'entrée non ASCII ou inversés refusés` |
| PF-004 empreinte incorrecte | `PF-004 : une empreinte ou une taille incorrecte bloque l'ouverture` (+ variante taille) |
| PF-005 lien orphelin | `PF-005 : un lien orphelin est signalé, pas ignoré` |
| PF-008 majeure inconnue | `PF-008 : une majeure inconnue s'ouvre en lecture seule et ne se réécrit pas` |
| PF-010 aucun chemin absolu | `PF-010 : le conteneur ne contient que des chemins relatifs ASCII` |

PF-006, PF-007 et PF-009 dépendent des sessions de moteur et des liens dans l'interface : ils
seront couverts avec le journal de projet et l'orchestration des exports (§7), pas par ce module.

### 10.1 Concurrence et durabilité (§5)

`FileProjectStore.save` sérialise les écrivains avec un verrou `projectId.lock` (création exclusive,
reprise après `staleLockMs` si le processus détenteur est mort), vérifie la version remplacée, écrit
dans un fichier temporaire du même répertoire, `fsync`, puis renomme. Le répertoire est synchronisé
après le renommage pour rendre l'opération durable.

| Règle §5 | Comportement | Test |
|---|---|---|
| Écriture concurrente signalée | `expectedUpdatedAt` différent de la version stockée → `CONFLICT` | `une écriture concurrente est signalée, pas écrasée` |
| Pas de dernier écrivain gagnant | `updatedAt` doit avancer strictement, sinon `CONFLICT` | `updatedAt doit avancer pour qu'une écriture soit acceptée` |
| Verrou de projet | verrou actif → `LOCKED`, verrou périmé repris | `un verrou actif bloque l'écriture, un verrou périmé est repris` |
| Écriture atomique | fichier temporaire + `fsync` + renommage, aucun temporaire résiduel | `une écriture refusée laisse le fichier précédent intact et aucun temporaire` |
| Confinement | `projectId` validé (`prj_[A-Za-z0-9-]{4,64}`), aucun chemin hors racine | `projectId est validé et ne peut pas sortir du répertoire` |
| Majeure inconnue | chargement en `readOnly`, écriture refusée | `un conteneur d'une majeure inconnue se charge en lecture seule et ne se réécrit pas` |

### 10.2 Ouverture dans l'application

La vue Projets expose un panneau « Conteneur .miracraft » : l'utilisateur choisit un fichier, le
conteneur est validé (manifeste, chemins, empreintes) puis résumé — titre, canvas, moteurs,
documents, liens, assets, aperçus, date — avec la liste des entrées et les avertissements. Le
retéléchargement réécrit le conteneur à l'identique : c'est PF-001 rendu visible dans l'interface.

Deux limites assumées à ce stade :

- aucune édition : le navigateur n'héberge pas encore de moteur, donc un projet ouvert ne peut pas
  être modifié dans l'application ;
- un conteneur d'une majeure inconnue s'affiche en lecture seule, sans bouton de téléchargement.

### 10.3 Stockage cloud

`SupabaseProjectStore` implémente le même contrat que le stockage local, mais le verrou de fichier
est remplacé par un compare-and-swap sur la ligne (`id` + `updated_at`) : c'est la base qui arbitre
les écritures concurrentes. Les conteneurs sont stockés dans un bucket privé, nommés par leur
empreinte, ce qui rend les objets immuables et l'envoi idempotent. Détails, schéma et mise en
service : [supabase-projects.md](supabase-projects.md).

**Non couvert à ce stade :** application de la migration à une instance réelle et authentification
dans l'application, édition des documents via le gateway dans le navigateur, régénération des
aperçus, création des liens depuis l'interface, déduplication des assets partagés (§9).
