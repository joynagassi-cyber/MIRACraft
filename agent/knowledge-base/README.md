# Base de connaissances MIRACraft — principes candidats

Cette base rassemble des synthèses originales et vérifiables de sources utiles au produit Aurora/MIRACraft. Le corpus PDF du dossier Drive `MIRACraft`, dont le nouveau `alice-intro-design.pdf`, est inclus dans l’inventaire. Le titre de couverture de ce dernier est relevé; auteur, édition et droits restent à confirmer. La passe Docling native complète et l’OCR RapidOCR/PDFium des 500 pages sous le seuil natif sont terminés pour 12 PDF uniques. Le rapport marque encore les pages sparse, vides et à faible confiance pour une revue visuelle; ces statistiques ne garantissent pas l’exactitude de l’OCR. Le dossier local `google_drive/` est ignoré par Git : les PDF bruts ne sont pas versionnés.

## Contenu

- [`sources.json`](sources.json) : inventaire avec IDs Drive, noms exacts des fichiers, provenance et réserves de droits. Deux fichiers Albers de même nom/taille ont été comparés : mêmes octets SHA-256; ils sont comptés comme une seule source extraite et un doublon documentaire.
- [`extract_with_docling.py`](extract_with_docling.py) : extraction native Docling, OCR RapidOCR/PDFium facultatif, empreinte source, numéro PDF, méthode et compteurs par page.
- [`merge_ocr_reports.py`](merge_ocr_reports.py) : fusionne les JSONL privés de plusieurs lots et vérifie les empreintes ainsi que la couverture intégrale, sans écrire le texte extrait dans le rapport.
- [`docling-page-coverage.json`](docling-page-coverage.json) et [`docling-native-coverage.md`](docling-native-coverage.md) : rapport page-par-page fusionnant les résultats natifs et OCR, sans texte source; 500 pages sous le seuil natif ont été tentées, et le rapport identifie les pages qui nécessitent encore une revue visuelle.
- [`extraction-log.md`](extraction-log.md) : méthode, limites, vérifications et décisions d’inclusion.
- `rules/` : synthèses candidates avec localisateurs vérifiables, champ d’application, exceptions et contrôle proposé. Elles ne sont pas approuvées.

## Relancer l’extraction locale

```sh
python3 -m venv /tmp/miracraft-docling-venv
/tmp/miracraft-docling-venv/bin/pip install -r agent/knowledge-base/requirements-docling.txt -r agent/knowledge-base/requirements.txt
/tmp/miracraft-docling-venv/bin/python agent/knowledge-base/extract_with_docling.py google_drive --render-scale 1.0 --out-dir /tmp/miracraft-docling-reprise
```

`pages.jsonl` contient le texte source intégral; il reste dans `/tmp` et ne doit pas être copié dans Git ou diffusé. Le rapport suivi dans le dépôt ne contient pas le texte source. Le pipeline natif de Docling lit les couches texte disponibles et RapidOCR tente les pages ayant moins de 40 caractères. `covered_text` et les indicateurs de complétude signalent un texte détecté/une tentative, pas son exactitude. Les pages sans texte, fragments trop courts, faible confiance et contenu visuel restent à relire. Un OCR ou une extraction peut omettre des tableaux, légendes, texte décoratif et relations spatiales.

## Valider et exporter

```sh
python3 -m pip install -r agent/knowledge-base/requirements.txt
python3 agent/knowledge-base/validate_sources.py
python3 agent/knowledge-base/export_jsonl.py --output /tmp/miracraft-approved-rules.jsonl
```

L’export n’inclut que les cartes explicitement marquées `approved`. Il ne calcule pas d’embeddings; aucun embedding/vectorisation n’est autorisé avant revue et approbation explicites.

## Réserves permanentes

- Les PDF de livres et certaines copies ont une provenance/droits non vérifiés; ils restent exclus d’une indexation, et les textes bruts ne sont pas conservés dans le dépôt.
- Les résumés Bookey sont des sources secondaires; leurs propos ne sont pas attribués aux auteurs des livres primaires.
- Le corpus retrouvé comprend 13 enregistrements Drive de PDF, dont deux références Albers vérifiées comme doublon binaire, soit 12 fichiers PDF uniques après déduplication.
- La référence produit active est le cadrage maître Aurora v0.2; les documents de recherche Drive sont des contextes/recommandations, pas des décisions ni des règles universelles. Voir [`drive-context.md`](drive-context.md).
- Toutes les fiches actuelles sont candidates; leur présence dans le dépôt ne signifie ni validation juridique ni approbation produit.
