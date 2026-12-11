# FIGCRAFT-HEADLESS-POC

**Décision : GO WITH RESERVES**

> **Preuve historique (ADR-031, supersédé par ADR-037).** Ce POC reste valide et conservé, mais il
> n'engage aucune réintégration de FigCraft dans la V1 active.

Preuve que `figcraft-engine` peut créer, modifier, sauvegarder, rouvrir et exporter un document sans `figcraft-ui-egui`, sans fenêtre et sans la CLI FigCraft comme unique surface.

**Date :** 2026-12-04.

> **Note de restauration.** Ce rapport a été produit dans la session du 2026-12-04. Les artefacts binaires (clone, hôte, `target/`, documents et exports) se trouvaient dans un conteneur éphémère détruit depuis. Les mesures des sections 0 à 11 sont celles du rapport d'origine ; aucune valeur n'a été réinventée.
>
> **Rejeu effectué le 2026-12-04 (session 2).** Le POC a été reconstruit et réexécuté de bout en bout : mêmes versions, même commit, mêmes résultats sémantiques, mesures refaites et consignées en [§12](#12-rejeu-et-durcissement-session-2). Le code de l'hôte n'était pas régénérable — il est désormais versionné dans [`tools/figcraft-poc/`](../../../../tools/figcraft-poc/README.md).

## 0. Résumé exécutif

| Question | Réponse |
|---|---|
| `figcraft-engine` compile-t-il sans ui-egui ? | Oui. 296 paquets uniques, aucun egui, eframe, winit, wgpu, accesskit ni rfd. |
| Un programme indépendant peut-il piloter le moteur ? | Oui. Hôte Rust de ~120 lignes, sans egui, utilisant `Session::execute`. |
| Le cycle complet fonctionne-t-il ? | Oui : création → modification → `.figcraft` → réouverture → PNG/SVG/PDF. |
| Les exports sont-ils exploitables ? | Oui : PNG 1280×800, SVG 28 831 octets, PDF 1 page 640×400 pt. |
| Décision | GO WITH RESERVES — moteur exploitable, intégration à encadrer (patchs Cargo, polices, API interne, poids de build). |

Temps mesurés sur 4 vCPU, 15 Go de RAM, Linux x86_64 :

- compilation `figcraft-engine` : 8 min 08 s (debug) ;
- compilation `figcraft-cli` : 6 min 41 s (debug) ;
- compilation de l'hôte après dépendances : 4 s ;
- scénario complet à l'exécution : 602 ms ;
- cible de build : 10 Go après nettoyage du cache incrémental (15 Go avant).

## 1. Périmètre

- Uniquement FigCraft, au commit épinglé. PhotoCraft et VectorCraft ne sont ni compilés ni intégrés.
- Environnement séparé, hors du dépôt MIRACraft.
- Aucune modification des sources FigCraft : `git status --short` vide après compilation.
- Aucune release, aucun push, aucun code d'intégration dans MIRACraft.

## 2. Commit et toolchain

| Élément | Valeur |
|---|---|
| Dépôt source | `storytold/figcraft` |
| Commit compilé | `113ad665e38bd967f5f780252bef92d68f52f7b5` |
| Date du commit | 2026-12-04 23:39:39 +0700 |
| Sujet | `fix(pages): deleting the open page keeps the pages list where it was (#3022) (#3023)` |
| Version du crate | `figcraft-engine 0.19.0` |
| rustc | `1.95.0 (59807616e 2026-04-14)` |
| cargo | `1.95.0 (f2d3ce0bd 2026-03-21)` |
| Édition | 2024 |
| `Cargo.lock` SHA-256 | `80859e1d416a5a5ebded8b9fdf9de06d81ebae293a0dde022b61d88168554830` |
| OS de build | Linux x86_64 (Debian, GCC 14.2.0) |

Aucun `rust-toolchain.toml` n'est fourni par le dépôt ; la version 1.95.0 a été installée via `rustup` avec le profil minimal.

## 3. Commandes exactes exécutées

### 3.1 Toolchain

```bash
curl -sSf -o /tmp/rustup-init.sh https://sh.rustup.rs
sh /tmp/rustup-init.sh -y --profile minimal --default-toolchain 1.95.0 --no-modify-path
rustc --version
cargo --version
```

### 3.2 Clone et positionnement sur le commit

```bash
git clone <miroir local de storytold/figcraft> figcraft
cd figcraft
git remote rename origin local-mirror
git remote add upstream https://github.com/storytold/figcraft.git
git checkout 113ad665e38bd967f5f780252bef92d68f52f7b5
git rev-parse HEAD
```

### 3.3 Compilation du moteur

```bash
cargo build -p figcraft-engine
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 8m 08s
# EXIT=0
```

### 3.4 Vérification du graphe graphique

```bash
cargo tree -p figcraft-engine --edges normal | wc -l          # 834 lignes
cargo tree -p figcraft-engine --edges normal --prefix none \
  | awk '{print $1}' | sort -u | wc -l                        # 296 paquets uniques
for c in egui eframe winit wgpu accesskit rfd figcraft-ui-egui; do
  cargo tree -p figcraft-engine -i "$c"
done
# 0 ligne pour chacun
```

### 3.5 Compilation de la CLI headless (contre-vérification)

```bash
cargo build -p figcraft-cli
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 6m 41s
# EXIT=0
```

### 3.6 Hôte indépendant

```bash
cd headless-host
CARGO_TARGET_DIR=../figcraft/target cargo build
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 4.05s
# EXIT=0
```

### 3.7 Scénario

```bash
../figcraft/target/debug/miracraft-headless-poc ../artifacts
# EXIT=0, 602 ms
```

### 3.8 Contre-vérifications CLI

```bash
figcraft-cli info   artifacts/miracraft-poc.figcraft --json
figcraft-cli render artifacts/miracraft-poc.figcraft -o artifacts/cli-render.png
figcraft-cli export artifacts/miracraft-poc.figcraft -o artifacts/cli-export.svg
figcraft-cli commands --json   # 716 commandes
```

## 4. Graphe des dépendances graphiques

| Crate recherché | Présent dans le graphe de `figcraft-engine` ? |
|---|---|
| egui | Non |
| eframe | Non |
| winit | Non |
| wgpu | Non |
| accesskit | Non |
| rfd | Non |
| figcraft-ui-egui | Non |

Constats :

- Le workspace FigCraft déclare des `[patch.crates-io]` pour egui, eframe, winit, etc. Cargo télécharge donc les dépôts git correspondants pendant la résolution, mais affiche `patch ... was not used in the crate graph` : ils ne sont pas compilés pour `figcraft-engine`.
- Les seules occurrences d'egui dans `crates/engine/src` sont des commentaires et des tests de parité (`proto_behaviour_tests.rs`, `canvas/textedit.rs`) ; aucune dépendance de code.
- Le graphe contient en revanche `vectorcraft-geom` (géométrie VectorCraft, via le chemin vector drawable). C'est un point à connaître pour la future intégration, pas un blocage.
- L'hôte indépendant a lui aussi un graphe sans egui ni winit (`cargo tree -i egui` et `-i winit` : 0 ligne).

## 5. Résultats de compilation

| Cible | Profil | Durée | Code retour | Artefact |
|---|---|---|---|---|
| `figcraft-engine` | debug | 8 min 08 s | 0 | `libfigcraft_engine-*.rlib` 135 Mo |
| `figcraft-cli` | debug | 6 min 41 s | 0 | binaire 210 Mo |
| `miracraft-headless-poc` | debug | 4 s (dépendances déjà compilées) | 0 | binaire 956 Mo |
| scénario | — | 602 ms | 0 | 4 fichiers |

Le binaire de l'hôte est volumineux parce qu'il est en debug avec symboles et parce qu'il embarque les codecs image et le rendu. Le profil release n'a pas été mesuré ; c'est une réserve.

## 6. Scénario de création, modification, sauvegarde, réouverture et export

L'hôte (`headless-host/src/main.rs`) utilise directement :

- `figcraft_engine::Session::new()` ;
- `Session::execute("node.create" | "shape.rectangle" | "fill.set" | "node.set" | "file.rename")` ;
- `figcraft_format::save_file` / `load_file` ;
- `figcraft_render::render_view` + `encode_export` ;
- `figcraft_svg::try_export_svg` ;
- `figcraft_engine::cmd::file::frames_pdf`.

### 6.1 Étapes

1. Initialisation des polices : `figcraft_text::scan_system_fonts_on_demand()`.
2. Création d'un frame `MIRACraft POC` 640×400, fond `#F8FAFC`.
3. Création d'un rectangle `Card` 240×140, rayon 16, remplissage `#2563EB`.
4. Création d'un texte `Title` 32 px, `MIRACraft x FigCraft`, couleur `#0F172A`.
5. Création d'un texte `Body` 16 px, couleur `#334155`.
6. Modification : déplacement de la carte de `x=48` à `x=56`, remplissage passé à `#1D4ED8`.
7. Renommage du document en `MIRACraft POC`.
8. Sauvegarde native `.figcraft`.
9. Réouverture du fichier et vérification des identifiants, du nom et des enfants.
10. Export PNG ×2, SVG et PDF.

### 6.2 Résultat imprimé par l'hôte

```json
{
  "body_id": 5,
  "card_id": 3,
  "document": "artifacts/miracraft-poc.figcraft",
  "document_bytes": 7941,
  "frame_children_at_save": 3,
  "frame_id": 2,
  "page": 1,
  "pdf": "artifacts/miracraft-poc.pdf",
  "pdf_bytes": 12004,
  "pdf_pages": 1,
  "png": "artifacts/miracraft-poc.png",
  "png_bytes": 23587,
  "png_height": 800,
  "png_width": 1280,
  "reopen_notes": [],
  "reopened_frame_children": 3,
  "reopened_title": "Title",
  "svg": "artifacts/miracraft-poc.svg",
  "svg_bytes": 28831,
  "title_id": 4
}
```

### 6.3 Persistance vérifiée dans le document rouvert

| Nœud | Type | Taille | Remplissage | Transformation |
|---|---|---|---|---|
| MIRACraft POC | frame | 640×400 | `#F8FAFC` | — |
| Card | rectangle | 240×140 | `#1D4ED8` (un seul fill) | translation (56, 120) |
| Title | texte | 321×37 | `#0F172A` | — |
| Body | texte | 491×19 | `#334155` | — |

Les largeurs de texte ne sont plus `1.0` : la mise en page a bien mesuré les glyphes après initialisation des polices. Le document contient 5 nœuds, 1 page, `next_id=6`, et l'archive contient `document.json` (2 549 octets) + `thumbnail.png` (6 550 octets).

## 7. Artefacts et vérifications

| Fichier | Taille | Vérification |
|---|---|---|
| `miracraft-poc.figcraft` | 7 941 o | Archive lue par `figcraft-cli info` : 5 nœuds, 1 page, 1 frame |
| `miracraft-poc.png` | 23 587 o | 1280×800, couleurs `#F8FAFC` / `#1D4ED8`, texte présent (bandes d'encre à y≈100 et y≈600) |
| `miracraft-poc.svg` | 28 831 o | 4 remplissages exacts (`#F8FAFC`, `#1D4ED8`, `#0F172A`, `#334155`), texte vectorisé |
| `miracraft-poc.pdf` | 12 004 o | `%PDF-1.7`, 1 page, MediaBox 640×400 pt (vérifié avec `pypdf`) |
| `cli-render.png` | 10 374 o | 640×400, rendu CLI |
| `cli-export.svg` | 28 831 o | SHA-256 identique à l'export de l'hôte |

Empreintes SHA-256 :

```
519ee14339e5336cd4c5c2dde81fbcd8ae79c25bfeb730fa3a2de9c2d9f42f2d  miracraft-poc.figcraft
a39d2cdbfd9d42ade4de2d3406c735001ec62ec2e827d1b33f47b9767c96ca90  miracraft-poc.png
a6bad80f0b0b99b342a2bc8fcbb9031578ac4bf05faeb3a3581350e9a897e11c  miracraft-poc.svg
906541365aabf9a9cda116540bd187dae6d689234d8fcafc4b077292f8dd8f01  miracraft-poc.pdf
3cc3634c12e4884d78f4233e30247e1baaf4187f80b65c2a162a0dd271741954  cli-render.png
```

L'identité des SVG produits par l'hôte et par la CLI montre que le rendu vectoriel est déterministe pour ce document.

## 8. Problèmes rencontrés et résolutions

1. **`/usr/bin/time` absent.** Mesures faites avec `date +%s%3N`. Sans impact.
2. **Hôte externe : `craft-pdf` ne compile pas (8 erreurs).** Sans le `[patch.crates-io]` du workspace, Cargo résout `krilla` depuis crates.io ; l'API ne correspond pas au `krilla` vendu par craft-libs. Résolution : ajouter au manifeste de l'hôte `krilla = { git = "https://github.com/storytold/craft-libs", rev = "d45308b..." }`. C'est une contrainte réelle pour le futur crate gateway.
3. **Texte non mesuré, SVG avec chemins vides.** Le moteur ne scanne pas les polices tout seul. La CLI appelle `figcraft_text::scan_system_fonts_on_demand()`. Sans cet appel, `width` restait à `1.0` et les glyphes étaient vides. Résolution : appel explicite dans l'hôte.
4. **Remplissages empilés.** `fill.add` ajoute un fill au fill par défaut ; le rendu superposait `#1D4ED8` et `#2563EB`. Résolution : définir le fill initial via `props.fill`, puis `fill.set` sur l'index 0.
5. **Police par défaut Inter absente.** `figcraft-cli info` signale `missingFonts: [{family: "Inter", layers: 2}]`. Le rendu utilise une police de secours (DejaVu présent dans le conteneur), donc les métriques ne sont pas celles du desktop. À corriger pour des exports reproductibles.
6. **Poids du build.** 15 Go de cible avant nettoyage, 10 Go après suppression du cache incrémental. Le workspace dispose de 25 Go ; il faut prévoir un cache CI et éviter les builds debug complets en local.
7. **Pas de test release/WASM.** Seul le profil debug Linux x86_64 a été mesuré.

## 9. Réserves

| # | Réserve | Impact | Mitigation |
|---|---|---|---|
| R1 | L'hôte doit reproduire les `[patch.crates-io]` du workspace (krilla) ou vivre dans le workspace | Blocage de compilation sinon | Crate gateway dans le workspace, ou patch explicite + test CI |
| R2 | Police Inter absente ; secours DejaVu | Métriques et rendu non déterministes | Embarquer Inter (OFL) ou imposer une famille + polices fournies |
| R3 | API interne (`Session::execute`, `cmd::file::frames_pdf`) sans garantie de stabilité | Rupture à chaque montée de version | Épingler le commit, encapsuler dans un crate mince, tests de contrat |
| R4 | 296 paquets, 8 min de build debug, 10 Go de cible | Coût CI et développeur | Cache Cargo, profil release mesuré, build WASM séparé |
| R5 | Scénario limité aux formes, textes et fills | Non prouvé : images, composants, auto-layout, vecteurs, undo, gros fichiers, collaboration | Deuxième scénario avant intégration |
| R6 | Texte PDF vectorisé, non sélectionnable | Recherche/copie impossibles dans le PDF | Utiliser le chemin texte du PDF si requis |
| R7 | Linux x86_64 seulement | macOS/Windows non prouvés | Build matrix avant release |
| R8 | Forks GitHub créés, mais token sans `Contents: write` | Pas de branche de pin ni de push | Token avec `Contents: write` |

## 10. Décision

**GO WITH RESERVES.**

Le socle central est exploitable : `figcraft-engine` compile et fonctionne sans egui, un programme indépendant crée et manipule un document réel, le sauvegarde, le rouvre et produit des exports valides. Les réserves R1–R3 doivent être traitées avant d'écrire le gateway MIRACraft ; R4–R7 doivent être mesurées avant de figer l'architecture de build.

Prochaine étape recommandée : créer un crate `mira-engine-figcraft` dans le workspace FigCraft (ou avec ses patchs), exposant uniquement les opérations du contrat MiraEngineGateway, et y ajouter les tests de contrat avant de toucher à Aurora.

## 11. Gateway natif — validation

> **Mise à jour (session 2).** Ce crate avait été construit hors dépôt et a été perdu avec le
> conteneur. Il a été réécrit et **versionné** dans `engines/mira-engine-figcraft`, avec ses tests
> de contrat et son binaire stdio ; voir `engine-gateway.md` §11 pour l'état réel. Les chiffres
> ci-dessous sont ceux de la version d'origine.

Le crate `mira-engine-figcraft` a été construit hors du dépôt MIRACraft, avec :

- les 9 opérations du contrat 1.0.0 ;
- 24 commandes curatées exposées par la découverte de capacités ;
- les codes d'erreur, les révisions et l'idempotence du contrat ;
- un binaire JSON stdio pour les tests d'intégration ;
- 10 tests de contrat exécutés contre le vrai moteur : 10/10 en 0,80 s ;
- un parcours `create → edit → inspect → PNG` via le binaire, code retour 0 ;
- 297 paquets, toujours sans egui.

Deux limites de contrat ont été découvertes et consignées :

1. `requestId` doit être renvoyé tel quel même lorsqu'une réponse idempotente est servie depuis le cache.
2. `import_asset` doit vérifier `expectedRevision` comme toute mutation.

Une extension native `export_asset(format = "figcraft")` a été ajoutée : le contrat 1.0 ne prévoyait pas la sauvegarde du document natif, alors que le conteneur `.miracraft` en a besoin.

Le module WASM se construit et expose `miraenginefigcraft_new`, `_describe` et `_handle`. En revanche :

- le gateway n'est validé qu'en natif pour le parcours complet ;
- le chargement des polices en WASM n'est pas résolu (`scan_system_fonts_on_demand` n'existe pas dans le navigateur) ;
- la taille du module WASM en debug (609 Mo) interdit de conclure sur le poids de production.

## Annexe A — Forks GitHub

| Fork | Parent | Commit épinglé |
|---|---|---|
| https://github.com/joynagassi-cyber/miracraft-figcraft | `storytold/figcraft` | `113ad665e38bd967f5f780252bef92d68f52f7b5` |
| https://github.com/joynagassi-cyber/miracraft-photocraft | `storytold/photocraft` | `e87789cb8d77c33ba867b3c2c20af51c25dd326e` |
| https://github.com/joynagassi-cyber/miracraft-vectorcraft | `storytold/vectorcraft` | `f22d0f0c41d44c02c4be0ddfddd7cd2afa6b6649` |

Les trois dépôts sont publics, `fork=true`, branche par défaut `main`, et chaque commit épinglé est un ancêtre de `main`.

Le token utilisé autorisait la création de forks mais pas l'écriture de contenu (`git push` → 403, `POST /git/refs` → 403). Aucune branche `miracraft/pin-<sha>` n'a donc pu être ajoutée. Pour pousser du code, il faut un token avec `Contents: write` sur les trois forks.

## Annexe B — Reproductibilité

```
poc/
├── figcraft/                 # clone au commit 113ad665, sources non modifiées
├── headless-host/            # hôte indépendant (Cargo.toml + src/main.rs)
├── mira-engine-figcraft/     # crate gateway (9 opérations, tests de contrat)
├── artifacts/                # document, PNG, SVG, PDF, exports CLI
└── FIGCRAFT-HEADLESS-POC.md  # ce rapport
```

Pour rejouer :

```bash
export PATH="$HOME/.cargo/bin:$PATH"
cd poc/headless-host
CARGO_TARGET_DIR=../figcraft/target cargo build
../figcraft/target/debug/miracraft-headless-poc ../artifacts
```

Le dépôt MIRACraft n'a reçu aucun fichier, aucun commit et aucun push pendant le POC.

## 12. Rejeu et durcissement (session 2)

Le conteneur de la session d'origine a été détruit : clone, hôte, `target/` et exports ont disparu.
Tout ce qui est décrit en §2 à §11 a été reconstruit depuis ce rapport, sans réutiliser d'artefact
antérieur.

### 12.1 Ce qui a été reconstruit

| Étape | Commande | Résultat |
|---|---|---|
| Toolchain | `rustup … --default-toolchain 1.95.0 --profile minimal` | `rustc 1.95.0 (59807616e)`, `cargo 1.95.0 (f2d3ce0bd)` |
| Clone | `git clone --filter=blob:none` du fork, puis `checkout 113ad665` | HEAD = `113ad665e38bd967f5f780252bef92d68f52f7b5`, 64 Mo |
| Intégrité | `sha256sum Cargo.lock` | `80859e1d416a5a5ebded8b9fdf9de06d81ebae293a0dde022b61d88168554830` — identique |
| Moteur | `CARGO_PROFILE_DEV_DEBUG=0 cargo build -p figcraft-engine -j 2` | `Finished` en 11 min 34 s |
| Hôte | `cargo build` depuis `tools/figcraft-poc` | 3,6 s puis 2,8 s (dépendances chaudes) |
| Scénario | `miracraft-headless-poc artifacts` | code retour 0, 430–458 ms |

Le graphe est inchangé : 296 paquets uniques, et `cargo tree -i` renvoie 0 ligne pour `egui`,
`eframe`, `winit`, `wgpu`, `accesskit`, `rfd` et `figcraft-ui-egui`. L'indépendance du moteur vis-à-vis
de l'interface est donc confirmée sur un clone neuf.

### 12.2 Mesures refaites

| Mesure | Rapport d'origine | Rejeu | Écart |
|---|---|---|---|
| Build `figcraft-engine` | 8 min 08 s | 11 min 34 s | +3 min 26 s (inclut le téléchargement des dépendances git, `debug=0`) |
| Taille de `target/` | 10 Go (15 Go avant nettoyage) | **2,1 Go** | **−79 %** |
| Build de l'hôte | 4,05 s | 3,61 s / 2,81 s | − |
| Scénario | 602 ms | 430–458 ms | − |
| `miracraft-poc.figcraft` | 7 941 o | 1 293 o | −6 648 o |
| `miracraft-poc.png` | 23 587 o | 22 607 o | −980 o |
| `miracraft-poc.svg` | 28 831 o | 26 813 o | −2 018 o |
| `miracraft-poc.pdf` | 12 004 o | 11 976 o | −28 o |

**Gain principal : `CARGO_PROFILE_DEV_DEBUG=0`.** Le profil debug sans info de débogage ramène la
cible de 10 Go à 2,1 Go, sans changer le temps d'exécution du scénario. Sur une machine à 25 Go de
disque, c'est la différence entre un build qui tient et un build qui échoue. `-j 2` borne la RAM.
Ces deux variables sont maintenant la recette par défaut (`tools/figcraft-poc/README.md`).

Les écarts de taille des artefacts viennent du fait que le code de l'hôte d'origine était perdu :
il a été réécrit depuis la description du scénario (§6.1), sans thumbnail ni historique de versions
dans la sauvegarde. Les contrôles sémantiques, eux, sont identiques.

### 12.3 Déterminisme

Deux exécutions indépendantes, répertoires de sortie différents :

```
6741c9c488f6c24559614a1430b62488cb7a886bdfd6ca6fda87e79d51609bab  miracraft-poc.figcraft
b3b9e970df8c54e82231136a283afd5e9da91dcaf70c83e54c5116b0e150582a  miracraft-poc.png
2c07d01f2d93bfe2fa14f46c98db6592b65095a4997c6644cf5e1eef235f0625  miracraft-poc.svg
d44a1cfcc76488d489c83e1a7e3a80d01a3da9cec322817900972933e86acda5  miracraft-poc.pdf
```

Les quatre empreintes sont identiques d'une exécution à l'autre : document, raster, vectoriel et PDF
sont reproductibles pour ce scénario, sur cette machine et cette version de polices.

### 12.4 Vérifications indépendantes des exports

| Contrôle | Méthode | Résultat |
|---|---|---|
| Raster | histogramme des pixels (`Pillow`) | 1280×800, 82 couleurs ; 873 377 px `#F8FAFC`, 133 416 px `#1D4ED8`, 7 370 px `#0F172A`, 3 468 px `#334155` |
| Rendu visuel | inspection de l'image | titre, carte arrondie décalée à x=56, texte accentué « Créé, modifié, sauvegardé et rouvert sans interface. » |
| Vectoriel | contenu du SVG | `<svg width="640" height="400">`, fond `#F8FAFC`, carte `#1D4ED8` avec rayons, glyphes en `<path>` |
| PDF | `pypdf` | 1 page, MediaBox 640×400 pt, `extract_text()` → `MIRACraft x FigCraft` + la ligne de corps |
| Texte mesuré | JSON de l'hôte | `Title` = 321 px, `Body` = 420 px (jamais `1.0`) → polices chargées |

**Correction de la réserve R6.** Le rapport d'origine indiquait un PDF au texte non sélectionnable.
Le rejeu montre l'inverse : `frames_pdf` embarque une police Type0 (DejaVu Sans) avec table
`ToUnicode`, et `pypdf` extrait le texte exact, accents compris. R6 est donc close pour ce chemin
d'export ; elle ne concernerait qu'un export vectorisé explicite.

### 12.5 Réserves après rejeu

| # | État |
|---|---|
| R1 (patchs Cargo) | **Confirmée et reproduite** : sans le `[patch.crates-io]` krilla, l'hôte hors workspace ne compile pas. Le patch est dans `tools/figcraft-poc/Cargo.toml`. |
| R2 (polices) | Confirmée : `scan_system_fonts_on_demand()` est indispensable ; la famille par défaut reste absente, le rendu tombe sur DejaVu. |
| R3 (API interne) | Confirmée : commit épinglé + hôte mince + tests de contrat restent la mitigation. |
| R4 (poids du build) | **Réduite** : 2,1 Go au lieu de 10 Go avec `CARGO_PROFILE_DEV_DEBUG=0`. Le temps de build à froid reste de ~11 min. |
| R5 (périmètre du scénario) | Inchangée : formes, textes, fills seulement. |
| R6 (PDF non sélectionnable) | **Close** : texte extractible (§12.4). |
| R7 (plateformes) | Inchangée : Linux x86_64 uniquement. |
| R8 (token des forks) | Inchangée : lecture seule sur les forks. |

### 12.6 Ce qui reste à faire

1. **Crate gateway `mira-engine-figcraft`** — perdu avec le conteneur ; à réécrire. Les 9 opérations,
   les 24 commandes curatées, les codes d'erreur, les révisions et l'idempotence sont spécifiés au
   §11 et dans `engine-gateway.md`. C'est le prochain jalon, et il doit être versionné dans le dépôt.
2. **Polices** — embarquer Inter (OFL) pour des métriques déterministes.
3. **Profil release et WASM** — non mesurés.
4. **Deuxième scénario** — images, auto-layout, composants, undo, gros fichier.

Leçon de la session : tout ce qui n'est pas dans le dépôt est perdu avec le conteneur. Le clone, la
toolchain et les artefacts sont régénérables ; le code de l'hôte ne l'était pas, il l'est maintenant.
