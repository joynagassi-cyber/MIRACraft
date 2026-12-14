# Synthèse du domaine Graphic & Brand — v0.1

**Document :** `RND-GB-SYNTH`  
**Version :** 0.1  
**Statut :** Synthèse de recherche — assemble les études, ne décide rien  
**Date :** 2026-12-12  
**Type :** Synthèse transversale  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Portée :** `RND-GB-01` à `RND-GB-14`

## 1. Ce que ce document est, et ce qu'il n'est pas

Il **assemble** quatorze études en une architecture lisible et nomme ce qui reste à trancher. Il
**n'ajoute aucune proposition** qui ne soit déjà dans une étude.

Il n'est **pas** une spécification. Il ne vaut pas décision. Chaque proposition citée porte son
identifiant `RND-PROP-xxx` et reste soumise au porteur du projet.

## 2. La question à laquelle le domaine devait répondre

> Comment un non-professionnel produit-il une identité de marque et des supports graphiques justes —
> affiche, brochure multipage, post, courriel, fichier imprimable — sans posséder les compétences d'un
> studio, et sans que le produit devienne soit un générateur de maquettes, soit un clone d'Illustrator ?

La réponse du domaine est double : **par le déroulé métier** plutôt que par les outils, et **par la
donnée** plutôt que par la manipulation directe.

## 3. La réponse principale : une seule interface, deux métiers

### 3.1 La règle structurante

Le porteur du projet a fixé que **Graphic et Brand partagent la même interface de travail**. Les
quatorze études convergent vers la même conclusion, et en donnent la raison technique :

> Une marque ne se manifeste qu'en s'appliquant ; l'application se fait nécessairement dans le studio
> graphique.

Séparer les deux produirait mécaniquement la situation que les études décrivent comme la plus
coûteuse : un Brand System qui existe dans un référentiel et des documents qui s'en écartent. La
contrainte n'est donc pas seulement une préférence d'ergonomie, c'est la condition de la cohérence.

### 3.2 Ce que « même interface » signifie concrètement

Ce n'est pas un écran unique indifférencié. C'est :

| Élément partagé | Rôle | Étude |
|---|---|---|
| Modèle de document | Contenu + composition + sérialisations | `RND-GB-03` |
| Moteur de rendu | Deux chemins, un modèle | `RND-GB-08` |
| Bibliothèque de tokens | Un mécanisme, deux familles | `RND-GB-10` |
| Système de contraintes | Règles vérifiables, avertissements | `RND-GB-02`, `RND-GB-09` |
| Rapport d'impact | Toute modification déclare ses effets | `RND-GB-12` |
| Rapport d'export | Trois états, jamais de fausse assurance | `RND-GB-13` |

Ce qui diffère est **le mode d'entrée** : on entre par une intention (« une affiche pour ce concert »)
dans le Graphic Studio, par une intention de marque (« une identité artisanale et précise ») dans le
Brand Studio. Les deux produisent des artefacts du même type, dans le même espace de travail.

## 4. L'architecture en sept couches

```text
1. Intention         brief, objectif, contraintes, format(s)
2. Identité          stratégie → territoire → signe → système       (GB-02, GB-09)
3. Ressources        tokens, polices, couleurs, assets              (GB-04, GB-05, GB-10)
4. Contenu           texte, images, structure éditoriale            (GB-03, GB-06)
5. Composition       pages, gabarits, frames, flux, mapping         (GB-03, GB-12)
6. Rendu             deux chemins, un modèle, contrat de rendu       (GB-07, GB-08)
7. Sortie            destination → format → contrôles → rapport     (GB-13)
```

Chaque couche a une dépendance à sens unique vers la suivante. Une couche ne remonte jamais : un token
ne dépend pas d'une composition ; un rendu ne modifie pas un contenu.

## 5. Les cinq invariants du domaine

Ces invariants traversent les quatorze études. Ils sont la partie la plus solide du domaine, parce
qu'ils sont indépendants des choix techniques encore ouverts.

### 5.1 Rien n'est copié, tout est référencé

Contenu référencé par les compositions (`GB-03`, `GB-12`) ; tokens référencés par les composants
(`GB-10`, `GB-11`) ; signes référencés par les documents (`GB-09`). La copie est la source de toute
désynchronisation.

### 5.2 Ce qui est mesurable est contrôlé ; ce qui ne l'est pas est déclaré

Douze contrôles typographiques (`GB-04`), huit contrôles colorimétriques (`GB-05`), huit contrôles
d'image (`GB-06`), six contrôles de signe (`GB-09`), quatorze contrôles prépresse (`GB-13`). Et
partout, un troisième état : **non vérifié**.

### 5.3 Une opération non déclarée est un mensonge

Substitution de police déclarée (`GB-04`) ; hors-gamme signalé au choix (`GB-05`) ; masques de modèle
matérialisés en assets datés (`GB-06`) ; booléens conservés avec cache (`GB-07`) ; dégradations de
composant déclarées (`GB-11`) ; éléments obligatoires manquants bloquants (`GB-12`) ; conformité PDF/X
jamais affirmée (`GB-13`).

### 5.4 L'humain décide de ce qui est irréversible

Validation d'un signe comme identité (`GB-02`) ; calibration optique du verrouillage (`GB-09`) ;
conversion de texte en courbes (`GB-07`) ; choix de destination d'export (`GB-13`).

### 5.5 La reproductibilité est une propriété du produit, pas un espoir

Moteur de composition déterministe et versionné (`GB-03`) ; banc de parité à seuils par primitive
(`GB-08`) ; caches invalidés par empreinte (`GB-08`) ; rapport d'export rejouable (`GB-13`). Un rendu
qui ne peut pas être reproduit ne peut pas être vérifié.

## 6. Ce que le domaine a rendu visible

Quatre résultats méritent d'être isolés, parce qu'ils sont contre-intuitifs.

### 6.1 Le Graphic Studio multipage ne peut pas reposer sur CSS

CSS Regions est retiré des implémentations. Le flux de texte entre frames n'a pas de solution
navigateur. Un produit qui prétend composer un document multipage doit écrire ou intégrer un moteur de
composition. C'est la contrainte technique la plus lourde du domaine (`GB-03`, Q-078).

### 6.2 Le PDF/X certifié n'est pas atteignable avec les briques inventoriées

Aucune bibliothèque JavaScript disponible ne produit de PDF/X, de tons directs ou de surimpression. La
position honnête est de contrôler ce qui est contrôlable et de déclarer le reste (`GB-13`, `GB-14`).
Promettre « prêt à imprimer » serait une promesse non tenable.

### 6.3 La qualité typographique impose une dépendance lourde

Sans HarfBuzz (WASM), la mesure de texte et la césure sont approximatives. Il n'existe pas d'option
« shaping correct mais léger ». La décision est donc : accepter une dépendance WASM, ou accepter une
qualité typographique dégradée et le dire (`GB-14`).

### 6.4 Le rendu 100 % navigateur contredit la retouche sérieuse

Les bibliothèques de traitement d'image matures sont serveur. Un studio qui prétend tout faire dans le
navigateur renonce à une partie de la retouche (`GB-06`, `GB-14`). C'est un arbitrage d'architecture,
non un détail.

## 7. Les tensions non résolues

| Tension | Pôles | Où | Ce qui la tranchera |
|---|---|---|---|
| **Richesse vs simplicité** | Contrôle professionnel complet / accessibilité au non-professionnel | `GB-01`, `GB-07` | Tests d'usage (non réalisés) |
| **Un seul rendu vs deux** | Parité impossible / fonctionnalités limitées | `GB-08` | Calibrage des seuils (Q-087) |
| **Navigateur vs serveur** | Déploiement simple / capacités réelles | `GB-06`, `GB-14` | Décision d'architecture |
| **Exactitude vs promesse** | « Prêt à imprimer » rassurant / trois états honnêtes | `GB-13` | Position produit (Q-094) |
| **Structure vs liberté** | Séquence imposée / envie de commencer par le logo | `GB-02` | Hypothèse HYP-037 |
| **Un mécanisme vs deux** | Tokens uniques / besoins d'impression | `GB-10` | Retour d'usage (HYP-044) |

## 8. Ce qui est prêt à être décidé

Ces propositions sont suffisamment argumentées pour être tranchées. Elles ne le sont pas encore.

| # | Proposition | Étude | Ce qui manque pour décider |
|---|---|---|---|
| 1 | Studio organisé par le déroulé métier | `GB-01` | Arbitrage produit |
| 2 | Déclinaison par mapping contenu → formats | `GB-12` | Arbitrage produit |
| 3 | Séquence stratégie → signe imposée | `GB-02` | Test d'acceptation (HYP-037) |
| 4 | Un signe validé humainement, jamais « généré final » | `GB-02` | Formulation de la promesse (Q-076) |
| 5 | Règles de marque exécutables | `GB-02` | Effort d'expression |
| 6 | Document = contenu + composition + sérialisations | `GB-03` | Arbitrage architecture |
| 7 | Moteur de composition déterministe | `GB-03` | Choix du moteur (Q-078) |
| 8 | Fiches de droits obligatoires pour les polices | `GB-04` | Politique d'import (Q-079) |
| 9 | Couleur en OKLCH + projections par cible | `GB-05` | Profils par défaut (Q-080) |
| 10 | Retouche par pile d'opérations | `GB-06` | Budget de performance |
| 11 | Modèle vectoriel maison, SVG en projection | `GB-07` | Moteur géométrique (Q-084) |
| 12 | Deux chemins de rendu, un modèle | `GB-08` | Écrivain PDF (Q-086) |
| 13 | Signe = master + variantes contraintes | `GB-09` | Versionnement du signe (Q-088) |
| 14 | Tokens : un mécanisme, deux familles | `GB-10` | Extension du format (Q-089) |
| 15 | Composants de marque à trois critères | `GB-11` | Frontière avec les gabarits (Q-092) |
| 16 | Contrôles d'export à trois états | `GB-13` | Validateur (Q-094) |
| 17 | Politique de licences explicite | `GB-14` | Arbitrage juridique (Q-095) |

## 9. Ce qui n'est pas décidable maintenant

| Question | Pourquoi elle attend |
|---|---|
| Q-076 — similarité de signes | Exige un accès aux registres de marques, hors de portée |
| Q-081 — contraste pour l'imprimé | WCAG ne s'applique pas ; aucune métrique établie pour le print |
| Q-090 — le token `voice` | La notion n'est pas encore opérationnelle |
| Q-093 — produire toutes les compositions | Dépend du coût de rendu réel, non mesuré |

## 10. La dette de recherche du domaine

| Dette | Nature | Impact |
|---|---|---|
| Aucun test d'usage | Le domaine est documentaire, jamais confronté à des utilisateurs | Toutes les hypothèses HYP-037 à HYP-047 restent non instruites |
| Aucun prototype | Les faisabilités sont argumentées, pas mesurées | Risque sur le moteur de composition et le banc de parité |
| Licences lues dans npm | Pas dans les fichiers LICENSE | Risque juridique non quantifié |
| Aucune observation de studio | Pratiques issues de la littérature | Les tensions de `GB-01` sont plausibles, non observées |
| Aucun PDF produit | Aucune validation réelle de conformité | La position de `GB-13` est un raisonnement, pas une expérience |
| Aucune mesure de performance | Ni rendu, ni retouche, ni composition | Les budgets restent vides |

Cette dette est nommée, pas dissimulée. Elle fixe l'ordre naturel des prochains travaux : avant
d'ajouter des études, il faudra **prototyper et mesurer**.

## 11. Ce que le domaine apporte au reste du programme

Le domaine Graphic & Brand ne vit pas isolé. Ses apports :

| Apport | Vers |
|---|---|
| Le Brand System exécutable (tokens, règles, releases) | ADR-038, `RND-PD-06` |
| Le mécanisme d'impact appliqué aux documents | `RND-PD-12` |
| Les fiches de droits des polices et des assets | `RND-PL` (juridique) |
| Le type `motion` | `RND-AN` (Animation Studio) |
| Un contrat de rendu et un banc de parité | Tous les studios |
| La distinction « contrôlé / déclaré / non vérifié » | Tous les rapports du produit |
| Le modèle de document contenu + composition + sérialisations | `RND-AN` (séquences, plans) |

Le dernier point est le plus important pour la suite : **un storyboard et un document multipage sont
structurellement proches** (contenu séquencé + composition datée + sérialisations). Le domaine Animation
pourra réutiliser le modèle plutôt que d'en inventer un.

## 12. Recommandation

[PROPOSITION] Considérer le domaine Graphic & Brand comme **couvert au niveau recherche documentaire**
et **non validé au niveau pratique**. Avant toute spécification :
1. trancher les cinq décisions d'architecture de `GB-14` §9 ;
2. prototyper le moteur de composition et le banc de parité ;
3. conduire au moins un test d'usage sur la séquence de marque.

Ne pas ouvrir de nouvelles études dans ce domaine avant ces trois étapes.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Assemblage des quatorze études : une interface, sept couches, cinq invariants, quatre résultats contre-intuitifs, six tensions, dix-sept décisions prêtes, dette de recherche. |
