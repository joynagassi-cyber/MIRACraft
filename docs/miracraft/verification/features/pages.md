# Zone : pages

## Sous-fonctionnalités

- Ajouter une page : la nouvelle page devient active.
- Sélectionner une page : elle devient active, la sélection d'objet est vidée.
- Renommer une page (double-clic ou menu → Renommer) : le nom saisi remplace l'ancien.
- Réordonner : glisser-déposer, `Alt + ↑` / `Alt + ↓` au clavier, ou menu → Déplacer.
- Dupliquer une page : copie avec un nouvel identifiant, insérée après l'originale.
- Supprimer une page : confirmation obligatoire, refus si c'est la dernière page.
- Persistance : la liste et l'ordre survivent au rechargement de l'onglet.

## Comment y accéder (point de vue utilisateur)

Studio Graphic → rail de gauche, sous la liste des pages. Chaque ligne porte un bouton de sélection
(`aria-current="page"` sur l'active), un bouton de réglages, et la liste se termine par
« Ajouter une page ».

## Pilotage

- `npm run drive:pages` — sept étapes : liste initiale, ajout, renommage, `Alt+↑`, duplication,
  suppression confirmée, persistance après `reload`.
- Sélecteurs : `.mc-page-item`, `.mc-page-select`, `.mc-page-name`, `.mc-page-menu-trigger`,
  `[role=menuitem]`, `getByLabel('Nom de la page')`.
- Preuves : `artifacts/verify/<horodatage>/result.json` et `01-pages.png`.

## Pièges

- Le bouton de réglages n'a pas de nom accessible court : il vaut `Paramètres: <nom de la page>`.
  Cibler `.mc-page-item.is-active .mc-page-menu-trigger` plutôt qu'un libellé.
- Chaque action du menu referme le menu : rouvrir avant chaque étape.
- Le renommage valide sur `Enter` **et** sur `blur` ; ne pas remplir puis cliquer ailleurs sans
  vérifier que la valeur a bien été prise.
- La suppression exige un second clic dans le dialogue (`Supprimer la page`), pas une touche.
- Le rechargement est la seule étape qui prouve la persistance : sans elle, tout le reste ne prouve
  qu'un état en mémoire.
