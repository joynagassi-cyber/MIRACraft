# Plan V1 — plateforme agentique, documents structurés

**Statut :** Actif pour l'exécution M0–M2 — [ADR-037](../architecture/v1.7/adr/ADR-037.md) et
[ADR-038](../architecture/v1.7/adr/ADR-038.md) sont actifs, leur validation formelle par le
propriétaire est en attente

**Date :** 2026-12-10, révisé le 2026-12-11
**Propriétaire :** architecture produit MIRACraft
**Maquette de référence :** [miracraft-studios-v5.html](../../../miracraft-studios-v5.html)

## 0. État d'implémentation au 2026-12-11

La première tranche de M0/M1 est livrée **techniquement** dans le prototype React/TypeScript :

- `BrandSystemV1` : tokens, assets, règles, releases immuables (snapshot + empreintes), migration
  depuis le `BrandDocument` historique, stockage local avec contrôle d'immuabilité ;
- `GraphicDocumentV1` : schéma Zod, `brandRef` et résolution des tokens à la release épinglée ;
- agent simulé déterministe : demande de campagne reconnue, trois supports créés et épinglés à la
  release courante, aucune dépendance LLM ;
- éditeur Brand + Graphic partagé : publication d'une release, impact des tokens, application
  explicite aux pages, deux portes d'entrée et modes de studio distincts ;
- **Product Design Studio** : `ProductProjectV1` comme ensemble de documents métier typés et reliés
  (`ProductBrief`, `ProblemStatement`, sources/observations, hypothèses, exigences, critères, cas
  d'usage, architecture de l'information, parcours, wireframes, `UIScreen` DOM/CSS, composants,
  Design System produit, prototype, validations, décisions, handoff). Les artefacts ont des IDs
  stables, une provenance explicite et des relations traçables ; le Brand System est consommé par
  un mapping explicite de tokens vers variables CSS ;
- agent Product Design simulé et déterministe : création du scénario complet, modification ciblée
  du parcours d'inscription (découvrir avant de créer un compte), impact limité aux exigences, cas
  d'usage, parcours, écran, interaction et décision concernés ;
- interface Product Design : conversation, navigation d'artefacts, parcours éditable avec
  `@xyflow/react` 13.1.0 (MIT), wireframes structurés, écrans DOM/CSS éditables, prototype
  déclaratif avec navigation clavier, validation déterministe et package de handoff ;
- sauvegarde locale du `ProductProjectV1` avec contrôle de révision et réouverture.

Livré en complément : exports Graphic **SVG** et **PNG** depuis l'interface, édition manuelle des
textes et des éléments, modification ciblée du titre par l'agent, et recette navigateur des trois
piliers (`npm run smoke:mvp-pillars`). Non livré : Operation Bus, agent simulé généralisé hors
scénario de démonstration, éditeur SVG complet de la V1, export PDF, exports Product HTML/PNG/PDF,
tests Playwright de bout en bout et isolation entre deux comptes authentifiés. Les modes
`follow-latest` et `selective` restent conçus mais ne sont pas implémentés ; seul `pinned` avec
application explicite l'est.

**Validation MVP (2026-12-11) :** la recette navigateur valide de bout en bout Brand (création,
palette, typographie, persistance, ajout de release), Graphic (affiche A4, typographie Brand résolue,
édition manuelle et agentique, exports SVG/PNG) et Product Design (artefacts, prototype, validation
`r2`, handoff, persistance). Elle utilise l'agent simulé, sans fournisseur LLM. Détail et réserves :
[`mvp-pillars-validation-2026-12-11.md`](mvp-pillars-validation-2026-12-11.md). ADR-037 et ADR-038
restent en attente de validation formelle ; le Jalon 2 n'est pas accepté fonctionnellement.

**Audit bêta privée (2026-12-11) :** la recette `npm run smoke:private-beta` rejoue trois piliers
avec 15 captures, deux Brand, quatre demandes Graphic et trois projets Product, dont les exports,
la persistance et la clarification. Recommandation : **GO conditionnel** pour une bêta fermée,
**NO-GO** pour une bêta ouverte. Détail : [`private-beta/README.md`](private-beta/README.md). Cet
audit ne prononce pas l'acceptation des ADR-037/038.

**Recette d'acceptation Product Design (2026-12-11) :** partielle. La chaîne complète, l'édition
structurée, le prototype et la persistance sont démontrés. En revanche, une demande naturelle
produisait encore le scénario fixe « Carnet d'apprentissage » et la continuité agentique restait
limitée aux intentions scriptées. L'acceptation fonctionnelle du Jalon 2 n'est pas prononcée.
Détail : [`product-design-acceptance.md`](product-design-acceptance.md).

**PD-COR-01 (2026-12-11) :** implémenté et testé. L'agent simulé extrait domaine, utilisateurs,
objectifs, fonctionnalités, contraintes et informations manquantes, puis génère un projet
contextualisé pour la lecture, les rendez-vous ou le budget. Les demandes incomplètes déclenchent
une clarification et les domaines hors périmètre sont refusés. La recette complémentaire valide les
trois domaines, le hors périmètre, la reformulation et le changement de projet. **PD-COR-01-R1**
(`3c51af7`, `e104e25`) corrige les deux écarts relevés : la clarification reprend le contexte du tour précédent
et les dépendants sont signalés `needs_review` sans réécriture ; une édition humaine ne lève plus
le drapeau, seule une résolution explicite le fait. **PD-COR-01 est accepté dans son périmètre
depuis le 2026-12-11** ; le Jalon 2 reste non accepté. Détail :
[`pd-cor-01-r1.md`](pd-cor-01-r1.md).

**PD-COR-02 (2026-12-14) :** implémenté et testé techniquement, non accepté. Les validations sont
versionnées par exécution, avec révision évaluée, empreinte de contenu, version de moteur et
historique immuable. `validation_stale` est calculé indépendamment de `needs_review`. Les
attestations humaines sont rattachées à une révision exacte et deviennent périmées après toute
évolution métier. Détail : [`pd-cor-02-validation-versioning.md`](pd-cor-02-validation-versioning.md).


## 1. Objectif

Prouver la boucle centrale de MIRACraft sur un environnement visuel unifié et un document Product
Design :

> décrire → l'agent crée un Brand System et/ou un document structuré → l'utilisateur ajuste →
> l'agent reprend sans détruire les ajustements → sauvegarder, rouvrir, exporter.

La V1 valide aussi que le **Brand System est une ressource transversale** consommée par Graphic et
Product Design, avec des mises à jour contrôlées. Elle ne cherche pas la parité avec Figma,
Photoshop ou Illustrator.

## 2. Les trois couches

```text
INTENTION
  champ de saisie · conversation · sélection · modification visuelle
        │
        ▼
AGENT ORCHESTRATOR
  comprendre · planifier · choisir les capacités · proposer · exécuter après accord · vérifier
        │  opérations typées sur des objets identifiés
        ▼
DOCUMENTS STRUCTURÉS
  BrandSystemV1 (ressource transversale : tokens, assets, règles, releases)
        │
        ├───────────────────────────┐
        ▼                           ▼
  GraphicDocumentV1            ProductProjectV1
  (SVG, brandRef)              (documents produit typés, DOM/CSS, brandRef)
        │                           │
        ▼                           ▼
  éditeur SVG + export PNG/PDF  éditeur DOM + aperçu + export HTML/PNG/PDF
```

Règle fondatrice : **l'agent ne produit pas du HTML ou du SVG brut**. Il produit des opérations
sur un document dont les objets ont des identifiants stables. Le HTML/SVG/DOM est une
représentation ; le document MIRACraft est la source de vérité. Le Brand System est une source
unique : les documents le référencent, ils ne le dupliquent pas.

## 3. Architecture commune

| Couche | Responsabilité V1 |
|---|---|
| Shell | navigation, projets, préférences, i18n, états de sauvegarde (réutiliser le shell Aurora) |
| Agent Orchestrator | un seul orchestrateur, outils typés, sortie structurée validée, contexte du document |
| Operation Bus | proposition, validation, accord, application, historique, undo |
| Document Store | JSON versionné, identifiants stables, assets content-addressed, sauvegarde locale |
| Brand System | service transversal : tokens, assets, composants, règles, releases |
| Renderer/Editor | Graphic + Brand : SVG ; Product Design : DOM React |
| Export | PNG/PDF pour Graphic ; HTML/PNG/PDF pour Product Design, avec rapport de pertes |

Le shell, l'Operation Bus et le Brand System sont communs. L'environnement visuel (Brand + Graphic)
partage le même éditeur ; Product Design conserve sa surface DOM.

## 3 bis. Modèle à quatre niveaux et Brand System transversal

Graphic et Brand ne sont pas deux studios indépendants. Ils partagent le même environnement de
création visuelle et des composants d'édition ; la distinction est portée par les documents, les
workflows et les ressources. Le Hub conserve **deux portes d'entrée** (Brand, Graphic) qui ouvrent
le même environnement, avec un mode actif visible. Les modèles métier restent distincts :
`BrandSystemV1` pour Brand, `GraphicDocumentV1` pour Graphic.

| Niveau | Rôle | Exemple |
|---|---|---|
| **Brand** | Entreprise ou organisation | Acme |
| **Brand System** | Identité structurée et versionnée | Acme v1.0 : wordmark, tokens, typographie, règles |
| **Creative Project** | Projet de création multi-documents | Campagne de lancement |
| **Creative Document** | Support natif éditable | Affiche A3, post 1080 × 1350, flyer A5 |

### 3 bis.1 Schéma Brand System V1

```ts
type BrandSystemV1 = {
  schema: 'miracraft.brand/1';
  id: string;
  name: string;
  revision: number;
  currentReleaseId: string;
  releases: BrandRelease[];
  tokens: BrandToken[];
  assets: BrandAsset[];
  components: BrandComponent[];
  rules: BrandRule[];
  guidelines: GuidelineSection[];
};

type BrandRelease = {
  id: string;
  version: string;          // semver
  createdAt: string;
  immutable: true;
  manifestSha256: string;   // empreinte du manifeste canonique
  resourceVersions: BrandResourceVersion[]; // versions exactes ou snapshots figés
  tokenIds: string[];
  assetIds: string[];
  componentIds: string[];
  ruleIds: string[];
};

type BrandResourceVersion = {
  resourceId: string;
  version: string;          // version exacte consommée
  sha256?: string;          // empreinte du snapshot si la ressource est figée
};

type BrandToken = {
  id: string;
  name: string;             // "color.primary", "font.display"
  type: 'color' | 'typography' | 'spacing' | 'radius' | 'border' | 'effect';
  value: string | number;
  role?: string;            // "fond", "texte", "accent"
  description?: string;
};

type BrandAsset = {
  id: string;
  type: 'logo' | 'wordmark' | 'icon' | 'image';
  sha256: string;
  variants?: string[];
  license?: string;
};

type BrandComponent = {
  id: string;
  name: string;
  variants: string[];
  rules?: string[];
};

type BrandRule = {
  id: string;
  scope: 'color' | 'typography' | 'logo' | 'layout' | 'usage';
  statement: string;
  severity: 'info' | 'warning' | 'error';
};

type BrandRef = {
  brandSystemId: string;
  brandReleaseId: string;
  mode: 'pinned' | 'follow-latest' | 'selective';
};
```

Les tokens ne suffisent pas : les assets, composants et règles font partie du Brand System. La V1
se limite volontairement à un Brand System, une release, 6–8 tokens, un wordmark et 1–2 règles.

Une release est **techniquement immuable** : son manifeste canonique porte une empreinte SHA-256,
les ressources qu'elle référence sont versionnées ou figées par snapshot, et la release est stockée
en append-only. Toute modification crée une nouvelle release ; une release publiée n'est jamais
réécrite.

### 3 bis.2 Consommation et versionnement

- Chaque `GraphicDocumentV1` et `ProductProjectV1` porte un `brandRef`.
- Le rendu résout les tokens et assets depuis la release référencée.
- `pinned` : le document reste sur la release choisie.
- `follow-latest` : le document suit la dernière release, mais l'application est proposée avec un
  diff ; jamais silencieuse.
- `selective` : l'utilisateur choisit les tokens/assets à mettre à jour.
- Aucune duplication implicite : les documents référencent, ils ne copient pas.
- Product Design convertit les tokens en variables CSS ; Graphic les applique aux objets.

**Périmètre d'implémentation initial.** La conception conserve les trois modes. M0–M2 implémentent
`pinned` et l'**application explicite** d'une nouvelle release ; `follow-latest` et `selective` sont
spécifiés mais différés après la V1. Aucun mode ne met à jour un document silencieusement.


## 4. Document Graphic V1

### 4.1 Schéma

```ts
type GraphicDocumentV1 = {
  schema: 'miracraft.graphic/1';
  id: string;
  title: string;
  revision: number;
  updatedAt: string;
  pages: GraphicPage[];
  assets: AssetRef[];
  fonts: FontRef[];
  brandRef: BrandRef;
  metadata: { author?: string; locale: 'fr' | 'en'; };
};

type GraphicPage = {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: 'px' | 'mm' | 'cm';
  dpi: number;
  bleed: number;
  background: string;
  objects: GraphicObject[];
};

type GraphicObject = {
  id: string;                 // stable, jamais réutilisé
  type: 'text' | 'rect' | 'ellipse' | 'image' | 'group';
  name: string;               // nom lisible : "Titre", "Fond", "Logo"
  x: number; y: number;
  width: number; height: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  visible: boolean;
  style: GraphicStyle;
  text?: string;
  assetSha256?: string;
  children?: GraphicObject[];
};

type GraphicStyle = {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  align?: 'left' | 'center' | 'right';
  color?: string;
};
```

### 4.2 Règles

- Chaque objet a un `id` stable et un `name` lisible ; l'agent cible l'un ou l'autre, jamais une
  position approximative.
- Une modification d'agent ne remplace que les propriétés ciblées. Les autres objets et les
  ajustements manuels restent intacts.
- Les assets sont adressés par contenu (SHA-256) ; le document ne duplique pas les octets.
- Les couleurs, typographies et espacements référencent les tokens du Brand System ; une valeur
  littérale reste possible mais est signalée.
- Le document conserve `brandRef` avec la release utilisée et le mode de liaison.
- Les polices sont déclarées avec licence et source ; une police absente produit un avertissement,
  pas une substitution silencieuse.
- Les dimensions physiques, les fonds perdus et le DPI sont portés par la page, pas par le rendu.

### 4.3 Rendu et édition

- **Première intention : Fabric.js** comme couche d'interaction (sélection, transformation, texte,
  images), avec un adaptateur vers `GraphicDocumentV1`. Le JSON de Fabric n'est jamais la source de
  vérité.
- **Alternative : SVG natif + SVG.js** si Fabric bloque sur le texte, les polices ou l'export.
- **Konva n'est pas retenu comme fondation principale** : son rendu Canvas n'exporte pas nativement
  en SVG.
- Export SVG depuis le document ; PNG par rasterisation ; PDF via Chromium/Puppeteer avec limites
  déclarées (polices, fonds perdus, colorimétrie).

## 5. Document Product Design V1

### 5.1 Schéma

`ProductDocumentV1` désigne la famille de documents produit. L'implémentation V1 est
`ProductProjectV1`, un conteneur versionné d'artefacts métier typés et reliés — et non un objet JSON
indifférencié. Chaque artefact possède un identifiant stable, une provenance explicite et des
relations traçables.

```ts
type ProductProjectV1 = {
  schema: 'miracraft.product/1';
  id: string;
  title: string;
  revision: number;
  updatedAt: string;
  brandRef: BrandRef;
  metadata: { locale: 'fr' | 'en'; fictional: boolean };
  brief: ProductBrief | null;
  problem: ProblemStatement | null;
  sources: ResearchSource[];
  observations: ResearchObservation[];
  hypotheses: Hypothesis[];
  requirements: Requirement[];
  acceptanceCriteria: AcceptanceCriterion[];
  useCases: UseCase[];
  informationArchitecture: InformationArchitecture | null;
  flows: UserFlow[];
  diagrams: Diagram[];
  wireframes: Wireframe[];
  screens: UIScreen[];
  components: UIComponentDefinition[];
  designSystem: DesignSystemReference | null;
  prototype: Prototype | null;
  validationRuns: ValidationRun[];
  decisions: DecisionRecord[];
  handoff: HandoffPackage | null;
  links: TraceLink[];
};

type UIScreen = {
  id: string;
  name: string;
  width: number;
  height: number;
  root: UINode;
  breakpoints: Breakpoint[];
};

type UINode = {
  id: string;
  type: 'frame' | 'stack' | 'text' | 'button' | 'input' | 'image' | 'nav' | 'card' | 'list' | 'icon';
  name: string;
  props: Record<string, string | number | boolean>;
  style: Record<string, string | number | boolean>;
  componentRef?: { componentId: string; variantId?: string };
  children: UINode[];
};

type PrototypeInteraction = {
  id: string;
  screenId: string;
  nodeId: string;
  trigger: 'tap' | 'hover' | 'focus' | 'submit';
  action: {
    type: 'navigate' | 'set-state' | 'open-overlay' | 'close-overlay';
    targetScreenId?: string;
    stateKey?: string;
    stateValue?: string | boolean;
  };
};
```

Les parcours et diagrammes sont des graphes natifs de nœuds et transitions ; React Flow n'est
qu'une surface d'édition. Les wireframes restent des structures de blocs, pas des captures.

### 5.2 Règles

- Le document est un arbre d'écrans et de composants, pas du HTML arbitraire.
- Le rendu React est généré depuis l'arbre ; l'utilisateur sélectionne un nœud et modifie ses
  propriétés.
- Les tokens (couleurs, typographies, espacements) sont partagés entre écrans et référencent le
  Brand System ; ils sont convertis en variables CSS au rendu.
- Le document conserve `brandRef` avec la release utilisée et le mode de liaison.
- Les liens de prototype sont des données, pas des handlers codés en dur.
- L'export HTML est une projection du document, pas la source.

### 5.3 Rendu et édition

- **DOM React** pour l'édition et l'aperçu ; pas de Canvas.
- Aperçu interactif des liens de prototype.
- Export HTML statique + PNG/PDF via Chromium.
- La génération de code de production est hors V1.

## 6. Operation System minimal

### 6.1 Schéma

```ts
type Operation = {
  id: string;
  documentId: string;
  baseRevision: number;
  capability:
    | 'document.create'
    | 'page.add'
    | 'object.add'
    | 'object.update'
    | 'object.move'
    | 'object.delete'
    | 'brand.create'
    | 'brand.token.update'
    | 'brand.asset.add'
    | 'brand.rule.add'
    | 'brand.release.publish'
    | 'brand.update.apply'
    | 'screen.add'
    | 'node.add'
    | 'node.update'
    | 'link.add'
    | 'export';
  targetIds: string[];
  params: Record<string, unknown>;
  risk: 'low' | 'medium' | 'high';
  status: 'draft' | 'validated' | 'awaiting_approval' | 'approved' | 'applied' | 'failed' | 'cancelled';
  createdBy: 'user' | 'agent';
  createdAt: string;
};
```

### 6.2 Cycle

1. L'agent ou l'interface produit une ou plusieurs opérations `draft`.
2. Le validateur vérifie le schéma, les identifiants cibles, les préconditions et la révision.
3. La proposition est présentée : aperçu en pointillés sur la surface, liste des changements.
4. L'utilisateur **accepte** ou **refuse**. Rien n'est appliqué sans accord.
5. Les opérations sont appliquées dans l'ordre, avec une révision de base vérifiée.
6. L'historique conserve les opérations et permet l'undo/redo.

### 6.3 Règle de préservation

Une opération d'agent doit être **ciblée** :

- `object.update { targetIds: ['obj_title'], params: { text: 'Nuit de louange', fontSize: 96 } }`
- jamais `document.replace { content: '...' }` pour une modification locale.

C'est cette règle qui garantit que les ajustements précédents de l'utilisateur ne sont pas écrasés.

## 7. Agent Orchestrator

### 7.1 Boucle

En M0–M2, l'agent est **simulé** : il expose les mêmes entrées/sorties que l'orchestrateur cible et
produit des opérations **déterministes**. Aucun fournisseur LLM n'est requis avant M3. Le serveur hérité Agnes/CopilotKit n'est pas branché sur les studios V1 et ne
constitue pas un choix de fournisseur.

1. **Comprendre** : intention, contraintes, studio, document courant, sélection.
2. **Clarifier** : au maximum 1–2 questions si une information bloque la création.
3. **Planifier** : choix du type de document, des capacités et des opérations.
4. **Proposer** : opérations validées + aperçu ; l'utilisateur accepte ou refuse.
5. **Exécuter** : application des opérations après accord.
6. **Vérifier** : structure, complétude, absence d'objets cassés.
7. **Reprendre** : sur une demande ultérieure, résoudre la cible par `id` ou par nom, modifier
   uniquement les propriétés concernées.

### 7.2 Outils typés

L'agent dispose d'un petit nombre d'outils, pas d'un accès libre au document :

- `get_document_summary` ;
- `get_selection` ;
- `create_brand_system` / `update_brand_token` / `add_brand_asset` / `publish_brand_release` ;
- `create_graphic_document` / `create_product_document` (avec `brandRef`) ;
- `add_object` / `update_object` / `move_object` / `delete_object` ;
- `add_screen` / `update_node` / `add_link` ;
- `apply_brand_update` ;
- `export_document`.

Chaque outil a un schéma d'entrée/sortie et une précondition de révision.

### 7.3 Contexte

Le contexte envoyé au modèle est compact :

- résumé du document (pages, objets, noms, types, positions) ;
- sélection courante ;
- dernière intention ;
- Brand System et release référencés, avec les tokens disponibles ;
- contraintes de style et de format ;
- capacités disponibles.

Pas de pixels, pas de fichiers binaires, pas de secrets.

### 7.4 Garde-fous

- Sortie structurée validée par Zod ; une sortie invalide est rejetée et redemandée une fois.
- Aucune opération destructive sans confirmation explicite.
- Aucun accès réseau ou fichier non déclaré.
- Budget de tokens et limite d'opérations par tour.
- Les suggestions de l'agent ne sont ni une vérité de marque ni une validation utilisateur.

## 8. Choix techniques V1

| Sujet | Choix | Alternative / limite |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite (existant) | conserver le shell Aurora |
| Graphic | Fabric.js + `GraphicDocumentV1` | SVG natif/SVG.js si Fabric bloque ; Konva rejeté comme fondation ; Polotno est une référence fonctionnelle/concurrentielle uniquement, pas une dépendance approuvée |
| Product Design | React DOM + `ProductProjectV1` | pas de Canvas |
| Agent | orchestrateur unique, outils typés, sortie Zod ; **agent simulé en M0–M2** | fournisseur réel à M3 ; multi-agent hors V1 |
| Modèle | **aucun fournisseur LLM imposé en M0–M2** ; opérations déterministes | fournisseur et clé serveur choisis à M3 |
| Stockage | IndexedDB pour documents/assets, localStorage pour préférences | Supabase plus tard |
| Export Graphic | SVG, PNG, PDF via Chromium | PDF professionnel complet hors V1 |
| Export Product | HTML, PNG, PDF via Chromium | code de production hors V1 |
| Tests | `node:test` pour schémas/opérations ; Playwright pour la boucle | pas de test visuel exhaustif en V1 |

## 9. Tranches verticales

### 9.1 Brand System — Acme v1.0

**Intention de test :** « Crée l'identité d'Acme, un café de quartier : chaleureux, artisanal,
accessible. »

**Ce que l'agent crée :**

- un Brand System avec wordmark, palette et tokens (`color.primary`, `color.background`,
  `color.text`, `color.accent`), typographie, 1–2 règles et une release `v1.0` ;
- un asset wordmark avec provenance/licence.

**Ce que l'utilisateur fait :**

- change une couleur, une police ou une règle ;
- publie une release `v1.1` ;
- vérifie que les documents liés ne changent pas silencieusement.

**Preuves :**

- tokens et assets ont des `id` stables ;
- une release est immuable : manifeste canonique, empreinte vérifiable, ressources versionnées ou
  figées par snapshot ;
- une release publiée n'est jamais réécrite ; `v1.1` crée une nouvelle release ;
- un document Graphic peut référencer explicitement `v1.0` ou `v1.1`.

### 9.2 Graphic — affiche 3:4 consommant le Brand System

**Intention de test :** « Une affiche pour la soirée de lancement d'Acme, titre “Nuit de louange”,
ambiance sombre et chaleureuse, avec une image de concert, en utilisant l'identité Acme. »

**Ce que l'agent crée :**

- une page 1080 × 1440 px (ou 3:4) ;
- un fond, un titre, un sous-titre, deux formes, une image ;
- des couleurs et typographies issues des tokens du Brand System ;
- un `brandRef` vers la release Acme `v1.0`.

**Ce que l'utilisateur fait :**

- sélectionne le titre, change le texte, la taille, la couleur, la position ;
- déplace une forme ;
- demande à l'agent : « Remplace le titre par “Nuit de louange”, agrandis-le et centre-le. »

**Preuves :**

- le titre est modifié par `id`, les autres objets restent identiques ;
- sauvegarde, fermeture, réouverture : structure, propriétés et `brandRef` conservés ;
- modification d'un token dans le Brand System : le document ne change pas silencieusement ;
  l'utilisateur choisit suivre, figer ou appliquer sélectivement ;
- export PNG et PDF ;
- undo/redo.

### 9.3 Product Design — application mobile 3 écrans consommant les mêmes tokens

**Intention de test :** « Une application mobile pour Acme : accueil, menu, panier, avec l'identité
Acme. »

**Ce que l'agent crée :**

- trois écrans avec en-tête, liste d'items, bouton ;
- des tokens de couleur et de typographie issus du Brand System, convertis en variables CSS ;
- des liens de prototype Accueil → Menu → Panier ;
- un `brandRef` vers la même release Acme.

**Ce que l'utilisateur fait :**

- sélectionne un libellé, change le texte, la couleur, la taille ;
- déplace un bouton ;
- demande à l'agent : « Change le bouton “Commander” en “Voir le panier” et rends-le plus visible. »

**Preuves :**

- le nœud est modifié par `id`, les autres écrans restent identiques ;
- les tokens de marque sont consommés sans duplication ;
- modification d'un token : mise à jour proposée, jamais silencieuse ;
- aperçu interactif des liens ;
- sauvegarde/réouverture ;
- export HTML et PNG/PDF ;
- undo/redo.

## 10. Jalons

| Jalon | Durée | Résultat |
|---|---|---|
| M0 — socle | 2 jours | schémas Brand/Graphic/Product, Operation Bus, agent mocké, shell branché |
| M1 — Brand System + Graphic | 6 jours | Brand System v1, affiche qui le consomme, propagation contrôlée, tests Playwright, export PNG/PDF |
| M2 — Product Design | 4 jours | écrans qui consomment les mêmes tokens, aperçu, export HTML/PNG |
| M3 — preuve | 3 jours | fournisseur LLM choisi et branché, tests utilisateurs courts, corrections, démo déployée |

**Cible :** une démo verticale Brand System + Graphic en 1 semaine, une version utilisable des
trois boucles en 2–3 semaines. M0–M2 ne dépendent d'**aucun fournisseur LLM** ; M3 introduit le
fournisseur réel et la clé serveur.

## 11. Critères de succès

1. L'utilisateur décrit une intention en langage naturel.
2. L'agent produit un Brand System et/ou un document structuré visible.
3. L'utilisateur modifie visuellement un élément.
4. L'agent modifie le même élément par son identifiant sans détruire les autres modifications.
5. Le document est sauvegardé, rouvert et reste éditable.
6. Le résultat est exporté avec un rapport de pertes explicite.
7. Un token du Brand System est modifié : le document ne change pas silencieusement ; l'utilisateur
   choisit de suivre, de rester figé ou d'appliquer sélectivement.

Mesures à consigner : temps jusqu'au premier résultat, nombre d'opérations agent, taux
d'acceptation des propositions, taux de modifications manuelles après création, échecs d'export,
nombre de documents liés à une release de marque.

## 12. Non-objectifs

- FigCraft/WASM, PhotoCraft, VectorCraft ;
- parité avec les suites professionnelles ;
- collaboration, cloud, auth, publication, facturation ;
- multi-agent autonome ;
- édition vectorielle avancée, retouche photo, animation ;
- génération de code de production ;
- intégration de Polotno sans autorisation commerciale écrite compatible avec MIRACraft ;
- Design System Manager complet, bibliothèque de composants, gestion multi-marques et
  synchronisation temps réel des releases.

## 13. Risques

| Risque | Mitigation |
|---|---|
| L'agent réécrit tout le document | opérations ciblées par `id`, tests de préservation, revue des sorties |
| L'éditeur SVG devient un projet sans fin | jeu d'objets réduit, outils contextuels, pas de parité |
| Le texte SVG et les polices sont fragiles | polices embarquées/licenciées, tests de rendu, export Chromium |
| Le PDF n'est pas fidèle | déclarer les limites, mesurer, ne pas promettre une chaîne d'impression complète |
| Le DOM Product Design devient un éditeur complet | écrans statiques + liens simples, pas de code de production |
| Le Brand System devient un design system complet | un seul Brand System, 6–8 tokens, un wordmark, 1–2 règles |
| La propagation de marque casse des documents | commencer par `pinned` + mise à jour manuelle ; diff et accord explicite |
| Confusion entre les modes Brand et Graphic | mode actif visible, documents typés, mêmes conventions |
| Coût/latence du LLM | contexte compact, budgets, cache, mode déterministe pour les cas simples |
| Sécurité | agent serveur, clé serveur, auth/quotas avant public, données fictives en démo |

## 14. Relation avec FigCraft

FigCraft n'est **ni la cible long terme ni le chemin critique**. ADR-031 est supersédé ; les forks,
commits épinglés, documents historiques et preuves POC sont conservés **sans engagement de
réintégration**. Aucune migration vers FigCraft n'est planifiée ni engagée.

Le `GraphicDocumentV1` doit rester :

- versionné et documenté ;
- exprimable en opérations ciblées sur des identifiants stables ;
- indépendant de Fabric.js et de tout renderer.

Aucun fork n'est supprimé et aucun commit épinglé n'est perdu.

## 15. Décisions ouvertes

1. Fournisseur LLM et clé serveur : décision à M3 ; aucun fournisseur n'est imposé en M0–M2.
2. Première tranche : Brand System + Graphic (recommandé) ou Product Design d'abord.
3. Fabric.js ou SVG natif/SVG.js comme première couche d'édition visuelle.
4. Niveau de fidélité PDF attendu pour la V1.
5. Politique de polices : quelles familles embarquées et sous quelles licences.
6. Périmètre exact des composants Product Design (liste, bouton, champ, image, navigation).
7. Conditions d'accès à l'agent : prototype local, démo privée, ou auth/quotas dès la première
   mise en ligne.
8. Périmètre du Brand System v1 : quels tokens, assets et règles exactement.
9. Mode de liaison par défaut : `pinned` pour M0–M2 ; `follow-latest` et `selective` sont différés.
10. Un Brand System par projet ou un Brand System partagé entre plusieurs projets.
