# Third-party notices

## Politique de licences

Le produit applique une **politique permissive stricte** (`RND-PROP-139`, `RND-PL-03`) : toute
dépendance **distribuée** (production) est sous MIT, ISC, Apache-2.0, BSD, 0BSD ou Unlicense.
Aucune brique non libre n'est en dépendance de production ; les briques copyleft (MPL-2.0, 12
paquets `lightningcss`) ne sont que des dépendances de développement (Vite). Le contrôle est
automatique : `npm run sbom` échoue sur toute licence inconnue ou non permissive en production.

Les **quinze dépendances directes de production** figurent ci-dessous avec leur version, leur
licence déclarée (lue dans le lockfile) et la décision d'adoption (`RND-PROP-141`).

## Dépendances directes de production (package.json)

| Paquet | Version | Licence | Décision |
|---|---|---|---|
| `@ai-sdk/openai` | 3.0.145 | Apache-2.0 | adopté — fournisseur de modèle |
| `@copilotkit/react-core` | 1.85.0 | MIT | adopté — interface agentique |
| `@copilotkit/runtime` | 1.85.0 | MIT | adopté — exécution agentique |
| `@grida/canvas-wasm` | 0.91.0-canary.22 | Apache-2.0 | adopté — rendu optionnel (voir ci-dessous) |
| `@xmldom/xmldom` | 0.9.12 | MIT | adopté — DOM XML, pipeline serveur (voir ci-dessous) |
| `@xyflow/react` | 13.1.0 | MIT | adopté — éditeur de flux Product |
| `fflate` | 0.8.2 | MIT | adopté — compression du conteneur `.miracraft` |
| `lucide-react` | 0.468.0 | ISC | adopté — icônes |
| `nanoid` | 5.1.16 | MIT | adopté — identifiants internes |
| `react` | 19.3.1 | MIT | adopté — interface |
| `react-dom` | 19.3.1 | MIT | adopté — interface |
| `react-router-dom` | 7.18.7 | MIT | adopté — routage |
| `three` | 0.187.0 | MIT | adopté — rendu 3D |
| `zod` | 3.25.76 | MIT | adopté — schémas et validation |
| `zustand` | 5.1.0 | MIT | adopté — état local |

## Licences lues dans le texte du paquet

Le champ `license` du lockfile est absent pour un paquet transitif ; sa licence a été lue dans le
texte livré avec le paquet (`RND-PROP-143`) :

| Paquet | Version | Licence | Fichier lu |
|---|---|---|---|
| `khroma` | 2.1.0 | MIT | `node_modules/khroma/license` et `readme.md` (« MIT © Fabio Spampinato, Andrew Maney ») |

`khroma` est un transitif de `mermaid` (lui-même transitif de `streamdown`) et n'est pas importé
par `src/`. La table `LICENSE_READ_FROM_TEXT` de `scripts/sbom.mjs` porte cette dérogation et cite
le fichier lu ; toute nouvelle version doit être relue.

## Copyleft en développement seulement

`lightningcss` et ses 11 binaires de plateforme (`1.33.0`) sont **MPL-2.0** et sont tirés par Vite
en dépendance de développement. Ils ne sont pas distribués avec le produit ; le contrôle SBOM les
signale comme copyleft `[dev]` sans faire échouer la politique.

## Grida Canvas WASM

Aurora uses `@grida/canvas-wasm` version `0.91.0-canary.22` from [gridaco/grida](https://github.com/gridaco/grida) as an optional WebGL rendering engine for structured poster SVG documents. The package is distributed under the Apache License, Version 2.0. Its full license text is included at [`licenses/GRIDA-APACHE-2.0.txt`](licenses/GRIDA-APACHE-2.0.txt).

Aurora's integration adapter and its changes are maintained in `src/canvas/GridaCanvasSurface.tsx` and `src/canvas/PosterCanvas.tsx`. Grida's name and logo are not used to suggest endorsement or an official Grida product. The separate Grida Desktop application and Grida-hosted services are not bundled by this integration.

## `@xmldom/xmldom`

Aurora uses the exact dependency version `0.9.12` in the server-side design asset pipeline to parse and serialize SVG documents before adding them to a poster. Its package is distributed under the MIT License; see the package metadata and license in the installed dependency for the full notice.

## Remote design asset catalogues

Aurora can query Iconify and SVGL at runtime. Catalogue names, logos, and other assets remain the property of their respective contributors or rights holders; an API response or repository license is not a blanket grant of rights. Aurora imports Iconify SVGs only when the returned collection metadata provides an approved SPDX license, records the available source/author/license metadata, and does not place SVGL brand results automatically. Users remain responsible for use of marks and any additional attribution requirements.
