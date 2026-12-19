# Journal d’extraction et revue — MIRACraft

## Corpus et traçabilité

- 13 enregistrements PDF Drive, 12 fichiers binaires distincts après comparaison SHA-256 des deux enregistrements Albers identiques.
- Docling a terminé le passage natif sur les 12 PDFs uniques, soit 1 570 pages PDFium; 12/12 ont une comptabilisation complète, sans échec d’extraction.
- RapidOCR/PDFium a ensuite tenté les 500 pages ayant moins de 40 caractères natifs. Le lot est terminé; aucune page admissible ne reste en attente OCR.
- Les JSONL page-par-page contiennent le texte intégral des livres et restent uniquement sous `/tmp/miracraft-docling-complete/pages.jsonl`. Ils ne sont pas versionnés ni publiés.
- [`docling-page-coverage.json`](docling-page-coverage.json) fournit les ID source, empreintes SHA-256, numéros de page PDF, méthodes, comptes de caractères et confiances OCR, sans contenu textuel.

## Résultats du passage OCR complet

- 1 134 pages avaient du texte natif. Après OCR, 1 469 pages dépassent le seuil technique de 40 caractères; 85 restent sparse (<40) et 16 n’ont aucun texte détecté.
- Parmi les 500 pages traitées par OCR : le texte OCR a été retenu comme texte final sur 443 pages; sur 41, le texte natif a été conservé après la vérification OCR; sur 16, l’OCR n’a retourné aucun texte. Aucune de ces catégories n’est une mesure de justesse sémantique.
- 55 pages ont une confiance moyenne RapidOCR inférieure à 0,8. Les listes exactes figurent dans le rapport JSON.
- 140 pages sont signalées pour revue visuelle en raison d’un texte sparse ou absent, ou d’une faible confiance. En outre, tout passage cité par une fiche doit être vérifié visuellement avant approbation, même si le seuil et la confiance semblent bons.
- Deux scans entièrement sans couche texte ont maintenant produit de l’OCR sur toutes leurs pages : Müller-Brockmann, 162/162 tentées (aucune page sans texte OCR; 2 sparse), et Thinking with Type, 175/175 tentées (2 sans texte; 9 sparse). Les chiffres de caractères ne garantissent pas que chaque ligne soit correctement lue.
- Autres cas nécessitant attention : résumé Albers, 70 pages OCR tentées, 28 avec texte OCR retenu, 13 sans résultat et 57 sparse; étude Liu Mu, 13 tentées, 8 avec OCR retenu, 1 sans résultat et 9 sparse. Les copies Albers ont une provenance/droits non vérifiés et restent exclues de toute dérivation de règles.

## Limites d’interprétation

Le seuil 40 caractères sert à repérer les pages à faible signal, pas à certifier une extraction complète. RapidOCR peut confondre lettres/chiffres, perdre accents, colonnes, tableau, légende, texte stylisé et ordre spatial. La confiance est calculée par le moteur et n’est pas un taux de précision validé par une personne. Les 140 pages signalées sont à inspecter sur l’image; une revue humaine des pages de preuve utilisées dans les fiches est nécessaire avant leur approbation. Aucun PDF brut ni texte intégral n’est livré dans Git.

## Fiches candidates

16 fiches restent `candidate`, `reviewed_by_owner: false`; elles comportent localisateurs PDF, portée, exceptions et vérifications proposées. Le traitement OCR complet permet maintenant de vérifier les localisateurs de sources scannées, mais chaque énoncé doit encore être comparé à l’image avant toute approbation. Les recommandations de sources secondaires restent identifiées comme telles. Les métadonnées bibliographiques et droits de plusieurs fichiers restent à confirmer.

## Contrôles et gouvernance

- `validate_sources.py` : 13 sources valides, IDs uniques; 16 fiches valides et références connues; candidates uniquement.
- `py_compile` sur les scripts : réussi; `pip check` : aucun conflit.
- `merge_ocr_reports.py` fusionne des JSONL privés en un rapport de métadonnées; il vérifie l’empreinte et l’exhaustivité page par page et n’écrit jamais le texte source au rapport.
- `export_jsonl.py` ne prend que les fiches explicitement approuvées. Aucun embedding, vecteur ou index Supabase n’a été créé.
