# Couverture Docling + RapidOCR du corpus MIRACraft

Passe native + OCR terminée sur **12 PDF uniques** et **1570 pages**. Le rapport ne contient aucun texte source.

## Synthèse

| Mesure | Résultat |
|---|---:|
| Pages avec texte natif | 1134 |
| Pages ≥ 40 caractères après OCR (seuil indicatif) | 1469 |
| Pages au texte sparse après OCR (<40 caractères) | 85 |
| Pages sans texte détecté après OCR | 16 |
| Pages OCR tentées | 500 |
| Pages où le texte OCR a été retenu | 443 |
| OCR vérifié mais texte natif conservé | 41 |
| OCR sans texte retourné | 16 |
| Pages nécessitant encore un examen visuel | 140 |

Le seuil de 40 caractères est un indicateur technique, pas une validation de qualité. L’OCR peut mal lire ou omettre tableaux, légendes, texte décoratif, accents et relations spatiales. Les scores RapidOCR ne sont pas des taux d’exactitude. Les pages sparse, vides, à faible confiance et les passages utilisés dans les fiches doivent être relus sur l’image avant approbation. Les numéros sont des numéros PDF (position physique), pas des folios imprimés.

## Détail par source

| PDF | Pages | Texte natif | ≥40 après OCR | Sparse | Sans texte | OCR tenté | OCR vide | Revue visuelle | SHA-256 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `26afffiche_et_composante.pdf` | 3 | 3 | 3 | 0 | 0 | 2 | 0 | 0 | `74e3ea0d0f4aecc302593426c82b1c6dcf536ca561a1662caea2e52dd74c8e49` |
| `L'interaction des couleurs.pdf` | 262 | 229 | 262 | 0 | 0 | 33 | 0 | 0 | `81acc566113537c03381447101299ee89428248ee0faffb6a56c503ac0a9caa7` |
| `Mueller-Brockmann_Josef_Grid_Systems_in_Graphic_Design_Raster_Systeme_fuer_die_Visuele_Gestaltung_English_German_no_OCR.pdf` | 162 | 0 | 160 | 2 | 0 | 162 | 0 | 3 | `cf49bbbb18ec9a1928d32530e9676b16c34d696394579b177ab38dbadc368534` |
| `Ogilvy on Advertising.pdf` | 240 | 211 | 240 | 0 | 0 | 31 | 0 | 0 | `e5fea623538e33041b5398cf74b9d6c0b94ab679477ed04d4264f1abfa4533d0` |
| `Réussir-vos-compositions-visuelles.pdf` | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 0 | `7a2bfe4e94bfbe2e856ddf0ac78c150d2c42e821ed3e46c63a27a3d4e474ec27` |
| `Universal Principles of Design, Revised and Updated.pdf` | 271 | 270 | 270 | 1 | 0 | 2 | 0 | 1 | `ebe0ee10f337070709e546243ccb79060c8123f8dd42545b0ae23bc99890786f` |
| `alice-intro-design.pdf` | 42 | 42 | 35 | 7 | 0 | 9 | 0 | 7 | `e4a0fbba48b840c098be658b30f221cae109d7f65b1a5c4fbf8e5b4e7b4ac76e` |
| `carto_vol1.pdf` | 141 | 141 | 141 | 0 | 0 | 1 | 0 | 0 | `50644b5d6fe1be99dea0b2a1d8296e2f1a67ff1aa696502a5beb5e9968cbcfd4` |
| `eH9xuDBuPju0PqpoQ8nFYDhJASw.pdf` | 18 | 16 | 18 | 0 | 0 | 2 | 0 | 0 | `be9d8ebe00e95bc1ff71dcceaa604c959f05d9f26fae2f3020af0ecfe75045c2` |
| `etude_Liu_Mu.pdf` | 38 | 32 | 28 | 9 | 1 | 13 | 1 | 11 | `24376dba57347eb686f66b0ff55876e05d1100e2d3d7ff45108335dec85d28e7` |
| `josef-albers-interaction-of-color-50th-anniversary-edition-2013-yale-university-press-libgen-li_compress.pdf` | 210 | 182 | 140 | 57 | 13 | 70 | 13 | 70 | `2f1a82ae337c16b510d9decb2790eda55c2c8b9b54ee4c3fe808a2a05e39e002` |
| `thinkingwithtype_ellenlupton.pdf` | 175 | 0 | 164 | 9 | 2 | 175 | 2 | 48 | `728e6d0ca3809d504f12f3302ef5303238a7324cf2824b303d64781d597dba7d` |

Les listes exhaustives de pages et méthodes par page sont dans [`docling-page-coverage.json`](docling-page-coverage.json). Les JSONL de texte intégral restent dans le stockage temporaire local et ne doivent pas être publiés.
