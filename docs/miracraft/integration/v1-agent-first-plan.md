# Plan V1 — plateforme agentique, documents structurés

**Statut :** Proposé — dépend de l'approbation d'[ADR-037](../architecture/v1.7/adr/ADR-037.md)
**Date :** 2026-12-10
**Propriétaire :** architecture produit MIRACraft
**Maquette de référence :** [miracraft-studios-v5.html](../../../miracraft-studios-v5.html)

## 1. Objectif

Prouver la boucle centrale de MIRACraft sur deux natures de document :

> décrire → l'agent crée un document structuré → l'utilisateur ajuste → l'agent reprend sans
> détruire les ajustements → sauvegarder, rouvrir, exporter.

La V1 ne cherche pas la parité avec Figma, Photoshop ou Illustrator. Elle cherche à valider que
l'agent peut accomplir un travail professionnel et que l'utilisateur peut reprendre la main sur le
résultat.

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
DOCUMENT STRUCTURÉ
  GraphicDocumentV1 (SVG)          ProductDocumentV1 (HTML/CSS/React)
        │                                   │
        ▼                                   ▼
  éditeur SVG + export PNG/PDF       éditeur DOM + aperçu + export HTML/PNG/PDF
```

Règle fondatrice : **l'agent ne produit pas du HTML ou du SVG brut**. Il produit des opérations
sur un document dont les objets ont des identifiants stables. Le HTML/SVG/DOM est une
représentation ; le document MIRACraft est la source de vérité.

## 3. Architecture commune

| Couche | Responsabilité V1 |
|---|---|
| Shell | navigation, projets, préférences, i18n, états de sauvegarde (réutiliser le shell Aurora) |
| Agent Orchestrator | un seul orchestrateur, outils typés, sortie structurée validée, contexte du document |
| Operation Bus | proposition, validation, accord, application, historique, undo |
| Document Store | JSON versionné, identifiants stables, assets content-addressed, sauvegarde locale |
| Renderer/Editor | Graphic : SVG ; Product Design : DOM React |
| Export | PNG/PDF pour Graphic ; HTML/PNG/PDF pour Product Design, avec rapport de pertes |

Le shell et l'Operation Bus sont communs. Les documents, les schémas et les surfaces d'édition sont
propres à chaque studio.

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

```ts
type ProductDocumentV1 = {
  schema: 'miracraft.product/1';
  id: string;
  title: string;
  revision: number;
  updatedAt: string;
  tokens: DesignToken[];
  screens: ProductScreen[];
  links: PrototypeLink[];
  metadata: { locale: 'fr' | 'en'; };
};

type ProductScreen = {
  id: string;
  name: string;
  width: number;
  height: number;
  root: ProductNode;
};

type ProductNode = {
  id: string;
  type: 'frame' | 'text' | 'button' | 'input' | 'image' | 'list' | 'icon';
  name: string;
  props: Record<string, string | number | boolean>;
  style: Record<string, string | number>;
  children?: ProductNode[];
};

type PrototypeLink = {
  id: string;
  fromScreenId: string;
  fromNodeId: string;
  toScreenId: string;
  trigger: 'tap' | 'hover';
};
```

### 5.2 Règles

- Le document est un arbre d'écrans et de composants, pas du HTML arbitraire.
- Le rendu React est généré depuis l'arbre ; l'utilisateur sélectionne un nœud et modifie ses
  propriétés.
- Les tokens (couleurs, typographies, espacements) sont partagés entre écrans.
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
- `create_graphic_document` / `create_product_document` ;
- `add_object` / `update_object` / `move_object` / `delete_object` ;
- `add_screen` / `update_node` / `add_link` ;
- `export_document`.

Chaque outil a un schéma d'entrée/sortie et une précondition de révision.

### 7.3 Contexte

Le contexte envoyé au modèle est compact :

- résumé du document (pages, objets, noms, types, positions) ;
- sélection courante ;
- dernière intention ;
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
| Graphic | Fabric.js + `GraphicDocumentV1` | SVG natif/SVG.js si Fabric bloque ; Konva rejeté comme fondation |
| Product Design | React DOM + `ProductDocumentV1` | pas de Canvas |
| Agent | orchestrateur unique, outils typés, sortie Zod | multi-agent hors V1 |
| Modèle | fournisseur côté serveur, clé serveur | fournisseur à choisir |
| Stockage | IndexedDB pour documents/assets, localStorage pour préférences | Supabase plus tard |
| Export Graphic | SVG, PNG, PDF via Chromium | PDF professionnel complet hors V1 |
| Export Product | HTML, PNG, PDF via Chromium | code de production hors V1 |
| Tests | `node:test` pour schémas/opérations ; Playwright pour la boucle | pas de test visuel exhaustif en V1 |

## 9. Tranches verticales

### 9.1 Graphic — affiche 3:4

**Intention de test :** « Une affiche pour une soirée de louange, titre “Nuit de louange”, ambiance
sombre et chaleureuse, avec une image de concert. »

**Ce que l'agent crée :**

- une page 1080 × 1440 px (ou 3:4) ;
- un fond, un titre, un sous-titre, deux formes, une image ;
- une palette cohérente.

**Ce que l'utilisateur fait :**

- sélectionne le titre, change le texte, la taille, la couleur, la position ;
- déplace une forme ;
- demande à l'agent : « Remplace le titre par “Nuit de louange”, agrandis-le et centre-le. »

**Preuves :**

- le titre est modifié par `id`, les autres objets restent identiques ;
- sauvegarde, fermeture, réouverture : structure et propriétés conservées ;
- export PNG et PDF ;
- undo/redo.

### 9.2 Product Design — application mobile 3 écrans

**Intention de test :** « Une application mobile pour un café : accueil, menu, panier. »

**Ce que l'agent crée :**

- trois écrans avec en-tête, liste d'items, bouton ;
- des tokens de couleur et de typographie ;
- des liens de prototype Accueil → Menu → Panier.

**Ce que l'utilisateur fait :**

- sélectionne un libellé, change le texte, la couleur, la taille ;
- déplace un bouton ;
- demande à l'agent : « Change le bouton “Commander” en “Voir le panier” et rends-le plus visible. »

**Preuves :**

- le nœud est modifié par `id`, les autres écrans restent identiques ;
- aperçu interactif des liens ;
- sauvegarde/réouverture ;
- export HTML et PNG/PDF ;
- undo/redo.

## 10. Jalons

| Jalon | Durée | Résultat |
|---|---|---|
| M0 — socle | 2 jours | schémas Graphic/Product, Operation Bus, agent mocké, shell branché |
| M1 — Graphic | 5 jours | tranche Graphic de bout en bout, tests Playwright, export PNG/PDF |
| M2 — Product Design | 5 jours | tranche Product de bout en bout, aperçu, export HTML/PNG |
| M3 — preuve | 3 jours | agent réel, tests utilisateurs courts, corrections, démo déployée |

**Cible :** une démo verticale en 1 semaine sur un studio, une version utilisable des deux boucles
en 2–3 semaines, si le fournisseur LLM et la clé sont disponibles.

## 11. Critères de succès

1. L'utilisateur décrit une intention en langage naturel.
2. L'agent produit un document structuré visible.
3. L'utilisateur modifie visuellement un élément.
4. L'agent modifie le même élément par son identifiant sans détruire les autres modifications.
5. Le document est sauvegardé, rouvert et reste éditable.
6. Le résultat est exporté avec un rapport de pertes explicite.

Mesures à consigner : temps jusqu'au premier résultat, nombre d'opérations agent, taux
d'acceptation des propositions, taux de modifications manuelles après création, échecs d'export.

## 12. Non-objectifs

- FigCraft/WASM, PhotoCraft, VectorCraft ;
- parité avec les suites professionnelles ;
- collaboration, cloud, auth, publication, facturation ;
- multi-agent autonome ;
- édition vectorielle avancée, retouche photo, animation ;
- génération de code de production.

## 13. Risques

| Risque | Mitigation |
|---|---|
| L'agent réécrit tout le document | opérations ciblées par `id`, tests de préservation, revue des sorties |
| L'éditeur SVG devient un projet sans fin | jeu d'objets réduit, outils contextuels, pas de parité |
| Le texte SVG et les polices sont fragiles | polices embarquées/licenciées, tests de rendu, export Chromium |
| Le PDF n'est pas fidèle | déclarer les limites, mesurer, ne pas promettre une chaîne d'impression complète |
| Le DOM Product Design devient un éditeur complet | écrans statiques + liens simples, pas de code de production |
| Coût/latence du LLM | contexte compact, budgets, cache, mode déterministe pour les cas simples |
| Sécurité | agent serveur, clé serveur, auth/quotas avant public, données fictives en démo |

## 14. Relation avec FigCraft

FigCraft reste l'option moteur long terme. Le `GraphicDocumentV1` doit rester :

- versionné et documenté ;
- exprimable en opérations proches du vocabulaire du gateway ;
- importable un jour en one-way vers FigCraft (ADR-036) ;
- indépendant de Fabric.js et de tout renderer.

Aucun fork n'est supprimé. Aucun commit épinglé n'est perdu. La suspension est une décision de
séquencement, pas un abandon.

## 15. Décisions ouvertes

1. Fournisseur LLM et clé serveur du prototype.
2. Premier studio à livrer : Graphic (recommandé pour l'export SVG/PDF) ou Product Design.
3. Fabric.js ou SVG natif/SVG.js comme première couche d'édition Graphic.
4. Niveau de fidélité PDF attendu pour la V1.
5. Politique de polices : quelles familles embarquées et sous quelles licences.
6. Périmètre exact des composants Product Design (liste, bouton, champ, image, navigation).
7. Conditions d'accès à l'agent : prototype local, démo privée, ou auth/quotas dès la première
   mise en ligne.
