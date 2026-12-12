<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> Référence stable. Aucune étude ne le supersède ; les principes du §6 sont repris dans les études.

# 00 — Cadrage de la vision

## 1. Intention produit

MIRACraft doit permettre à une personne qui ne maîtrise pas les métiers du Product Management, de l'UX et de l'UI Design de conduire un véritable processus de conception de produit numérique avec l'aide d'agents spécialisés.

L'utilisateur ne vient pas seulement demander : « crée-moi une maquette ». Il arrive avec un objectif, une idée, un problème métier ou une opportunité. MIRACraft l'accompagne depuis la compréhension de ce problème jusqu'à un prototype interactif, partageable et révisable, avec un dossier suffisamment structuré pour préparer le développement.

La proposition centrale peut être formulée ainsi :

> **MIRACraft orchestre le processus qui transforme une idée en expérience produit structurée, testable et transmissible.**

Le résultat attendu n'est pas une image aplatie ni un assemblage de pages sans contexte. C'est un projet de conception composé d'artefacts reliés : recherche, exigences, acteurs, cas d'utilisation, règles métier, architecture de l'information, parcours, wireframes, système de design, écrans, interactions, prototype et résultats de validation.

## 2. Utilisateur cible et problème

### Utilisateur principal

Une personne porteuse d'une idée de produit numérique — entrepreneur, fondateur, responsable métier ou porteur de projet — qui ne possède pas nécessairement les compétences techniques et méthodologiques d'une équipe produit professionnelle.

### Difficultés à réduire

- Ne pas savoir par où commencer pour passer de l'idée au produit.
- Ne pas savoir conduire une recherche de marché ou une analyse concurrentielle.
- Ne pas savoir traduire les besoins en exigences, cas d'utilisation et parcours.
- Ne pas maîtriser la conception de wireframes et d'interfaces professionnelles.
- Ne pas savoir transformer des écrans en prototype interactif cohérent.
- Ne pas disposer d'une méthode pour tester la solution auprès de personnes réelles.
- Perdre la cohérence entre les documents, les parcours et les interfaces lorsque le projet évolue.
- Ne pas savoir transmettre un projet de conception à une équipe ou à un agent de développement.

## 3. Positionnement par rapport au Vibe Design

Le Vibe Design réduit la distance entre une intention exprimée en langage naturel et une représentation visuelle ou une interface générée. C'est une capacité importante, mais elle ne couvre pas à elle seule le processus de découverte, de formalisation et de validation du produit.

MIRACraft doit intégrer la création par langage naturel, tout en la plaçant dans un processus plus large :

1. Investigation du marché et du problème.
2. Compréhension des utilisateurs et de leurs tâches.
3. Définition du produit et de ses contraintes.
4. Modélisation fonctionnelle et expérience utilisateur.
5. Wireframing et conception visuelle.
6. Prototypage interactif.
7. Tests avec des utilisateurs.
8. Itération coordonnée et transmission.

La différence recherchée n'est donc pas « générer une meilleure maquette ». Elle est de fournir une continuité entre les décisions de produit et leurs représentations UX/UI.

## 4. Boucle de conception et de validation

Le prototype doit remplir deux rôles :

- **Représentation de la solution** : rendre visible et manipulable l'expérience proposée.
- **Instrument d'apprentissage** : permettre à des personnes ciblées d'exécuter des tâches, de révéler des difficultés et de produire des retours exploitables.

Les observations des tests doivent pouvoir conduire à des changements structurés. Exemple : un test révèle que les utilisateurs ne trouvent pas comment modifier une réservation. L'agent doit analyser la cause, vérifier les règles métier, actualiser le cas d'utilisation et le parcours, puis répercuter les changements nécessaires sur le wireframe, les composants et le prototype.

La propagation ne doit pas être une régénération totale automatique. Le système doit identifier les artefacts concernés, présenter l'impact, préserver les décisions approuvées et demander une validation humaine lorsque le changement touche une décision importante.

## 5. Résultat attendu pour l'utilisateur

Pour un projet de périmètre maîtrisé, le résultat cible est un dossier de conception contenant :

- Une compréhension documentée du marché et des utilisateurs.
- Une définition claire du problème et des objectifs.
- Les exigences et fonctionnalités structurées.
- Les acteurs, cas d'utilisation et règles métier.
- L'architecture de l'information et les parcours.
- Les wireframes et leurs annotations.
- Une direction visuelle et un système de composants.
- Des écrans responsives et leurs états.
- Un prototype interactif et partageable.
- Des résultats de tests, des problèmes identifiés et les décisions prises.
- Un dossier de handoff exploitable pour le développement.

L'ambition d'un cycle d'environ une semaine peut servir de scénario de performance pour un produit de périmètre limité. Ce délai est un objectif à tester, non une promesse universelle : il dépend de la complexité, de la disponibilité des participants, de l'étendue de la recherche et des validations humaines.

## 6. Principes directeurs proposés

1. **Comprendre avant de dessiner.** Ne pas confondre demande initiale et besoin démontré.
2. **Préserver les preuves.** Toute conclusion importante doit être traçable vers ses sources.
3. **Séparer les modèles.** Les exigences, l'expérience, le design et le prototype sont des représentations reliées, mais distinctes.
4. **Maintenir l'éditabilité.** Un résultat ne doit pas être uniquement une image ou un export HTML opaque.
5. **Prototyper pour apprendre.** Les prototypes servent à tester des hypothèses et non seulement à présenter une solution.
6. **Propager les changements de façon sélective.** Toute modification doit être analysée selon ses dépendances.
7. **Garder l'utilisateur aux commandes.** L'agent explique les options, les preuves et les conséquences ; l'utilisateur tranche les décisions engageantes.
8. **Distinguer les niveaux de validation.** UX, valeur produit, viabilité commerciale et faisabilité technique ne sont pas équivalentes.
9. **Interroger les méthodes au lieu de les copier.** Les cadres existants sont des ressources adaptables, pas des workflows rigides.
10. **Ne pas développer prématurément.** La recherche et le modèle conceptuel précèdent la décision d'implémentation.

## 7. Hors périmètre de cette première capitalisation

Ce dossier ne spécifie pas encore :

- Le moteur de rendu graphique ou de prototypage définitif.
- Le framework frontend ou le langage d'implémentation.
- Le choix définitif entre base relationnelle et base graphe.
- Le découpage technique exact des agents et leurs modèles LLM.
- Les tarifs, quotas, coûts API ou fournisseurs à retenir.
- Les exigences de sécurité et conformité finales.
- Le schéma de données complet et validé.

Ces sujets nécessitent les études et arbitrages ultérieurs.

---

> **NOTE DE TRAVAIL — suite du programme**
> Aucun.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
