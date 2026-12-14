<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> Approfondi par [`studies/RND-PD-02`](studies/RND-PD-02-requirements-engineering.md) (phases B et C, exigences et cas d'usage) et [`studies/RND-PD-03`](studies/RND-PD-03-information-architecture-journeys-flows.md) (phase C, architecture de l'information et flux).

# 01 — Workflow professionnel de Product Design

## 1. Synthèse

Les équipes produit ne suivent pas toutes une séquence universelle. Elles adaptent plusieurs méthodes et disciplines au problème, au contexte et au niveau de risque. Le Double Diamond du Design Council décrit une progression en divergence et convergence — Discover, Define, Develop, Deliver — et précise qu'il ne s'agit pas d'un processus strictement linéaire [1]. La norme ISO 9241-210 encadre les principes et activités de conception centrée sur l'humain sur le cycle de vie des systèmes interactifs ; l'ISO indique que l'édition 2019 a été revue et confirmée en 2025 [2].

Pour MIRACraft, la synthèse proposée est un processus itératif à jalons, organisé en huit phases.

## 2. Phase A — Product Discovery

**Question : quel problème mérite d'être résolu, pour qui et dans quel contexte ?**

Activités :

- Recherche documentaire et sectorielle.
- Analyse du marché et des segments.
- Identification des solutions concurrentes et substituts.
- Entretiens et observation des utilisateurs.
- Analyse des tâches, frustrations, contraintes et contournements.
- Inventaire des hypothèses et incertitudes.

Livrables :

- Research brief et research plan.
- Market landscape et segmentation.
- Competitive landscape.
- Repository des sources et preuves.
- Synthèse de recherche utilisateur.
- User needs et Jobs To Be Done, lorsque cette méthode est pertinente.
- Carte des opportunités et questions ouvertes.

Le GOV.UK recommande de comprendre qui sont les utilisateurs, ce qu'ils cherchent à faire, comment ils le font aujourd'hui et les difficultés rencontrées avant de planifier ou de construire le service [3][4].

## 3. Phase B — Product Definition

**Question : que devons-nous concevoir et quels résultats cherchons-nous ?**

Activités :

- Formulation du problème.
- Définition de la vision et des objectifs.
- Définition des segments et acteurs.
- Identification des besoins et exigences.
- Définition du périmètre fonctionnel.
- Priorisation et identification des dépendances.
- Définition des contraintes non fonctionnelles : sécurité, confidentialité, performance, accessibilité, disponibilité, compatibilité et évolutivité.

Livrables :

- Product vision.
- Problem statement.
- Product brief.
- Goals et outcomes.
- Functional requirements.
- Non-functional requirements.
- Feature inventory.
- Assumptions, risks et decision log.

Lean UX et les approches orientées résultats invitent à formuler des hypothèses et des résultats à vérifier, plutôt qu'à optimiser le volume de documents produits. Le processus MIRACraft doit donc favoriser des livrables utiles aux décisions.

## 4. Phase C — Functional & UX Architecture

**Question : comment le produit est-il organisé et comment les utilisateurs accomplissent-ils leurs tâches ?**

Cette phase réunit des disciplines différentes.

### Architecture fonctionnelle

Elle décrit les acteurs, les rôles, permissions, modules, fonctionnalités, règles métier et interactions entre fonctions.

Livrables : feature map, use-case diagrams, use-case specifications, business rules, modèle conceptuel et catalogue des exigences.

### Architecture de l'information

Elle organise les contenus, les catégories, les hiérarchies et la navigation.

Livrables : content inventory, taxonomie, sitemap, navigation model et structure des sections.

### Parcours et flux

- **User journey** : expérience d'une personne au fil du temps et à travers les points de contact, qui peuvent dépasser l'application.
- **User flow** : chemin d'interaction dans le produit pour accomplir une tâche donnée.
- **Use case** : description du comportement attendu du système en réponse à une intention d'un acteur, avec préconditions, scénario principal, variantes et exceptions.
- **State model** : états possibles d'un objet ou d'une interface et transitions entre eux.

Livrables : user journeys, user flows, task flows, use-case specifications, state diagrams et navigation model.

Un diagramme de use case ne remplace pas la spécification textuelle du comportement ; un sitemap ne représente pas à lui seul toute l'architecture de l'information. Ces artefacts sont complémentaires. Nielsen Norman Group distingue le user journey, plus global et étendu dans le temps et les canaux, du user flow, plus granulaire et centré sur une tâche à l'intérieur du produit [21].

## 5. Phase D — Wireframing & Interaction Design

**Question : quelle structure d'écran et quels comportements permettent d'accomplir les tâches ?**

Activités :

- Définition de l'inventaire des écrans.
- Organisation de la hiérarchie et des contenus.
- Placement des zones d'action.
- Définition des formulaires et validations.
- Conception des transitions et états.
- Vérification de la cohérence avec les parcours et use cases.

Les wireframes peuvent être de basse, moyenne ou haute fidélité. Ils ne sont pas forcément des rectangles anonymes : ils peuvent inclure des contenus représentatifs, des contraintes, des annotations et des états.

États fréquemment à considérer : default, hover, focus, active, disabled, loading, empty, error, success et responsive. La liste exacte dépend du type de composant et de la plateforme.

Livrables : wireframes, wireflows, écran inventory, annotations fonctionnelles, interactions et mapping vers les exigences/use cases.

## 6. Phase E — UI Design & Design System

**Question : comment donner une expression visuelle cohérente, accessible et professionnelle à l'expérience ?**

### Direction artistique

Références, moodboards, composition, couleur, typographie, iconographie, illustrations, photographie et principes de motion.

### Design system

- Foundations : couleur, typographie, espacement, grille, rayons, ombres.
- Tokens : valeurs nommées, sémantiques et réutilisables.
- Components : boutons, champs, navigation, cartes, tableaux, modales, etc.
- Variants : tailles, états, densités et thèmes.
- Patterns : assemblages correspondant à des tâches récurrentes.
- Templates : structures de pages réutilisables.

Le GOV.UK Design System distingue notamment styles, composants et patterns [5]. Le format Design Tokens Community Group 2025.10 fournit une structure JSON d'échange ; il est utile pour l'interopérabilité, mais il ne doit pas être présenté comme une norme W3C sur le Standards Track [6][7].

### Accessibilité

L'accessibilité doit intervenir pendant la conception et la validation. WCAG 2.2 fournit des critères pour évaluer l'accessibilité du contenu Web ; le niveau de conformité et les obligations applicables doivent être déterminés selon le produit et les marchés visés [8].

Livrables : design system, tokens, composants, variantes, écrans haute fidélité, spécifications responsive et critères d'accessibilité.

## 7. Phase F — Interactive Prototyping

**Question : pouvons-nous simuler suffisamment l'expérience pour la partager et la tester avant un développement complet ?**

Un prototype peut aller d'une maquette papier à un site interactif codé. Le GOV.UK recommande d'utiliser des prototypes pour explorer, partager et tester plusieurs solutions avant de s'engager dans leur construction [9].

Capacités à étudier :

- Navigation et transitions entre écrans.
- Interactions et événements.
- États et données de démonstration.
- Conditions et branches.
- Formulaires et validation.
- Animations, timing et easing.
- Comportements responsive.
- Liens partageables et scénarios de démonstration.

Livrables : prototype exécutable, scénario(s) de navigation, modèle d'état, règles d'interaction et version partageable.

## 8. Phase G — User Testing & Validation

**Question : les personnes ciblées arrivent-elles à accomplir les tâches et comprennent-elles la proposition ?**

Les tests doivent s'appuyer sur des tâches concrètes, des critères de réussite et une observation structurée. Le plan de recherche précise le recrutement, le protocole, le matériel, la prise de notes et le consentement. Le consentement éclairé doit informer le participant sur la finalité, les données collectées, leur utilisation, le partage et la conservation [22].

Le GOV.UK donne comme repère courant 4 à 8 participants par série pour des méthodes qualitatives comme les entretiens approfondis, la recherche contextuelle ou les tests d'utilisabilité. Les enquêtes, tests A/B et benchmarks demandent généralement des effectifs beaucoup plus importants, souvent de l'ordre de centaines pour obtenir des résultats clairs [10]. Ce repère n'est pas une règle statistique universelle.

Indicateurs possibles : réussite de tâche, erreurs, temps, abandons, hésitations, compréhension, retours verbaux et problèmes d'accessibilité.

Types de problèmes à distinguer : usability, functional, comprehension, accessibility, visual et product issues.

Livrables : protocole, enregistrements/notes autorisés, observations, insights, issues, sévérité, recommandations et décision de suite.

## 9. Phase H — Iteration & Developer Handoff

La boucle d'amélioration transforme les observations en changements. Une observation ne doit pas déclencher une modification automatique sans analyse : l'agent vérifie le contexte, les règles, la portée et les dépendances.

Le handoff prépare :

- Exigences et règles métier.
- Parcours et scénarios.
- Composants et design tokens.
- États et comportements.
- Responsive et accessibilité.
- Ressources graphiques.
- Contrats d'API et hypothèses d'intégration, s'ils sont définis.
- Critères d'acceptation et questions ouvertes.

Le résultat doit être compréhensible par une équipe ou un agent de développement, et pas seulement constitué de captures d'écran.

## 10. Boucle globale

```text
Discovery → Definition → UX Architecture → Wireframes
     ↑                                          ↓
     └──── Evidence / Feedback ← Testing ← Prototype ← UI Design
```

Cette représentation est volontairement simplifiée. Les phases peuvent se chevaucher et certaines recherches continuent pendant les phases de conception et de livraison. Le processus n'est pas un pipeline irréversible.

## 11. Trois niveaux de validation à ne pas confondre

| Niveau | Question | Ce que le prototype peut démontrer |
|---|---|---|
| Validation UX | Les personnes comprennent-elles et accomplissent-elles les tâches ? | Oui, si les tâches et interactions sont représentatives et testées. |
| Validation produit / valeur | Le problème est-il réel et la solution suffisamment désirée ? | Partiellement ; il faut aussi des recherches et expériences de valeur/adoption. |
| Validation technique | La solution peut-elle être construite, sécurisée et exploitée ? | Pas à lui seul ; une analyse technique et des preuves d'ingénierie sont nécessaires. |

Le cadre des quatre risques produit de SVPG distingue valeur, utilisabilité, faisabilité et viabilité commerciale [11]. Cette distinction doit être préservée dans les statuts de validation de MIRACraft.

---

> **NOTE DE TRAVAIL — suite du programme**
> Les phases D à H restent à approfondir par les études `RND-PD-04` à `RND-PD-14`.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
