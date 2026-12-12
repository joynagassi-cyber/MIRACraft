# RND-PD-11 — Feedback Analysis

**Document :** `RND-PD-11`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'analyse des retours  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-02`, `RND-PD-10`, `RND-PD-12`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment transformer des observations de test en problèmes qualifiés, reliés au modèle
du produit, et capables de déclencher des changements ciblés sans inventer de conclusions ?**

C'est le maillon où la plupart des outils d'IA produisent du texte plausible et inutilisable : un
résumé de test qui cite des « utilisateurs frustrés » sans lien avec un artefact, une tâche ou une
preuve.

Sous-questions :

- comment classer un retour (utilisabilité, compréhension, fonctionnel, accessibilité, produit) ;
- comment attribuer une gravité sans fausse précision ;
- comment distinguer observation, interprétation et recommandation ;
- comment relier un retour à un artefact du modèle ;
- comment éviter les conclusions générales à partir de 5 participants.

Hors périmètre : l'infrastructure de collecte (`RND-PD-10`) et le moteur de propagation
(`RND-PD-12`).

## 2. Faits et pratiques

[PRATIQUE] GOV.UK recommande de séparer explicitement les **observations factuelles**, les
**findings/insights** et les **actions** dans l'analyse d'une session (SRC-052). Cette séparation
est le cœur de la méthode.

[PRATIQUE] L'analyse par affinités regroupe les observations en thèmes. Elle ne crée pas de
connaissance nouvelle : elle organise.

[PRATIQUE] Un échantillon de 5 participants ne permet pas d'affirmer une prévalence (« 60 % des
utilisateurs »). Il permet de dire : « sur 5 participants, 3 ont échoué à cette étape, avec la même
cause apparente ».

## 3. Proposition : trois niveaux, une règle de preuve

[PROPOSITION] Le modèle sépare trois niveaux, comme le fait la recherche utilisateur professionnelle :

| Niveau | Nature | Exemple | Autorité |
|---|---|---|---|
| **Observation** | Ce qui a été vu, entendu, mesuré | « P3 a cherché l'action d'annulation dans le menu de navigation, puis a ouvert l'aide. » | Factuelle, liée à la session |
| **Constat (finding)** | Interprétation bornée d'un ensemble d'observations | « L'action d'annulation n'est pas perçue comme une action de la fiche réservation. » | Interprétative, liée aux observations |
| **Recommandation** | Action proposée | « Déplacer l'action d'annulation dans la barre d'actions principale. » | Proposition, soumise à décision |

**Règle de preuve :** chaque constat cite au moins deux observations, avec leurs sessions. Chaque
recommandation cite au moins un constat. Une recommandation sans constat est une opinion.

### 3.1 Le problème des conclusions à 5 participants

[PROPOSITION] Le système interdit trois formulations :

- un pourcentage de population (« 60 % des utilisateurs ») ;
- une généralisation (« les utilisateurs ne comprennent pas ») ;
- une causalité non démontrée (« parce qu'ils sont habitués à Airbnb »).

Et il impose une formulation bornée : « sur N participants de ce test, M ont rencontré ce point ».

## 4. Classification d'un retour

[PROPOSITION] Sept catégories, avec des critères de discrimination :

| Catégorie | Question de discrimination | Exemple |
|---|---|---|
| **Utilisabilité** | La personne n'accomplit pas la tâche alors que l'interface fonctionne | Ne trouve pas l'action |
| **Compréhension** | La personne accomplit la tâche mais ne comprend pas l'effet | Annule sans réaliser que c'est définitif |
| **Fonctionnel** | L'interface ne fait pas ce qu'elle est censée faire | Le message d'erreur ne s'affiche pas |
| **Accessibilité** | La tâche est impossible ou très coûteuse pour une modalité d'accès | Le dialogue ne piège pas le focus |
| **Contenu** | Le libellé ou le texte induit en erreur | « Annuler » compris comme « retour » |
| **Produit / valeur** | La fonctionnalité ne correspond pas au besoin | L'annulation n'est pas le bon modèle de désistement |
| **Technique du test** | L'observation est faussée par le prototype | La latence simulée a découragé la personne |

La dernière catégorie est celle qui manque dans la plupart des méthodes. Sans elle, un défaut du
prototype devient un défaut de conception.

## 5. Gravité : sans fausse précision

[PROPOSITION] Trois dimensions plutôt qu'un score unique :

| Dimension | Valeurs | Question |
|---|---|---|
| **Blocage** | bloque / gêne / agace | La tâche est-elle empêchée ou seulement ralentie ? |
| **Fréquence** | tous / la plupart / certains | Combien de participants, dans ce test ? |
| **Conséquence** | perte de données, erreur coûteuse, gêne | Que se passe-t-il si le problème survit ? |

Un score composite (ex. 4,2/5) donne une fausse scientificité. Trois dimensions qualitatives
suffisent à prioriser et restent honnêtes.

## 6. Relier un retour au modèle

[PROPOSITION] Chaque constat produit un artefact `issue` relié par des arêtes typées :

```jsonc
{
  "id": "ISS-021",
  "kind": "usability",
  "statement": "Sur 5 participants, 3 ont cherché l'annulation dans le menu de navigation.",
  "evidence": [
    { "session": "TEST-019", "observation": "OBS-112" },
    { "session": "TEST-019", "observation": "OBS-118" },
    { "session": "TEST-020", "observation": "OBS-134" }
  ],
  "affects": [
    { "artifact": "WF-024", "relation": "observed_on" },
    { "artifact": "USE-CASE-UC-014", "relation": "may_invalidate" },
    { "artifact": "REQ-0544", "relation": "may_invalidate" }
  ],
  "severity": { "blocking": "impedes", "frequency": "most", "consequence": "error" },
  "status": "open"
}
```

Le point clé : `affects` est une **hypothèse d'impact**, jamais une certitude. Le moteur d'impact
(`RND-PD-12`) décide ce qu'il faut changer ; l'issue déclare ce qui pourrait être concerné.

## 7. Synthèse : ce qu'un rapport de test doit et ne doit pas contenir

[PROPOSITION]

| Doit contenir | Ne doit pas contenir |
|---|---|
| Les questions de test et leurs réponses | Une note globale de satisfaction |
| Le nombre de participants et leurs caractéristiques déclarées | Des personas inventés |
| Les observations sourcées | Des citations non consenties |
| Les constats reliés à des observations | Des généralisations de population |
| Les recommandations reliées aux constats | Une décision produit présentée comme acquise |
| Les limites du test et ce qu'il ne prouve pas | Un « taux de réussite » sans définition de la tâche |
| Les problèmes du prototype lui-même | Une conclusion sur la valeur du produit |

La dernière ligne de chaque colonne est la plus importante. Un test d'utilisabilité ne valide jamais
la valeur d'un produit.

## 8. Ce que l'agent peut faire, et ce qu'il ne peut pas

| Tâche | Autonomie | Garde-fou |
|---|---|---|
| Regrouper des observations en thèmes | Élevée | L'utilisateur peut scinder/fusionner |
| Proposer une classification | Moyenne | Toujours révisable, avec justification |
| Rédiger un constat depuis des observations | Moyenne | Interdiction de citation non sourcée |
| Rédiger une recommandation | Moyenne | Doit citer un constat |
| Attribuer une gravité | Faible | Proposition, décision humaine |
| Décider du changement | **Aucune** | Décision humaine |

## 9. Ce que cette étude ne résout pas

- La fiabilité de la classification automatique par modèle de langage.
- L'analyse inter-sessions à grande échelle (recherche qualitative multi-projets).
- La détection des biais de l'animateur.
- L'analyse des retours textuels libres à grande échelle.

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-11-C01` | Chaque constat cite au moins deux observations sources | Validation de schéma |
| `RND-PD-11-C02` | Chaque recommandation cite au moins un constat | Validation de schéma |
| `RND-PD-11-C03` | Aucune formulation de population (pourcentage, « les utilisateurs ») n'est générée | Test de contenu |
| `RND-PD-11-C04` | Chaque issue déclare sa catégorie et ses trois dimensions de gravité | Validation de schéma |
| `RND-PD-11-C05` | Toute citation de participant est reliée à un consentement | Test fonctionnel |
| `RND-PD-11-C06` | Le rapport déclare les limites du test | Validation de schéma |
| `RND-PD-11-C07` | Un défaut du prototype est classé « technique du test », pas « utilisabilité » | Test de classification |

## 11. Ce que cette étude ne prouve pas

- Aucune analyse n'a été produite sur un corpus réel.
- La fiabilité de la classification n'est pas mesurée.
- La charge de travail de revue humaine n'est pas évaluée.

## 12. Questions ouvertes

`RND-Q-054` (classification), `RND-Q-060` (nouvelle : quel niveau de synthèse automatique reste
auditable sans devenir une paraphrase ?).

## 13. Recommandation

[PROPOSITION] Imposer la chaîne observation → constat → recommandation avec preuve obligatoire ;
interdire les formulations de population ; remplacer le score de gravité par trois dimensions ;
déclarer les limites du test dans le rapport ; séparer strictement défaut du prototype et défaut de
conception.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois niveaux avec règle de preuve, classification à sept catégories, gravité multidimensionnelle, rapport et limites. |
