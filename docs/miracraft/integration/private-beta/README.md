# Bêta privée — audit de préparation Brand, Graphic et Product Design

**Date :** 2026-12-11
**Branche :** `audit/private-beta-readiness` (base `feat/mvp-validation`)
**Statut :** **GO conditionnel pour une bêta privée encadrée** ; **NO-GO pour une bêta ouverte**.
ADR-037 et ADR-038 restent **actifs avec validation formelle du propriétaire en attente**. Ce
document ne prononce ni l'acceptation des ADR, ni l'acceptation fonctionnelle du Jalon 2, ni la
livraison complète de la V1.

## 1. Objet et garde-fous

L'audit vérifie que les trois piliers de la première version sont utilisables de bout en bout par
une personne extérieure, sur un navigateur réel, avec des demandes inédites :

- **Brand** : créer une identité, la modifier, publier une release, vérifier l'immuabilité ;
- **Graphic** : créer des supports depuis une intention, rester épinglé à une release, modifier un
  objet sans écraser les autres, exporter ;
- **Product Design** : créer un produit depuis une intention, produire les artefacts, valider,
  attester une revue humaine, détecter une validation périmée, générer un handoff.

Garde-fous respectés : aucun nouveau studio, aucun élargissement du périmètre V1, aucun fournisseur
LLM imposé, aucune dépendance Polotno, aucun moteur FigCraft/PhotoCraft/VectorCraft réactivé. Les
forks et preuves historiques restent conservés sans engagement de réintégration.

## 2. Preuves exécutées

La recette navigateur est versionnée dans
[`scripts/smoke/private-beta-audit.mjs`](../../../../scripts/smoke/private-beta-audit.mjs) et se
rejoue avec `npm run smoke:private-beta`. Elle démarre Vite, utilise Chromium local, crée de
nouveaux projets et écrit les captures dans [`evidence/`](evidence/).

| Pilier | Scénario | Résultat |
|---|---|---|
| Hub | Portes Brand et Graphic visibles, studios accessibles | PASS |
| Brand | « Cosmétiques solides » : identité, palette, typographie, édition du nom, release `1.0.0` | PASS |
| Brand | « Services numériques » : seconde identité indépendante | PASS |
| Graphic | Affiche A4 depuis une intention, titre, public, typographie de la release épinglée | PASS |
| Graphic | Publication sociale `1080 × 1350` et affiche culturelle A4 | PASS |
| Brand → Graphic | Release `1.1.0` publiée ; l'ancienne affiche reste sur `1.0.0` jusqu'à application explicite | PASS |
| Graphic | Un brouillon Brand non publié ne contamine pas une affiche épinglée | PASS |
| Graphic | Édition manuelle du titre, modification agentique ciblée, conservation du public | PASS |
| Graphic | Export SVG résolu et PNG non vide ; rechargement de l'édition | PASS |
| Product Design | « Gestion des rendez-vous » : 4 exigences, 3 écrans, 5 composants, prototype navigable | PASS |
| Product Design | Validation courante, attestation humaine, puis validation et attestation marquées périmées après édition | PASS |
| Product Design | Handoff JSON complet, persistance après rechargement | PASS |
| Product Design | « Budget familial » : seconde intention complète | PASS |
| Product Design | « Je veux une application » : clarification demandée, aucune acceptation possible | PASS |
| Console | Aucune erreur console ou page hors favicon absent | PASS |

Les 15 captures et les exports sont dans [`evidence/`](evidence/). Le PNG exporté est contrôlé par
sa taille et le SVG par l'absence de variables CSS résiduelles ; le handoff JSON est parsé et ses
artefacts, dépendances et éléments non vérifiés sont contrôlés.

## 3. Défauts bloquants corrigés pendant l'audit

| Défaut | Effet | Correction |
|---|---|---|
| Bouton **Exporter** et boutons d'action illisibles : texte et fond de même couleur | Action principale invisible sur le canvas | Spécificité CSS corrigée dans `src/workspace/studio-workspace.css` ; le texte et l'icône reprennent `--mc-action-fg` |
| Canvas Brand restait sur « Votre marque » après création de l'identité | Le studio Brand semblait ne pas appliquer la marque | `syncBrandPage` dans `src/workspace/StudioWorkspace.tsx` synchronise le nom, l'accent et la légende avec le Brand System à l'acceptation, au renommage et à la publication |
| Titre Graphic conservait la clause de public (« Conférence entrepreneuriale destinée aux jeunes diplômés ») | Titre trop long et hors sujet | `stripAudienceClause` dans `src/studio/graphic-agent.ts`, couvert par un test |
| Rail des pages illisible : noms tronqués à une lettre | Navigation impossible dans un projet multipage | Largeur du rail portée à 144 px et vignettes adaptées dans `src/workspace/studio-workspace.css` |
| Identifiant interne de release affiché dans Product Design | Fuite de détail technique et libellé peu lisible | Le pilier Brand et le hero Product affichent le nom de marque et la version (`ProductStudio.tsx`, `ProductViews.tsx`) |
| Titre de projet tronqué par le badge « Projet de démonstration » | Le nom du projet semblait incomplet | Largeur du bloc titre augmentée dans `src/workspace/studio-workspace.css` |

Les corrections de la branche MVP déjà présentes restent valides : résolution d'une release
inconnue sans repli silencieux, validation du `currentReleaseId` et des releases dupliquées,
isolation des tokens épinglés, empreinte du contenu dans les validations et attestations Product,
persistance au changement d'onglet et reprise des documents en attente.

## 4. Risques résiduels

| Sévérité | Risque | Impact bêta | Mitigation / décision |
|---|---|---|---|
| **P1** | Qualité de composition Graphic encore minimaliste : beaucoup de blanc, pas d'image, peu de variantes | Les testeurs peuvent trouver les sorties génériques | Recueillir des exemples réels ; ajouter des compositions et assets dans une tranche dédiée, sans élargir la V1 |
| **P1** | Canvas Brand limité au nom, à l'accent et à une légende | La valeur « système de marque » reste portée par le panneau, pas par le canvas | Montrer palette, typographies et règles dans une prochaine tranche Brand |
| **P1** | Product Design : validation et attestation techniques non acceptées fonctionnellement ; `PD-COR-02` non accepté | Un testeur peut interpréter une validation `non conclusive` comme un échec | Brief de bêta explicite : la validation est un rapport, pas une certification |
| **P1** | Stockage local uniquement, sans auth ni cloud | Perte de données si le navigateur est nettoyé ; pas d'isolation multi-comptes | Bêta sur appareils dédiés, export des artefacts, consentement et sauvegarde manuelle |
| **P2** | Exports PDF Graphic et exports Product HTML/PNG/PDF absents | Certains livrables professionnels restent hors scope | Déclarer la limite dans le brief ; exports SVG/PNG et handoff JSON disponibles |
| **P2** | Agent simulé et analyseur déterministe limité à quelques domaines | Demandes hors périmètre refusées ou clarifiées | Tester la clarté du refus ; fournisseur LLM à M3 uniquement |
| **P2** | Libellés « Projet de démonstration » / « Démo fictive » sur des projets créés par le testeur | Confusion sur la nature des données | Renommer ou contextualiser avant une bêta plus large |
| **P2** | `follow-latest` et `selective` non implémentés | Attente de mise à jour automatique déçue | Conforme à ADR-038 : `pinned` et application explicite seulement |
| **P3** | Favicon absent (404 console) | Bruit dans les outils de diagnostic | Ajouter un favicon avant la bêta ouverte |

## 5. Alignement ADR-037 / ADR-038

| Décision | Preuve dans le dépôt | Statut |
|---|---|---|
| ADR-037 stratégie active : agent-first, documents structurés, Graphic SVG, Product Design DOM | `src/studio/graphic-document.ts`, `src/product-studio/product-model.ts`, plan V1 | Actif, validation formelle en attente |
| ADR-038 décision fonctionnelle du studio visuel unifié Graphic + Brand | Hub à deux portes, `mc-studio-switch`, environnements partagés, modèles distincts | Actif, validation formelle en attente |
| ADR-031 supersédé ; FigCraft/PhotoCraft/VectorCraft hors cible et hors chemin critique | Statuts ADR-031, registre, roadmap historique, preuves POC conservées | Supersédé |
| Deux portes Brand et Graphic dans le même environnement, mode actif et workflows distincts | Hub, studios, bascule Brand/Graphic, audit navigateur | Vérifié |
| Modèles de document distincts malgré l'environnement partagé | `BrandSystemV1` et `GraphicDocumentV1` séparés ; aucun modèle universel | Vérifié |
| Releases Brand immuables, ressources versionnées ou figées, empreintes | `releaseSnapshotSchema`, `manifestSha256`, `resourceVersions`, `verifyBrandRelease`, refus de réécriture/suppression dans le store | Vérifié par tests |
| Trois modes conçus, implémentation initiale `pinned` + application explicite | Enum `pinned` / `follow-latest` / `selective`, UI d'application, tests | Conforme |
| Aucun fournisseur LLM imposé en M0–M2 ; agent simulé et opérations déterministes | Agents Graphic, Brand et Product déterministes ; plan V1 ; aucun appel LLM dans les studios | Conforme |
| Polotno référence fonctionnelle/concurrentielle, pas dépendance approuvée | ADR-038 §6 bis, plan V1, aucun import Polotno | Conforme |

L'immuabilité Brand est garantie à trois niveaux : le schéma fige `immutable: true` et un
`manifestSha256`; chaque ressource du snapshot porte une version et une empreinte ; le store refuse
toute réécriture ou suppression d'une release existante. Les tests `brand-system.test.ts` couvrent
la publication sans réécriture, la vérification d'empreinte, la réécriture refusée, le doublon
d'identifiant et la persistance.

## 6. Vérifications

| Commande | Résultat attendu | Résultat de l'audit |
|---|---|---|
| `npm test` | Tous les tests passent | **214 tests, 214 pass, 0 fail** |
| `npm run lint` | exit 0 | **exit 0** |
| `npm run build` | tsc + vite, exit 0 | **exit 0**, bundle `index-7cxGCzGn.js` 856,25 kB (gzip 264,04 kB) |
| `npm run check:registry` | registre valide | **7 PASS** |
| `npm run smoke:private-beta` | `ok: true`, 0 échec | **ok: true, failures: []** |
| `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` | 58 specs, 0 lien cassé | **58 specs, 58 métadonnées complètes, 139 liens contrôlés, 0 lien cassé, 0 erreur** |

## 7. Recommandation

**GO conditionnel** pour une bêta privée fermée, limitée à Brand, Graphic et Product Design, avec :

1. un brief qui explique l'agent simulé, les limites d'export et le caractère non certifiant de la
   validation Product ;
2. un stockage local assumé, avec export des artefacts et consentement explicite ;
3. aucun fournisseur LLM, aucune dépendance Polotno, aucun moteur FigCraft dans le parcours ;
4. une revue quotidienne des demandes qui produisent des compositions génériques ou des refus ;
5. une décision formelle du propriétaire sur ADR-037 et ADR-038 avant toute communication de
   disponibilité générale.

**NO-GO** pour une bêta ouverte tant que l'authentification, l'isolation multi-comptes, les exports
professionnels et l'acceptation fonctionnelle de Product Design ne sont pas traités.
