# Corrections Product Design — suivi

**Date :** 2026-12-11, mise à jour 2026-12-14
**Périmètre :** corrections ciblées du studio Product Design, sans élargissement V1

## PD-COR-01 — Fidélité à l'intention utilisateur

**Statut :** implémenté et testé, **PD-COR-01 accepté le 2026-12-11 dans son périmètre**
**Documents :** [`pd-cor-01-intent-fidelity.md`](pd-cor-01-intent-fidelity.md),
[`pd-cor-01-r1.md`](pd-cor-01-r1.md)

Corrige la substitution silencieuse du scénario de démonstration par une analyse d'intention et des
blueprints contextualisés pour lecture, rendez-vous et budget. Clarifie les demandes incomplètes et
signale les domaines hors périmètre. **PD-COR-01-R1** ajoute la continuité de l'intention entre les
tours et les drapeaux `needs_review` sur les dépendants.

## PD-COR-02 — Validation versionnée et résultats périmés

**Statut :** implémenté et testé techniquement, **non accepté** (décision propriétaire attendue)
**Document :** [`pd-cor-02-validation-versioning.md`](pd-cor-02-validation-versioning.md)

Chaque exécution de validation conserve désormais son identifiant, la révision évaluée, une
empreinte du contenu, la version du moteur, ses contrôles, avertissements et critères non vérifiés.
L'historique est immuable. Un run est **périmé** lorsque `run.revision !== project.revision`.

Les attestations humaines sont rattachées à une révision exacte et deviennent périmées après toute
évolution métier. La politique de révision ignore les validations, attestations, handoffs,
résolutions `needs_review` et le layout visuel des flux.

`needs_review` reste strictement indépendant de `validation_stale` : aucune résolution implicite
n'est introduite. La vue Validation affiche la révision évaluée, la révision courante, l'état
courant/périmé, l'historique et l'action « Relancer la validation ». La persistance réutilise le
store local existant, avec rétrocompatibilité des anciens runs.

PD-COR-02 ne vaut pas acceptation et ne prononce pas l'acceptation du Jalon 2.

## Constats de la recette complémentaire PD-COR-01

**Statut :** écarts corrigés par PD-COR-01-R1 (`3c51af7`, `e104e25`), recette ciblée et
vérifications A/B exécutées ; **PD-COR-01 accepté le 2026-12-11**.

1. **Contexte de clarification** : corrigé. La réponse est fusionnée avec l'intention en attente ;
   le domaine et les champs déjà fournis ne sont plus redemandés.
2. **Dépendances après modification** : corrigé. Les artefacts dépendants sont signalés
   `needs_review`, sans réécriture ni perte des éditions humaines. Une édition humaine ne lève
   plus le drapeau ; seule l'action explicite « Marquer comme revu » le retire, et uniquement pour
   l'artefact choisi.

Détail et preuves : [`pd-cor-01-final-review.md`](pd-cor-01-final-review.md) et
[`pd-cor-01-r1.md`](pd-cor-01-r1.md).
