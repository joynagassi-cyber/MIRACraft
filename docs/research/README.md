# MIRACraft — Programme de recherche et développement (R&D)

**Document :** `RND-00`  
**Version :** 0.1  
**Statut :** Programme actif — registre tenu à jour à chaque étude publiée  
**Date de référence :** 2026-12-12  
**Type :** Index et registre de programme  
**Public :** porteur du produit, concepteurs, architectes, agents de recherche et de codage

## 1. Objet

Ce dossier porte la recherche qui précède et encadre les spécifications d'architecture v1.7.
Il ne remplace pas la baseline d'architecture : il l'alimente, la conteste et la documente.

La baseline [`docs/miracraft/architecture/v1.7`](../miracraft/architecture/v1.7/README.md) décide
de la structure du produit. Le présent programme produit les connaissances nécessaires pour que ces
décisions soient fondées : pratiques professionnelles, standards, benchmarks, analyse technique et
propositions conceptuelles.

### 1.1 Règle de séparation

| Question | Document propriétaire |
|---|---|
| Quelle est la structure du produit et du système ? | `architecture/v1.7/specs/` |
| Quelle décision d'architecture est prise ou proposée ? | `architecture/v1.7/adr/` + `DECISION-REGISTER.md` |
| Que savons-nous des métiers, des standards et des outils ? | **ce dossier (`docs/research/`)** |
| Quelles options devons-nous trancher, et sur quelles preuves ? | registres de ce dossier |

Une étude de recherche ne crée pas de spécification. Elle produit des **propositions** ; une
proposition ne devient une règle du produit qu'après un ADR ou une mise à jour de spécification
explicitement approuvée.

## 2. Niveaux d'énoncé (appliqués partout dans ce dossier)

Chaque affirmation importante est qualifiée. Les étiquettes utilisées :

- **[FAIT]** élément vérifié dans une source primaire ou officielle citée, avec sa date de
  consultation ; la source est dans le [`SOURCE-REGISTER`](registers/SOURCE-REGISTER.md).
- **[PRATIQUE]** méthode ou organisation de travail observée dans la profession ; dépend du
  contexte, n'est pas une prescription.
- **[PROPOSITION]** orientation conceptuelle MIRACraft, argumentée mais non approuvée.
- **[HYPOTHÈSE]** affirmation à tester, inscrite au [`HYPOTHESIS-REGISTER`](registers/HYPOTHESIS-REGISTER.md).
- **[DÉCISION]** arbitrage validé par le porteur du projet ; inscrit au
  [`DECISION-REGISTER`](registers/DECISION-REGISTER.md).
- **[QUESTION]** arbitrage non effectué ; inscrit à [`OPEN-QUESTIONS`](registers/OPEN-QUESTIONS.md).

Une proposition ne doit jamais être présentée comme une décision. Les sources produit (Claude
Design, Google Stitch, Figma, Canva, Adobe) évoluent vite : toute affirmation sur leurs capacités
est datée et à revérifier avant une décision qui en dépend.

## 3. Structure du dossier

```text
docs/research/
├── README.md                     ← ce document (RND-00)
├── glossary.md                   ← termes transverses de la R&D
├── tools/
│   └── verify_research_docs.py   ← intégrité documentaire (liens, identifiants, métadonnées)
├── platform/                     ← domaine transverse RND-PL (ouvert par RND-PL-01)
│   ├── README.md                 ← index du domaine
│   └── studies/                  ← études RND-PL
├── registers/
│   ├── DECISION-REGISTER.md      ← décisions validées + propositions en attente
│   ├── HYPOTHESIS-REGISTER.md    ← hypothèses et protocoles de test
│   ├── OPEN-QUESTIONS.md         ← questions ouvertes, avec échéance de blocage
│   ├── SOURCE-REGISTER.md        ← sources primaires, versions, dates, limites
│   └── PROGRESS.md               ← avancement : étudié / en cours / restant
├── product-design/
│   ├── README.md                 ← index du domaine + état des études
│   ├── SYNTHESIS-v0.1.md         ← synthèse transversale des 14 études
│   └── studies/                  ← 14 études RND-PD
│
├── graphic-brand/                ← Graphic & Brand Studio (priorité 2)
│   ├── README.md                 ← index du domaine
│   ├── SYNTHESIS-v0.1.md         ← synthèse transversale des 14 études
│   └── studies/                  ← 14 études RND-GB
│
├── animation/                    ← Animation Studio (priorité 3)
│   ├── README.md                 ← index du domaine
│   ├── SYNTHESIS-v0.1.md         ← synthèse transversale des 14 études
│   └── studies/                  ← 14 études RND-AN
│   ├── 00-cadrage-vision.md      ← dossier initial v0.1 (préservé, annoté)
│   ├── 01-workflow-professionnel.md
│   ├── 02-product-discovery-agent.md
│   ├── 03-product-experience-graph.md   ← supersédé par l'étude RND-PD-01
│   ├── 04-benchmark-claude-stitch-figma.md
│   ├── studies/                  ← études approfondies publiées
│   └── archive/v0.1-source/      ← copie d'origine non modifiée + empreintes
├── graphic-brand/                ← ouvert à l'étude RND-GB-xx
└── animation/                    ← ouvert à l'étude RND-AN-xx
```

Le dossier initial livré par le porteur (`MIRACraft_RnD_Dossier_Product_Design_v0.1`) est conservé
intégralement dans [`product-design/archive/v0.1-source/`](product-design/archive/v0.1-source/)
avec ses empreintes SHA-256. Les fichiers `product-design/0X-*.md` sont les versions de travail :
elles conservent le contenu d'origine et n'y ajoutent que des notes de provenance et des renvois.

## 4. Domaines de recherche

| Code | Domaine | Objectif de recherche | Statut |
|---|---|---|---|
| `RND-PD` | Product Design Studio | Modéliser, spécifier, concevoir et valider un produit numérique avec des agents, pour un non-designer | En cours — priorité 1 |
| `RND-GB` | Graphic & Brand Studio | Comprendre les workflows d'identité et de composition graphique ; concevoir un studio unifié | [Couvert](graphic-brand/README.md) — 14 études + [synthèse](graphic-brand/SYNTHESIS-v0.1.md) |
| `RND-AN` | Animation Studio | Comprendre les pipelines d'animation, de motion design et de production animée | [Couvert](animation/README.md) — 14 études + [synthèse](animation/SYNTHESIS-v0.1.md) |
| `RND-PL` | Plateforme transverse | Données, agents, collaboration, performance, coût, sécurité applicables aux trois studios ; confrontation recherche ↔ implémentation | [1 étude](platform/README.md) — `RND-PL-01` publiée |

La priorité indiquée est celle de la mission de recherche, pas un ordre de construction logicielle.
L'ordre de construction reste régi par `ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md` et par ADR-037 /
ADR-038, encore au statut *Proposé*.

## 5. Méthode appliquée à chaque étude

1. **Compréhension du métier** — disciplines, rôles, livrables, critères de qualité.
2. **Recherche documentaire** — sources primaires : normes, spécifications, documentations
   officielles, publications, dépôts open source, retours de praticiens.
3. **Benchmark** — produits et systèmes de référence ; capacités, modèles de données, formats,
   interopérabilité.
4. **Analyse technique** — architectures, formats, bibliothèques, moteurs ; pertinence réelle,
   licence, maturité, coût d'intégration.
5. **Synthèse** — approches possibles, avantages, limites, contradictions entre sources.
6. **Proposition MIRACraft** — modèle conceptuel, contrats, critères de vérification, questions
   ouvertes.

Chaque étude produit : une section de faits sourcés, une analyse, une proposition, des critères
vérifiables et une liste de questions ouvertes inscrites aux registres.

### 5.1 Qualité exigée

- Plusieurs sources pour les affirmations structurantes ; primauté aux sources primaires.
- Version et date obligatoires pour tout standard, produit ou bibliothèque.
- Contradictions entre sources explicitées, jamais lissées.
- Aucune donnée utilisateur, aucun entretien, aucune métrique inventés.
- Les capacités d'un produit concurrent ne sont décrites qu'à partir de sa documentation officielle ;
  l'inférence est signalée comme telle.

## 5.2 Contrôle d'intégrité

```sh
python3 docs/research/tools/verify_research_docs.py
```

Le script vérifie l'unicité des identifiants de registre, l'existence des liens locaux, l'équilibre
des blocs de code, la présence des métadonnées sur chaque étude et la cohérence entre les études
publiées et le registre d'avancement. Il est exécuté par la CI. Il ne prouve pas la qualité de la
recherche, seulement son intégrité documentaire.

## 6. Ce que ce programme ne fait pas

- Il n'implémente ni frontend ni backend.
- Il ne remplace pas un ADR, ni ne modifie une spécification approuvée sans décision explicite.
- Il ne prétend pas à la conformité à une norme : citer ISO/IEC/IEEE 29148 ou WCAG 2.2 ne prouve
  aucune conformité.
- Il ne fige pas un moteur ni un format natif avant démonstration.

## 7. Prochaine étape

L'état exact de l'avancement, des études publiées et des prochaines étapes est tenu dans
[`registers/PROGRESS.md`](registers/PROGRESS.md). C'est le document à lire en premier en reprise de
session.
