# Intégration des moteurs — dossier de travail

**Statut :** décision enregistrée (ADR-031) ; POC headless FigCraft validé (GO WITH RESERVES) ; gateway natif validé ; transport Web non validé
**Dernière revue :** 2026-12-05
**Propriétaire :** architecture produit MIRACraft

Ce dossier contient les contrats et plans qui appliquent la décision : FigCraft comme socle de composition, PhotoCraft comme moteur raster, VectorCraft comme moteur vectoriel, une seule interface MIRACraft.

## Documents

| Document | Rôle |
|---|---|
| [ADR-031](../architecture/v1.7/adr/ADR-031.md) | Décision, périmètre repris/exclu, conséquences sur les ADR existants, risques |
| [engine-gateway.md](engine-gateway.md) | Contrat versionné entre MIRACraft et les trois moteurs |
| [project-format.md](project-format.md) | Conteneur `.miracraft`, manifeste, liens entre documents |
| [d-pater.md](d-pater.md) | Composition d'affiches déterministe, score et porte qualité |
| [verification-2026-12-04.md](verification-2026-12-04.md) | Faits vérifiés, corrections et points non vérifiés |
| [poc/FIGCRAFT-HEADLESS-POC.md](poc/FIGCRAFT-HEADLESS-POC.md) | Preuve headless : compilation, scénario complet, exports, réserves |
| [v0-baseline-2026-12-05.md](v0-baseline-2026-12-05.md) | Contrôles de départ rejoués : TS, Render, gateway Rust, docs, SBOM |
| [supabase-projects.md](supabase-projects.md) | Schéma Supabase des projets, RLS, rejeu des 18 contrôles |
| [v1-wasm-plan.md](v1-wasm-plan.md) | Plan d'exécution V1 : transport WASM, worker, polices, budgets G1 |
| [v1-agent-first-plan.md](v1-agent-first-plan.md) | **Plan V1 proposé (ADR-037)** : boucle agentique, documents Graphic SVG et Product Design DOM, opérations ciblées, FigCraft suspendu pour la première version |
| [ADR-038](../architecture/v1.7/adr/ADR-038.md) | **Studio visuel unifié Graphic + Brand** et **Brand System transversal** : modèle à quatre niveaux, releases, consommation contrôlée |

## Amendement 2026-12-10 — ADR-037 (proposé)

Pour la première version utile, l'intégration FigCraft/WASM est **suspendue**. La priorité est de
valider la boucle `décrire → l'agent crée un document structuré → l'utilisateur ajuste → l'agent
reprend sans écraser` sur deux documents natifs :

- **Graphic** : `GraphicDocumentV1`, rendu/édition SVG, export PNG/PDF ;
- **Product Design** : `ProductDocumentV1`, rendu/édition HTML/CSS/React, export HTML/PNG/PDF.

Les documents restent la source de vérité ; l'agent produit des opérations ciblées sur des objets à
identifiants stables. Les étapes FigCraft ci-dessous restent l'option moteur long terme, pas le
chemin critique de la V1.

ADR-038 précise l'organisation fonctionnelle : Graphic et Brand partagent le même environnement de
création visuelle ; le Brand System est un service de ressources transversal consommé par Graphic et
Product Design, avec des releases et des modes de liaison `pinned` / `follow-latest` / `selective`.
Aucune mise à jour de marque n'est silencieuse.

## Frontière

```
MIRACraft Experience (React/TS)
  interface unique, canevas, panneaux, assets, agent
        │
MiraEngineGateway (contrat JSON versionné, hors processus)
        │
  ┌─────┴──────────┬──────────────────┐
FigCraft        PhotoCraft         VectorCraft
composition     raster             vecteur
```

Les interfaces d'origine ne sont pas intégrées. Chaque moteur conserve ses dépendances, son verrouillage craft-libs et son document natif.

## Ordre d'exécution

| Étape | Résultat | Critère de sortie | État |
|---|---|---|---|
| 1 | Compiler FigCraft sans son interface | créer, modifier, enregistrer, rouvrir et exporter via un host CLI ; aucune dépendance egui | **fait** (POC) |
| 2 | Construire l'interface MIRACraft autour du moteur | affiche éditable créée sans ouvrir FigCraft | à faire |
| 3 | Raccorder PhotoCraft | image raster importée, modifiée, enregistrée dans le projet | à faire |
| 4 | Raccorder VectorCraft | illustration créée et modifiée dans le même projet | à faire |
| 5 | Construire D-PATER | variantes générées, scorées, corrigées, éditables | à faire |
| 6 | Valider le parcours commercial | A4 impression et 1080 × 1350, exports PNG/SVG/PDF, réouverture | à faire |

## Preuves bloquantes avant l'étape 3

- **Bindings headless PhotoCraft et VectorCraft.** Les deux moteurs compilent en WASM avec leur UI egui. Aucun binding moteur documenté n'existe. Il faut une preuve de création/édition/export sans UI avant de promettre leur raccordement.
- **Export inter-moteurs.** FigCraft exporte sa composition, pas les documents liés. La recomposition à la résolution cible et le rapport de pertes doivent être démontrés.

Tant que ces deux preuves ne sont pas obtenues, les étapes 3 et 4 restent des hypothèses de calendrier.

## Ce qui change dans la baseline v1.7

- Le `GraphicDocument` natif MIRACraft n'est plus le document de composition ; le document FigCraft l'est.
- Les ADR-023 et ADR-029 (sélection du renderer Graphic) sont remplacés pour Graphic.
- ADR-011 est amendé : un document natif par moteur, un conteneur MIRACraft.
- ADR-019, ADR-028 et ADR-030 restent valides.
- Les spécifications 02, 06, 30, 45, 52, 56 et 57 doivent être alignées lors de la prochaine révision documentaire.

## Règles de travail

- Ne pas créer de workspace Cargo commun aux trois moteurs.
- Ne pas exposer les interfaces d'origine, même en iframe.
- Ne pas exposer les 697 commandes FigCraft telles quelles.
- Ne pas promettre d'undo atomique inter-moteurs avant sa spécification.
- Ne pas modifier les documents natifs hors du moteur propriétaire.
- Toute mise à jour upstream exige un test de compatibilité et une mise à jour du manifeste.
