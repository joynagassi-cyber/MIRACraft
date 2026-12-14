# RND-PD-10 — User Testing Infrastructure

**Document :** `RND-PD-10`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'infrastructure de test  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-02`, `RND-PD-08`, `RND-PD-11`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment MIRACraft permet-il à un non-professionnel de conduire un test utilisateur
défendable — recrutement, protocole, consentement, observation, preuve — sans transformer le produit
en un outil de surveillance ?**

Sous-questions :

- qui recruter et combien ;
- quoi demander, quoi ne jamais demander ;
- quoi observer et quoi enregistrer ;
- quel consentement, et que promet-on exactement ;
- comment conserver les preuves et les effacer ;
- quelle part du test peut être assistée par un agent, et où cette assistance devient fautive.

## 2. Faits et pratiques

[PRATIQUE] GOV.UK retient couramment **4 à 8 participants par série** pour des méthodes qualitatives
(entretiens approfondis, observation contextuelle, tests d'utilisabilité). Les enquêtes, tests A/B et
benchmarks demandent des effectifs beaucoup plus importants, souvent de l'ordre de plusieurs
centaines. Ce repère **n'est pas une règle statistique** (SRC-052, déjà au dossier v0.1).

[PRATIQUE] Le **consentement éclairé** doit informer le participant de la finalité, des données
collectées, de leur utilisation, de leur partage et de leur conservation (SRC-052).

[PRATIQUE] La **minimisation** des données de recherche — ne collecter que ce qui sert, limiter
l'accès, définir la conservation et permettre le retrait — est une exigence de pratique, pas une
option (SRC-052).

[FAIT] L'enregistrement et le rejeu d'interactions DOM (rrweb 2.4.0, MIT, SRC-035) **capturent le
contenu affiché**, y compris les données saisies si le site le fait. C'est un risque de
confidentialité direct : un outil de session replay n'est pas un outil de test par défaut.

[FAIT] `axe-core` et Playwright permettent des contrôles automatisés (SRC-055), mais ne remplacent
pas l'observation d'une personne réelle.

## 3. Le problème : trois illusions à démonter

[PROPOSITION] Trois illusions rendent les tests utilisateurs conduits par des non-professionnels
trompeurs :

| Illusion | Mécanisme | Conséquence |
|---|---|---|
| **« Le prototype est l'application »** | On teste une interface sans ses données réelles ni sa latence | On conclut sur l'UX alors qu'on observe le prototype |
| **« Les participants doivent réussir »** | L'animateur explique, aide, corrige | Le test mesure l'animateur, pas l'interface |
| **« Le ressenti est une donnée »** | On demande « avez-vous aimé ? » | On récolte des préférences, pas des comportements |

MIRACraft doit rendre ces trois illusions **structurellement difficiles** : par le libellé des
écrans de test, par le protocole imposé, et par la séparation entre ce qui est observé et ce qui est
déclaré.

## 4. Proposition : un test en cinq artefacts

[PROPOSITION] Un test MIRACraft est constitué de cinq artefacts reliés, pas d'un fichier de notes :

| Artefact | Contenu | Propriétaire |
|---|---|---|
| `TestPlan` | Objectif, questions de test, participants visés, méthode, durée | Utilisateur |
| `TestScenario` | Tâches concrètes avec critère de réussite | Utilisateur, dérivé des cas d'usage |
| `ConsentRecord` | Ce qui a été expliqué, accepté, et quand | Participant |
| `TestSession` | Déroulé observé : tâches, résultats, événements | Système + observateur |
| `EvidenceBundle` | Captures autorisées, notes, citations consenties | Utilisateur |

Chaque artefact est lié aux autres et aux cas d'usage qu'il exerce. Un test sans scénario n'est pas
un test ; c'est une conversation.

### 4.1 Le plan de test

```jsonc
{
  "id": "TP-004",
  "objective": "Vérifier que le client trouve comment annuler une réservation",
  "questions": [
    { "id": "TQ-1", "question": "L'action d'annulation est-elle trouvée sans aide ?" },
    { "id": "TQ-2", "question": "La conséquence de l'annulation est-elle comprise ?" }
  ],
  "covers": ["UC-014"],
  "method": "moderated_remote",
  "targetParticipants": 5,
  "excludes": ["la fiabilité du remboursement (hors prototype)"],
  "assumptions": ["les participants savent ce qu'est une réservation confirmée"]
}
```

La section `excludes` est essentielle : elle empêche de tirer une conclusion sur ce que le prototype
ne peut pas montrer.

### 4.2 Les scénarios

[PROPOSITION] Un scénario est une tâche avec un résultat observable, pas une question :

```text
Scénario S-2 — « Annulez la réservation de samedi prochain. »
  Point d'entrée : écran de détail de la réservation
  Critère de réussite : la réservation passe en état « annulée » sans aide
  Critère d'échec : abandon, demande d'aide, action destructive non désirée
  À ne pas dire : où se trouve le bouton
```

Le champ « à ne pas dire » est ce qui empêche l'animateur-débutant de détruire son propre test.

## 5. Instrumentation : minimale, structurelle, révocable

[PROPOSITION] Trois niveaux d'observation, à choisir explicitement :

| Niveau | Ce qui est capturé | Risque | Usage |
|---|---|---|---|
| **Observation humaine** | Notes de l'observateur, sans capture | Faible | Par défaut |
| **Événements structurels** | Navigation, actions, erreurs, durées | Faible si aucun contenu | Test à distance |
| **Capture d'écran** | Vidéo ou captures | Élevé (contenu, voix, environnement) | Seulement avec consentement explicite |

La capture vidéo n'est **jamais** activée par défaut. Un produit qui l'active par défaut met ses
utilisateurs en risque juridique.

[PROPOSITION] Le prototype instrumenté respecte les règles de `RND-PD-08` : aucune donnée de champ
saisi, aucun contenu d'écran, seulement des événements typés.

### 5.1 Ce que l'agent peut faire

| Tâche | Autonomie | Limite |
|---|---|---|
| Proposer un plan de test | Élevée | L'utilisateur valide l'objectif |
| Rédiger des scénarios depuis les cas d'usage | Élevée | Validation nécessaire |
| Simuler un passage pour détecter les impasses | Totale | Un agent n'est pas un utilisateur |
| Animer une session à la place d'un humain | **Interdite** | Le produit ne doit pas prétendre avoir testé |
| Remplir les résultats d'une session | **Interdite** | Fabrication de preuve |

Les deux dernières lignes sont les plus importantes de cette étude : un agent peut préparer, jamais
attester.

## 6. Recrutement

[PROPOSITION] Trois voies, par ordre de qualité :

1. **Participants réels du segment cible** (le meilleur) — le produit aide à définir les critères, pas
   à trouver les personnes.
2. **Réseau de l'utilisateur** — accepté, avec biais documenté (proches, collègues).
3. **Panel externe** — utile, mais le produit ne doit pas laisser croire qu'un panel est représentatif
   du marché.

[QUESTION] `RND-Q-058` : faut-il intégrer un service de recrutement, et sous quelles obligations de
protection des données ?

## 7. Le consentement, en pratique

[PROPOSITION] Un écran de consentement minimal mais complet, affiché avant la session :

- ce qui est testé (l'interface, pas la personne) ;
- ce qui est enregistré (et ce qui ne l'est pas) ;
- qui verra les résultats ;
- combien de temps ils sont conservés ;
- comment demander la suppression ;
- la possibilité d'arrêter à tout moment sans justification.

Le consentement doit être **révocable après coup** : si un participant demande la suppression, le
système doit pouvoir supprimer ses données sans casser l'analyse agrégée des autres.

## 8. Stockage et durée de vie

[PROPOSITION]

| Donnée | Conservation par défaut | Suppression |
|---|---|---|
| Plan et scénarios | Vie du projet | Sur demande |
| Événements structurels | 90 jours | Automatique et manuelle |
| Enregistrements | 30 jours | Automatique et manuelle |
| Notes d'observation | Vie du projet | Manuelle |
| Identité du participant | Pseudonyme uniquement, jamais liée au compte produit | Immédiate à la fin |

Ces durées sont des propositions, conditionnées au cadre juridique applicable, non fixées ici.

## 9. Ce que cette étude ne résout pas

- Le cadre juridique applicable selon le pays de l'utilisateur et du participant.
- Le recrutement automatisé et sa qualité.
- L'accessibilité des sessions de test pour les participants en situation de handicap.
- Le test sur mobile réel et les contraintes d'enregistrement.
- La mesure quantitative (analytics produit), hors périmètre de test qualitatif.

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-10-C01` | Aucune session ne peut démarrer sans `ConsentRecord` | Test fonctionnel |
| `RND-PD-10-C02` | La capture vidéo est désactivée par défaut | Inspection de configuration |
| `RND-PD-10-C03` | Aucun événement de télémétrie ne contient de valeur saisie | Inspection du schéma |
| `RND-PD-10-C04` | Chaque scénario possède un critère de réussite et un point d'entrée | Validation de schéma |
| `RND-PD-10-C05` | Le plan de test déclare ce qui est exclu du périmètre | Validation de schéma |
| `RND-PD-10-C06` | Aucune session ne peut être marquée « complétée » sans observations saisies | Test fonctionnel |
| `RND-PD-10-C07` | La suppression d'un participant n'altère pas les agrégats des autres | Test fonctionnel |
| `RND-PD-10-C08` | L'agent ne peut pas créer une session au nom d'un participant | Test de permissions |

## 11. Ce que cette étude ne prouve pas

- Aucun test n'a été conduit.
- Les tailles d'échantillon recommandées ne sont pas validées pour ce produit.
- Le consentement affiché n'a pas été évalué par un juriste.
- La qualité des scénarios générés n'est pas mesurée.

## 12. Questions ouvertes

`RND-Q-052`, `RND-Q-053`, `RND-Q-057`, `RND-Q-058`, `RND-Q-059` (nouvelle : comment tester
l'accessibilité avec des participants en situation de handicap sans les instrumentaliser ?).

## 13. Recommandation

[PROPOSITION] Structurer le test en cinq artefacts ; désactiver toute capture par défaut ; limiter
la télémétrie à des événements structurels ; rendre le consentement explicite et révocable ;
interdire à l'agent d'attester une session ; déclarer explicitement les exclusions du test.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Cinq artefacts de test, instrumentation minimale, consentement, conservation, limites de l'agent. |
