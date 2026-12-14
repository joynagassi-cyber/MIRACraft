# MiraEngineGateway — contrat commun des trois moteurs

**Version du contrat :** 1.0.0
**Statut :** Contrat historique de l'option FigCraft (ADR-031, supersédé par ADR-037) ; implémentation de référence versionnée dans `engines/mira-engine-figcraft` (§11) ; hors chemin critique V1 ; transport Web non validé
**Propriétaire :** MIRACraft
**Portée :** frontière entre l'expérience MIRACraft et les moteurs FigCraft, PhotoCraft et VectorCraft. Ce document ne décrit pas les modèles internes des moteurs.

## 1. Principe

Le gateway est la seule voie par laquelle MIRACraft crée, lit, modifie, rend ou exporte un document de moteur. Il transporte des structures versionnées appartenant à MIRACraft. Aucun type Rust, pointeur, handle natif ou structure serde d'un moteur ne traverse la frontière.

Trois règles en découlent :

1. **Le moteur possède son document.** MIRACraft ne désérialise ni ne modifie les octets natifs ; il les stocke et les fait traiter par le moteur.
2. **MIRACraft possède les identifiants.** `projectId`, `documentId`, `linkId`, `assetId` et `requestId` sont générés et validés côté MIRACraft. Un identifiant de nœud interne reste opaque.
3. **Le contrat est découvrable.** Les opérations et commandes réellement disponibles sont interrogées, pas codées en dur dans l'interface.

## 2. Transport

| Phase | Transport | Usage |
|---|---|---|
| 1 — Web | un Web Worker par moteur, module WASM dédié, messages JSON via `postMessage` | MIRACraft Web |
| 2 — Desktop | processus ou worker natif, même enveloppe JSON via IPC | Electron/Tauri après validation Web |
| Interdit | HTTP public, iframe du produit d'origine, canal de contrôle loopback exposé au navigateur | — |

Un worker porte une session de document. Deux documents du même moteur utilisent deux sessions ; l'état d'un document n'est jamais partagé implicitement entre projets.

Les octets volumineux (documents, images, exports) sont référencés par `BlobRef`. En phase 1, `BlobRef` est encodé en base64 ; les transferts de plus de 8 Mio passent par le conteneur de projet ou un stockage temporaire autorisé, pas par le canal de messages.

## 3. Enveloppe

```json
{
  "contractVersion": "1.0.0",
  "requestId": "req_01J...",
  "engine": "figcraft",
  "operation": "execute_command",
  "documentId": "doc_01J...",
  "expectedRevision": 42,
  "idempotencyKey": "idem_01J...",
  "payload": {}
}
```

| Champ | Règle |
|---|---|
| `contractVersion` | Semver. Le moteur rejette une majeure inconnue ; une mineure additive est acceptée. |
| `requestId` | Unique par requête, renvoyé tel quel dans la réponse, y compris sur une réponse idempotente servie depuis le cache. |
| `engine` | `figcraft`, `photocraft` ou `vectorcraft`. |
| `operation` | Une des neuf opérations du §4. |
| `documentId` | Requis sauf pour `create_document` et `import_asset` global. |
| `expectedRevision` | Optionnel. Si fourni et différent de la révision courante, le moteur répond `CONFLICT` sans modifier. |
| `idempotencyKey` | Optionnel. Deux requêtes de même clé et même empreinte produisent un seul effet. |
| `payload` | Schéma propre à l'opération. |

Réponse :

```json
{
  "contractVersion": "1.0.0",
  "requestId": "req_01J...",
  "engine": "figcraft",
  "operation": "execute_command",
  "status": "ok",
  "result": { "documentId": "doc_01J...", "documentRevision": 43 },
  "warnings": []
}
```

En erreur, `status` vaut `error` et `result` est remplacé par `error` : `{ "code": "...", "message": "...", "retriable": false, "details": {} }`.

## 4. Opérations

| Opération | Entrée | Sortie | Notes |
|---|---|---|---|
| `create_document` | `title`, `width`, `height`, `unit` (px/mm), `colorProfile`, `template?` | `documentId`, `documentRevision: 0`, `documentRef` | Crée un document natif vide du type demandé. |
| `open_document` | `blob: BlobRef`, `expectedSchemaVersion?` | `documentId`, `documentRevision`, `summary` | Le moteur valide et migre si nécessaire ; une migration produit un warning. |
| `execute_command` | `commandId`, `params`, `undoGroup?` | `documentRevision`, `changedNodeIds`, `warnings` | `commandId` vient de la découverte de capacités. Les commandes inconnues sont refusées. |
| `inspect_document` | `view: summary/tree/selection`, `nodeIds?`, `depth?` | arbre ou inventaire normalisé | Retourne des nœuds MIRACraft, jamais la structure interne brute complète. |
| `render_preview` | `maxWidth`, `maxHeight`, `format` (png/webp/jpeg), `background?` | `blob`, `width`, `height`, `documentRevision` | Aperçu pour le canevas MIRACraft ; pas un export de production. |
| `import_asset` | `kind`, `name`, `mimeType`, `blob`, `provenance?` | `assetId`, `blob`, `metadata` | L'asset est validé et stocké par MIRACraft, pas seulement par le moteur. |
| `export_asset` | `format`, `scale?`, `quality?`, `colorProfile?`, `pages?` | `blob`, `mimeType`, `warnings` | Export natif du moteur ; l'orchestration inter-moteurs est hors gateway. |
| `undo` | `steps?` (défaut 1) | `documentRevision`, `undone` | Historique du moteur, limité à la session. |
| `redo` | `steps?` (défaut 1) | `documentRevision`, `redone` | — |

### 4.1 Découverte

Chaque moteur expose, hors requête de document :

```json
{
  "engine": "figcraft",
  "engineVersion": "0.19.0",
  "commit": "113ad665e38b",
  "contractVersion": "1.0.0",
  "documentTypes": ["figcraft.composition"],
  "formats": { "import": ["png", "svg", "pdf", "figcraft"], "export": ["png", "svg", "pdf"] },
  "capabilities": [
    { "id": "text.create", "version": 1, "risk": "low", "undoable": true },
    { "id": "path.booleanUnion", "version": 1, "risk": "low", "undoable": true }
  ],
  "limits": { "maxDocumentBytes": 268435456, "maxPreviewEdge": 4096, "maxCommandsPerBatch": 500 }
}
```

MIRACraft filtre et traduit ces capacités en opérations produit. Il n'expose pas les 697 commandes FigCraft telles quelles à l'utilisateur ni à l'agent.

## 5. Révisions, concurrence et historique

- `documentRevision` est un entier monotone par document et par session. Il change à chaque mutation réussie, y compris `undo`/`redo`.
- Une mutation avec `expectedRevision` obsolète échoue en `CONFLICT` ; MIRACraft recharge l'état ou rejoue la commande, il ne force pas.
- `undo`/`redo` sont locaux au moteur. Le contrat 1.0 ne promet pas d'annulation atomique couvrant FigCraft + PhotoCraft + VectorCraft.
- Toute opération inter-moteurs doit être décomposée en commandes idempotentes et journalisées côté MIRACraft. Le journal de projet est une exigence de la version suivante, pas une capacité du contrat 1.0.

## 6. Erreurs

| Code | Sens | Réessayable |
|---|---|---|
| `UNSUPPORTED_OPERATION` | Opération ou commande absente de la version du moteur | Non |
| `INVALID_REQUEST` | Enveloppe ou payload non conforme au schéma | Non |
| `INVALID_DOCUMENT` | Document corrompu, incomplet ou schéma inconnu | Non |
| `VALIDATION_FAILED` | La commande est valide mais le résultat violerait une contrainte | Non |
| `CONFLICT` | `expectedRevision` obsolète ou verrou actif | Oui, après rechargement |
| `NOT_FOUND` | Document, nœud, asset ou commande inexistant | Non |
| `RESOURCE_LIMIT` | Mémoire, taille, temps ou nombre de commandes dépassé | Oui, avec une charge réduite |
| `ENGINE_UNAVAILABLE` | Worker non initialisé, WASM en échec, moteur arrêté | Oui |
| `INTERNAL` | Défaut du moteur ; le document doit rester intact | Selon diagnostic |

Un échec de commande ne doit pas laisser le document dans un état partiel. Le moteur applique la commande en transaction et restaure la révision précédente en cas d'erreur.

## 7. Aperçus et exports

- `render_preview` sert l'affichage ; sa fidélité n'est pas contractuelle. Il peut réduire, ignorer des effets non supportés et signaler ces pertes dans `warnings`.
- `export_asset` est contractuel sur le format et le profil demandés ; toute perte (aplatissement, texte vectorisé, profil converti) est déclarée.
- L'export d'un projet `.miracraft` est orchestré par MIRACraft : chaque document lié est rendu à la résolution cible, puis la composition est exportée. Un PDF vectoriel inter-moteurs n'est pas promis par le contrat 1.0.

## 8. Sécurité et limites

- Aucun moteur ne lit le système de fichiers, le réseau ou les variables d'environnement. Les octets entrent et sortent par le gateway.
- Les chemins du conteneur sont relatifs, normalisés et confinés à la racine du projet.
- Les plugins restent dans le bac à sable du moteur qui les exécute. Un seul système de plugins est exposé à l'utilisateur (FigCraft).
- Toute commande de risque `high` (suppression, aplatissement, export destructif, plugin) exige une confirmation produit et une entrée de journal.
- Les limites par moteur sont annoncées dans la découverte et appliquées avant allocation.

## 9. Critères d'acceptation

| ID | Critère |
|---|---|
| GW-001 | Une requête d'une majeure inconnue est refusée sans effet sur le document. |
| GW-002 | Une mutation avec `expectedRevision` obsolète renvoie `CONFLICT` et ne modifie rien. |
| GW-003 | Deux requêtes de même `idempotencyKey` produisent un seul effet. |
| GW-004 | Une commande invalide renvoie `VALIDATION_FAILED` et la révision reste inchangée. |
| GW-005 | `undo` puis `redo` restaure exactement l'empreinte du document. |
| GW-006 | Un aperçu ne modifie jamais le document et déclare ses pertes. |
| GW-007 | Aucun type ou handle natif n'apparaît dans le JSON échangé. |
| GW-008 | Un moteur indisponible renvoie `ENGINE_UNAVAILABLE` sans bloquer les autres moteurs. |
| GW-009 | Un document de plus de `maxDocumentBytes` est refusé avant chargement complet. |
| GW-010 | Le gateway expose la découverte des capacités sans charger les trois moteurs. |

## 10. Questions ouvertes

- **Transport des octets** : base64 en 1.0 ; faut-il un canal binaire (`ArrayBuffer` transférable) avant la première version publique ?
- **Portée de l'undo** : journal de projet ou historique par moteur avec focus explicite ? Décision requise avant l'édition inter-moteurs.
- **Commandes exposées** : sous-ensemble produit stable ou accès direct aux commandes FigCraft ? La recommandation est un sous-ensemble curaté, versionné et testé.
- **Sessions** : un worker par document ou par moteur avec plusieurs sessions ? À trancher sur les mesures de mémoire.
- **Aperçus** : format et profil par défaut (sRGB, PNG), cache et invalidation à définir avec le stockage Supabase.

## 11. Implémentation de référence — FigCraft

| Élément | Valeur |
|---|---|
| Crate | `engines/mira-engine-figcraft` (`mira-engine-figcraft 0.1.0`) |
| Moteur | `figcraft-engine 0.19.0`, commit `113ad665e38b` |
| Contrat | 1.0.0, les neuf opérations du §4 |
| Commandes exposées | 24, curatées dans `src/commands.rs` |
| Transport | bibliothèque Rust + binaire JSON lignes (`mira-engine-figcraft-stdio`) |
| Tests | 13 unitaires + 12 de contrat, tous verts |

Les dix critères du §9 sont couverts par un test nommé d'après son identifiant (`tests/contract.rs`),
exécutés contre le vrai moteur, plus un parcours complet
`create → edit → inspect → preview → export → réouverture → import`.

**Identifiants opaques.** Les nœuds sortent sous la forme `n42` et c'est la seule forme acceptée
en entrée : le gateway traduit toute chaîne de cette forme, à n'importe quelle profondeur des
`params`, en identifiant interne avant d'appeler le moteur. Aucun `NodeId`, pointeur ou structure
serde de FigCraft n'apparaît dans le JSON (GW-007).

**Écarts assumés par rapport à la lettre du contrat 1.0 :**

| Point | Décision | Raison |
|---|---|---|
| `undoGroup` | accepté puis ignoré, avec warning | l'historique est local au moteur ; inventer un groupe donnerait une fausse garantie |
| `BlobRef` de type `project-path` | refusé en `UNSUPPORTED_OPERATION` | le moteur ne lit pas le système de fichiers (§8) |
| `export_asset` multi-pages | refusé en `UNSUPPORTED_OPERATION` | le contrat ne définit pas le regroupement ; une page par appel |
| `import_asset` | renvoie les octets et les métadonnées, ne les stocke pas | le contrat attribue le stockage à MIRACraft (§4) |
| Profil couleur | sRGB et Display-P3 seulement, sinon warning + sRGB | c'est tout ce que FigCraft sait faire |

**Non couvert à ce stade :** transport Web (module WASM et chargement des polices en navigateur),
journal de projet, export inter-moteurs, profil release et mesures de taille du module.
