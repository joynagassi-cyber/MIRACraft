# Recette d'acceptation — Product Design

**Date :** 2026-12-11
**Périmètre :** studio Product Design agent-first, `ProductProjectV1`
**Checkpoint technique :** `f215fe9` (base Product Design) + commit de cette recette
**Statut :** **recette partielle — Jalon 2 non accepté fonctionnellement**

Cette recette ne ajoute aucune fonctionnalité. Elle vérifie si un utilisateur peut réellement
passer d'une idée initiale à un prototype exploitable en dialoguant avec un seul agent, tout en
conservant la maîtrise de ses documents.

## 1. Protocole

1. Ouvrir un projet Product Design neuf.
2. Formuler une demande naturelle dans la conversation.
3. Accepter la proposition, puis vérifier la chaîne complète des artefacts.
4. Modifier un wireframe, un écran et un parcours.
5. Rejouer les interactions du prototype.
6. Quitter le studio, rouvrir le projet et vérifier la persistance.
7. Appliquer une modification ciblée et vérifier que les travaux précédents sont conservés.
8. Relancer la validation et examiner le handoff.

Environnement : prototype React 19 / TypeScript / Vite, stockage local, agent simulé déterministe,
aucun fournisseur LLM. Navigateur de recette : session locale `acceptance-2026-12-11`.

Preuve automatisée complémentaire :
[`src/product-studio/product-acceptance.test.ts`](../../../src/product-studio/product-acceptance.test.ts).

## 2. Résultats par capacité

| Capacité | Résultat | Preuve |
|---|---|---|
| 1. Conception de bout en bout depuis une demande naturelle | **Non conforme** | La chaîne complète est produite, mais la demande « application de suivi de lecture pour enfants, objectifs hebdomadaires et journal de progression » produit le scénario fixe « Carnet d'apprentissage ». Le contenu de la demande n'est pas repris. |
| 2. Continuité conversationnelle | **Partielle** | Les tours reconnus fonctionnent : création, découverte avant compte, mobile/tablette, validation, handoff. Une demande hors de ces intentions devient une décision proposée sans modification d'artefact. L'agent ne choisit pas lui-même la prochaine étape pertinente. |
| 3. Documents réellement éditables | **Conforme avec réserve** | Le texte d'un bloc wireframe et le texte d'un nœud d'écran ont été modifiés dans l'interface, avec incrément de révision et persistance. Les nœuds de parcours sont des données natives React Flow ; le test de recette modifie leurs coordonnées. Le glisser-déposer n'a pas été rejoué par automatisation navigateur. |
| 4. Prototype fonctionnel | **Conforme** | Départ sur « Accueil », clic sur « Découvrir sans compte » → « Découvrir », puis « Créer un compte pour sauvegarder » → « Inscription ». Les 6 interactions ciblent des nœuds et écrans existants ; les 3 écrans sont atteignables depuis l'écran de départ. |
| 5. Persistance et traçabilité | **Conforme** | Sortie du studio puis réouverture : révision 4, compteurs et éditions conservés. Modification ciblée : révision 5, parcours modifié, édition du wireframe conservée. Validation : révision 6, handoff à la révision 6. Le test vérifie l'égalité canonique après sauvegarde/rechargement et le refus d'une sauvegarde sur révision périmée. |

## 3. Chaîne effectivement produite

Après acceptation de la proposition initiale, le projet contient :

- 1 brief, 2 sources/observations, 3 exigences, 1 architecture de l'information ;
- 2 cas d'usage, 1 parcours, 3 wireframes, 3 écrans UI, 5 composants ;
- 1 Design System produit, 1 prototype, 1 validation, 1 handoff.

La chaîne est donc complète et reliée. Le défaut n'est pas l'absence d'artefacts, mais le fait que
le contenu soit un scénario de démonstration indépendant de la demande saisie.

## 4. Pourquoi la validation initiale est `inconclusive`

La validation déterministe produit exactement :

- **8 contrôles `pass`** : structure, traçabilité, flux, prototype, accessibilité, responsive,
  tokens Brand, provenance ;
- **PD-AC-001 `warning`** : 4 critères d'acceptation restent `unverified` ;
- **PD-HUMAN-001 `inconclusive`** : la qualité perçue et la pertinence du contenu exigent une revue
  humaine ; aucune certification automatique n'est autorisée.

La règle de statut donne priorité à `inconclusive` sur `warning` : la présence de
`PD-HUMAN-001` empêche donc tout projet d'atteindre automatiquement `passed` ou
`passed_with_warnings`. Ce comportement est **volontaire**, pas un défaut de calcul. Il signifie que
la validation automatique ne peut pas conclure seule : l'acceptation fonctionnelle exige une
décision humaine.

Après les modifications, la validation relancée reste `inconclusive` et les critères non vérifiés
passent à 5 (`ac-5` ajouté par la modification du parcours d'inscription).

## 5. Écarts constatés

1. **Fidélité à la demande insuffisante — bloquant fonctionnel.** L'agent reconnaît une intention de
   construction, mais génère toujours le même scénario. Il ne transforme pas le domaine, les
   objectifs ou le journal de progression demandés en brief, exigences, cas d'usage, écrans et
   interactions propres à la demande.
2. **Continuité agentique limitée.** Les intentions prises en charge sont scriptées. Une demande
   libre est enregistrée comme décision, sans prochaine étape choisie par l'agent. Le parcours reste
   utilisable, mais il ne démontre pas encore une conception progressive pilotée par la conversation.
3. **Validation historique à expliciter.** Après des éditions, le panneau peut encore afficher le
   dernier run (`Validation r1`) tant qu'il n'est pas relancé. Le libellé de révision est correct,
   mais l'absence de marqueur « périmé » peut laisser croire que le run courant est validé.
4. **Limites V1 déjà connues.** Persistance locale seulement, pas de Supabase dans l'interface ;
   export limité au handoff JSON, pas d'export HTML/PNG/PDF ; pas d'e2e Playwright ; revue humaine
   obligatoire.

## 6. Décision de recette

- **Base technique Product Design : acceptée comme checkpoint.** Les documents sont structurés,
  éditables, persistants, traçables et le prototype navigue.
- **Acceptation fonctionnelle du Jalon 2 : non prononcée.** La capacité 1 est non conforme et la
  capacité 2 est partielle.
- **Aucune nouvelle tranche fonctionnelle ne doit démarrer** avant une décision du propriétaire sur
  le niveau d'exigence de la génération depuis une demande naturelle.

## 7. Prochaine étape proposée, sans engagement

Définir une recette cible avec le propriétaire, puis une seule tranche correctrice si elle est
approuvée :

1. une demande libre doit produire un brief et des artefacts dont le domaine et les objectifs
   correspondent à la demande ;
2. l'agent doit proposer la prochaine étape pertinente à partir de l'état du projet, sans formulaire
   rigide ;
3. les critères d'acceptation doivent pouvoir être marqués vérifiés par une preuve ou une revue
   humaine ;
4. un run de validation doit indiquer explicitement s'il s'applique à la révision courante ;
5. la persistance et la modification ciblée doivent rester couvertes par la recette automatisée.

## 8. Addendum 2026-12-11 — PD-COR-01

À la suite de cette recette, le propriétaire a autorisé une correction ciblée :
**PD-COR-01 — Fidélité à l'intention utilisateur et génération contextualisée**.

La correction est implémentée et testée, sans nouveau studio ni fournisseur LLM. L'agent simulé
extrait désormais domaine, utilisateurs, objectifs, fonctionnalités, contraintes et informations
manquantes, puis génère un projet contextualisé pour la lecture, les rendez-vous ou le budget. Une
demande incomplète déclenche une clarification ; un domaine hors périmètre est refusé sans projet
artificiel.

Cette correction ne vaut pas acceptation fonctionnelle du Jalon 2 : la recette doit être rejouée par
le propriétaire. Détail : [`pd-cor-01-intent-fidelity.md`](pd-cor-01-intent-fidelity.md). Le défaut
de validation historique périmée est enregistré séparément comme `PD-COR-02` dans
[`pd-corrections.md`](pd-corrections.md).

## 9. Addendum 2026-12-11 — PD-COR-01-R1

La recette complémentaire de PD-COR-01 a relevé deux écarts : la clarification ne reprenait pas le
contexte du tour précédent, et les dépendants d'une exigence modifiée n'étaient pas signalés. Le
propriétaire a autorisé **PD-COR-01-R1**, implémenté aux commits `3c51af7` et `e104e25` :

- fusion de la réponse de clarification avec l'intention en attente ;
- conservation du domaine, de l'audience et des fonctionnalités déjà fournis ;
- drapeaux persistants `needs_review` sur les critères, cas d'usage, écrans, wireframes, parcours,
  architecture de l'information et prototype dépendants ;
- aucune réécriture des artefacts dépendants ; une édition humaine conserve le drapeau ;
- résolution explicite par « Marquer comme revu », limitée au signalement choisi.

Les vérifications A (propagation transitive sans faux positif ni doublon) et B (cycle complet de
résolution avec persistance après rechargement) sont consignées avec la recette ciblée navigateur et
les huit tests dédiés dans
[`pd-cor-01-r1.md`](pd-cor-01-r1.md). **PD-COR-01 est accepté dans son périmètre depuis le
2026-12-11. Cette acceptation ne vaut pas acceptation fonctionnelle du Jalon 2.**

## 10. Addendum 2026-12-14 — PD-COR-02

**PD-COR-02** est implémenté et testé techniquement, mais **non accepté**. Il traite le défaut de
validation historique périmée enregistré après la recette PD-COR-01 :

- chaque exécution conserve sa révision évaluée, une empreinte du contenu et la version du moteur ;
- l'historique des runs reste immuable ;
- `validation_stale` est calculé indépendamment de `needs_review` ;
- les attestations humaines sont rattachées à une révision exacte et deviennent périmées après
  toute évolution métier ;
- l'interface affiche la révision évaluée, la révision courante, l'état courant/périmé, l'historique
  et l'action « Relancer la validation » ;
- la persistance restaure l'historique et les attestations.

Détail, tests A à K et recette : [`pd-cor-02-validation-versioning.md`](pd-cor-02-validation-versioning.md).
Cette tranche ne prononce pas l'acceptation du Jalon 2.
