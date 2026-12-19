# Journal d’extraction et revue — MIRACraft

## Corpus et traçabilité

- 13 enregistrements PDF Drive, 12 fichiers binaires distincts après comparaison SHA-256 des deux enregistrements Albers identiques.
- Docling a terminé le passage natif sur les 12 PDFs uniques, totalisant 1 570 pages PDFium; 12/12 fichiers ont une comptabilisation Docling complète, aucun échec d’extraction.
- Chaque page extraite dans le fichier de travail local porte ID source, nom, empreinte SHA-256, numéro PDF, méthode et longueur de texte. Le texte brut est exclusivement sous `/tmp/miracraft-docling-native/pages.jsonl`; il contient du texte intégral de livres et ne doit pas être versionné ni partagé.
- Le rapport de dépôt [`docling-page-coverage.json`](docling-page-coverage.json) conserve métadonnées et couverture détaillée par page, sans extraits de texte. Le résumé est [`docling-native-coverage.md`](docling-native-coverage.md).

## Résultats de la passe native Docling

- 1 134 pages avec au moins un caractère texte natif.
- 1 070 pages atteignent le seuil de 40 caractères; cela ne prouve ni précision sémantique ni complétude.
- 64 pages contiennent moins de 40 caractères; 436 pages n’ont pas de texte natif détecté.
- 500 pages demeurent donc à contrôler visuellement et/ou par OCR; les numéros PDF exacts sont dans le rapport détaillé.
- Exemples de couverture nulle : Müller-Brockmann, 162/162 pages; Thinking with Type, 175/175 pages. L’absence du texte natif ne signifie pas que les pages ne contiennent pas de texte lisible.

## Test d’exécution OCR

Dépendances utilisées : `docling-slim==2.159.0`, `docling-parse==7.29.1`, `rapidocr==3.4.2`, `onnxruntime==1.23.2`, `opencv-python-headless==5.1.0.95`. RapidOCR a d’abord échoué faute de `libGL.so.1` avec OpenCV non headless; l’image headless a résolu l’import. Le constructeur RapidOCR essayait également de télécharger une police de visualisation hors de l’accès réseau; l’extracteur pointe maintenant vers une police locale quand elle est disponible.

Échantillon de test à échelle 1.0 : PDF pp. 1–2 de deux sources scannées. Müller-Brockmann : OCR texte retenu sur 2/2 pages, confiances moyennes moteur 0,9768 et 0,9800. Thinking with Type : 2/2, 0,9117 et 0,9010. Alice, pp. 4 et 10, avait déjà du texte natif; OCR a été exécuté, mais le natif plus long a été retenu. Confiance moteur n’est pas une validation humaine. Ce test ne permet pas de déclarer le corpus OCR complet ou exact.

Une passe OCR corpus complet à échelle 1.0 a été lancée sur les pages de moins de 40 caractères. Au moment de ce journal, elle est en cours; ses résultats non terminés restent sous `/tmp/miracraft-docling-full-ocr/` et ne sont pas fusionnés dans le rapport natif. Ce statut doit être actualisé après fin du processus `OCR complet des pages à faible couverture`. OCR lent, pages complexes, images décoratives et tableaux peuvent rester incomplets; relire visuellement les pages à enjeu.

## Règles candidates

16 fiches synthétisent des passages référencés du corpus et sont toutes marquées `candidate`, `reviewed_by_owner: false`; aucun contenu n’est approuvé. Les localisateurs sont en numéros PDF, avec folios imprimés distingués seulement lorsqu’ils ont été vérifiés. Les recommandations de sources secondaires restent identifiées comme telles. Les exceptions et essais proposés sont conservés pour revue. Il faut valider chaque citation et chaque formulation contre la page rendue avant toute approbation.

## Contrôles exécutés

- `py_compile` sur tous les scripts Python de la base : réussi.
- `pip check` dans l’environnement Docling/OCR : aucun conflit détecté.
- `validate_sources.py` : 13 sources valides, IDs uniques; 16 fiches valides et références connues; candidates uniquement.
- Aucun embedding, vecteur, index de similarité ou écriture Supabase lancé.
