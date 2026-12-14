# MIRACraft

Prototype Web en React + TypeScript, guidé par la baseline d’architecture MIRACraft v1.7. Le code actuel met en place l’expérience de référence Accueil / Hub des Studios ; il ne représente pas une livraison de moteurs créatifs prêts pour la production.

## Sources de référence

- **Architecture et produit :** [`docs/miracraft/architecture/v1.7/README.md`](docs/miracraft/architecture/v1.7/README.md) — les 109 fichiers de l’archive MIRACraft, organisés par responsabilités. Les spécifications modulaires sont la source éditable ; le document consolidé est destiné à la lecture.
- **Maquette visuelle :** [`design/miracraft-reference/prototype-v2-studios-agentic-first.html`](design/miracraft-reference/prototype-v2-studios-agentic-first.html) — référence pour Accueil et Hub des Studios. Son en-tête délimite explicitement les parties non prototypées.
- **Recherche et développement :** [`docs/research/README.md`](docs/research/README.md) — pratiques
  professionnelles, standards, benchmarks et propositions pour les studios. Avancement :
  [`docs/research/registers/PROGRESS.md`](docs/research/registers/PROGRESS.md). Une proposition de
  recherche n'est pas une décision d'architecture.
- **Index des références :** [`design/README.md`](design/README.md).
- **UX prioritaire :** [`docs/miracraft/ux/README.md`](docs/miracraft/ux/README.md), avec le brief de découverte du Brand Studio.
- **Historique architectural :** [`docs/miracraft/architecture/archive/architecture-foundation-v0.1.md`](docs/miracraft/architecture/archive/architecture-foundation-v0.1.md), supersédé par v1.7 en cas de divergence.

En cas de conflit, la baseline v1.7 gouverne le produit et l’architecture ; la maquette de référence gouverne uniquement les vues qu’elle déclare prototypées. Les décisions techniques marquées « proposées » restent soumises à leurs preuves de concept et ADR.

## Lancer l’application

```sh
npm ci
npm run dev
```

## Vérifier

```sh
npm run lint
npm test
npm run build
python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py
python3 docs/research/tools/verify_research_docs.py
```

Le vérificateur documentaire contrôle la structure, les métadonnées, les liens et les identifiants de critères. Il ne prouve pas le fonctionnement en production, la qualité créative ou la validité d’un moteur.

## Licence

Le produit MIRACraft est **propriétaire : tous droits réservés** (`RND-PROP-142`, décision n° 3 du
programme, `RND-Q-127` laissée au propriétaire). Le dépôt est public pour la recherche et la revue ;
aucune licence libre n'est accordée par défaut. `package.json` porte `"private": true` et
`"license": "UNLICENSED"` pour le dire explicitement. Les dépendances tierces restent sous leurs
licences respectives — voir [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) et
`artifacts/sbom-npm.json` (`npm run sbom`, qui échoue sur toute licence copyleft ou inconnue en
production).

## État

MIRACraft est le nom du produit. Les documents v1.7 constituent la base de travail commune. L’UX détaillée des fonctionnalités prioritaires — en particulier les parcours du Brand Studio — reste à concevoir et à tester avant d’être considérée comme spécifiée.
