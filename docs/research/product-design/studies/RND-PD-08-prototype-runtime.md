# RND-PD-08 — Interactive Prototype Runtime

**Document :** `RND-PD-08`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'exécution de prototype  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-03` (flows), `RND-PD-07` (composants), `RND-PD-09` (édition), `RND-PD-10` (tests)  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment MIRACraft exécute-t-il un prototype interactif à partir d'un modèle
déclaratif, de façon sûre, déterministe et suffisamment fidèle pour servir de support à des tests
utilisateurs ?**

Sous-questions :

- que doit-on pouvoir exécuter exactement ;
- où cela doit-il s'exécuter (page principale, iframe, worker) ;
- quelles garanties de sécurité et de confidentialité ;
- quelles données de démonstration ;
- qu'est-ce qui doit rester déterministe pour que les résultats de test soient interprétables ;
- quels artefacts produire pour le partage.

## 2. Faits et contraintes

[FAIT] Le corpus v1.7 impose déjà deux règles : les scripts arbitraires sont **interdits par défaut**
dans le runtime de prototype, et toute extension interactive doit être sandboxée
(`08-product-design-engine.md`, `PD-008`).

[FAIT] L'attribut `sandbox` d'iframe, selon le standard HTML (MDN, consulté le 2026-12-12) :

- applique par défaut un **contexte opaque** (origine unique) et désactive plugins, formulaires,
  scripts et navigation du contexte supérieur ;
- `allow-scripts` réactive les scripts, sans autoriser les popups ;
- **utiliser simultanément `allow-scripts` et `allow-same-origin` pour un contenu de même origine
  est fortement déconseillé** : le contenu peut retirer lui-même l'attribut `sandbox` ;
- un contenu à sandboxer doit de préférence être servi depuis une **origine distincte**.

[FAIT] Une sandbox JavaScript embarquée existe en WASM : **quickjs-emscripten 0.32.0** (MIT), moteur
QuickJS compilé en WebAssembly, exécutable dans un Worker (SRC-059).

[FAIT] **XState 5.33.5** (MIT) exécute des statecharts en JavaScript (SRC-036) ; le modèle de flux
proposé en `RND-PD-03` est indépendant de cette bibliothèque.

[FAIT] **Comlink 4.4.2** (Apache-2.0) simplifie la communication Worker ↔ page (SRC-060).

## 3. Ce que doit exécuter un prototype MIRACraft

[PROPOSITION] Le périmètre d'exécution est **déclaratif et borné**. Un prototype exécute :

| Famille | Exemples | Source dans le modèle |
|---|---|---|
| Navigation d'écrans | Aller de l'écran A à l'écran B | Arêtes du flow |
| Changement d'état | Passage `default` → `loading` → `error` | États de l'écran |
| Actions déclaratives | Ouvrir une modale, fermer un panneau | Interaction de composant |
| Conditions | Si montant > seuil alors afficher l'alerte | Règle métier exécutable si dans le sous-ensemble |
| Liaison de données | Afficher les valeurs d'une réservation fictive | Données de démonstration |
| Validation de formulaire | Champ requis, format | Schéma de données |
| Animation et transition | Durée, easing, apparition | Tokens et événements |
| Persistance locale | Conserver un état entre écrans | Stockage de session de test |

Un prototype MIRACraft **n'exécute pas** :

- du JavaScript écrit par l'utilisateur ou généré librement ;
- des requêtes réseau arbitraires ;
- du code de bibliothèque tiers non déclaré ;
- de l'accès au stockage du produit réel ;
- des appels d'API externes authentifiés.

C'est une limite assumée : elle rend le prototype testable, prévisible et conforme, au prix d'une
expressivité qui sera toujours inférieure à un vrai développement. Un prototype n'est pas une
application.

## 4. Architecture d'exécution proposée

### 4.1 Trois frontières

```text
┌──────────────────────────────────────────────────────────┐
│ Page principale (shell MIRACraft)                        │
│  - possède le modèle du prototype                        │
│  - ne rend pas le prototype directement                  │
│  - communique par messages typés                         │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ iframe sandbox (origine distincte)                 │  │
│  │  - rend le DOM de l'écran courant                  │  │
│  │  - exécute l'interpréteur d'état (statechart)      │  │
│  │  - n'a aucun accès aux cookies ni au stockage app  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Web Worker + QuickJS (si script déclaré)           │  │
│  │  - exécute une règle ou un calcul, sans DOM        │  │
│  │  - temps borné, mémoire bornée                     │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

Trois frontières, trois usages :

| Frontière | Sert à | Ne sert pas à |
|---|---|---|
| Page principale | Orchestrer, capturer les événements, journaliser | Rendre du contenu non fiable |
| iframe sandbox | Rendre les écrans, gérer focus et clavier | Accéder aux données du produit |
| Worker + QuickJS | Calculs, règles, transformations | Manipuler le DOM, faire du réseau |

### 4.2 Pourquoi pas tout dans une iframe ?

Parce que les données de test et la télémétrie doivent être contrôlées par le shell, et parce qu'une
iframe ne protège pas contre les fuites d'information par les polices, les images ou les URL. Le
shell conserve la maîtrise de ce qui entre et de ce qui sort.

### 4.3 Pourquoi pas tout dans un Worker ?

Parce qu'un prototype doit gérer focus, clavier, aria et sélection de texte. Sans DOM, aucune
fidélité d'accessibilité. Un prototype canvas est un prototype inutilisable au clavier.

## 5. Le déterminisme comme propriété de conception

[PROPOSITION] Un prototype de test doit être **reproductible** : exécuter deux fois la même tâche
doit produire le même résultat fonctionnel. C'est ce qui rend les observations comparables.

Trois sources de non-déterminisme à contrôler :

| Source | Contrôle |
|---|---|
| Données de démonstration | Jeu de données figé, versionné avec le prototype |
| Aléa (dates, identifiants, ordre) | Horloge simulée, générateur de graine fixe |
| Latence réseau simulée | Délais explicites et documentés, pas mesurés sur un vrai réseau |
| Génération IA au moment du test | Interdite : tout contenu est figé avant le test |

Le dernier point est le plus important et le plus souvent violé par les produits de prototypage par
IA : si l'interface change entre deux participants, les résultats ne veulent rien dire.

## 6. Données de démonstration

[PROPOSITION] Les données de test sont un **artefact de première classe**, pas un champ JSON caché :

```jsonc
{
  "id": "FIX-003",
  "name": "Réservation confirmée à J-5",
  "schemaRef": "reservation@1.0.0",
  "records": {
    "reservation": {
      "id": "r_1", "status": "confirmed",
      "startAt": "2026-12-20T14:00:00Z", "price": 240,
      "host": { "name": "Aïcha", "avatar": "asset://host-1" }
    },
    "currentUser": { "id": "u_1", "name": "Koffi", "role": "client" }
  },
  "covers": ["default", "error_disabled"]
}
```

Propriétés attendues :

- chaque jeu de données **couvre des états** déclarés du prototype ;
- un jeu de données manquant pour un état produit un avertissement ;
- aucun jeu de données ne contient de données personnelles réelles ;
- les données sont versionnées et figées.

## 7. Journal d'exécution et télémétrie

[PROPOSITION] Le runtime journalise des **événements structurels**, pas des contenus :

| Événement | Ce qui est enregistré | Ce qui n'est jamais enregistré |
|---|---|---|
| Navigation | `from`, `to`, horodatage | Contenu affiché |
| Interaction | type de contrôle (bouton `cancel`), horodatage | Texte saisi dans un champ |
| Erreur | code d'erreur, écran | Valeur du champ en erreur |
| Abandon | dernier écran, durée | Identité du participant (hors identifiant pseudonyme) |

Cette séparation est une **contrainte de schéma**, pas une intention de principe : le développeur qui
veut journaliser un contenu doit modifier un contrat, ce qui est un acte visible en revue.

Voir `RND-PD-10` pour le protocole de test et `RND-PD-11` pour l'analyse des retours.

## 8. Partage d'un prototype

[PROPOSITION] Trois modes, chacun avec un contrat explicite :

| Mode | Contenu | Usage | Risque |
|---|---|---|---|
| **Aperçu interne** | Lien authentifié, données réelles du projet | Relecture d'équipe | Aucun public |
| **Lien de test** | Prototype figé + jeux de données fictifs + captation activée | Test avec participants | Données d'interaction uniquement |
| **Export statique** | HTML autonome, sans serveur | Transmission, archivage | Interactions partielles, aucune télémétrie |

Le mode « lien de test » est le plus sensible : il doit être révocable, daté, limité en durée et en
nombre de sessions, et ne jamais exposer les données du projet réel.

Un export statique ne doit pas être présenté comme un prototype testable : les sessions ne sont pas
collectées, la navigation peut être partielle, et les règles métier exécutables ne le sont pas
toujours.

## 9. Performance et budget

[QUESTION] `RND-Q-070` : la latence acceptable pour un changement d'écran dans un prototype est
perceptiblement inférieure à celle d'une navigation réelle (sinon, le test mesure le prototype, pas
l'interface).

[PROPOSITION] Budgets de conception, à vérifier :

| Mesure | Cible indicative | Pourquoi |
|---|---|---|
| Changement d'écran | < 100 ms | Ne doit pas être perçu comme une attente |
| Chargement initial du prototype | < 2 s sur réseau moyen | Sinon, le participant décroche |
| Latence simulée d'un appel | Déclarée et configurable (ex. 600 ms) | Doit être identique pour tous |
| Ses souvenirs de session | Rejouables | Analyse |

Ces cibles sont des hypothèses de conception, pas des mesures.

## 10. Ce que cette étude ne résout pas

- Le moteur exact d'exécution de la machine à états (interpréteur interne, XState compilé).
- Le format de compilateur flow → runtime.
- La fidélité de rendu entre iframe et export statique.
- Le support des interactions tactiles et gestuelles.
- L'isolation des polices et des assets (fuites par URL).

## 11. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-08-C01` | Aucun script utilisateur arbitraire ne s'exécute dans la page principale | Revue de code + test d'injection |
| `RND-PD-08-C02` | L'iframe de rendu n'a pas `allow-same-origin` avec `allow-scripts` sur la même origine | Test de configuration |
| `RND-PD-08-C03` | Une tâche exécutée deux fois produit les mêmes états et transitions | Test de reproductibilité |
| `RND-PD-08-C04` | Aucun contenu de champ de saisie n'apparaît dans le journal | Inspection du schéma d'événements |
| `RND-PD-08-C05` | Un jeu de données manquant pour un état déclaré produit un avertissement | Test fonctionnel |
| `RND-PD-08-C06` | Un script déclaré s'exécute dans un environnement à temps et mémoire bornés | Test de dépassement |
| `RND-PD-08-C07` | Un lien de test est révocable et expire | Test fonctionnel |
| `RND-PD-08-C08` | L'export statique indique explicitement les interactions non supportées | Test de contenu |

## 12. Questions ouvertes

`RND-Q-032` (format d'exécution), `RND-Q-050` (moteur de prototype), `RND-Q-051` (code utilisateur),
`RND-Q-052` (données personnelles), `RND-Q-053` (télémétrie minimale), `RND-Q-070` (latence).

## 13. Recommandation

[PROPOSITION] Exécuter un périmètre déclaratif borné ; isoler le rendu dans une iframe sandboxée
d'origine distincte ; confiner les calculs dans un Worker avec un moteur WASM borné ; figer les
données et le temps ; journaliser des événements structurels sans contenu ; proposer trois modes de
partage aux contrats distincts et ne jamais présenter un export statique comme un prototype testable.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Périmètre d'exécution, trois frontières, déterminisme, données de test, télémétrie minimale, modes de partage. |
