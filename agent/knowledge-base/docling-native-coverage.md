# Docling — couverture native du corpus MIRACraft

Passe réalisée : Docling NativePdfPipeline sur 12 PDF uniques; OCR non lancé pour le lot complet.

## Synthèse

| Mesure | Résultat |
|---|---:|
| Pages PDF comptabilisées | 1570 |
| Pages avec texte natif | 1134 |
| Pages >= 40 caractères (seuil indicatif) | 1070 |
| Pages avec texte natif sparse (<40 caractères) | 64 |
| Pages sans texte natif détecté | 436 |
| Pages en attente de revue visuelle/OCR | 500 |

Le seuil de 40 caractères est un indicateur technique, pas une validation de qualité ni de complétude du contenu. La couche texte native peut omettre des textes dans les images, tableaux, légendes, schémas et éléments décoratifs. Les pages sparse et vides ne sont pas considérées comme extraites. Le lot complet ne contient donc **pas** d’affirmation d’OCR intégral. Les extractions texte intégrales restent dans `/tmp` et ne sont pas versionnées.

## Smoke test OCR (échantillon, pas une validation globale)

RapidOCR/PDFium a été exécuté sur PDF pp. 1–2 des deux livres dont les couches texte natives sont absentes : 2/2 pages ont produit du texte pour chacun; confiance moyenne moteur par page : Müller-Brockmann 0,9768 et 0,9800; Thinking with Type 0,9117 et 0,9010. Sur Alice (PDF pp. 4 et 10), le texte natif existait déjà; l’OCR a été vérifié mais n’a pas remplacé le texte. Ces scores ne sont pas une mesure humaine d’exactitude; ces quatre pages ne prouvent pas l’exhaustivité. La passe OCR de toutes les pages faibles a démarré séparément et n’était pas terminée lors de la génération du présent rapport.

## Détail par source

| PDF | Pages | Natif >0 | >=40 | Sparse | Vides | Manquantes OCR/visuel | Empreinte SHA-256 |
|---|---:|---:|---:|---:|---:|---|---|
| `26afffiche_et_composante.pdf` | 3 | 3 | 1 | 2 | 0 | 2, 3 | `74e3ea0d0f4aecc302593426c82b1c6dcf536ca561a1662caea2e52dd74c8e49` |
| `L'interaction des couleurs.pdf` | 262 | 229 | 229 | 0 | 33 | 5, 20, 32, 47, 57, 66, 75, 85, 99, 104, 107, 111, 115, 119, 123, 127, 131, 142, 157, 170, 182, 196, 210, 224, 238, 241, 244, 247, 250, 253, 256, 259, 262 | `81acc566113537c03381447101299ee89428248ee0faffb6a56c503ac0a9caa7` |
| `Mueller-Brockmann_Josef_Grid_Systems_in_Graphic_Design_Raster_Systeme_fuer_die_Visuele_Gestaltung_English_German_no_OCR.pdf` | 162 | 0 | 0 | 0 | 162 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162 | `cf49bbbb18ec9a1928d32530e9676b16c34d696394579b177ab38dbadc368534` |
| `Ogilvy on Advertising.pdf` | 240 | 211 | 209 | 2 | 29 | 1, 5, 21, 38, 54, 68, 78, 90, 101, 105, 109, 113, 117, 120, 121, 126, 130, 143, 156, 167, 181, 195, 210, 220, 223, 226, 229, 232, 235, 238, 240 | `e5fea623538e33041b5398cf74b9d6c0b94ab679477ed04d4264f1abfa4533d0` |
| `Réussir-vos-compositions-visuelles.pdf` | 8 | 8 | 8 | 0 | 0 | — | `7a2bfe4e94bfbe2e856ddf0ac78c150d2c42e821ed3e46c63a27a3d4e474ec27` |
| `Universal Principles of Design, Revised and Updated.pdf` | 271 | 270 | 269 | 1 | 1 | 1, 8 | `ebe0ee10f337070709e546243ccb79060c8123f8dd42545b0ae23bc99890786f` |
| `alice-intro-design.pdf` | 42 | 42 | 33 | 9 | 0 | 4, 10, 21, 25, 28, 30, 32, 34, 36 | `e4a0fbba48b840c098be658b30f221cae109d7f65b1a5c4fbf8e5b4e7b4ac76e` |
| `carto_vol1.pdf` | 141 | 141 | 140 | 1 | 0 | 81 | `50644b5d6fe1be99dea0b2a1d8296e2f1a67ff1aa696502a5beb5e9968cbcfd4` |
| `eH9xuDBuPju0PqpoQ8nFYDhJASw.pdf` | 18 | 16 | 16 | 0 | 2 | 3, 8 | `be9d8ebe00e95bc1ff71dcceaa604c959f05d9f26fae2f3020af0ecfe75045c2` |
| `etude_Liu_Mu.pdf` | 38 | 32 | 25 | 7 | 6 | 5, 10, 12, 13, 16, 19, 22, 25, 27, 28, 31, 33, 35 | `24376dba57347eb686f66b0ff55876e05d1100e2d3d7ff45108335dec85d28e7` |
| `josef-albers-interaction-of-color-50th-anniversary-edition-2013-yale-university-press-libgen-li_compress.pdf` | 210 | 182 | 140 | 42 | 28 | 2, 3, 6, 7, 13, 14, 15, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112, 114, 116, 118, 120, 122, 123, 125, 126, 128, 130, 132, 134, 136, 138, 142, 144, 145, 147, 148, 150, 152, 153, 155, 156, 158, 160, 161, 163, 164, 166, 168, 170, 172, 174, 176, 178, 180, 182, 184, 186, 188, 190, 192, 194, 196, 198, 200, 202, 204, 206, 208 | `2f1a82ae337c16b510d9decb2790eda55c2c8b9b54ee4c3fe808a2a05e39e002` |
| `thinkingwithtype_ellenlupton.pdf` | 175 | 0 | 0 | 0 | 175 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175 | `728e6d0ca3809d504f12f3302ef5303238a7324cf2824b303d64781d597dba7d` |

Les listes de pages « manquantes OCR/visuel » et les compteurs exhaustifs, identifiants Drive, méthodes et longueurs caractère/page sont dans [`docling-page-coverage.json`](docling-page-coverage.json). Les numéros sont les numéros PDF (position physique), pas des folios imprimés. Aucune pagination absente n’a été inventée.
