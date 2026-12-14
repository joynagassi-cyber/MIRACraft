# MIRACraft — Architecture technique du Brand Engine

**Document :** `53-brand-engine-technical-design.md`  
**Statut :** Architecture métier proposée ; réutilisation du Graphic Engine retenue comme principe, détails soumis au POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur métier  
**Parent canonique :** `07-brand-engine.md`  
**Décisions liées :** ADR-024, ADR-028, ADR-029

## 1. But

Permettre de concevoir une identité de marque de bout en bout : comprendre le besoin, explorer des directions, créer des logos, construire un langage visuel, décliner les applications, produire une charte et publier un kit de marque versionné.

Brand est un moteur métier. Il ne duplique pas le moteur graphique : l'utilisateur ouvre ou crée les éléments visuels dans Graphic Engine, tandis que Brand gère leur sens, leurs relations, leurs règles, leurs versions et leurs usages.

## 2. Principe d'architecture

- `BrandDocument` contient les données propres à l'identité et à sa stratégie.
- Les logos, icônes, motifs et applications graphiques sont des `GraphicDocument` ou des références à leurs objets/versions.
- Les ressources (polices, photos, illustrations, textures) sont gérées par Asset & Resource Management.
- Les tokens et composants réutilisables sont gérés par Design System & Component Management.
- Une `BrandRelease` rassemble des références immuables vers les versions approuvées.

Brand ne possède pas un second renderer vectoriel ni un second pipeline de retouche photo.

## 2.1 Frontière avec Graphic et le système de conception

Brand ne crée pas de deuxième moteur de dessin. Le logo est créé et édité comme `GraphicDocument` avec les outils vectoriels et typographiques du Graphic Engine. Brand gère le brief, la signification, les variantes, les règles d'usage, les releases et les dépendances.

Une commande d'agent comme `brand.logo.create_concept` doit produire un brief de dessin et un plan de commandes Graphic ; `graphic.path.create`, `graphic.path.boolean` et les opérations de texte sont exécutées par Graphic. Les objets Brand référencent le document et les versions exactes plutôt que de recopier une géométrie propriétaire.

Les règles de palette, de typographie et de composants sont publiées via Design System Management. Une release ne modifie pas silencieusement les documents déjà créés : le gestionnaire de dépendances signale les consommateurs et propose une migration.

## 3. Modèle de données métier

| Entité | Responsabilité |
|---|---|
| `BrandProject` | Cycle de vie du travail de marque |
| `BrandBrief` | Besoin, public, contexte, contraintes et objectifs |
| `ResearchSource` | Source d'information et date de collecte |
| `BrandObservation` | Fait observé provenant d'une source |
| `BrandHypothesis` | Hypothèse à confirmer, non présentée comme un fait |
| `BrandPositioning` | Positionnement, promesse et différenciation décidés |
| `CreativeDirection` | Piste visuelle et justification |
| `LogoSystem` | Logo master, variantes et règles d'utilisation |
| `BrandPalette` | Couleurs, rôles et combinaisons |
| `TypographySystem` | Familles, styles et hiérarchie typographique |
| `VisualLanguage` | Motifs, iconographie, photographie et formes |
| `BrandApplication` | Applications : carte, affiche, social, présentation, etc. |
| `BrandGuideline` | Règles et exemples de bonne/mauvaise utilisation |
| `BrandRelease` | Ensemble approuvé, versionné et publiable |

Le modèle doit distinguer les informations saisies, les observations sourcées, les hypothèses, les suggestions IA et les décisions approuvées par l'utilisateur.

## 4. Capacités du Brand Studio

### 4.1 Brief et stratégie

Recueillir activité, public, contexte concurrentiel, objectifs, contraintes, personnalité souhaitée, valeurs, usages, langues et supports. L'agent peut aider à structurer et questionner le brief, mais ne doit pas présenter une étude de marché ou une recherche utilisateur comme réalisée sans sources réelles.

### 4.2 Direction créative

Créer plusieurs pistes distinctes et comparables : intention, mots-clés, références autorisées, moodboard, palettes candidates, typographies candidates, formes et règles visuelles. Chaque piste doit conserver ses choix et sa justification afin que l'utilisateur puisse comparer et sélectionner.

### 4.3 Logo de A à Z

- Explorer des concepts de symbole et de logotype.
- Construire le dessin avec les outils vectoriels du Graphic Engine.
- Éditer les points, courbes, épaisseurs, remplissages et géométrie.
- Exécuter les opérations booléennes via les capacités géométriques du Graphic Engine.
- Créer les variantes horizontale, verticale, symbole seul, monochrome, inversée et petites tailles.
- Vérifier lisibilité, contraste, proportions et zones de protection selon des règles configurées.
- Conserver le logo comme document vectoriel éditable, pas uniquement comme image générée ou SVG aplati.

Une image générée peut servir de référence ou de point de départ, mais la livraison d'un logo vectoriel éditable exige une reconstruction et une validation des chemins.

### 4.4 Système de marque

Construire palettes, rôles de couleurs, typographies, iconographie, style photographique, motifs, grilles, espacements, illustrations et règles d'application. Les couleurs d'une marque utilisateur sont indépendantes de la palette de l'interface MIRACraft.

### 4.5 Applications et guidelines

Créer des supports en réutilisant Graphic Engine : papeterie, cartes, affiches, réseaux sociaux, présentations, bannières, documents et premières règles d'interface. Générer une charte qui décrit la version publiée et les assets utilisés.

## 5. Intégration technique

| Besoin | Système propriétaire |
|---|---|
| Éditer un logo et une composition | Graphic Engine |
| Stocker les fichiers et versions | Asset & Resource Management + Supabase Storage |
| Enregistrer le brief et le modèle Brand | Supabase PostgreSQL, schéma versionné |
| Gérer couleurs/tokens/composants | Design System & Component Management |
| Créer les propositions IA | Agent Runtime + Model Gateway |
| Exécuter les modifications visuelles | Operation System + Graphic Engine |
| Générer les documents de charte | Publishing & Delivery + workers d'export |

Un objet Brand référence une révision de `GraphicDocument` et des versions d'assets précises. Il ne copie pas silencieusement le contenu et ne modifie pas le modèle graphique.

## 6. Versions et dépendances

Une `BrandRelease` est immuable. Elle référence les versions exactes du logo, des palettes, des fontes, des motifs, des applications et des règles approuvées. Quand une ressource change, le système identifie les applications et documents dépendants. Il propose une mise à jour ou une migration ; il ne réécrit pas automatiquement les créations consommateurs.

## 7. Commandes sémantiques proposées à l'agent

Exemples de capacités, non API finale :

- `brand.brief.extract_requirements`
- `brand.direction.create_candidates`
- `brand.logo.create_concept`
- `brand.logo.open_in_graphic_editor`
- `brand.palette.propose`
- `brand.typography.propose_pairing`
- `brand.application.create_from_release`
- `brand.guideline.generate`
- `brand.release.prepare`

Les commandes génèrent des objets et opérations typés. Le dessin réel est exécuté par Graphic Engine. L'agent ne certifie pas l'originalité juridique d'un logo ni la disponibilité d'une marque.

## 8. Critères d'acceptation

- `BRDT-001` Un projet Brand conserve brief, stratégie, pistes, règles, applications et releases liés.
- `BRDT-002` Chaque logo variant référence un master et un document Graphic source.
- `BRDT-003` Une release publiée est immuable et peut être restaurée.
- `BRDT-004` Un changement de logo/palette indique les applications impactées.
- `BRDT-005` Les licences de fonte et ressources ont un statut explicite, y compris inconnu.
- `BRDT-006` Les règles automatiques ne s'exécutent que si elles sont mesurables et configurées.
- `BRDT-007` Les suggestions IA restent distinctes des faits et décisions approuvées.
- `BRDT-008` Brand fonctionne avec le même Graphic Engine que Graphic Studio, sans moteur de rendu dupliqué.
- `BRDT-009` Un logo livré comme vectoriel conserve des chemins modifiables et un export testé.
- `BRDT-010` La génération de charte indique les versions de toutes les ressources utilisées.

## 9. POC requis

1. Créer un brief de marque et différencier sources, observations et hypothèses.
2. Proposer trois directions créatives, en conserver une et la modifier.
3. Construire un logo vectoriel dans Graphic Engine et produire ses variantes.
4. Créer une palette et un système typographique.
5. Décliner une carte et un visuel social en utilisant la même release.
6. Modifier la palette, mesurer les dépendances et n'appliquer les mises à jour qu'après validation.
7. Exporter une charte et un kit de marque depuis les versions épinglées.

## 10. Risques et limites

- Un logo raster vectorisé automatiquement peut contenir trop de points ou des contours incorrects ; prévoir nettoyage et édition.
- Les suggestions de noms, slogans et symboles n'impliquent pas de vérification juridique.
- Les polices et assets tiers ont des licences séparées de celles des bibliothèques.
- La cohérence visuelle automatique doit être mesurée sur des règles explicites ; ne pas réduire le jugement de direction artistique à un score générique.

## 11. Références

- Graphic Engine : `52-graphic-engine-technical-design.md`
- Asset Management : `14-asset-resource-management.md`, `45-resource-ingestion-versioning-storage.md`
- Design Systems : `15-design-system-component-management.md`, `47-design-system-component-authoring.md`, `48-design-system-library-release-integration.md`
- Interopérabilité : `10-studio-interoperability.md`

---

**Limite :** Brand Engine est spécifié comme moteur métier qui réutilise Graphic. Le parcours complet est à prouver par POC avant d'ouvrir la construction de toutes les fonctionnalités avancées.

## Amendement du 2026-12-11 — ADR-037 et ADR-038

Brand et Graphic partagent un même environnement de création et des composants d'édition, mais
conservent des modèles métier distincts : Brand produit un `BrandSystemV1`, Graphic un
`GraphicDocumentV1`. `BrandDocument` désigne ici le modèle métier historique de Brand ; il ne
fusionne pas avec le document Graphic. Les releases Brand sont immuables (snapshot et empreintes) ;
les modes `pinned`, `follow-latest` et `selective` restent conçus, l'implémentation initiale se
limitant à `pinned` et à l'application explicite d'une nouvelle release.
