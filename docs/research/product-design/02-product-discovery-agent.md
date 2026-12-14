<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> Non supersédé. L'Evidence Ledger et le Research Data Layer restent des propositions valides.

# 02 — Product Discovery & Research Agent

## 1. Mission

Le Product Discovery Agent conduit une investigation structurée pour réduire les incertitudes entourant une idée de produit. Il transforme une intention initiale en une compréhension documentée du marché, des utilisateurs, des concurrents, des opportunités et des risques.

Il ne doit pas confirmer automatiquement l'idée de départ. Il doit aider l'utilisateur à décider si le problème mérite d'être traité, pour qui, dans quel contexte et avec quelle approche.

## 2. Quatre dimensions d'investigation

### 2.1 Market Intelligence

- Marché et segments.
- Taille et dynamique du marché lorsque des données fiables existent.
- Tendances, contraintes et facteurs macro.
- Géographie, réglementation et infrastructure.
- Chaîne de valeur et acteurs.

### 2.2 User Intelligence

- Utilisateurs et rôles.
- Objectifs, tâches et contextes.
- Difficultés, frustrations et contournements.
- Motivations d'adoption et freins au changement.
- Accessibilité et diversité des capacités.

### 2.3 Competitive Intelligence

- Concurrents directs et indirects.
- Substituts et solutions manuelles.
- Positionnement, offre et tarification.
- Architecture fonctionnelle et informationnelle observable.
- UX, UI, interactions, parcours et responsive.
- Intégrations et technologies publiquement documentées.

### 2.4 Business Intelligence

- Acheteurs, utilisateurs et décideurs.
- Modèles de revenus et tarification.
- Canaux d'acquisition et de distribution.
- Coûts, contraintes opérationnelles et partenaires.
- Contraintes juridiques, sectorielles et de marque.

Ces dimensions sont complémentaires. Une fonctionnalité observée chez un concurrent n'est pas automatiquement une exigence du produit ; elle doit être confrontée aux besoins, aux risques, au contexte et à la proposition de valeur.

## 3. Workflow proposé en dix étapes

### Étape 1 — Comprendre l'idée et construire le Research Brief

Extraire les informations connues : idée, secteur, zone géographique, utilisateurs supposés, problème, objectif, contraintes et hypothèses.

Distinguer explicitement :

- Intention de l'entrepreneur.
- Problème supposé.
- Problème soutenu par des preuves.

L'agent peut poser des questions ciblées, mais doit aussi produire un brief provisoire avec les inconnues marquées plutôt que bloquer l'ensemble du processus.

### Étape 2 — Construire le Research Plan

Pour chaque incertitude :

- Question de recherche.
- Importance pour la décision.
- Niveau d'incertitude.
- Méthode de recherche.
- Sources ou participants nécessaires.
- Critère de réponse suffisante.
- Responsable et dépendances.

Prioriser les questions dont l'incertitude peut modifier fortement le produit.

### Étape 3 — Desk Research

Catégories de sources :

| Catégorie | Exemples | Utilité |
|---|---|---|
| Institutionnelle | Statistiques, ministères, organismes internationaux | Marché, population, économie, réglementation |
| Scientifique | Articles évalués, conférences, recherches | Théories, résultats, méthodes |
| Industrielle | Rapports sectoriels, études, associations | Tendances et structure du marché |
| Commerciale | Sites officiels, tarifs, documentation, communiqués | Offre, fonctionnalités et positionnement |
| Communautaire | Forums, avis, communautés | Signaux de problèmes et expériences |
| Technique | Documentation API, GitHub, dépôts et standards | Intégrations, possibilités techniques, conventions |

La méthode doit correspondre à la question. Un avis communautaire est utile pour détecter un problème vécu, mais ne mesure pas sa prévalence dans tout un marché.

### Étape 4 — Construire la carte concurrentielle

Catégories :

- Direct competitors.
- Indirect competitors.
- Substitutes, y compris les processus manuels.
- Adjacent competitors.
- Emerging competitors.

Créer une longue liste initiale, puis sélectionner les produits à examiner en profondeur. La profondeur d'analyse doit être adaptée à la proximité du concurrent et à sa pertinence pour le projet.

### Étape 5 — Analyser les concurrents en profondeur

Pour chaque produit :

1. Positionnement et segments ciblés.
2. Offre, fonctionnalités, plans et limitations.
3. Architecture des modules et navigation.
4. UX : tâches, flows, formulaires et états.
5. UI : composants, layouts, densité, typographie et responsive.
6. Interactions et motion observables.
7. Intégrations et technologies publiquement documentées.

La fiche doit séparer ce qui a été directement observé, ce qui est indiqué par la documentation du fournisseur et ce qui constitue une inférence. L'agent ne doit pas prétendre connaître l'architecture interne ou les processus privés d'un concurrent à partir d'une simple interface.

### Étape 6 — Analyser les utilisateurs

#### Recherche secondaire

Analyser avis, forums, études, tickets de support fournis, données analytiques et autres sources accessibles légalement.

#### Recherche primaire

Préparer et assister les entretiens, observations contextuelles et tests. Les questions doivent explorer des situations réelles et passées, plutôt que demander uniquement si la personne aimerait une fonctionnalité hypothétique.

Le cadre Jobs To Be Done peut aider à comprendre le progrès recherché dans une situation donnée : circonstances, déclencheur, solution actuelle, alternatives, freins et résultats souhaités. Le Christensen Institute rappelle qu’un « job » comporte des dimensions fonctionnelles, sociales et émotionnelles et dépend des circonstances [20].

L'agent peut générer le guide, le plan de recrutement, les critères de sélection, les questions de relance, la grille de notes et la synthèse. Il ne peut pas inventer les résultats d'entretiens non réalisés.

### Étape 7 — Synthétiser les preuves

Chaîne proposée :

```text
Sources → Extraits / Données → Observations → Patterns → Insights
        → Opportunités → Hypothèses produit → Expériences
```

Une observation décrit ce qui a été vu, entendu ou mesuré. Un insight interprète ces observations. Une hypothèse propose une explication ou solution à vérifier. Une recommandation propose une décision.

L'analyse par affinités peut regrouper les observations en thèmes. Le GOV.UK recommande de conserver une séparation entre observations factuelles, findings/insights et actions [12].

### Étape 8 — Transformer les opportunités

Produire :

- Opportunity Map.
- User Needs.
- Jobs To Be Done, lorsque pertinent.
- Opportunity Solution Tree ou représentation équivalente.
- Product Hypotheses.
- Experiments / tests.

Un besoin utilisateur doit exprimer le résultat recherché, et non imposer prématurément une fonctionnalité.

### Étape 9 — Évaluer les risques

Utiliser comme grille de départ les quatre risques décrits par SVPG [11] :

| Risque | Question |
|---|---|
| Value | Les clients achèteront-ils ou les utilisateurs choisiront-ils la solution ? |
| Usability | Les utilisateurs sauront-ils s'en servir ? |
| Feasibility | L'équipe peut-elle la construire avec les moyens et contraintes disponibles ? |
| Viability | La solution fonctionne-t-elle pour l'entreprise, ses canaux, ses coûts, ses partenaires et ses obligations ? |

L'agent doit expliciter les preuves et les inconnues, sans produire un score artificiellement précis à partir de données faibles.

### Étape 10 — Discovery Decision Report

Contenu recommandé :

1. Résumé exécutif.
2. Périmètre et contexte.
3. Marché et segments.
4. Utilisateurs et besoins.
5. Concurrents et substituts.
6. Analyse UX/UI observable.
7. Opportunités.
8. Hypothèses et risques.
9. Recommandations.
10. Incertitudes ouvertes.
11. Plan de validation.
12. Décision proposée.

Statuts de sortie :

- `READY_FOR_NEXT_PHASE` : les questions critiques sont suffisamment documentées pour avancer.
- `FURTHER_RESEARCH_NEEDED` : des incertitudes majeures subsistent.
- `RECONSIDER_OPPORTUNITY` : les éléments disponibles justifient de reformuler ou de ne pas poursuivre l'opportunité actuelle.

## 4. Sources et outils à étudier

| Famille | Exemples | Rôle / limite |
|---|---|---|
| Recherche Web | Moteurs généralistes, index spécialisés | Découvrir des sources ; qualité variable |
| Browser automation | Navigation sur sites et démonstrations | Explorer les interfaces accessibles ; respecter les conditions d'accès |
| Données de trafic | Similarweb et alternatives | Estimations modélisées ; ne pas les présenter comme des données internes [25] |
| Tendances | Google Trends | Indice relatif normalisé, pas volume absolu [26] |
| Avis logiciels | G2, Capterra et autres | Signaux qualitatifs ; les avis restent subjectifs [27] |
| App stores | APIs officielles et données accessibles | Avis et métadonnées, selon l'API et les permissions |
| Technologies Web | Wappalyzer, BuiltWith | Détection externe, cache ou analyse live selon l'outil et le plan [24] |
| Sources techniques | Documentation, API, GitHub | Capacités officiellement documentées ou code public |

Le choix des outils et fournisseurs doit rester configurable. Le dossier ne recommande pas encore d'abonnement ou d'API particulière.

## 5. Research Data Layer

Architecture logique proposée :

```text
Web Search | Browser | APIs | Documents | Reviews | User Research
                              ↓
Source Normalization
(extraction, déduplication, attribution, métadonnées)
                              ↓
Evidence Repository
(sources, observations, claims, contradictions, confiance)
                              ↓
Research Intelligence
(comparaison, synthèse, opportunités, décisions)
                              ↓
Discovery Deliverables
```

L'agent doit conserver la provenance des informations pendant toute leur transformation.

## 6. Evidence Ledger

Chaque observation ou affirmation importante doit pouvoir être reliée à sa source.

Exemple conceptuel :

```json
{
  "id": "EVD-0042",
  "kind": "observation",
  "claim": "Les responsables interrogés décrivent plusieurs étapes manuelles dans le suivi des paiements.",
  "source_refs": ["INT-0012"],
  "scope": {
    "market": "Benin",
    "segment": "Private schools"
  },
  "epistemic_status": "observed",
  "confidence": "not_assessed",
  "created_at": "2026-12-10",
  "relations": {
    "supports": ["OPP-001"],
    "contradicts": [],
    "related_to": ["NEED-004"]
  }
}
```

Cet exemple est illustratif. Les catégories proposées sont :

- `fact` : information vérifiable.
- `observation` : information directement observée ou rapportée.
- `interpretation` : explication construite à partir des observations.
- `hypothesis` : proposition à vérifier.
- `recommendation` : décision proposée.

Une hiérarchie rigide des sources est déconseillée. La qualité d'une preuve dépend de la question : un témoignage direct peut être approprié pour décrire une expérience, tandis qu'une statistique officielle peut être appropriée pour mesurer une population. L'agent doit évaluer pertinence, proximité, transparence, actualité, portée et corroboration.

**Gouvernance.** Respecter les conditions d'accès et de collecte ; informer les participants, protéger leurs données et définir accès, conservation et suppression. Signaler les sources faibles ou anciennes ; ne jamais inventer de résultats ni généraliser un petit échantillon qualitatif.

## 7. Architecture agentique proposée

Responsabilités logiques possibles :

- Discovery Orchestrator.
- Research Planner.
- Market Research Analyst.
- Competitive Analyst.
- UX Research Analyst.
- Business Analyst.
- Research Synthesizer.
- Evidence Auditor.

Il ne faut pas décider prématurément que ces responsabilités doivent devenir huit agents autonomes. Elles peuvent être des rôles, des tâches ou des compétences exécutées par un plus petit nombre d'agents.

Les échanges doivent privilégier des objets structurés et des résultats validés, plutôt que de longues conversations internes sans contrat.

## 8. Mesure de qualité

Indicateurs proposés :

- Source coverage : couverture des questions par des sources pertinentes.
- Evidence coverage : proportion des conclusions importantes traçables.
- Claim accuracy : exactitude des affirmations vérifiables.
- Freshness : actualité des informations.
- Competitor coverage : couverture des concurrents pertinents.
- Research completeness : incertitudes majeures restantes.
- Insight traceability : liens entre insights et observations.
- Decision usefulness : capacité du rapport à soutenir une décision.
- Research efficiency : coût et temps rapportés à la qualité obtenue.

La validation exige un corpus de référence composé de dossiers de recherche évalués par des humains, avec vérification des faits et des interprétations.

## 9. Progression de maturité proposée

- **Niveau 1 — Research Core :** brief, plan, recherche Web et documentaire, cartographie concurrentielle, preuves, rapport et artefacts structurés.
- **Niveau 2 — Advanced Intelligence :** APIs spécialisées, analyse d'interfaces et d'avis, veille concurrentielle, entretiens et données sectorielles.
- **Niveau 3 — Continuous Discovery :** veille récurrente, actualisation des preuves, signaux de marché, intégration des tests du prototype et synchronisation avec les autres studios.

---

> **NOTE DE TRAVAIL — suite du programme**
> Une étude dédiée au Research Data Layer et à l'auditabilité des preuves reste à produire.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
