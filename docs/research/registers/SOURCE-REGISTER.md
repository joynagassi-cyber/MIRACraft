# MIRACraft — Registre des sources primaires

**Document :** `RND-SRC`  
**Version :** 0.1  
**Statut :** Registre vivant — mis à jour à chaque étude  
**Date de consultation :** 2026-12-12 (sauf mention contraire)  
**Type :** Registre de traçabilité documentaire

## 1. Règle d'usage

Toute affirmation **[FAIT]** d'une étude renvoie à un identifiant `SRC-xxx` de ce registre. Un
enregistrement indique : la référence exacte, la version ou l'édition, l'état vérifié, ce qu'elle
sert à établir, et sa **limite d'application**. Les sources produit sont datées et périssables ;
les normes sont stables mais changeantes en révision.

Ne sont enregistrées ici que les sources effectivement consultées et utilisées dans une étude.
Une source citée de seconde main est signalée comme telle.

## 2. Normes et spécifications — exigences et modélisation

| ID | Référence | Version / état vérifié | Sert à établir | Limite |
|---|---|---|---|---|
| SRC-001 | ISO/IEC/IEEE 29148:2018 — *Systems and software engineering — Life cycle processes — Requirements engineering* | Édition 2 (2018-11), publiée, confirmée en 2024 ; étape 90.92 « to be revised » depuis le 2026-02-16 ; DIS de remplacement (ISO/IEC/IEEE DIS 29148, réf. 94091) en développement | Contenu attendu d'une spécification d'exigences, caractéristiques d'une exigence bien formée, traçabilité | Norme payante, non reproduite ici ; on s'appuie sur son résumé officiel et sur la littérature qui la cite. Ne certifie aucune conformité. |
| SRC-002 | INCOSE — *Guide to Writing Requirements* (GtWR) | INCOSE-TP-2010-006-04, Rev 4, 1er juillet 2023 : 15 caractéristiques, 42 règles, 49 attributs | Règles opérationnelles de rédaction et de revue d'exigences ; distinction besoin / exigence | Guide de pratique d'ingénierie système, pas une norme ISO. Orienté systèmes critiques ; à alléger pour un produit web. |
| SRC-003 | Mavin, Wilkinson, Harwood, Novak — *Easy Approach to Requirements Syntax (EARS)* | IEEE 17th International Requirements Engineering Conference (RE'09), 2009, DOI 10.1109/RE.2009.9 | Cinq patrons de phrase d'exigence (ubiquitaire, WHEN, WHILE, WHERE, IF/THEN), ordre temporel des clauses | Adapté aux exigences conditionnelles ; mal adapté à plus de trois préconditions, aux formules mathématiques et aux contraintes purement architecturales |
| SRC-004 | OMG — *Semantics of Business Vocabulary and Business Rules* (SBVR) | Version 1.5, formal/19-10-02, octobre 2019 ; annexe H *RuleSpeak* | Sémantique des vocabularies métier et des règles ; structuration opérationnelle vs structurelle | Spécification lourde, interprétable en logique des prédicats ; l'analyse linguistique est hors de son périmètre |
| SRC-005 | OMG — *Decision Model and Notation* (DMN) | Version 1.6, formal/25-12-02, publication du correctif de spécification git `v1.6` publiée le 2026-02-17 ; 1.5 adoptée en août 2024 | Modélisation des décisions : DRG/DRD, tables de décision, langage FEEL | Conçu pour l'automatisation métier ; n'est pas un format d'interface ni de prototype |
| SRC-006 | OMG — *Systems Modeling Language* (SysML) | Version 2.0, adoptée en septembre 2025 ; spécification langage formal/26-03-02 ; schéma JSON de la syntaxe abstraite publié (ptc/25-04-32) | Existence d'un métamodèle d'exigences normalisé et d'une représentation JSON machine-lisible | Ingénierie système ; surdimensionné comme format natif produit. Utile comme référence de rigueur et d'échange. |
| SRC-007 | OMG — *Requirements Interchange Format* (ReqIF) | Version 1.2, formal/2016-07-01, juillet 2016 ; XML Schema dtc/2011-04-05 | Échange inter-outils d'exigences : `SpecObject`, `SpecRelation`, attributs typés, arborescences `Specification` | XML, industrie de l'ingénierie ; aucune adoption constatée dans les outils de design produit |
| SRC-008 | W3C — *State Chart XML (SCXML)* | Recommendation du 1er septembre 2015 | Sémantique des machines à états hiérarchiques pour décrire des comportements d'interface | Ancienne mais stable ; peu d'implémentations maintenues côté navigateur |
| SRC-009 | ISO/IEC 25010:2023 | Édition 2, publiée | Grille de caractéristiques de qualité produit pour dériver des exigences non fonctionnelles mesurables | Grille, pas un score ; aucun seuil universel |
| SRC-010 | ISO 9241-210:2019 | Édition 2, confirmée en 2025 | Processus de conception centrée sur l'humain | Ne remplace pas les tests utilisateurs réels |

## 3. Normes et spécifications — données, identifiants, échange

| ID | Référence | Version / état vérifié | Sert à établir | Limite |
|---|---|---|---|---|
| SRC-011 | ISO/IEC 39075:2024 — *GQL* | Édition 1, publiée le 2024-04-12 ; étape 90.92 « to be revised » ; Cor 1:2026 publié | Langage standard de définition et d'interrogation des property graphs | Peu de moteurs l'implémentent encore ; aucun serveur PostgreSQL ne l'expose aujourd'hui |
| SRC-012 | ISO/IEC 9075-16:2023 — *SQL/PGQ* | Édition 1, publiée le 2023-06-01 ; étape 90.92 ; Cor 1:2026 | Interrogation de property graphs via SQL (`GRAPH_TABLE … MATCH`) | Voir SRC-013 : non disponible dans PostgreSQL 18 ni 19 |
| SRC-013 | PostgreSQL Global Development Group — notes de version et documentation | PostgreSQL 18 publié le 2025-09-25 (18.4 courant, support jusqu'au 2030-11-14) ; PostgreSQL 19 planifié ; le patch SQL/PGQ a été retiré (revert) de la branche 19 en septembre 2026 | Établir que Supabase (PostgreSQL managé) **ne fournit pas** SQL/PGQ aujourd'hui ; le parcours de graphe doit être applicatif ou externalisé | Source secondaire agrégée pour la date de revert ; à reconfirmer sur les notes de version officielles avant toute décision d'implémentation |
| SRC-014 | IETF — RFC 9562, *Universally Unique IDentifiers (UUIDs)* | Mai 2024 ; obsolète RFC 4122 | UUIDv7 : préfixe temporel 48 bits + aléa, ordonnabilité | Ordre intra-milliseconde dépend du générateur ; pas d'ordre global entre processus |
| SRC-015 | SemVer 2.0.0 — *Semantic Versioning* | 2.0.0, spécification publique | Règles de version MAJOR.MINOR.PATCH ; immuabilité d'une version publiée ; pré-release et build metadata | Suppose une API publique déclarée ; ne dit rien de la compatibilité sémantique d'un contenu éditorial |
| SRC-016 | JSON Schema — Draft 2020-12 | Spécification publiée | Validation structurelle des contrats JSON | Ne valide pas les règles métier |
| SRC-017 | Design Tokens Community Group — *Format Module 2025.10* | Rapport de groupe, 28 octobre 2025 | Format d'échange JSON des tokens de design | Pas sur le Standards Track W3C ; ne définit pas le modèle de composants |
| SRC-018 | Confiance dans la reproductibilité — empreintes du dossier v0.1 | SHA-256 calculés le 2026-12-12 sur les 9 fichiers livrés | Prouver que l'archive de recherche n'a pas été altérée lors de son intégration | Empreintes internes au dépôt, pas une preuve d'authenticité externe |

## 4. Benchmarks produit

| ID | Référence | Version / état vérifié | Sert à établir | Limite |
|---|---|---|---|---|
| SRC-020 | Anthropic — annonce *Claude Design*, 17 avril 2026 | Consultée le 2026-12-12 | Canevas + conversation + édition directe + application d'un design system | Communication éditeur ; capacités à vérifier en usage |
| SRC-021 | Anthropic — aide *Commencer avec Claude Design* | Consultée le 2026-12-12 ; fermeture annoncée de l'expérience autonome `claude.ai/design` le 2026-12-14 | Évolution rapide de l'offre : une capacité peut disparaître en semaines | Documentation d'aide, susceptible de changer sans préavis |
| SRC-022 | Google — annonces Stitch, 18 mars 2026 et 19 mai 2026 | Consultées via le dossier v0.1 | Canvas de design natif IA, collaboration temps réel avec l'agent, export | Communication marketing ; échantillon de fonctionnalités non testées en usage |
| SRC-023 | Figma — page produits et journal de versions | Journal au 10 décembre 2026 (agent Figma, MCP, variables de motion) | Profondeur d'un environnement professionnel : composants, prototypes, handoff, agents | Journal de versions, pas mesure de qualité ; périmètre dépendant des plans |

## 5. Implémentations et briques techniques (vérifiées le 2026-12-12)

Les versions et licences ci-dessous ont été lues sur l'API du registre npm ou de GitHub le
2026-12-12. Elles doivent être **revérifiées au verrouillage de dépendance** : une version courante
n'est pas une version retenue.

| ID | Projet | Version / licence observée | Usage étudié | Limite |
|---|---|---|---|---|
| SRC-030 | Penpot | dépôt `penpot/penpot`, MPL-2.0, dernier push 2026-12-11 | Architecture de référence d'un outil de design open source : SPA ClojureScript/React, backend Clojure, PostgreSQL | MPL-2.0 : contamination des fichiers modifiés, pas du produit appelant ; aucune décision d'intégration |
| SRC-031 | Fabric.js | npm `fabric` 7.4.0, MIT | Interaction canvas (sélection, transformations) | Ne structure pas le document ; licences natives à auditer |
| SRC-032 | Yjs | npm `yjs` 13.6.33, MIT | CRDT JSON-like pour édition concurrente | Contrainte : le CRDT devient le modèle de mutation ; migration de schéma non native |
| SRC-033 | Automerge | npm `@automerge/automerge` 3.5.0, MIT | CRDT document avec historique complet | Taille de document et coût mémoire à mesurer |
| SRC-034 | Loro | npm `loro-crdt` 1.20.0, MIT | CRDT avec versionnement temporel (rich text, move) | Écosystème plus jeune ; à éprouver |
| SRC-035 | rrweb | npm `rrweb` 2.4.0, MIT | Enregistrement et rejeu d'interactions DOM pour tests utilisateurs | Confidentialité : capture potentielle de contenu sensible |
| SRC-036 | XState | npm `xstate` 5.33.5, MIT | Machines à états et statecharts exécutables | Bibliothèque d'exécution, pas modèle d'auteur pour non-technicien |
| SRC-037 | Cucumber Gherkin | npm `@cucumber/gherkin` 43.1.0, MIT | Syntaxe Given/When/Then et son parseur | Syntaxe de test, pas une spécification complète (pas de couverture des règles métier) |
| SRC-038 | Style Dictionary | npm `style-dictionary` 5.8.0, Apache-2.0 | Transformation de tokens vers plateformes (CSS, iOS, Android) | Étape de build, pas de gestion de versions métier |
| SRC-039 | Storybook | npm `storybook` 11.0.5, MIT | Atelier de composants isolés et de documentation vivante | Nécessite un rendu de composants réel |
| SRC-040 | JSON Logic | npm `json-logic-js` 2.0.5, MIT | Représentation JSON de règles logiques exécutables | Expressivité limitée ; pas de quantification ni de typage |
| SRC-041 | Excalidraw | dépôt `excalidraw/excalidraw`, MIT, push 2026-12-12 | Esquisse et wireframe basse fidélité collaborative | Fichier de scène propre ; pas un modèle de produit |
| SRC-042 | tldraw | dépôt `tldraw/tldraw`, MIT déclaré via licence spécifique (`SEE LICENSE IN LICENSE.md`), push 2026-12-12 | Canvas infini React comme base d'édition | **Licence à lire avant tout usage** : conditions de watermark et d'usage commercial |
| SRC-043 | GrapesJS | npm `grapesjs` 0.23.9, BSD-3-Clause | Éditeur HTML par blocs | Produit du HTML comme artefact, pas un modèle natif typé |
| SRC-044 | Sketch file format | spécification publique, ZIP + JSON Schema (Draft 7), versionnée indépendamment de l'application | Preuve qu'un format de design propriétaire peut être documenté et validé par schéma | Aucun droit d'usage de la marque ; format non ouvert à l'écriture de tous les objets |

| SRC-055 | Outils d'export et de contrôle — `satori` 0.64.3 (MPL-2.0), `@resvg/resvg-js` 2.6.2 (MPL-2.0), `@playwright/test` 1.66.0 (Apache-2.0), `axe-core` 4.14.1 (MPL-2.0) | Vérifié sur l'API npm le 2026-12-12 | Génération d'images/PDF hors navigateur ; tests d'accessibilité automatisés en navigateur réel | Licence MPL-2.0 : obligations sur les fichiers modifiés. Aucune intégration décidée. `axe-core` ne détecte qu'une partie des problèmes d'accessibilité : jamais une preuve de conformité |
| SRC-056 | `@sketch-hq/sketch-file-format` 6.5.0, MIT ; `@figma/plugin-typings` 1.143.0, MIT | API npm, 2026-12-12 | Interopérabilité possible avec les formats/API de Sketch et Figma | Les typings ne donnent pas un accès complet au format ; import/export à évaluer par POC |
| SRC-057 | `svgson` 5.3.1, MIT ; `html-to-image` 1.11.13, MIT ; `dom-to-image-more` 3.11.0, MIT | API npm, 2026-12-12 | Lecture de SVG et capture DOM vers image | Rastérisation par navigateur : fidélité variable, polices et effets à vérifier |

| SRC-058 | WHATWG/MDN — élément `<iframe>`, attribut `sandbox` | Documentation consultée le 2026-12-12 | Contexte opaque par défaut ; `allow-scripts` ; `allow-same-origin` fortement déconseillé avec `allow-scripts` sur même origine ; servir le contenu sandboxé depuis une origine distincte | Documentation de plateforme, pas une norme ; le comportement précis relève du standard HTML vivant |
| SRC-059 | `quickjs-emscripten` 0.32.0, MIT | API npm, 2026-12-12 | Moteur JavaScript en WebAssembly, exécutable dans un Worker, pour une sandbox bornée | Moteur ES2023 partiel ; pas de DOM ni de réseau ; coût d'instanciation WASM à mesurer |
| SRC-060 | `comlink` 4.4.2, Apache-2.0 ; `web-tree-sitter` 0.27.2, MIT | API npm, 2026-12-12 | Communication Worker/parent typée ; analyse syntaxique de code si nécessaire | Dépendances à maintenir ; non décidées |

| SRC-061 | W3C — *Scalable Vector Graphics (SVG) 2* | Candidate Recommendation Snapshot du 6 octobre 2026 (CR-SVG2-20261006) ; passage en Recommendation attendu au plus tôt le 1er décembre 2026 ; trois fonctionnalités « at risk » déclarées | Format vectoriel du document Graphic, du rendu et de l'export | **N'est pas encore une Recommendation** : un SVG 2 n'est pas interopérable à 100 % aujourd'hui. Le document Graphic doit rester un modèle propriétaire, SVG n'étant qu'une projection |
| SRC-062 | ISO — PDF/A (ISO 19005) et PDF/X (ISO 15930) | PDF/A-1 2005, A-2 2011, A-3 2012, A-4 2020 ; PDF/X-4 (ISO 15930-7:2010), PDF/X-6 (ISO 15930-9:2020) | Conformité d'export : archivage (PDF/A) et échange prépresse (PDF/X) | Une **déclaration** de conformité n'est pas une **vérification** : elle exige un validateur (veraPDF, preflight). Normes payantes, non reproduites |
| SRC-063 | Microsoft / Google — OpenType, tables COLR/CPAL et SVG | OpenType 1.9 (2021) pour COLRv1 ; support navigateur inégal : COLRv1 supporté par Chromium et Firefox, **non supporté par Safari** (état septembre 2026) ; SVG-in-OpenType non implémenté par Chromium | Polices couleur, dégradés typographiques, variation de couleur | Ne pas concevoir un logo ou une illustration dépendant de COLRv1 sans solution de repli. Vérifier le support au moment de la décision |
| SRC-064 | W3C — *CSS Color Module Level 4* | Spécification W3C (dernière version publiée consultée indirectement ; accès direct au site W3C indisponible depuis l'environnement le 2026-12-12) | Espaces colorimétriques, `oklch`, gestion des couleurs à l'écran | Spécification en évolution ; la vérification directe reste à refaire depuis un poste ayant accès à w3.org |
| SRC-066 | SIL — SIL Open Font License 1.1 et FAQ officielle | OFL 1.1 ; FAQ mise à jour le 9 novembre 2026 ; autorise l'incorporation dans les documents, l'usage en `@font-face`, la conversion WOFF/WOFF2 ; les noms réservés n'interdisent pas la conversion de format non modifiante ; l'OFL ne contamine pas le document produit | Licences des polices, incorporation à l'export | L'OFL n'est qu'un cas : les licences commerciales restent à vérifier une par une. Ne jamais présenter une licence comme permissive sans l'avoir lue |
| SRC-067 | W3C — *WOFF File Format 2.0* ; Microsoft — OpenType 1.9.1 (`gvar`, `fvar`, `avar`, COLR) | WOFF2 Recommendation du 8 août 2024 ; support des polices variables ; Brotli après pré-traitement `glyf`/`loca` ; OpenType 1.9.1 consulté via Microsoft Learn | Transport de polices, polices variables | WOFF2 est un format de transport, pas d'édition : ne jamais l'utiliser comme format de travail |
| SRC-068 | W3C — *Compositing and Blending Level 1* | Spécification W3C : alpha simple (Porter-Duff `source-over`), `mix-blend-mode`, isolation de groupe, contextes d'empilement, masques | Modèle de composition graphique, contrat de rendu écran/PDF | Ce qui est normalisé pour le web ne l'est pas pour l'impression : la surimpression et les tons directs n'existent pas côté navigateur |
| SRC-069 | API npm — lot « rendu graphique » | Relevé le 2026-12-12 : `paper.js` 0.17.0 MIT ; `@svgdotjs/svg.js` 3.2.9 MIT ; `konva` 10.14.0 MIT ; `satori` 0.64.3 MPL-2.0 ; `@resvg/resvg-js` 2.6.2 MPL-2.0 ; `pdf-lib` 1.17.1 MIT ; `@react-pdf/renderer` 4.9.2 MIT ; `pdfjs-dist` 6.5.438 Apache-2.0 ; `fontkit` 3.0.0 MIT ; `opentype.js` 2.0.2 MIT ; `harfbuzzjs` 1.6.4 MIT ; `subset-font` 2.10.0 BSD-3-Clause ; `svgson` 5.3.1 MIT ; `fast-xml-parser` 5.12.1 MIT ; `culori` 4.0.2 MIT ; `colorjs.io` 0.7.1 MIT ; `chroma-js` 3.3.0 BSD-3-Clause AND Apache-2.0 ; `apca-w3` 0.1.9 « Limited W3 License » | Inventaire des briques du Graphic Studio | Licences lues dans les métadonnées npm, **pas** dans les fichiers LICENSE. Versions périssables : re-vérifier avant décision |
| SRC-070 | Academy Software Foundation / Pixar — *OpenTimelineIO* (OTIO) | 0.18.1 (9 novembre 2025, dernier release à octobre 2026) ; Apache-2.0 ; format d'échange éditorial JSON (`.otio`, `.otiod`, `.otioz`) ; créé chez Pixar, hébergé par l'ASWF depuis 2019, **pré-1.0**, stade *Incubating* ; adaptateurs déplacés hors du cœur depuis 0.17 ; pas de champ standard pour les niveaux audio ; round-trip FCPXML sans transitions ni effets | Interopérabilité des timelines, modèle de séquence/plan | Pré-1.0 et support inégal hors Resolve/Nuke : utilisable comme format d'échange, **pas** comme modèle interne |
| SRC-071 | API npm — lot « animation » | Relevé le 2026-12-12 : `lottie-web` 5.13.0 MIT ; `@rive-app/canvas` 2.59.0 MIT ; `remotion` 4.0.549 « SEE LICENSE IN LICENSE.md » ; `three` 0.187.0 MIT ; `pixi.js` 8.23.0 MIT ; `gsap` 3.15.1 **licence « standard no charge »** (non open source) ; `@theatre/core` 0.7.2 Apache-2.0 ; `animejs` 5.0.1 MIT ; `motion` 15.0.2 MIT ; `@remotion/renderer` 4.0.549 | Inventaire des briques d'animation | GSAP et Remotion ont des licences non permissives ou conditionnelles : ne pas les traiter comme MIT |
| SRC-072 | SMPTE — *ST 12-1:2014 Time and Control Code* (analyse technique) | Cadences 24000/1001, 30000/1001, 60000/1001 (ITU-R BT.709-6 §5.5) ; le timecode NDF dérive de **3,6 s/h** ; le drop-frame supprime les numéros 00 et 01 au début de chaque minute sauf multiples de 10, ramenant la dérive à ~86 ms/jour ; `;` = drop-frame, `:` = non-drop ; pas de drop-frame pour 24, 25, 23,98 | Modèle temporel (`RND-AN-06`), affichage timecode | Norme payante ; l'analyse provient de sources techniques secondaires, à re-vérifier contre le texte SMPTE avant toute implémentation |
| SRC-073 | W3C — *Web Animations* (niveaux 1 et 2) et MDN `KeyframeEffect` | Modèle de timing **sans état** et **hiérarchique** : chaque nœud dérive son temps de son parent ; indépendant de la cadence d'échantillonnage ; `delay`, `duration`, `iterations`, `direction`, `fill`, `iterationStart`, `composite` (`replace`/`add`/`accumulate`) | Modèle de composition temporelle (`RND-AN-06`) | Spécification web : décrit un comportement navigateur, pas un format d'échange ; ne couvre pas le temps source ni l'éditorial |
| SRC-074 | Documentation de production anime — *Sakuga Wiki* (Genga), *Otsu Animation* (pipeline en studio réel ; pipeline japonais vs occidental) | Étapes nommées : layout (レイアウト), seisaku, enshutsu (演出), sakkan (作監), sō sakkan (総作監), genga (原画), nigen (第二原画), dōga (動画), dōga kensa (動画検査), shiage (仕上げ), henshū (編集) ; voix enregistrées **après** l'animation (アフレコ) ; travail découpé **par plan**, pas par personnage ; sous-traitance en *gross* ; artefacts warifuri hyō et cut bag | Modèle de production sérielle (`RND-AN-10`) | Sources communautaires et blogs de studio, **pas de documentation d'éditeur** ; terminologie variable selon les studios. À compléter par des entretiens avant toute décision |
| SRC-075 | Lockfile du dépôt `package-lock.json` — relevé local au 2026-12-14 | 1 408 paquets (1 180 production, 228 développement) ; licence lue dans le champ `license` du lockfile | Licence la plus fréquente MIT (1 060 en prod) ; aucune MPL-2.0 en production ; 1 paquet de production sans licence déclarée (`khroma` 2.1.0) | Un champ `license` du lockfile reste une métadonnée : ne remplace pas la lecture du texte (SRC-076) |
| SRC-076 | Textes de licence lus dans les archives npm (tarballs) et dépôts GitHub — 2026-12-14 | GSAP 3.15.1 : « Standard 'no charge' license », aucun fichier de licence dans le tarball ni sur GitHub | Remotion 4.0.549 : `LICENSE.md` à deux paliers (gratuit ≤ 3 salariés / associatif / évaluation ; licence payante au-delà ; vente de dérivé interdite) | tldraw 5.7.0 : `LICENSE.md` « tldraw license » avec conditions de watermark | Non open source dans les trois cas ; lecture textuelle, hors avis juridique |
| SRC-077 | API npm — relevé des briques de timeline et de leurs dates de publication, 2026-12-14 | `motion` 15.0.2 MIT (2026-12-08), `animejs` 5.0.1 MIT (2026-12-08), `@theatre/core` 0.7.2 Apache-2.0 (2024-05-19), `@theatre/studio` 0.7.2 AGPL-3.0-only (2024-05-19) | `@theatre/core` : ~31 mois sans publication ; l'éditeur est AGPL | Métadonnées du registre npm, pas les fichiers LICENSE (sauf GSAP → SRC-076) |
| SRC-078 | API npm et PyPI — briques de composition et de flux de texte, relevé 2026-12-14 | `harfbuzzjs` 1.6.4 MIT ; `linebreak` 2.2.0 MIT ; `hypher` 0.2.5 BSD-3-Clause ; `pagedjs` 0.4.3 MIT (stable 2023-07-06, bêta 2024-10-04) ; `@vivliostyle/core` 2.47.2 AGPL-3.0 ; `@myriaddreamin/typst.ts` 0.7.0 Apache-2.0 (0.8.0-rc4, 2026-11-09) ; `@react-pdf/renderer` 4.9.2 MIT (2026-11-26) ; `weasyprint` 70.0 BSD ; `puppeteer` 26.1.0 Apache-2.0 ; `pdf-lib` 1.17.1 MIT | `pagedjs` gelé en stable depuis 2023 ; `@vivliostyle/core` AGPL ; `typst.ts` actif ; `@react-pdf/renderer` actif | Métadonnées npm/PyPI ; seule la licence de GSAP a été lue dans le texte (SRC-076) |
| SRC-079 | Documentation veraPDF et sources publiques sur le préflight PDF/X, 2026-12-14 | veraPDF : licence double GPLv3+ / MPLv2+, Java ; couvre PDF/A-1 à 4, PDF/UA-1/2, WTPDF 1.0 ; **aucun profil PDF/X** (docs.verapdf.org, issues publiques mpdf/clostaunau) | Les validateurs PDF/X (`callas pdfToolbox`, `Acrobat Preflight`, `Enfocus PitStop`) sont commerciaux | Documentation et issues publiques, aucune installation testée |
| SRC-065 | Canva — Help Center, Brand Kit ; annonce Magic Studio | Consulté le 2026-12-12 : Brand Kit (logos, couleurs, polices, brand voice), Brand Templates, permissions IA, Brand Kits personnels | Modèle de référence grand public : ressources de marque réutilisables + gabarits + contexte de marque dans la génération | Documentation d'aide d'un produit commercial ; ne décrit pas le modèle de données interne |

## 6. Sources de pratique professionnelle

| ID | Référence | État | Sert à établir | Limite |
|---|---|---|---|---|
| SRC-050 | Alistair Cockburn, *Writing Effective Use Cases* | Addison-Wesley, 2000 ; modèle « fully dressed » ; brouillon pré-publication consulté | Structure d'un cas d'usage : acteur, portée, niveau, garanties, scénario nominal, extensions numérotées | Ouvrage de 2000, antérieur aux interfaces conversationnelles ; ses principes restent valables |
| SRC-051 | Craig Larman, *Applying UML and Patterns* | Chapitre 6, modèle de cas d'usage et variante à deux colonnes | Séparation action acteur / réponse système | Usage pédagogique, pas une norme |
| SRC-052 | GOV.UK Service Manual | Pages recherche utilisateur, prototypage, analyse de session, consentement | Pratiques de recherche et de test, distinction observation / finding / action | Contexte service public britannique ; à adapter |
| SRC-053 | Nielsen Norman Group | Articles méthodologiques dont *User Journeys vs. User Flows* (révisé 2026-08-27) | Distinction portée/ granularité entre parcours et flux | Contenu éditorial commercial, pas une norme |
| SRC-054 | W3C WAI — *ARIA Authoring Practices Guide* (APG) | Consulté le 2026-12-12 ; plus de 30 patterns d'interaction avec modèle clavier, rôles et états ARIA. **Non normatif** par déclaration de la W3C | Contrats d'interaction accessibles pour les composants générés (dialog, menu, tabs, combobox, grid) | Guide de pratiques : ne porte pas de modèle de conformité ; opérationnalise WAI-ARIA, qui est normatif |

## 7. Écarts, contradictions et corrections relevées

| # | Constat | Conséquence documentaire |
|---|---|---|
| 1 | Le dossier v0.1 suppose possible une base graphe séparée « à justifier ». Vérification : PostgreSQL ne fournit ni GQL ni SQL/PGQ aujourd'hui (SRC-013). | La proposition PEG de `RND-PD-01` ne dépend d'aucune base graphe. Le parcours est applicatif, avec tables de relations indexées. |
| 2 | Le dossier v0.1 traite les tokens comme un format suffisant. La spécification 15 de v1.7 distingue déjà trois design systems. | Les études traitent les tokens comme *une partie* du système, pas comme le système. |
| 3 | ISO/IEC/IEEE 29148:2018 est « confirmée » et « à réviser » simultanément dans son cycle de vie. | Les études citent l'édition 2018 comme référence de rédaction, sans revendiquer une conformité, et surveillent le DIS 29148. |
| 4 | tldraw et GrapesJS affichent une licence déclarée non standard sur GitHub. | Aucune intégration ne peut être proposée sans lecture du texte de licence. |
| 5 | Les benchmarks Claude Design et Stitch datent d'avril–mai 2026 et Claude Design a annoncé une fermeture partielle en décembre 2026. | Toute décision fondée sur une capacité concurrente doit être revérifiée ; les études ne s'appuient pas sur ces capacités comme différenciateur. |

## 8. Entretien du registre

1. Ajouter une ligne par source nouvelle, avec identifiant incrémental par famille (`SRC-0xx`).
2. Ne jamais modifier une affirmation de version sans changer la date de consultation.
3. Lorsqu'une source est remplacée, conserver la ligne et la marquer `Remplacée par SRC-0yy`.
4. Signaler dans la section 7 toute contradiction entre sources ou avec le corpus v1.7.
