# Politique de revue, de validation et de retour humain

**Version :** 1.0 — 2026-12-05
**Portée :** tout travail de MIRACraft (vagues V0–V12, portes, chantiers, tâches)
**Board :** [MIRACraft — Développement](https://github.com/users/joynagassi-cyber/projects/4)
**Statut :** à approuver par le propriétaire produit (item « Politique de revue, validation et HITL »)

## 1. Principe

L'agent propose et exécute ; l'humain relit, valide et tranche. Aucun élément n'est « Terminé »
parce qu'il a été écrit : il l'est quand **sa preuve a été exécutée** et que **la revue requise a eu
lieu**. Un statut sans preuve est un mensonge de suivi, pas un progrès.

Trois niveaux distincts, portés par trois champs du board :

| Champ | Question | Valeurs |
|---|---|---|
| **Revue** | Qui relit le travail avant merge ? | Aucune, Code, Architecture, Code et architecture, Produit, Sécurité, Licences et droits |
| **Validation** | Qui accepte formellement le résultat ? | Aucune, Architecture, Propriétaire produit, Porte GO/NO-GO, Sécurité |
| **HITL** | L'humain doit-il intervenir, et comment ? | Non, Oui — acceptation, Oui — porte, Oui — décision écrite |

`HITL = Oui` n'est pas un détail : c'est le point où l'agent **doit s'arrêter et attendre**. Trois
formes :

- **acceptation** : l'humain regarde un résultat visible (rendu, export, variante, écran) et dit
  oui/non ; l'agent ne force pas le passage ;
- **porte** : l'humain prononce GO/NO-GO sur des mesures ; un NO-GO change le plan, il ne se
  contourne pas ;
- **décision écrite** : l'humain tranche une question structurante ; la décision devient un ADR ou
  une section datée d'un document, jamais un accord oral.

## 2. Les grands jalons qui exigent une revue humaine

| Jalon | Revue | Validation | HITL | Ce que l'humain doit voir avant de dire oui |
|---|---|---|---|---|
| **V0** Socle de livraison | Code et architecture | Propriétaire produit | Décision écrite | CI verte sur un run réel, build Render depuis clone neuf, specs alignées |
| **V1** Transport WASM (G1) | Architecture | Porte GO/NO-GO | Porte | Tableau de mesures : taille, cold start, mémoire, aperçu, export, par navigateur |
| **V2** Éditeur Graphic | Code et architecture | Propriétaire produit | Acceptation | Scénario A4 20+ objets, 10 min d'édition, fermeture/réouverture/export |
| **V3** Auth et cloud (G5) | Sécurité | Porte GO/NO-GO | Porte | Deux comptes réellement isolés, CAS, suppression vérifiée en base et Storage |
| **V4** D-PATER | Produit | Propriétaire produit | Acceptation | Trois variantes d'affiche jugées sur grille, contraste, hiérarchie |
| **V5** PhotoCraft headless (G2) | Architecture | Porte GO/NO-GO | Porte | `.pcraft` ouvert, modifié, exporté sans UI + mesures de masque et d'écart |
| **V6** VectorCraft headless (G3) | Architecture | Porte GO/NO-GO | Porte | Tracés, booléens, SVG aller-retour + fidélité chiffrée |
| **V7** Export commercial (G4) | Architecture et licences | Porte GO/NO-GO | Porte | A4 300 DPI et social, rapport de pertes explicite |
| **V8** Brand | Produit | Propriétaire produit | Acceptation | Release de marque réutilisée dans un flyer et un écran |
| **V9** Animation | Code et architecture | Propriétaire produit | Acceptation | Logo motion + promo relus image par image, MP4 reproductible |
| **V10** Product Design | Produit | Propriétaire produit | Acceptation | Parcours cliquable, a11y clavier/contraste, handoff |
| **V11** Collaboration et échelle (G6) | Sécurité | Porte GO/NO-GO | Porte | Revue sécurité sans bloquant, SLO, coûts, support |
| **V12** Plateformes | Sécurité | Propriétaire produit | Décision écrite | Build signé sur appareil réel, durcissement Electron relu |

### Tâches sensibles, même hors porte

Ces tâches déclenchent un HITL **quel que soit** leur statut dans une vague :

| Sujet | HITL | Pourquoi |
|---|---|---|
| Assets, licences, provenance, polices embarquées | Décision écrite | Un asset sans droits bloque la publication commerciale |
| Import du prototype `GraphicDocument` | Décision écrite | Perte de données utilisateur si l'import est silencieusement partiel |
| Suppression, migration, archivage | Décision écrite | Irréversible côté utilisateur |
| Auth, RLS, secrets, isolation entre comptes | Acceptation puis porte | Une erreur ici expose les données d'un client |
| Protection de branche, déploiement, release | Décision écrite | Change le régime de livraison |
| Agent / Model Gateway (coûts, garde-fous) | Décision écrite | Dépense et comportement non déterministes |
| Export, rapport de pertes | Acceptation | Un export faux se découvre chez le client |

## 3. Définition de prêt (DoR)

Un item ne passe à « En cours » que si :

1. il a une **Vague**, une **Nature**, une **Preuve** écrite et un **statut** ;
2. ses dépendances sont terminées ou explicitement acceptées comme parallèles ;
3. aucune décision bloquante n'est ouverte (sinon l'item est « Bloqué » avec la question posée) ;
4. la branche `feat/*` est nommée et poussée dès le premier commit ;
5. si `HITL ≠ Non`, la personne qui devra trancher est identifiée.

## 4. Définition de terminé (DoD)

**Tâche** — terminée seulement si :

- la preuve de l'item a été **exécutée**, avec la commande et sa sortie ou une empreinte ;
- tests, lint, build, `check:registry`, vérificateur docs verts (et `check:render` si le déploiement
  est touché) ;
- la revue requise a eu lieu (relecture réelle, pas une mention) ;
- la documentation ou l'ADR concerné est mis à jour dans le même lot ;
- l'item est passé à « Terminé » **dans le même mouvement que le merge**.

**Vague** — terminée seulement si toutes ses tâches sont terminées ou explicitement reportées avec
un item de report, et si sa porte (le cas échéant) a été prononcée.

**Porte** — terminée seulement si le verdict est écrit (GO ou NO-GO), daté, avec les mesures qui le
fondent. Un NO-GO est un résultat valide, pas un échec de suivi.

## 5. Cycle de vie d'un item

```text
À faire ──▶ En cours ──▶ En revue ──▶ Terminé
   ▲            │             │
   └── Bloqué ◀─┴─────────────┘   (retour si preuve insuffisante)
```

| Transition | Déclencheur | Qui |
|---|---|---|
| À faire → En cours | premier commit sur la branche | agent, item déjà décrit |
| En cours → En revue | PR ouverte avec description et preuves | agent |
| En revue → Terminé | relecture faite + gate vert + merge | agent après validation humaine si HITL |
| En revue → En cours | preuve insuffisante ou défaut trouvé | relecteur |
| → Bloqué | dépendance, décision ou accès manquant, avec la question écrite | agent ou humain |

## 6. Politique de pull request

- Une PR par jalon ou par lot cohérent ; branche `feat/<vague>-<sujet>` (ex. `feat/v1-wasm`).
- Description obligatoire : **quoi**, **pourquoi**, **preuves** (commandes + résultats), **risques**,
  **rollback**, et la liste des items du board concernés.
- Merge `--no-ff` uniquement, jamais de squash : la trace des jalons doit rester lisible.
- L'agent ne merge pas une PR qui contient : une décision de porte GO/NO-GO non prononcée, une
  modification d'ADR accepté, une suppression de spec, ou une opération sur un projet Supabase de
  production.
- Une PR qui touche `render.yaml`, les migrations Supabase ou les workflows exige une relecture
  « Architecture » au minimum.
- Toute PR doit passer la CI avant merge ; un merge sans CI verte est un incident, pas une
  accélération.

## 7. Rituels

| Rituel | Cadence | Sortie |
|---|---|---|
| Revue de board | lundi, 15 min | items « En cours »/« En revue »/« Bloqués » à jour |
| Démonstration | fin d'itération (2 semaines) | preuves exécutées, pas de slides |
| Revue de vague | fin de vague | rapport de vague + porte si applicable |
| Rétrospective | fin de vague | 3 constats, 3 actions, items créés sur le board |
| Mise à jour de la roadmap | fin de vague | champ **Cible** et ordre des vagues ajustés |

Une itération dure deux semaines ; une vague dure de une à six itérations (voir le champ **Durée**
des vagues). Les dates du champ **Cible** supposent un enchaînement séquentiel des vagues : c'est
une borne haute, à corriger dès que deux vagues avancent en parallèle.

## 8. Escalade

- Un item « Bloqué » depuis plus de deux jours remonte dans la revue de board avec la question
  précise à trancher, pas avec un constat vague.
- Une décision produit ou d'architecture qui change un contrat devient un ADR (statut Proposé puis
  Accepté) ; elle ne vit pas dans un fil de discussion.
- Un désaccord sur une porte se tranche par une mesure supplémentaire, pas par une opinion.

## 9. Ce que l'agent ne fait jamais seul

- Prononcer une porte GO/NO-GO.
- Modifier ou supprimer une spec, ou remplacer un ADR accepté sans nouvel ADR.
- Écrire dans un projet Supabase de production.
- Présenter comme prouvé ce que `HANDOFF.md` §5 liste comme non prouvé.
- Marquer « Terminé » un item dont la preuve n'a pas été exécutée.
