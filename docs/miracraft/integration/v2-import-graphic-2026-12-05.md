# Import one-way `GraphicDocument` → FigCraft (ADR-036)

Premier incrément de V2 : l'importateur prévu par l'ADR-036, avec sa preuve d'exécution.

## Ce qui est livré

| Fichier | Rôle |
|---|---|
| `src/engines/import/graphic-import.ts` | planificateur pur (`planGraphicImport`), résolution des références (`resolveImportParams`), exécuteur (`executeGraphicImport`), clé d'idempotence (`importKey`) |
| `src/engines/import/graphic-import.test.ts` | 5 tests : conversion par `ObjectKind`, pertes, verrouillage/visibilité, résolution, échec transformé en rapport |
| `smoke/import.html` + `scripts/smoke/import-browser-smoke.mjs` | exécution réelle du plan dans le worker wasm (Chromium) |

## Mapping appliqué

| Prototype | Gateway | Remarque |
|---|---|---|
| `ArtboardPage` (1ʳᵉ) | `create_document` | dimensions et unité conservées |
| `ArtboardPage` (suivantes) | `page.add` puis `frame.create` | le cadre est rattaché à la page capturée |
| `rect` / `ellipse` | `shape.rectangle` / `shape.ellipse` | `props.fill` et `props.name` |
| `text` | `text.create` | `fontSize` conservé ; 16 px + perte `TEXT_FONT_SIZE_DEFAULTED` s'il manque |
| `image` | `image.place` puis `node.set` | base64 extrait du data URL ; position/taille appliquées ensuite |
| `stroke` + `strokeWidth` | `stroke.set` | un refus devient un échec de commande dans le rapport |
| `visible: false` / `locked: true` | `node.set` | propriétés explicites |
| `path` | — | perte `PATH_GEOMETRY_MISSING` : le prototype ne stocke pas la géométrie |
| `background`, `dpi`, `brand` | — | pertes nommées, jamais silencieuses |

## Preuve d'exécution (navigateur réel)

```
npm run build:wasm && npm run smoke:import

{
  "ok": true,
  "plan": { "stats": { "pages": 2, "objects": 6, "converted": 5, "skipped": 1 },
            "losses": ["PAGE_BACKGROUND_NOT_REPRESENTED", "DPI_NOT_REPRESENTED",
                       "PATH_GEOMETRY_MISSING", "BRAND_METADATA_NOT_IMPORTED"] },
  "failures": [],
  "summary": { "pageCount": 2, "nodeCount": 9 },
  "preview": "400x566",
  "timingMs": 376
}
```

9 nœuds attendus : page racine + page 2 + cadre de la page 2 + 4 objets convertis de la page 1
(bloc, pastille, titre, masqué) + 1 texte de la page 2. Les deux commandes `stroke.set` du jeu de
test ne sont pas émises (aucun contour déclaré), d'où `failures: []`.

## Ce qui reste non prouvé

- Aucun `stroke.set` accepté par le moteur n'a encore été observé : le jeu de test n'en émet aucun.
- `image.place` n'est pas exercé avec des octets réels dans le smoke (le test unitaire couvre la
  planification, pas le placement).
- Pas encore de conteneur `.miracraft` produit : l'import crée un document en mémoire, l'export
  packagé reste à faire (V2).
- Idempotence : `importKey` est calculée et testée, mais aucun registre de clés déjà importées
  n'existe encore côté application.

## Incrément 2 (2026-12-07) : conteneur, idempotence, contour et image réels

Les quatre réserves ci-dessus sont levées **pour le jeu de test du smoke**, avec mesures :

| Élément | Preuve mesurée (`npm run smoke:import`, Chromium réel) |
|---|---|
| Contour | `stroke.set` **rejette** `width` (« unknown parameter ») ; l'épaisseur est une propriété de nœud : `node.set {ids, props:{stroke, strokeWeight}}`. Le SVG exporté du document **rouvert** contient `stroke="#111827" stroke-width="3"`. |
| Image réelle | PNG 8×8 produit par `canvas.toDataURL()` puis transporté par `image.place` ; le nœud `Photo` figure dans l'arbre du document rouvert. |
| Conteneur `.miracraft` | 8 346 o, aperçu `previews/composition-001.png` 362×512, composition `composition/main.figcraft` avec SHA-256 vérifié ; `openProjectContainer` le relit, `open_document` le rouvre. |
| Réouverture | 2 pages, **9 nœuds** avant comme après réouverture, `failures: []`. |
| Idempotence | Second import de la même source → `status: 'skipped'`, même `projectId` (`prj_import-d44c7c62`). Registre `ImportRegistry` (mémoire ou `localStorage`). |

Durée du scénario complet (import, conteneur, réouverture, SVG) : **425 ms** dans Chromium.

Limites constatées, non contournées :

- Le contrat 1.0 n'expose **aucune lecture de propriétés** (`node.get` passe par `execute_command` et
  ne renvoie que `changedNodeIds`) : la vérification du contour passe donc par l'export SVG.
- `inspect_document {view:'tree'}` n'expose que la **première page** ; la page 2 n'est vérifiée que par
  `pageCount` et `nodeCount`.
- Les objets `path` restent non importés (`PATH_GEOMETRY_MISSING`) : la géométrie de tracé n'est pas
  dans le modèle Graphic, seul l'emplacement l'est.
