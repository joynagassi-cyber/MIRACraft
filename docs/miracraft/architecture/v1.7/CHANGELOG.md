# Changelog — MIRACraft Architecture Foundation

## Révision du 2026-12-14 — PD-COR-02, validations versionnées

- PD-COR-02 implémenté et testé techniquement, **non accepté** : chaque `ValidationRun` conserve
  un identifiant unique, la révision exacte évaluée, une empreinte SHA-256 du contenu métier, la
  version du moteur (`product-validation/1`), ses contrôles, avertissements et critères non vérifiés.
- L'historique des validations est immuable. Un run est `stale` lorsque
  `run.revision !== project.revision` ; une modification pendant une validation conserve la révision
  capturée au démarrage.
- Les attestations humaines (`HumanReviewAttestation`) sont rattachées à une révision exacte,
  conservées dans `ProductProjectV1.humanReviews` et deviennent périmées après toute évolution
  métier, sans héritage automatique.
- Politique de révision : `productContentHash` et `nextProductRevision` ignorent les validations,
  attestations, handoffs, drapeaux `needs_review`, métadonnées et le layout `x`/`y` des flux, ainsi
  que la provenance de leurs nœuds.
  Une résolution `needs_review` reste indépendante de `validation_stale`.
- Interface : badge Courante/Périmée, révision évaluée et courante, historique, action « Relancer
  la validation », attestation humaine datée. Persistance restaurée par empreinte canonique.
- Rétrocompatibilité Zod : anciens runs lisibles (`product-validation/legacy`), `humanReviews`
  initialisé vide, aucune migration Supabase.
- Rapport : `integration/pd-cor-02-validation-versioning.md`. Le Jalon 2 reste non accepté.

## Révision du 2026-12-11 — ADR-037/ADR-038 actifs, ADR-031 supersédé

- ADR-037 devient la stratégie active de la V1 : agent-first, documents structurés, Graphic SVG et
  Product Design DOM ; FigCraft/WASM, PhotoCraft et VectorCraft sont hors chemin critique.
- ADR-038 devient la décision fonctionnelle du studio visuel unifié Graphic + Brand : deux portes
  d'entrée dans le Hub, un environnement partagé, des modèles de document distincts
  (`BrandSystemV1`, `GraphicDocumentV1`), un Brand System transversal et des releases immuables.
- ADR-031 est supersédé comme stratégie technique active ; forks, documents historiques et preuves
  POC sont conservés sans engagement de réintégration.
- Périmètre V1 confirmé : Brand, Graphic et Product Design ; Animation reste un studio futur.
- Alignement des registres, index, statuts, specs 02/06/12/30/52/53/57, HANDOFF et feuille de route.
- Implémentation initiale du même jalon : `BrandSystemV1`, `GraphicDocumentV1`, releases immuables,
  agent simulé de campagne et application explicite d'une release.
- Jalon 2 Product Design : `ProductProjectV1` (brief, problème, recherche, exigences, critères,
  cas d'usage, IA, parcours, wireframes, `UIScreen` DOM/CSS, composants, Design System produit,
  prototype, validations, décisions, handoff), agent déterministe, modification ciblée du parcours
  d'inscription, impact explicite, parcours `@xyflow/react` 13.1.0 (MIT), prototype déclaratif,
  validation et handoff. Les exports Graphic SVG et PNG sont livrés ; l'export PDF, les exports
  Product HTML/PNG/PDF, l'Operation Bus, l'agent généralisé et les e2e Playwright restent ouverts.
- Recette d'acceptation Product Design du 2026-12-11 : base technique acceptée comme checkpoint,
  acceptation fonctionnelle non prononcée. La chaîne d'artefacts, l'édition structurée, le prototype
  et la persistance sont démontrés ; une demande naturelle produisait encore le scénario fixe et la
  continuité agentique restait scriptée. La validation reste `inconclusive` par construction
  (`PD-HUMAN-001`). Rapport : `integration/product-design-acceptance.md`.
- Validation MVP du 2026-12-11 : recette navigateur Brand + Graphic + Product Design
  (`npm run smoke:mvp-pillars`), corrections d'immuabilité des releases Brand, résolution
  typographique à la release épinglée, mise en page de l'affiche, override manuel des tokens et
  exports SVG/PNG. Détail : `integration/mvp-pillars-validation-2026-12-11.md`.
- PD-COR-01 implémenté : analyse déterministe de l'intention, blueprints contextualisés pour
  lecture, rendez-vous et budget, clarification des demandes incomplètes, refus transparent hors
  périmètre, modification ciblée préservant les éditions humaines. Aucun fournisseur LLM imposé.
  Acceptation du propriétaire non prononcée à cette date. Rapport : `integration/pd-cor-01-intent-fidelity.md`.
  La validation historique périmée reste une correction distincte `PD-COR-02`
  (`integration/pd-corrections.md`).
- Recette complémentaire PD-COR-01 : trois domaines, hors périmètre, reformulation, préservation
  humaine et changement de projet validés. Deux écarts constatés : reprise du contexte après
  clarification et signalement des dépendances après modification. Acceptation non prononcée à cette date.
  Rapport : `integration/pd-cor-01-final-review.md`.
- PD-COR-01-R1 (`3c51af7`, `e104e25`) : fusion de la réponse de clarification avec l'intention en attente,
  conservation du domaine et des champs déjà fournis, changement explicite de domaine non fusionné ;
  drapeaux persistants `needs_review` sur les dépendants d'une exigence modifiée, sans réécriture
  ni perte des éditions humaines. Une édition humaine ne lève plus le drapeau : une résolution
  explicite « Marquer comme revu » est requise. 179 tests, recette navigateur ciblée et cycle de
  résolution vérifié. PD-COR-01 était encore non accepté à ce stade.
  Rapport : `integration/pd-cor-01-r1.md`.
- **PD-COR-01 accepté** dans son périmètre le 2026-12-11, après R1, les vérifications A/B et la
  revue documentaire finale. Le Jalon 2 reste non accepté ; PD-COR-02 est implémenté séparément et
  reste non accepté.
- Audit de préparation à la bêta privée : recette `npm run smoke:private-beta` (15 captures, deux
  Brand, quatre demandes Graphic, trois projets Product, exports, persistance, clarification).
  Recommandation **GO conditionnel** pour une bêta fermée, **NO-GO** pour une bêta ouverte. Défauts
  bloquants corrigés : contraste des boutons d'action, synchronisation du canvas Brand, rail de
  pages lisible, libellés de release sans identifiant interne. Rapport :
  `integration/private-beta/README.md`. ADR-037 et ADR-038 restent actifs avec validation formelle
  en attente.

## v1.5 — Supabase-first backend et architecture moteur

- Supabase retenu dans le périmètre Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq (ADR-028).
- Workers conteneurisés séparés pour les traitements lourds ; pas de rendu média/vidéo dans Edge Functions.
- Ordre des plateformes confirmé : Web → Capacitor iOS/Android → Electron desktop (ADR-030).
- CanvasKit/Skia reste candidat renderer Graphic ; Paper.js géométrie ; Fabric.js comparatif ; PixiJS preview Animation ; POC requis (ADR-029).
- Ajout des spécifications 56 et 57, de trois ADR (028–030), d'un catalogue open source Supabase-first, d'un plan POC et d'un playbook Supabase.
- Les recommandations v1.4 basées NestJS/Drizzle/BullMQ/Valkey sont conservées comme historiques et explicitement supersédées.

# Changelog — MIRACraft Architecture Foundation

## v1.3 — Audit d'utilité, normalisation et contrôle des pratiques industrielles (2026-12-02)
- Revue individuelle des 43 spécifications initiales et revue de frontière/utilité des 8 spécifications de détail.
- Ajout de l'audit des 51 documents, avec décisions `conserver`, `simplifier`, `phaser`, `différer`, `fusionner` ou `retirer`.
- Uniformisation des métadonnées documentaires et des dates de revue.
- Clarification du lien entre critères d'acceptation et plans de test : un critère n'est pas un test exécuté.
- Ajout des playbooks de valeur documentaire et de vérification des standards.
- Vérification des standards auprès de leurs sources officielles, avec portée et limites ; correction du statut ISO/IEC/IEEE 29148:2018 (90.92 « à réviser », DIS en développement).
- Mise à jour des contrôles documentaires et du glossaire ; aucune décision technique ou de conformité n'est considérée approuvée par la seule revue.
- Revue des 43 spécifications initiales (00–42) et des 8 documents de détail (43–50) ; clarification que ces 8 fichiers sont des découpages documentaires, non de nouveaux services.
- Ajout d'un test d'utilité documentaire : chaque document doit aider à décider, construire ou vérifier ; fusionner ou différer ce qui n'apporte pas de gain distinct.
- Renforcement des playbooks : responsable, entrées/sorties, étapes observables, preuves, récupération et arrêt sûr.
- Ajout des playbooks `specification-value-gate.md` et `standards-review.md`.
- Mise à jour des références officielles : ISO 29148:2018 correctement signalée comme édition publiée à réviser ; ajout d'ISO 9241-210:2019, BPMN 2.0.2, RFC 9700 et RFC 10017.
- Distinction explicite entre normes formelles, spécifications techniques, recommandations, modèles et pratiques architecturales.
- Extension du glossaire pour rendre les termes d'ingénierie courants compréhensibles sans créer de nouveaux modules.
- Correction de l'annexe de glossaire du document 14 : le glossaire commun devient la source de vérité ; le document 14 est sous le seuil de 400 lignes.
- Le rapport de contrôle v1.2 comptera les critères listés dans les spécifications, séparément des ADR, gates de fermeture et décisions visuelles.
- Aucun choix de stack, de fournisseur, de moteur de rendu, de mécanisme avancé ou de niveau de conformité n'est approuvé par cet audit.

## v1.1 — Audit d'utilité, standards, structure documentaire et complexité (2026-12-02)
- Revue exhaustive des spécifications 00–42 : disposition KEEP/SIMPLIFY/PHASE/DEFER/REWRITE et garde-fous d'implémentation ajoutés.
- Ajout de `DOCUMENTATION-STANDARD.md`, `INDUSTRY-STANDARDS-REGISTER.md`, `ARCHITECTURE-AUDIT-v1.1.md`, `GLOSSARY.md` et `DECISION-REGISTER.md`.
- Ajout de modèles ADR, exigences, architecture, playbook et plan de test.
- Ajout de playbooks pour transformer une spécification en tranche de développement, revoir une architecture, livrer une tranche verticale et préparer une release.
- Découpage des spécifications longues collaboration (43–44), ressources (45–46) et Design Systems (47–48), sans dupliquer les critères.
- Normalisation des titres de section des documents hérités et références locales.
- Correction de la portée : la baseline est une couverture documentaire et non une architecture technique terminée ou une readiness de production.
- Standards enregistrés avec leur portée et leurs limites ; aucune conformité globale n'est revendiquée.
- Examen individuel des 43 spécifications sources v1.0 ; verdict et garde-fous ajoutés dans `ARCHITECTURE-AUDIT-v1.1.md`.
- Vérification des standards/pratiques officiels et de leur version ; registre avec limites, périmètre et sources primaires.
- Ajout du standard documentaire, du glossaire, du registre ADR, de templates et de playbooks.
- Ajout de vues C4 logiques pour le contexte, les conteneurs, les composants et un scénario dynamique ; aucun déploiement cloud n’est inventé.
- Découpage des documents longs Collaboration, Assets, Design Systems, Workflow et Publishing pour isoler les responsabilités.
- Simplification explicitée : pas de microservices par défaut, pas d’Event Sourcing global, pas de CRDT/OT universel, pas de flotte multi-agent sans benchmark, pas de marketplace de plugins initiale.
- Critères d’acceptation distingués des tests réellement exécutés ; vérification documentaire automatisée fournie.
- La v1.1 ne déclare aucune conformité ISO/OWASP/WCAG/SLSA/C2PA ni readiness de production.

## v1.0 — Architecture foundation complète
- Ajout des spécifications 26–42 : multi-agent, Model Gateway, runtime/compute, APIs/events, données, sécurité/privacy, observabilité, metering, search, notifications, accessibilité/localisation, extensions, release engineering, analytics, droits/licences/provenance et administration/support.
- Approfondissement des contrats Agent Intelligence et Creative Infrastructure.
- Approfondissement des modèles natifs, sous-systèmes, capacités, collaboration et critères supplémentaires des quatre moteurs prioritaires.
- Mise à jour des fondations produit, plateforme, contrats, sécurité, registre des décisions, README et architecture consolidée.
- Ajout de 18 ADR et de 7 validation gates à résoudre avant la readiness de production.
- La v1.0 ferme la couverture architecturale de haut niveau ; elle ne valide pas les choix techniques, les politiques juridiques, la sécurité en production ni les critères de performance.

## v0.9 — Quality Assurance & Validation System
- `specs/23-quality-assurance-validation-foundation.md` : mission QA, frontières avec Review & Approval, Publishing Preflight et Engineering Quality, Quality Profiles, règles, résultats, findings, exceptions, preuves et limites de l'IA.
- `specs/24-validation-engine-runtime-evidence.md` : Validator Registry, manifests, Validation Planner, Runs, Check Results, Evidence Store, cache, isolation, erreurs et observabilité.
- `specs/25-studio-quality-profiles-conformance.md` : contrôles candidats pour Graphic, Brand, Product Design et Animation ; Engine Conformance Packs et scénarios de validation.
- Product Foundation et Platform Foundation : ajout du domaine Quality Assurance & Validation.
- Studio & Engine Contracts : ajout du Quality Validation Adapter.
- Operation System : les corrections de findings passent par des opérations autorisées et traçables.
- Agent Intelligence : explication et proposition de corrections sans certification IA.
- Creative Infrastructure : exécution des contrôles lourds dans Background Execution Runtime.
- Les quatre moteurs : contrôles spécialisés et limites d'automatisation explicites.
- Collaboration : findings, tâches de revue, rapports et approbations restent distincts.
- Assets et Design Systems : validation de provenance, versions, références et règles explicites.
- Workflow : ajout conceptuel de Quality Gates durables.
- Publishing & Delivery : séparation entre Quality Report et Preflight Report.
- Technical Security : isolation des validators, confidentialité, permissions et audit.
- 3 nouveaux documents, 60 critères `QAV-001` à `QAV-060` et scénarios de validation documentés.
- Les profils, règles obligatoires, seuils, standards, validators IA, rétention et technologies restent des propositions à valider.

## v0.8 — Publishing & Delivery System
- `specs/20-publishing-delivery-foundation.md` : domaine transversal, distinction Export / Publication / Delivery / Handoff, modèles et cycle de vie.
- `specs/21-export-profiles-artifact-build.md` : profils de sortie, preflight, builds, artifacts, packaging et critères PDL-001 à PDL-020.
- `specs/22-publishing-destinations-delivery-governance.md` : destinations, Publication Releases, Delivery Manager, destinataires, accès, révocation, gouvernance et critères PDL-021 à PDL-040.
- Product Foundation et Platform Foundation : Publishing & Delivery ajouté aux domaines transversaux.
- Studio & Engine Contracts : déclaration des profils d'export, outputs, validateurs et fidélité.
- Operation System et Creative Infrastructure : corrélation des builds, packaging et transferts de fond.
- Studio Interoperability : sorties inter-studios et packaging gouverné.
- Technical Security : credentials, destinations autorisées, droits, accès et révocation.
- Collaboration Platform : distinction Handoff / Delivery.
- Asset & Resource Management : provenance et droits des ressources dans les livrables.
- Design System : releases et dépendances dans les packages.
- Workflow Engine : capacités de preflight, build, publication et delivery avec effets externes non atomiques.
- Le besoin de distinguer Export, Publication et Delivery est documenté comme fondation d'architecture proposée.
- Les trois domaines restent séparés de Handoff et de Workflow.
- Les formats concrets, connecteurs, politique d'accès externe, propriété et transfert de droits, planification, quotas et rétention restent à décider.
- Aucun format, fournisseur ou réseau social n'est déclaré pris en charge sans confirmation par un Engine Manifest ou Destination Adapter.

## v0.7 — Creative Workflow & Automation Engine
- `specs/17-creative-workflow-automation-engine.md` : workflow definitions, versions, graphe, nœuds, triggers, bindings, artifacts, Workflow Designer, templates et assistance IA.
- `specs/18-creative-workflow-runtime-governance.md` : état durable des Runs, Human Tasks, sécurité, retries, reprise, compensation, observabilité et critères WF-001 à WF-032.
- `specs/19-creative-workflow-studio-integration.md` : contrats d'intégration, responsabilités des quatre studios et scénarios de validation.
- `00-product-foundation.md` : Workflow & Automation ajouté comme domaine transversal.
- `01-platform-foundation.md` : responsabilités du Workflow Service.
- `02-studio-engine-contracts.md` : Workflow Integration Contract pour capacités et événements déclarés.
- `03-operation-system.md` : corrélation des opérations initiées par un workflow.
- `04-agent-intelligence.md` : assistance IA à la conception sans publication ni privilège implicites.
- `05-creative-infrastructure.md` : distinction Workflow Runtime / Background Execution Runtime.
- `10-studio-interoperability.md` : orchestration inter-studios sans accès aux formats natifs privés.
- `11-technical-security-validation.md` : sécurité, secrets, quotas et contrôles des workflows.
- `12-decisions-and-roadmap.md` : orientation, propositions et décisions ouvertes.
- `13-collaboration-platform.md`, `14-asset-resource-management.md` et `15-design-system-component-management.md` : intégration des workflows aux domaines existants.
- L'approfondissement du Workflow Engine est l'orientation de conception actuelle.
- Les propositions de graphe, nœuds, triggers, runtime et gouvernance restent à valider ; aucun moteur d'orchestration ni choix de stack n'est figé.

## v0.6 — Design System & Component Management approfondi
- `specs/15-design-system-component-management.md` passe en version 0.2.
- Ajout du Design System Manager, Token Editor, Component Editor et Library Browser.
- Ajout des modèles détaillés de tokens, modes, composants, parties, propriétés, variantes, états, slots et instances.
- Ajout des contraintes responsive, règles d'accessibilité, Preview Runtime et validations.
- Ajout du versioning des releases, de l'analyse d'impact et des plans de migration.
- Clarification du contrat d'intégration des adapters Graphic, Brand, Product Design et Animation.
- Critères d'acceptation étendus jusqu'à DSM-035.
- Les couleurs propres à MIRACraft et issues du logo ne s'imposent pas aux Design Systems créés par les utilisateurs.
- Brand publie explicitement les éléments d'identité sélectionnés ; Product Design les mappe vers ses tokens et composants.
- Le code exporté n'est pas la source de vérité du Design System.
- Les propositions d'architecture restent à valider ; aucun format natif ou stack n'est figé.
- `specs/00-product-foundation.md`
- `specs/07-brand-engine.md`
- `specs/08-product-design-engine.md`
- `specs/12-decisions-and-roadmap.md`
- `README.md` et document consolidé.

## v0.5 — Correction de la direction visuelle à partir du logo fourni
- Fond sombre principal OLED pur `#000000`.
- Palette chromatique de MIRACraft limitée exclusivement aux couleurs visibles dans le papillon fourni par l'utilisateur.
- Retrait de la palette candidate précédente, qui comportait des couleurs non dérivées du logo.
- Boutons dark/light sélectionnés selon la fonction, le contexte et le contraste.
- Gradient conique du logo utilisé sur les boutons, avec finesse et précision réglables.
- Aucun halo diffus omniprésent et aucune couleur d'accent arbitraire.
- `specs/16-miracraft-visual-foundation.md` réécrit : échantillons représentatifs extraits des pixels opaques du logo, règles OLED, boutons, gradient, surfaces et critères VIS-001 à VIS-013.
- `specs/00-product-foundation.md` : principes visuels corrigés et distingués des paramètres encore ouverts.
- `specs/12-decisions-and-roadmap.md` : retrait de la proposition chromatique précédente et inscription des décisions utilisateur.
- `specs/15-design-system-component-management.md` : référence visuelle interne corrigée.
- README et document consolidé actualisés.
- Ordre et positions exacts des stops issus du logo.
- Épaisseur et arc du gradient selon les variantes de boutons.
- Animation ou gradient statique par défaut.
- Opacités des surfaces dérivées du reflet clair.
- Existence d'un thème clair global.
- Typographies et règles de contraste finales.

## v0.4 — Design System & Visual Foundation
- `specs/15-design-system-component-management.md` : architecture des Design Systems créés par les utilisateurs, tokens, composants, variantes, releases, bibliothèques, dépendances et critères d'acceptation.
- `specs/16-miracraft-visual-foundation.md` : proposition de palette et de système visuel propre à MIRACraft, explicitement soumise à validation utilisateur.
- Distinction formelle entre Platform Design System de MIRACraft, User-Created Design Systems et Brand Identity Systems.
- Clarification de la relation Brand → Design System → Product Design.
- Rappel des contraintes visuelles déjà communiquées : pas d'indigo imposé comme couleur d'action, boutons dark/light selon le contexte, gradient conique sur les boutons, réglage de finesse/précision, pas de halo omniprésent.
- La palette turquoise/azur/orchidée/rose/corail/ambre est une proposition et non une décision validée.
- Les neutres des thèmes clair et sombre sont également soumis à validation.
- Aucun choix de police ni d'accent dédié aux studios n'est figé.
- `00-product-foundation.md` : principes visuels séparés des valeurs non validées ; distinction des Design Systems ajoutée.
- `07-brand-engine.md` : frontière entre identité de marque et Design Systems clarifiée.
- `08-product-design-engine.md` : intégration du User Design System précisée.
- `12-decisions-and-roadmap.md` : propositions visuelles et décisions ouvertes ajoutées.
- README et document consolidé actualisés.
- Palette finale, gradient exact, boutons concernés, animation, typos, couleurs des studios et tokens visuels finaux.

## v0.3 — Asset & Resource Management
- Ajout de la spécification `14-asset-resource-management.md`.
- Définition des ressources, versions, représentations, dépendances, provenance, droits et adapters.

## v0.2 — Collaboration Platform
- Ajout de la spécification `13-collaboration-platform.md`.
- Définition du modèle individuel, équipe et organisation, collaboration temps réel, commentaires, review, handoff et historique.

## v0.1 — Architecture Foundation initiale
- Première organisation modulaire des fondations produit et des quatre moteurs prioritaires.


## v1.4 — Architecture technique et briques open source

- Ajout d'une proposition de stack React/TypeScript/Vite, NestJS, PostgreSQL/Drizzle, S3-compatible, BullMQ/Valkey et OIDC, avec statut proposé.
- Ajout du catalogue de composants open source, de leurs rôles, licences et limites.
- Ajout des architectures techniques Graphic, Brand, Animation et Product Design.
- Ajout des ADR proposés 019–027 et du plan POC.
- Mise à jour du README, glossaire et statut.
- Les ADR restent non acceptés ; les choix de canvas et de Penpot nécessitent encore des POC.

## v1.4 — précision des briques graphiques et animation

- Ajout de CanvasKit/Skia et Little CMS comme candidats différés, sans les accepter comme stack.
- Ajout de Motion Canvas comme piste code-first et clarification de la licence différente entre Theatre.js core (Apache-2.0) et Studio (AGPL-3.0).
- Clarification du rôle de React Flow, des limites de Penpot comme application séparée et de l'intégration Brand→Graphic.
- Extension des POC Brand et Product Design et séparation de la première tranche motion design du pipeline film complet.

## v1.5 — 3 décembre 2026

- Choix Supabase intégré : Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq.
- NestJS, Drizzle, BullMQ et Valkey retirés du socle initial par défaut ; conservés comme options conditionnelles.
- Ajout de `specs/56-supabase-backend-integration.md`.
- Ajout de `specs/57-graphic-scene-rendering-and-photo-pipeline.md`.
- Architecture du Graphic Engine clarifiée : graphe spatial typé, effets/masques dédiés, rigs et timeline séparés.
- CanvasKit/Skia précisé comme candidat WebGL2/WASM, pas un éditeur complet ni un WebGPU garanti.
- Correction WebCodecs : encodage/décodage ne fournit pas seul le muxing MP4/WebM.
- Ordre plateformes enregistré : Web → Capacitor iOS/Android → Electron desktop.
- Ajout ADR-028, ADR-029 et ADR-030 ; playbook de mise en place Supabase ajouté.


## v1.6 — Supabase et architecture technique des quatre moteurs (2026-12-03)

- Supabase retenu dans le périmètre Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq ; worker média/rendu séparé.
- Précisions Supabase ajoutées : RLS vs GRANT, `user_metadata` non fiable pour l'autorisation, JWT `app_metadata` potentiellement obsolète, vues `security_invoker`, fonctions `SECURITY DEFINER`, politiques UPDATE et Storage upsert.
- Supabase CLI 3.4.0+ utilise `config.jsonc` par défaut à l'initialisation ; TOML existant reste supporté.
- Object Versioning Storage est Public Alpha sur file buckets ; S3 ne supporte pas le versioning ; le versioning métier MIRACraft reste indépendant.
- URLs signées et CDN : pas de révocation individuelle, cache TTL séparé, stratégie de retrait urgent à prévoir.
- Graphic : `GraphicDocument` spatial indépendant du renderer ; CanvasKit candidat rendu WebGL2, Paper.js géométrie candidate, Fabric comparatif, Pixi réservé au candidat preview Animation.
- Animation : WebCodecs exige un muxer ; Mediabunny corrigé à MPL-2.0 ; FFmpeg license build audit.
- ML Kit Subject Segmentation Android déclaré beta sans SLA ; aucune dépendance multi-plateforme obligatoire.
- Product Design : React Flow réservé aux graphes ; Penpot confirmé comme application complète, comparée à un éditeur natif DOM/CSS.
- Création des docs TECHNICAL-DECISION-REVIEW, POC PLAN, SOURCES, OPEN SOURCE CATALOG et ROADMAP v1.6.


## v1.7 — Supabase-first et consolidation des quatre moteurs (3 décembre 2026)

- Intégration Supabase précisée : `@supabase/server` pour l'authentification des Edge Function handlers avec les nouvelles clés (`user`/`secret`).
- Ajout de garde-fous : project key dans `apikey`, `verify_jwt = false` uniquement avec validation du handler, variables de clés JSON, privilège `secret` minimisé.
- Limites Edge actualisées : mémoire, CPU, durée murale et absence de bibliothèques Node multithreadées telles que Sharp/libvips.
- Graphic : précision de l'interface sémantique de commandes et du moteur de règles déterministes de composition.
- Brand : délégation explicite du dessin et du rendu au Graphic Engine.
- Animation : séparation spatiale/temporelle, preview PixiJS et pipeline worker FFmpeg/WebCodecs/muxer.
- Product Design : traçabilité brief→sources→exigences→flows→écrans→prototype et provenance des preuves.
- Mise à jour catalogue OSS, recommandation technique, plan POC, roadmap, registre de décisions et sources officielles.
