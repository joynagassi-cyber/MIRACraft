# MIRACraft — Registre des hypothèses

**Document :** `RND-HYP`  
**Version :** 0.1  
**Statut :** Registre vivant  
**Date :** 2026-12-12  
**Type :** Registre d'hypothèses

## 1. Règle

Une hypothèse est une affirmation **non prouvée** que MIRACraft doit tester. Elle n'entre jamais
dans une spécification comme si elle était vraie. Chaque hypothèse indique :

- son énoncé **falsifiable** ;
- le **protocole** qui la testerait ;
- ce qui la **réfuterait** ;
- son **niveau d'incertitude** et l'échéance à laquelle elle devient bloquante.

Les hypothèses du dossier v0.1 (`HYP-001` à `HYP-008`) sont reprises intégralement et complétées.
Elles restent la propriété du dossier d'origine ; ce registre les référence sous `RND-HYP-` pour
les besoins de suivi transversal.

## 2. Hypothèses héritées du dossier v0.1

| ID | Énoncé | Réfutation possible | Protocole de test | Incertitude | Statut |
|---|---|---|---|---|---|
| RND-HYP-001 | Un modèle structuré partagé réduit les incohérences entre exigences, flux, wireframes et prototype | Deux cycles comparables produisent autant d'incohérences avec ou sans modèle partagé | Deux groupes de projets équivalents ; mesure des artefacts obsolètes après modification | Élevée | Non testée |
| RND-HYP-002 | La traçabilité des preuves améliore la fiabilité factuelle des rapports de discovery | Un audit de rapports tracés révèle autant d'erreurs factuelles que sans traçabilité | Audit à l'aveugle d'un corpus de rapports, vérification des affirmations | Moyenne | Non testée |
| RND-HYP-003 | La propagation sélective est plus sûre et moins coûteuse que la régénération globale | La régénération coûte moins et provoque moins de régressions sur des scénarios réels | Scénarios de modification mesurés : artefacts touchés, régressions, temps | Élevée | Non testée |
| RND-HYP-004 | Les non-designers prennent de meilleures décisions avec des options expliquées et comparables | Les options comparatives n'améliorent pas la qualité des décisions observées | Test avec utilisateurs cibles ; observation des décisions et justification | Moyenne | Non testée |
| RND-HYP-005 | Un prototype relié aux cas d'usage produit des retours plus exploitables qu'un prototype libre | Les retours guidés par cas d'usage ne sont pas plus actionnables | Comparaison de deux sessions de test sur les mêmes tâches | Moyenne | Non testée |
| RND-HYP-006 | Des rôles agentiques spécialisés maintiennent la cohérence sans surcoût excessif | Un agent unique atteint la même qualité à coût inférieur sur un corpus de référence | Comparaison agent unique / orchestrateur / rôles spécialisés | Élevée | Non testée |
| RND-HYP-007 | Un format d'artefacts JSON versionné reste éditable et interopérable à travers plusieurs moteurs | Le format perd de l'information à la conversion ou devient impossible à migrer | Test de migration et d'aller-retour entre deux moteurs | Moyenne | Non testée |
| RND-HYP-008 | Un produit de périmètre restreint atteint un prototype testable en une semaine avec une supervision humaine acceptable | Le délai réel dépasse largement une semaine, ou la supervision humaine devient le goulot | Étude chronométrée sur plusieurs briefs représentatifs | Élevée | Non testée |

## 3. Hypothèses nouvelles issues des études `RND-PD-01` à `RND-PD-03`

| ID | Énoncé | Réfutation possible | Protocole de test | Incertitude | Étude source |
|---|---|---|---|---|---|
| RND-HYP-010 | Une **enveloppe d'artefact unique** (identifiant stable, type, version, statut, provenance, propriétaire) suffit à supporter traçabilité, impact et historique sans schéma ad hoc par type | Chaque type d'artefact exige une structure d'identité ou de cycle de vie incompatible | Implémenter trois types très différents (exigence, écran, session de test) sur la même enveloppe et exécuter les requêtes d'impact | Moyenne | `RND-PD-01` |
| RND-HYP-011 | Les **relations typées et orientées** entre artefacts peuvent être stockées et parcourues efficacement en PostgreSQL avec index composite, sans moteur graphe | La traversée récursive dépasse les budgets de latence sur des projets de taille réaliste (> 5000 artefacts) | Jeu de données synthétique de 10 000 artefacts et 40 000 arêtes ; mesure des requêtes de fermeture transitive | Élevée | `RND-PD-01` |
| RND-HYP-012 | Un **agent peut produire des exigences structurées conformes** à un patron (EARS) sans dégrader le sens métier | Les exigences générées sont syntaxiquement valides mais sémantiquement fausses ou vides | Corpus de 30 besoins rédigés par des humains ; exigences générées puis évaluées en aveugle par un expert | Élevée | `RND-PD-02` |
| RND-HYP-013 | Un **non-designer peut valider une exigence** présentée en langage clair avec exemple concret, sans lire une spécification technique | Les non-designers valident sans comprendre, ou rejettent systématiquement | Test de compréhension : reformulation par le participant, puis comparaison à l'intention | Moyenne | `RND-PD-02` |
| RND-HYP-014 | Les **règles métier peuvent être représentées dans un sous-ensemble exécutable** couvrant la majorité des besoins produit réels | La majorité des règles réelles exige une expressivité (quantification, temporalité, agrégation) que le sous-ensemble n'a pas | Classer 100 règles métier issues de projets réels selon le sous-ensemble | Moyenne | `RND-PD-02` |
| RND-HYP-015 | Un **graphe d'information (contenus + tâches)** est plus utile à la génération d'interfaces qu'un sitemap hiérarchique | Le graphe n'apporte pas d'information utilisable par l'agent de composition | Comparer la génération d'écrans depuis un sitemap vs depuis un graphe d'information, avec le même brief | Moyenne | `RND-PD-03` |
| RND-HYP-016 | Des **flux exprimés en nœuds typés** se traduisent directement en prototype exécutable sans réécriture manuelle | La traduction exige une réécriture telle que le flux devient décoratif | Construire un flux de 20 nœuds, générer le runtime, mesurer l'écart entre flux et comportement | Moyenne | `RND-PD-03` |
| RND-HYP-017 | Un wireframe **structurel** (blocs typés, contenu réel) est mieux compris et mieux critiqué par un non-designer qu'une esquisse libre ou une maquette finie | Les non-designers préfèrent la maquette finie et critiquent moins le fond | Test comparatif à trois conditions sur le même écran, avec tâche de critique | Élevée | `RND-PD-04` |
| RND-HYP-018 | Les **contrôles déterministes** (action sans cible, état manquant, contraste) détectent une majorité des défauts jugés importants en revue | Une revue experte trouve majoritairement des défauts hors du champ des contrôles | Revue experte de 20 écrans générés, puis croisement avec les alertes automatiques | Moyenne | `RND-PD-04`, `RND-PD-05` |
| RND-HYP-019 | Un **profil visuel de projet** réduit la dérive de cohérence entre écrans générés successivement | La dérive persiste malgré le profil | Générer 10 écrans avec et sans profil ; mesurer la variance des tokens, densités et styles | Moyenne | `RND-PD-05` |
| RND-HYP-023 | Un non-designer comprend les **trois surfaces de sens** (identité, densité, composants) sans formation, et n'a pas besoin d'accéder aux primitives | Les utilisateurs demandent et manipulent les valeurs brutes | Test d'usage sur système réel avec 5 participants | Moyenne | `RND-PD-06` |
| RND-HYP-024 | Conserver les **overrides** en cas de conflit et signaler l'avertissement est préféré à une résolution automatique | Les utilisateurs veulent que le système tranche | Test de scénario de mise à jour avec deux politiques opposées | Moyenne | `RND-PD-07` |
| RND-HYP-026 | Un prototype qui **fonctionne par défaut** (interactions déduites) produit des tests utilisateurs plus exploitables qu'un prototype à configurer | La déduction produit des comportements faux qui polluent le test | Comparer deux prototypes équivalents, l'un déduit, l'autre configuré ; analyser la nature des retours | Élevée | `RND-PD-09` |
| RND-HYP-027 | Un **vocabulaire d'actions fermé** (12 actions) couvre au moins 80 % des interactions de prototypes produit réels | Moins de 80 % ; les projets exigent des actions hors vocabulaire | Classer 200 interactions issues de prototypes existants | Moyenne | `RND-PD-09` |
| RND-HYP-028 | Le **déterminisme** du prototype (données et temps figés) réduit la variance des observations entre participants | La variance vient principalement des participants, pas du prototype | Comparer la dispersion d'indicateurs entre prototypes déterministes et non déterministes | Moyenne | `RND-PD-08` |
| RND-HYP-029 | Un **test en cinq artefacts** produit des conclusions plus exploitables qu'un test en notes libres | La structure alourdit sans améliorer la qualité des décisions | Comparer deux tests sur des tâches équivalentes par deux animateurs non-professionnels | Moyenne | `RND-PD-10` |
| RND-HYP-030 | La **chaîne de preuve** (observation → constat → recommandation) rend les rapports de test plus fiables qu'un résumé généré | Un résumé libre reste aussi fiable et plus rapide à lire | Audit à l'aveugle de rapports structurés et libres par un expert | Élevée | `RND-PD-11` |
| RND-HYP-031 | Un agent peut **classer** des issues de test avec un accord expert acceptable (> 70 %) | L'accord est inférieur au seuil, la classification doit rester humaine | Corpus de 100 issues étiquetées manuellement, comparaison aveugle | Élevée | `RND-PD-11` |
| RND-HYP-032 | La **détection d'incohérence continue** (règles R-01 à R-10) trouve des problèmes que la propagation seule ne détecte pas | Les règles font doublon avec l'analyse d'impact ou produisent du bruit | Mesurer sur un projet de référence le taux de problèmes trouvés par chaque mécanisme | Moyenne | `RND-PD-12` |
| RND-HYP-033 | Des **jalons nommés** en langage clair sont utilisés par les non-designers, alors que des commits numérotés ne le sont pas | Les utilisateurs ignorent l'historique quel que soit son format | Étude d'usage de l'historique sur projet réel | Moyenne | `RND-PD-13` |
| RND-HYP-034 | Un **espace d'exploration** suffit à isoler le travail d'agent sans introduire la notion de branche | Les utilisateurs demandent des branches nommées et parallèles | Test d'usage sur tâche de comparaison de variantes | Moyenne | `RND-PD-13` |
| RND-HYP-035 | Un package de handoff **structuré et tracé** réduit le nombre de questions du développeur au designer plus que des captures annotées | Les questions restent aussi nombreuses, ou portent sur d'autres sujets | Comparer deux transmissions sur un même écran ; compter les questions et leur nature | Moyenne | `RND-PD-14` |
| RND-HYP-036 | Un agent de développement peut **implémenter depuis le package** sans inventer de règle, à condition que les questions ouvertes soient déclarées | L'agent invente malgré la déclaration | Test d'implémentation à l'aveugle puis revue par un développeur | Élevée | `RND-PD-14` |
| RND-HYP-037 | Un non-professionnel accepte de suivre la séquence stratégie → territoire → signe si chaque étape produit un livrable visible | Il juge l'étape stratégique inutile et l'abandonne | Parcours observé avec 5 utilisateurs, mesure de l'abandon par étape | Moyenne | `RND-GB-02` |
| RND-HYP-038 | Exprimer les contraintes de marque dans le schéma réduit les écarts de charte par rapport à une charte en PDF seule | Les utilisateurs contournent les règles | Comparaison de deux groupes sur un même brief | Élevée | `RND-GB-02` |
| RND-HYP-039 | Un non-professionnel accepte une substitution de police déclarée si une alternative visuellement proche lui est proposée avec justification | Il préfère choisir n'importe quelle police disponible | Test d'usage sur document partagé | Moyenne | `RND-GB-04` |
| RND-HYP-040 | Signaler le hors-gamme au moment du choix réduit les reprises à l'export, sans rebuter l'utilisateur | Les alertes précoces découragent l'exploration | Comparaison avec et sans alerte sur un même brief | Moyenne | `RND-GB-05` |
| RND-HYP-041 | Une pile d'opérations exprimée en langage compréhensible (« éclaircir les ombres ») est comprise et modifiée par un non-professionnel, là où un calque de courbes ne l'est pas | La pile reste un objet de technicien | Test d'usage sur 5 retouches | Moyenne | `RND-GB-06` |
| RND-HYP-042 | Un non-professionnel préfère perdre l'édition de Bézier au profit d'opérations guidées (« arrondir », « simplifier », « aligner ») | Il réclame la plume dès qu'il l'a essayée | Test d'usage comparatif | Moyenne | `RND-GB-07` |
| RND-HYP-043 | Un banc de parité à seuils par primitive détecte les écarts d'export avant les utilisateurs, à condition que le jeu de documents couvre chaque primitive | Un cas réel non couvert passe | Injection de régressions volontaires dans le jeu | Élevée | `RND-GB-08` |
| RND-HYP-044 | Un mécanisme de token unique pour l'interface et la marque évite la divergence de vocabulaire qu'on observe entre équipes design et marketing | Les besoins d'impression forcent une séparation | Audit de vocabulaire sur deux projets | Moyenne | `RND-GB-10` |
| RND-HYP-045 | Le critère « récurrent, contraint, non décomposable » limite le nombre de composants de marque à un ensemble maîtrisable (moins de 15) | Les projets réels en réclament davantage | Recensement sur 3 projets | Moyenne | `RND-GB-11` |
| RND-HYP-046 | Un utilisateur non-professionnel accepte un rapport d'impact avant reprise plutôt qu'une recomposition immédiate de tous les formats | Il perd confiance en voyant des supports « en attente » | Test d'usage sur une correction de titre | Moyenne | `RND-GB-12` |
| RND-HYP-047 | Un rapport d'export à trois états est compris par un non-professionnel mieux qu'un verdict binaire « prêt / pas prêt » | Le troisième état « non vérifié » sème le doute et il ignore le rapport | Test de compréhension sur le rapport | Moyenne | `RND-GB-13` |
| RND-HYP-048 | La majorité des besoins d'animation de marque (≈70 %) sont des **déclinaisons** d'un mouvement existant, automatisables depuis les tokens | Les utilisateurs demandent un mouvement original à chaque fois | Recensement sur projets réels | Moyenne | `RND-AN-02` |
| RND-HYP-049 | Un modèle de continuité déclarée détecte des incohérences qu'un studio ne voit qu'en projection finale | Les artistes trouvent la déclaration trop coûteuse et la contournent | Comparaison avec un contrôle manuel | Moyenne | `RND-AN-01` |
| RND-HYP-050 | Un recoloriage automatique vérifié (zones appariées + signalement des ruptures) fait gagner du temps sans introduire d'erreur invisible | Les ruptures sont trop fréquentes et le recoloriage manuel reste plus sûr | Mesure sur 20 dessins réels | Moyenne | `RND-AN-03` |
| RND-HYP-051 | Générer automatiquement les poses de test d'un rig permet à un non-spécialiste de repérer les déformations cassées sans savoir les chercher | Il ne sait pas juger ce qu'il voit | Test d'usage avec 5 riggers | Moyenne | `RND-AN-04` |
| RND-HYP-052 | Un storyboard structuré réduit les reprises en production, parce que les oublis de raccord sont détectés avant l'animation | Les contrôles produisent trop de faux positifs et sont ignorés | Comparaison de deux séquences, avec et sans contrôles | Élevée | `RND-AN-05` |
| RND-HYP-053 | L'arithmétique rationnelle sur des milliers de keyframes reste assez rapide pour l'édition interactive, une fois normalisée au chargement | Les performances forcent un retour aux flottants avec compensation | Banc de mesure sur 10 000 keyframes | Élevée | `RND-AN-06` |
| RND-HYP-054 | Un modèle temporel sans état permet d'afficher l'animation finale et l'animatique avec le même code, seule la source de durée change | Les deux nécessitent des chemins séparés | Prototype comparatif | Moyenne | `RND-AN-06` |
| RND-HYP-055 | Un vocabulaire de mouvements partagé entre storyboard et rendu (`slow-push-in`) est compris par un non-professionnel, alors que « dolly avant à 35 mm » ne l'est pas | Le vocabulaire reste trop abstrait pour décrire ce qu'il veut | Test de compréhension sur 8 termes | Moyenne | `RND-AN-07` |
| RND-HYP-056 | Un aperçu temps réel suffit à décider de la composition d'un plan 3D, même si son rendu final diffère | La divergence trompe et le rendu doit être lancé pour juger | Comparaison de décisions prises en aperçu et en rendu | Moyenne | `RND-AN-08` |
| RND-HYP-057 | Un indice de confiance sur un tracking suffit à faire vérifier les cas douteux par un non-spécialiste | L'utilisateur ignore l'indice et accepte le résultat | Test avec 5 utilisateurs sur 3 séquences | Élevée | `RND-AN-09` |
| RND-HYP-058 | Un modèle de portes de contrôle nommées, hérité du pipeline japonais, reste lisible et utile pour une production occidentale qui en active moins | Les portes inactives encombrent et sont perçues comme du bruit | Test avec deux équipes de styles différents | Moyenne | `RND-AN-10` |
| RND-HYP-059 | Un agent utilisé en pilotage par exception (sur l'anormal seulement) coûte moins et sert plus qu'un agent sollicité sur chaque plan | Les anomalies sont trop nombreuses pour être traitées par exception | Comparaison de deux modes sur une production simulée | Élevée | `RND-AN-11` |
| RND-HYP-060 | Le lip-flap simplifié (trois formes) est jugé suffisant par des spectateurs sur une série animée, alors qu'il ne l'est pas dans un gros plan de dialogue | Les spectateurs remarquent le décalage même en plan large | Test de perception sur deux extraits | Moyenne | `RND-AN-12` |
| RND-HYP-061 | Une projection OTIO suffit à échanger avec un monteur qui ne veut que le montage, sans qu'il ait besoin du reste du modèle | Le monteur demande les animations, les rigs ou les contrôles | Test avec un monteur sur un projet réel | Moyenne | `RND-AN-13` |
| RND-HYP-062 | Un avertissement explicite à la lecture d'un document déclarant un mode différé (`follow-latest`, `selective`) suffit à éviter le faux espoir, sans coût de migration | L'avertissement est ignoré ou désactive des documents d'essai légitimes | Test : document `follow-latest` ouvert dans Graphic et Product |
| RND-HYP-063 | L'absence de `confidence` n'est pas gênante pour un non-professionnel, qui lit la provenance comme une confiance suffisante | Un utilisateur traite une suggestion d'agent comme un fait établi et ne la vérifie pas | Test d'usage avec un artefact mélangeant provenance et confiance |
| RND-HYP-064 | Une règle de marque à sévérité stockée sans évaluateur est perçue comme une promesse tenue, alors qu'elle n'a aucun effet | Un utilisateur publie un document contre une règle `severity: error` sans être averti | Test : document violant une règle déclarée |
| RND-HYP-065 | Une enveloppe d'identité minimale suffit à lister, renommer et exporter un projet multi-documents, sans qu'un schéma `DocumentV1` commun soit nécessaire | Une opération transverse exige de lire un champ métier de l'un des trois documents | Prototype de l'export multi-documents |
| RND-HYP-066 | La politique permissive stricte ne bloque aucun besoin réel du produit : aucune brique non libre n'est actuellement indispensable à la V1 | Une fonctionnalité de la V1 exige GSAP, Remotion ou tldraw | Revue des dépendances à la prochaine tranche |
| RND-HYP-067 | Un paquet transitif sans licence déclarée (`khroma`) ne crée pas de risque tant qu'il n'est pas distribué directement dans le code livré | Le paquet se retrouve dans un artefact distribué | Analyse du bundle de production |
| RND-HYP-068 | Un moteur temporel propre tient en ~550–800 lignes et ~90 tests, de l'ordre d'un seul module V1 (`brand-system.ts` fait 426 lignes) | L'implémentation dépasse 1 500 lignes ou 150 tests | Mesure après les lots T1–T3 |
| RND-HYP-069 | L'arithmétique rationnelle ne coûte pas cher en performance sur quelques milliers de keyframes | Une évaluation de timeline dépasse le budget d'une image | Banc de mesure sur une timeline réelle |
| RND-HYP-070 | Le moteur de flux de texte tient en ~600–900 lignes et ~65 tests une fois S1–S3 écrits | L'implémentation dépasse 1 500 lignes ou 120 tests | Mesure après les lots C1–C3 |
| RND-HYP-071 | `harfbuzzjs` (WASM) reste assez léger pour un usage navigateur et serveur | Le poids ou la latence du shaping dépasse le budget d'un aperçu | Mesure du bundle et de la latence |
| RND-HYP-072 | Une preuve tierce (`verifiedWith`) suffit à un imprimeur ou à un utilisateur pour accepter le troisième état sans validateur intégré | Un utilisateur exige une certification automatique dans l'outil | Entretien utilisateur ou demande d'imprimeur |
| RND-HYP-073 | Le besoin réel de validation PDF/X reste marginal à court terme (petits utilisateurs, pas d'imprimeur exigeant) | Un cas client exige PDF/X dès la première livraison | Retours d'usage |

## 4. Hypothèses transverses à instruire plus tard

| ID | Énoncé | Domaine | Échéance |
|---|---|---|---|
| RND-HYP-020 | Un utilisateur non-professionnel peut produire une identité de marque cohérente et réutilisable sans compétence en direction artistique | Graphic & Brand | Bloquante avant la conception du Brand Studio |
| RND-HYP-021 | Un modèle de scène commun (Brand/Graphic) supporte le multipage et la déclinaison de formats sans duplication de contenu | Graphic & Brand | Avant le choix du format natif Graphic |
| RND-HYP-022 | Le pipeline d'animation peut être décomposé en étapes où des agents interviennent utilement sans rompre la réversibilité des décisions artistiques | Animation | Avant la conception de l'orchestration Animation |
| RND-HYP-025 | Un même document peut être consommé par plusieurs studios (Brand, Product Design, Animation) par référence, sans copie destructive | Plateforme transverse | Avant l'acceptation d'ADR-038 |

## 5. Entretien

1. Une hypothèse testée passe à `Confirmée` / `Réfutée` avec la preuve et la date.
2. Une hypothèse réfutée reste dans le registre : elle documente une impasse.
3. Toute nouvelle étude qui produit une affirmation non prouvée doit ajouter sa ligne.
4. Aucune hypothèse ne peut être retirée sans trace.

## 6. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Reprise des 8 hypothèses v0.1. Ajout de RND-HYP-010 à 016 et de RND-HYP-020 à 023. |
| 2026-12-12 | 0.2 | Ajout de RND-HYP-017 à 019 (`RND-PD-04`, `RND-PD-05`). |
| 2026-12-12 | 0.3 | Ajout RND-HYP-023/024 (`RND-PD-06`, `RND-PD-07`) ; RND-HYP-023 d'origine renumérotée RND-HYP-025 pour éviter un doublon. |
| 2026-12-12 | 0.4 | Ajout de RND-HYP-026 à 028 (`RND-PD-08`, `RND-PD-09`). |
| 2026-12-12 | 0.5 | Ajout de RND-HYP-029 à 031 (`RND-PD-10`, `RND-PD-11`). |
| 2026-12-12 | 0.6 | Ajout de RND-HYP-032 à 034 (`RND-PD-12`, `RND-PD-13`). |
| 2026-12-12 | 0.7 | Ajout de RND-HYP-035 à 036 (`RND-PD-14`). |
| 2026-12-12 | 0.8 | Ajout de RND-HYP-037/038 (`RND-GB-01`, `RND-GB-02`). |
| 2026-12-12 | 0.9 | Ajout de RND-HYP-039 (`RND-GB-04`). |
| 2026-12-12 | 0.10 | Ajout de RND-HYP-040 (`RND-GB-05`). |
| 2026-12-12 | 0.11 | Ajout de RND-HYP-041 (`RND-GB-06`). |
| 2026-12-12 | 0.12 | Ajout de RND-HYP-042 (`RND-GB-07`). |
| 2026-12-12 | 0.13 | Ajout de RND-HYP-043 (`RND-GB-08`). |
| 2026-12-12 | 0.14 | Ajout de RND-HYP-044 (`RND-GB-10`). |
| 2026-12-12 | 0.15 | Ajout de RND-HYP-045 (`RND-GB-11`). |
| 2026-12-12 | 0.16 | Ajout de RND-HYP-046 (`RND-GB-12`). |
| 2026-12-12 | 0.17 | Ajout de RND-HYP-047 (`RND-GB-13`). |
| 2026-12-12 | 0.18 | Ajout de RND-HYP-048/049 (`RND-AN-01`, `RND-AN-02`). |
| 2026-12-12 | 0.19 | Ajout de RND-HYP-050 (`RND-AN-03`). |
| 2026-12-12 | 0.20 | Ajout de RND-HYP-051 (`RND-AN-04`). |
| 2026-12-12 | 0.21 | Ajout de RND-HYP-052 (`RND-AN-05`). |
| 2026-12-12 | 0.22 | Ajout de RND-HYP-053/054 (`RND-AN-06`). |
| 2026-12-12 | 0.23 | Ajout de RND-HYP-055 (`RND-AN-07`). |
| 2026-12-12 | 0.24 | Ajout de RND-HYP-056 (`RND-AN-08`). |
| 2026-12-12 | 0.25 | Ajout de RND-HYP-057 (`RND-AN-09`). |
| 2026-12-12 | 0.26 | Ajout de RND-HYP-058 (`RND-AN-10`). |
| 2026-12-12 | 0.27 | Ajout de RND-HYP-059 (`RND-AN-11`). |
| 2026-12-12 | 0.28 | Ajout de RND-HYP-060 (`RND-AN-12`). |
| 2026-12-12 | 0.29 | Ajout de RND-HYP-061 (`RND-AN-13`). |
| 2026-12-14 | 0.30 | Ajout de RND-HYP-062 à 064 (`RND-PL-01`) — hypothèses issues de la confrontation recherche ↔ V1. |
| 2026-12-14 | 0.31 | `RND-HYP-062` reformulée (`RND-PL-01` v0.3) : l'hypothèse porte sur l'efficacité de l'avertissement, non sur la suppression du mode. |
| 2026-12-14 | 0.32 | Ajout de RND-HYP-065 (`RND-PL-02`). |
| 2026-12-14 | 0.33 | Ajout de RND-HYP-066/067 (`RND-PL-03`). |
| 2026-12-14 | 0.34 | Ajout de RND-HYP-068/069 (`RND-PL-04`). |
| 2026-12-14 | 0.35 | Ajout de RND-HYP-070/071 (`RND-PL-05`). |
| 2026-12-14 | 0.36 | Ajout de RND-HYP-072/073 (`RND-PL-06`). |
