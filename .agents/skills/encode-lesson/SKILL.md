---
name: encode-lesson
description: Use when the same correction is given twice, when a review comment repeats, or after any defect that a check could have caught. Turns the lesson into a mechanism instead of more prose.
---

# Encoder une leçon dans la structure

Une consigne en prose demande au lecteur de la remarquer, de s'en souvenir et de l'appliquer. Un
contrôle échoue tout seul. Un agent peut oublier une phrase ; il ne peut pas fusionner au-dessus d'un
test rouge.

## Décision, dans l'ordre du plus fort au plus faible

1. **Rendre l'erreur impossible** : le type ne l'exprime pas, la fonction n'a pas la forme, le module
   ne peut pas importer l'autre (exemple : `scene/` ne doit pas importer `workspace/`).
2. **Échouer en CI** : test dans `src/**/*.test.ts`, règle ESLint dans `eslint.config.js`, étape dans
   `.github/workflows/ci.yml`.
3. **Échouer à l'exécution** : assertion nommée dans un smoke, avec un message qui nomme la cause.
4. **Aider au bon chemin** : un helper canonique, un script (`npm run verify:agent`, `verify:artboard`).
5. **Instruction** : seulement si le jugement est irréductible. Alors une ligne, un exemple du mode
   d'échec, et l'endroit où elle s'applique.

## Boucle

1. **Capturer** : la correction, la sortie de test, le commentaire de revue, mot pour mot.
2. **Classer** : incident isolé (note locale) ou motif qui revient (contrôle).
3. **Router** vers le niveau le plus fort que la situation permet.
4. **Fermer** : le contrôle existe dans le même tour, ou une tâche datée. Pas « je le garde en tête ».
5. **Supprimer** la consigne devenue inutile. Deux garde-fous qui disent la même chose finissent par
   se contredire.

## Mesure

Compter les corrections encodées sur les corrections reçues. Cible : 80 % sous 48 h. Une correction
répétée trois fois sans contrôle est un défaut de processus, pas un défaut de l'agent.

## Pièges vus dans ce dépôt

- Une sortie de build non ignorée (`artifacts/`) fait exploser le lint de 1569 erreurs. Ignorer la
  sortie, pas assouplir la règle.
- Un test qui présuppose un registre inexistant (26 formats alors que 5 presets existent) teste une
  fiction. Lire la source avant d'écrire l'attente.
- Un smoke qui dépend d'un état d'interface fermé (popover) doit ouvrir par le déclencheur et lire
  `aria-expanded`, pas compter les nœuds.
