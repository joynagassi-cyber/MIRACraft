# Corrections Product Design — suivi

**Date :** 2026-12-11
**Périmètre :** corrections ciblées du studio Product Design, sans élargissement V1

## PD-COR-01 — Fidélité à l'intention utilisateur

**Statut :** implémenté et testé, acceptation du propriétaire non prononcée
**Document :** [`pd-cor-01-intent-fidelity.md`](pd-cor-01-intent-fidelity.md)

Corrige la substitution silencieuse du scénario de démonstration par une analyse d'intention et des
blueprints contextualisés pour lecture, rendez-vous et budget. Clarifie les demandes incomplètes et
signale les domaines hors périmètre.

## PD-COR-02 — Validation historique périmée

**Statut :** à faire, correction distincte non incluse dans PD-COR-01

Un run de validation est lié à une révision. Aujourd'hui, après une édition, le panneau peut encore
afficher un run ancien (`Validation r1`) alors que le projet est à une révision ultérieure. Le
libellé de révision est exact, mais l'interface ne signale pas assez explicitement que la validation
ne s'applique plus à la révision courante.

Critères de sortie proposés :

- un run dont `run.revision !== project.revision` est présenté comme **périmé** ;
- l'action « Lancer la validation » est mise en avant lorsqu'un run périmé existe ;
- le handoff ne présente jamais un run périmé comme validation courante ;
- aucune règle de validation humaine n'est modifiée ;
- tests de révision et de rendu associés.

Cette correction ne doit pas être absorbée dans une tranche de génération ou de refonte.

## Constats de la recette complémentaire PD-COR-01

**Statut :** écarts constatés, non corrigés, à arbitrer avant acceptation.

1. **Contexte de clarification** : une réponse qui ne complète que les champs manquants est analysée
   isolément et perd le domaine du tour précédent. L'agent redemande une clarification complète.
2. **Dépendances après modification** : l'exigence et le cas d'usage sont mis à jour, mais les écrans
   et wireframes dépendants ne sont pas signalés comme nécessitant une révision.

Détail et preuves : [`pd-cor-01-final-review.md`](pd-cor-01-final-review.md).
