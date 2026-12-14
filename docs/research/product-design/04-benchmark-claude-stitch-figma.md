<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> Instantané daté du 2026-12-12. Non supersédé, mais **périssable** : Claude Design a annoncé la fermeture de son expérience autonome le 2026-12-14 (SRC-021).

# 04 — Benchmark : Claude Design, Google Stitch et Figma

**Date d'observation : 12 décembre 2026.** Les offres et fonctionnalités évoluent rapidement. Ce document est un instantané daté fondé prioritairement sur les communications et documentations officielles consultées à cette date.

## 1. Objectif de la comparaison

L'objectif n'est pas de désigner un vainqueur, mais de comprendre les directions produits, les capacités visibles et les espaces de différenciation potentiels pour MIRACraft.

Trois niveaux doivent être distingués :

- **Capacité documentée** : fonctionnalité explicitement décrite par l'éditeur.
- **Orientation produit** : direction suggérée par les annonces et la composition de l'offre.
- **Interprétation MIRACraft** : différence stratégique déduite de la comparaison, qui devra être réévaluée au fil des mises à jour.

## 2. Claude Design — Anthropic

### Capacités documentées

L'annonce d'Anthropic du 17 avril 2026 présente Claude Design comme un produit permettant de créer des designs, prototypes, présentations et autres travaux visuels avec Claude. La génération part d'une description ; l'itération peut se faire par conversation, commentaires en ligne, édition directe et contrôles ajustables. L'éditeur indique aussi que Claude peut appliquer le design system d'une équipe lorsqu'il y a accès [14].

La documentation d'aide consultée le 12 décembre 2026 décrit Claude Design comme un type d'artefact accessible dans les conversations Claude, Claude Code et l'onglet Artifacts, avec édition sur canevas et utilisation de systèmes de design. Elle mentionne également le partage, l'export et le passage vers Claude Code. La version autonome sur `claude.ai/design` doit fermer le 14 décembre 2026 [15].

### Orientation observée

Anthropic rapproche l'assistance conversationnelle, la création visuelle, l'édition sur canevas et le passage au code. Le cas d'usage concerne aussi les fondateurs et Product Managers qui veulent matérialiser une idée sans être designers.

### Lecture pour MIRACraft

Claude Design confirme l'intérêt d'une interface conversation + canevas + édition directe + système de design. Il ne faut pas supposer que ses fonctionnalités ne couvrent pas d'autres tâches sans vérifier sa documentation en continu. Dans le positionnement MIRACraft, le point de différenciation recherché reste l'orchestration explicite de la découverte produit, des exigences, des parcours, du prototypage de validation et de la synchronisation des artefacts.

## 3. Google Stitch

### Capacités documentées

Google a présenté en mars 2026 une évolution vers un « AI-native software design canvas » associée à l'expression « vibe design ». La communication met l'accent sur la transformation d'instructions en langage naturel en interfaces haute fidélité, ainsi que sur l'exploration et l'itération rapides [16].

Le 19 mai 2026, Google a annoncé une collaboration en temps réel avec l'agent Stitch : génération progressive sur le canevas, orientation des itérations, entrée texte ou voix, import de code et de fichiers de design, partage via Google AI Studio, export vers Antigravity et publication via Netlify [17].

### Orientation observée

Stitch vise à rapprocher l'intention, l'exploration visuelle et la création d'interfaces. Le canevas devient un espace de collaboration avec l'agent plutôt qu'une simple zone où déposer des résultats statiques.

### Lecture pour MIRACraft

Stitch valide l'importance d'un environnement de création visuelle piloté par agent et d'une itération observable. MIRACraft peut s'en inspirer sans réduire son ambition à la génération d'écrans : la recherche est de faire du canevas une représentation éditable d'un modèle produit plus vaste, relié à la recherche, aux use cases, aux règles et aux preuves de validation.

## 4. Figma

### Capacités et gamme documentées

La page officielle des produits Figma présente notamment Figma Design, Figma Make, Dev Mode, Figma Motion, Figma Specs (bêta), FigJam, Figma Slides, Figma Draw, Figma Sites (bêta) et Figma Buzz (bêta) [18].

Le journal de versions officiel indique qu'au 10 décembre 2026, l'agent Figma peut créer des prototypes reliés à partir de frames, connecter des frames, modifier des prototypes déjà reliés et créer des ensembles de composants interactifs. Le même communiqué décrit l'utilisation de MCP par des agents externes comme Codex et Cursor pour créer, lire et modifier des prototypes, puis traduire les interactions en code. Il signale également des variables de durée, easing et délai pour les interactions [19].

Figma avait aussi annoncé en novembre 2026 la disponibilité de son agent dans FigJam et Figma Slides, avec des connecteurs et pièces jointes, selon son journal de versions [19].

### Orientation observée

Figma étend un environnement professionnel de conception, collaboration, prototypage, motion, transfert et publication. Il devient également un contexte de travail partagé avec des agents et des intégrations externes.

### Lecture pour MIRACraft

Figma représente une référence importante pour la profondeur des outils de design, la collaboration, les composants, les prototypes et la transmission. MIRACraft ne doit pas chercher à remplacer chaque outil spécialisé dès la première version. Il doit identifier la couche d'orchestration et de continuité qui permet à des utilisateurs non experts d'obtenir un projet cohérent et testable.

## 5. Comparaison synthétique

| Dimension | Claude Design | Google Stitch | Figma |
|---|---|---|---|
| Entrée en langage naturel | Documentée | Centrale dans le positionnement | Disponible via agent et outils IA |
| Canevas et édition visuelle | Conversation + canevas | Canvas de design IA | Environnement de design complet |
| Design system | Import/application documentés | Extraction et usage à étudier selon version | Systèmes, composants et bibliothèques avancés |
| Prototypage | Prototypes interactifs documentés | Parcours et prototypes partageables annoncés | Prototypage avancé et agent de prototypage |
| Collaboration | Partage et commentaires | Collaboration en temps réel annoncée | Collaboration professionnelle établie |
| Connexion au code | Claude Code et exports | Antigravity / publication web | Dev Mode, MCP et agents externes |
| Recherche de marché intégrée au workflow | Non identifiée comme cœur dans les sources examinées | Non identifiée comme cœur dans les sources examinées | Pas identifiée comme cœur de la gamme de design |
| Modèle fonctionnel produit transversal | À vérifier ; pas le cœur de la communication examinée | À vérifier ; pas le cœur de la communication examinée | Certaines capacités via FigJam/Specs, mais pas équivalent au modèle proposé ici |
| Boucle de test utilisateur reliée à la source de vérité produit | À étudier | À étudier | À étudier selon produits et intégrations |

Cette matrice ne prétend pas à l'exhaustivité fonctionnelle. « Non identifié comme cœur » signifie que les sources officielles consultées ne le présentent pas comme la proposition centrale ; cela ne prouve pas l'absence de toute capacité connexe.

## 6. Positionnement différenciant à tester

La proposition MIRACraft à tester est :

> Un environnement agentique de Product Design qui guide un non-designer depuis la recherche et la définition du problème jusqu'à un prototype interactif testable, en conservant un modèle partagé des exigences, parcours, composants et preuves.

Les éléments potentiellement différenciants :

1. Discovery guidé, avec recherche de marché et preuves sourcées.
2. Passage explicite de la recherche aux exigences, puis aux use cases et flows.
3. Artefacts structurés et reliés plutôt que documents isolés.
4. Génération de wireframes et UI à partir du modèle validé.
5. Prototype partageable avec scénarios de test.
6. Collecte et classification des retours.
7. Analyse d'impact et propagation sélective vers les artefacts.
8. Handoff technique traçable.

Il s'agit d'une hypothèse de positionnement, pas d'une preuve d'avantage concurrentiel. Il faudra comparer ces capacités avec les produits actuels et futurs, et tester la valeur auprès d'utilisateurs.

## 7. Veille à maintenir

- Vérifier les notes de version officielles au moins avant chaque décision stratégique importante.
- Tester les produits en pratique, pas uniquement à partir des annonces.
- Comparer les mêmes tâches et projets dans les trois outils.
- Documenter les fonctions présentes, absentes, limitées ou dépendantes d'un plan.
- Dater toutes les conclusions.

---

> **NOTE DE TRAVAIL — suite du programme**
> Réactualisation obligatoire avant toute décision stratégique fondée sur cette comparaison.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
