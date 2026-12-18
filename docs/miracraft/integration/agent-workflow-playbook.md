# La méthode poteto, formalisée, ramenée à deux agents

État au 2026-12-12. Ce document répond à trois questions et rien de plus : qu'est-ce que la méthode
de poteto, qu'est-ce qui en est réellement publié, et comment l'appliquer avec **deux agents de deux
familles de modèles** et **aucun budget d'infrastructure** — sans acheter la version à quinze agents.

Les chiffres cités viennent des trois transcriptions fournies (`LIVE_ Poteto…`,
`SpaceX Engineer Revealed…`, `All code is slop…`) et des dépôts GitHub listés en fin de document,
interrogés par API le 2026-12-12. Ils sont déclarés par l'intéressée, qui travaille sur les outils
qu'elle recommande. Ce ne sont pas des résultats audités.

## 1. Qui, et ce qui est publié

poteto est Lauren Tan, GitHub `poteto`. React Compiler chez Meta, puis Cursor, aujourd'hui SpaceX AI.
Les trois transcriptions parlent de la même personne : « Potato », « P-stack », « Grokbot »,
« Lawrence » sont des bruits de transcription automatique, pas des entités distinctes.

« pstack » n'est pas un produit à part : c'est un plugin dans un dépôt multi-plugins.

| Dépôt | Étoiles | Licence | Ce qu'il contient réellement |
|---|---|---|---|
| `poteto/plugins` → `pstack/` | — | MIT | **133 fichiers**, 34 compétences dont 20 principes et 15 playbooks ; `/interrogate` (4 modèles), `/arena` (N tentatives + juge croisé), `/automate-me`, `/setup-pstack`, `/reflect` |
| `poteto/noodle` | 1 010 | MIT | orchestration d'agents par compétences, écrite en Go, docs sur `noodle-run.github.io` |
| `poteto/brainmaxxing` | 536 | MIT | mémoire persistante en markdown : `/reflect`, `/ruminate`, `/meditate`, `/plan`, `/review` |
| `poteto/verification-skill-example` | 323 | — | squelette d'une compétence de vérification + **carte de fonctionnalités d'une app réelle (~30 fichiers)**, CLI volontairement omise |
| `poteto/how` | 1 196 | MIT | expliquer une architecture, ou l'expliquer puis la faire critiquer par plusieurs modèles |
| `plugins/orchestrate` | — | — | planners, workers, verifiers, passations structurées |

Trois choses à lire dans cet ordre, si tu ne lis que trois fichiers :

1. `pstack/skills/poteto-mode/SKILL.md` — les non-négociables, l'index des 20 principes, les règles
   d'écriture. C'est le cœur, 14 Ko.
2. `pstack/skills/interrogate/SKILL.md` — la revue adverse multi-modèles, avec sa grille et ses
   quatre seaux de tri.
3. `verification-skill-example/README.md` — la forme d'une compétence de vérification : lancer,
   diagnostiquer, piloter, prouver, nettoyer, plus une carte des fonctionnalités.

## 2. Le noyau, en cinq mécanismes

Le reste est de l'emballage. Ce qui produit les résultats, vérifié dans les fichiers ci-dessus :

**1. La vérification est le levier, pas le prompt.** « La compétence la plus importante de ta boîte à
outils est la vérification » : donner à l'agent des mains et des yeux pour qu'il juge son propre
résultat. `principle-prove-it-works` est explicite : vérifier l'artefact réel, jamais un proxy, un
rapport de l'agent, ou « ça compile ». Corollaire dans son témoignage : environ 70 % des jetons
partent dans la vérification, pas dans la création.

**2. Le déterminisme absorbe le mécanique, le jugement reste à l'agent.** Son CLI `control-ui` ne
fait que du Playwright et du CDP. Son argument : sans lui, chaque agent réécrivait le même script et
le jetait ; avec lui, l'agent ne fait plus que les arbitrages. Traduction : une commande par capacité,
et l'agent ne réinvente plus la mesure.

**3. Des unités petites et vérifiables, dans l'ordre.** `principle-sequence-verifiable-units` : une
unité, un contrôle, on passe à la suivante. Le playbook `feature` impose un « throughput checkpoint »
en quatre points, dont « plus petite décomposition sûre ». Les 2 500 PR par mois ne sont pas de
grosses PR : elles sont petites exprès.

**4. Le juge doit venir d'une autre famille de modèles.** `interrogate` lance un réviseur par modèle,
même prompt, même grille. « Le signal adverse vient de la diversité des modèles, pas de personas ».
Sur un même modèle, la note est de complaisance — même angle mort, même goût.

**5. Chaque correction devient un contrôle.** `principle-encode-lessons-in-structure` : si tu écris la
même consigne deux fois, encode-la en lint, test, ou script. Sa pyramide inversée : le code d'abord,
puis les contrôles déterministes, puis la vérification, et tout en haut, la plus fine, la prose
(règles, `AGENTS.md`, compétences). « Un agent peut oublier une phrase ; il ne peut pas fusionner
au-dessus d'un test rouge. »

Deux règles annexes qui coûtent zéro et rapportent tout de suite : **attaquer la prémisse** avant de
construire, et **bannir ce que l'agent utilise mal** plutôt que de le documenter (chez elle :
`useEffect` hors du framework, 99 % des commentaires, l'import du processus principal dans le
renderer — chaque interdiction est un contrôle, pas un conseil).

## 3. Ton cas : deux agents, deux familles, zéro infra

pstack suppose Cursor, quatre modèles de revue et parfois quinze agents en parallèle. Tu as deux
agents et deux familles de modèles. C'est **suffisant pour le mécanisme 4**, qui est le seul qui
demande de la diversité : il faut deux familles, pas quatre modèles.

| Rôle | Qui | Ce qu'il fait | Ce qu'il ne fait pas |
|---|---|---|---|
| **Bâtisseur** | Arena (moi) | lit le dépôt, écrit, lance `verify:agent`, pousse la branche, lit la CI | ne se déclare pas juge de son propre diff |
| **Juge** | OpenHands (autre famille de modèles, environnement large) | lecture seule : diff, intention, artefacts ; rend des trouvailles avec `fichier:ligne` et une reproduction | ne modifie rien, ne connaît pas la conversation du bâtisseur |
| **Ordonnanceur** | toi | cadre l'incrément, tranche les trouvailles, échantillonne les fusions | ne relit pas chaque ligne |

Ce que ça change par rapport à pstack, et pourquoi c'est acceptable :

- **Pas de consensus « 2 modèles sur 4 ».** Le seuil de remplacement est la **reproduction** : une
  trouvaille sans commande ni contre-exemple est rejetée. C'est plus dur qu'un vote, et ça ne coûte
  aucun appel de modèle supplémentaire.
- **Pas d'usine sombre.** La fusion reste humaine : c'est une porte à sens unique sur ce dépôt, et il
  n'y a pas encore de filet de revert. Sa propre limite déclarée : « pour les changements
  irréversibles, je n'ai pas encore la réponse ».
- **Pas de `noodle`.** L'orchestration en Go résout un problème que tu n'as pas : plusieurs agents
  concurrents. À deux, le « harnais » tient dans trois commandes et un fichier de rôle.
- **Pas d'evals à 30 tâches.** Une compétence nouvelle se teste sur 5 tâches, en aveugle, une fois.
  Une seule boucle, pas dix.

## 4. La boucle, en sept temps

Un incrément = une unité vérifiable = au plus une PR.

1. **Cadrer** (toi + bâtisseur). Une intention en une phrase, une porte mesurable, et une attaque de
   la prémisse : « si on ne fait rien, qu'est-ce qui casse ? ». Pas de porte mesurable, pas
   d'incrément.
2. **Découper** (bâtisseur). Lister les unités, chacune finissant sur une commande. Une unité sans
   contrôle n'est pas une unité.
3. **Construire** (bâtisseur). Une unité à la fois, commit par unité. Le code de vérification est
   écrit avec le code, pas après.
4. **Prouver** (bâtisseur). `npm run verify:agent`, puis `VERIFY_BROWSER=1` si le changement touche le
   rendu ou le geste. La sortie va dans `artifacts/`, le résumé est cité dans le message de PR.
5. **Interroger** (juge, autre modèle). Le prompt de la section 5, avec le diff et les artefacts.
6. **Trancher** (toi). Quatre seaux : à faire, à considérer, noté, rejeté. Un rejet sans motif écrit
   transforme le juge en bruit au bout de trois passages.
7. **Encoder** (bâtisseur). Chaque correction reçue devient un test, une règle ESLint ou une étape
   CI **dans le même tour**, ou une tâche datée. Puis supprimer la consigne devenue inutile.

Une fois par jour, sans agent : lire une PR fusionnée en entier, la plus risquée. Ce qu'on y trouve
n'est pas un défaut isolé, c'est un motif d'environnement — et c'est l'environnement qui se corrige.

## 5. Prompts copiables

### Cadrage (à écrire avant de lancer un agent)

```text
Increment: <une phrase>.
Ce qui doit être vrai à la fin, mesuré: <commande + valeur attendue>.
Ce qu'on ne fait pas dans cet incrément: <liste courte>.
Attaque la prémisse avant de commencer: quel est le scénario où cet incrément ne sert à rien,
et comment le savoir en moins de 10 minutes ? Si la réponse disqualifie l'incrément, dis-le.
Découpe en unités, chacune avec sa commande de vérification.
```

### Juge (à coller dans OpenHands, lecture seule)

```text
Tu es réviseur adverse. Tu ne modifies aucun fichier.

Intention: <un paragraphe, et ce que le changement ne cherche pas à faire>.
Diff: <git diff <base>...HEAD>.
Artefacts: <chemins des JSON/captures produits>.

Grille, pour chaque critère: Correction (chemins erreur, annulation, vide), Preuve (commande
reproductible), Périmètre (code sans appelant), Structure (règle du dépôt contournée), Duplication.
Pour chaque trouvaille: sévérité, fichier:ligne, la commande ou le contre-exemple qui la montre,
le correctif proposé. Une trouvaille sans reproduction est explicitement marquée "non reproduite".
Termine par un verdict en une ligne. Ne propose pas de réécrire le diff.
```

### Reprise de session (le `session-pickup` de pstack, réduit à l'essentiel)

```text
État: <branche, HEAD, PR, ce qui est vert, ce qui est rouge>.
Le dernier échec et sa cause: <annotation exacte>.
Prochaine unité: <une seule>.
Commence par lire <2 fichiers>, puis lance <commande> avant de proposer quoi que ce soit.
```

## 5 bis. Faire entrer l'état dans la tête de chaque agent

Une passation écrite dans un rapport de tour meurt au tour suivant. Trois niveaux, du plus faible au
plus fort, et ici les trois sont en place :

| Niveau | Mécanisme | Ce qu'il garantit |
|---|---|---|
| Prose | `AGENTS.md` dit de lire `current-state.md` avant et de l'écrire après | OpenHands le charge toujours ; un autre agent doit être pointé dessus |
| Outil | `npm run state:write` recalcule les champs mesurés ; `npm run verify:agent` affiche l'état en tête de sa sortie | l'agent qui prouve son travail lit l'état sans le chercher |
| Contrôle | `src/agents/state.test.ts` échoue si les capacités déclarées ne correspondent plus au code ; `npm run state:check` sort 1 avec une annotation | un état périmé ne peut pas être fusionné, donc pas hérité |

La règle qui rend le troisième niveau possible : ne mettre dans l'en-tête que des chiffres qu'un test
peut recalculer. Les capacités prouvées le sont (`assessCapabilities` sur les titres de tests réels).
Un numéro de commit ne le serait pas : il change à chaque commit, la page serait périmée en
permanence et l'agent apprendrait à ignorer l'alerte.

Preuve négative exécutée : en déclarant 14 capacités au lieu de 13,
`npm run state:check` sort 1 avec `état courant — capacités déclarées 14/32, mesurées 13/32`, et
`node --test src/agents/state.test.ts` rend 2 pass, 1 fail.

## 6. Cible et mesure

Sans chiffres, ce document est de la prose — exactement ce que la méthode refuse.

| Indicateur | Comment il se mesure | Valeur au 2026-12-12 | Cible |
|---|---|---|---|
| Cycles CI par incrément | nombre de runs avant le vert, par PR | **9** sur la PR #17 (9 commits correctifs) | ≤ 2 |
| Affirmations adossées à un artefact | relecture du message de PR | majorité, non comptée | 100 % |
| Corrections encodées sous 48 h | corrections reçues vs contrôles ajoutés | non mesuré | ≥ 80 % |
| Temps par incrément | premier au dernier commit | non établi | à établir sur 5 incréments |
| Taux de revert | PR annulées / PR fusionnées | 0 (rien fusionné) | < 5 % |
| Couverture des capacités | `src/studio/graphic-capability.ts` | 12 / 32 | ≥ 20 |

Le premier indicateur est le vrai levier de vitesse, et il sort de ce dépôt, pas d'un blog. Les neuf
cycles rouges de la PR #17 venaient tous du **script de test**, aucun du produit : popover non ouvert,
bouton « Appliquer » non cliqué, exception sortie avant l'émission des annotations, deux `innerText`
dont un hors du bloc protégé, objet déclaré trop tard, relecture d'un bouton après fermeture du
popover. Diviser ce chiffre par quatre rapporte plus que doubler le nombre d'agents.

## 7. Sept jours

| Jour | Ce qui est fait | Preuve |
|---|---|---|
| 1 | `npm run verify:agent` adopté comme seule porte ; aucun « c'est fait » sans sa sortie | résumé JSON cité dans la PR |
| 2 | une PR = une unité ; découpage écrit avant le code | ≥ 3 PR de moins de 200 lignes |
| 3 | première revue adverse par l'autre modèle, sur un diff déjà vert | trouvailles avec reproduction |
| 4 | chaque correction du jour encodée en contrôle | ≥ 1 test ou règle ajoutée |
| 5 | suppression des consignes devenues inutiles | diff de `AGENTS.md` négatif |
| 6 | échantillonnage : relire une PR fusionnée en entier | note de motif d'environnement |
| 7 | mesure des six indicateurs, une page | tableau rempli, décision sur l'indicateur faible |

## 8. Ce que je n'applique pas, et pourquoi

- **Quatre modèles de revue.** Deux familles suffisent pour casser la complaisance ; la troisième et
  la quatrième n'ajoutent pas d'angle, elles ajoutent une facture.
- **Fusion autonome pendant la nuit.** Suppose un filet : CI rapide, revert à un clic, zéro migration
  de données dans le lot. Ici les migrations Supabase sont des portes à sens unique.
- **Le nombre de PR comme objectif.** Elle le dit elle-même : c'est une mesure qui dépend de la
  taille des PR et qui ignore les bugs corrigés plus tard. Le bon indicateur est le revert ; le
  meilleur est le cycle CI.
- **`noodle`, `orchestrate`, les plugins Cursor.** Résolvent le problème de plusieurs agents
  concurrents sur Cursor. À deux agents, les idées suffisent : répertoire de compétences, CLI,
  carte de fonctionnalités, passation.
- **Les compétences empilées.** Elle prévient : trop de compétences encombrent le contexte et
  rendent le modèle plus bête, et elle repart de zéro à chaque génération de modèle. Trois
  compétences ici, pas trente.

## 9. Sources

- `https://github.com/poteto/plugins/tree/main/pstack` — pstack, MIT (133 fichiers, 34 compétences, 15 playbooks).
- `https://github.com/poteto/noodle` — orchestration par compétences (Go, MIT).
- `https://github.com/poteto/brainmaxxing` — mémoire persistante et boucle d'apprentissage (MIT).
- `https://github.com/poteto/verification-skill-example` — forme d'une compétence de vérification.
- `https://github.com/poteto/how` — explication et critique multi-modèles.
- `https://github.com/poteto/plugins/tree/main/orchestrate` — planners, workers, verifiers, passations.
- `https://docs.openhands.dev/overview/skills` — compétences `AGENTS.md` et `.agents/skills/<nom>/SKILL.md`, format Agent Skills, commun avec pstack.
- Transcriptions fournies : `LIVE_ Poteto (creator of pstack)…`, `SpaceX Engineer Revealed…`, `All code is slop (except mine)…`.
