# ADR — Architecture Decision Records

Les ADR enregistrent les choix et leurs preuves. Un ADR proposé n'est pas une décision acceptée. ADR-037 et ADR-038 sont **actifs pour l'exécution de la V1** mais ne sont pas déclarés « Accepté » tant que le propriétaire ne l'a pas validé explicitement.

| ADR | Sujet | Statut (révision du 2026-12-11) |
|---|---|---|
| 019 | Web application et chargement des studios | Accepté pour l'ordre Web → mobile → desktop (ADR-030) |
| 020 | Backend NestJS | Supersédé par ADR-028 |
| 021 | PostgreSQL + Drizzle | Supersédé par ADR-028 |
| 022 | Stockage objet + BullMQ/Valkey | Supersédé par ADR-028 pour le socle initial |
| 023 | Interaction, géométrie et rendu Graphic | Remplacé pour Graphic par ADR-037 (Graphic SVG) ; historique conservé |
| 024 | Réutiliser Graphic dans Brand | Amendé par ADR-038 : environnement partagé, modèles de document distincts |
| 025 | Preview, timeline et rendu Animation | Proposé, preuve POC requise |
| 026 | Penpot ou UI native | Proposé, comparaison POC requise |
| 027 | Model Gateway et orchestration IA | Proposé |
| 028 | Supabase comme backend managé | Accepté dans le périmètre défini ; POC d'intégration requis |
| 029 | Renderer Graphic et graphe de scène | Remplacé pour Graphic par ADR-037 (Graphic SVG) ; historique conservé |
| 030 | Ordre de livraison Web, mobile, desktop | Accepté |
| 031 | FigCraft socle, PhotoCraft raster, VectorCraft vecteur | Supersédé comme stratégie active par ADR-037 ; historique et preuves POC conservés |
| 032 | Transport WebAssembly de FigCraft vers le navigateur | Option historique, hors chemin critique depuis ADR-037 |
| 033 | Journal de projet append-only et undo par moteur | Option historique, hors chemin critique depuis ADR-037 |
| 034 | Assets adressés par contenu, provenance et licences | Accepté — applicable à la V1 |
| 035 | Cache d'aperçus indexé par document, révision, paramètres et version moteur | Option historique, hors chemin critique depuis ADR-037 |
| 036 | Gel du format prototype et import one-way vers FigCraft | Accepté historiquement, hors chemin critique depuis ADR-037 |
| 037 | Architecture V1 agent-first, documents structurés, FigCraft hors chemin critique | Actif pour la V1 — validation formelle du propriétaire en attente |
| 038 | Studio visuel unifié Graphic + Brand et Brand System transversal | Actif — décision fonctionnelle ; validation formelle en attente |
| 039 | Skia comme moteur unique de Graphic (CanvasKit + skia-canvas) | **Accepté le 2026-12-12** ; amende ADR-037 pour le seul périmètre Graphic |
