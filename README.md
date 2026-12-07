# UniProject

Plateforme de gestion des projets universitaires : les étudiants créent des projets, constituent
leur équipe (invitations et demandes d'adhésion), répartissent les tâches et suivent l'avancement ;
un administrateur attribue un encadrant (enseignant) à chaque projet.

## Stack

| Couche     | Technologies                                                                  |
| ---------- | ----------------------------------------------------------------------------- |
| Base       | MongoDB (local ou Atlas) via Mongoose 9                                       |
| API        | Node.js 22+, Express 4, JWT, bcryptjs, helmet, express-rate-limit             |
| Interface  | React 19, Vite 8, React Router 7, Tailwind CSS 4, lucide-react, IBM Plex Sans |
| Tests      | node:test, supertest, mongodb-memory-server                                   |

## Architecture

- **Backend : architecture en couches** (*layered architecture*)
  `routes → controllers → services → models`. Les routes déclarent les URL et les middlewares,
  les contrôleurs ne font que lire la requête et renvoyer la réponse, les services portent toutes
  les règles métier et les permissions, les modèles décrivent les données et les index.
- **Frontend : architecture par fonctionnalités** (*feature-based architecture*)
  chaque domaine (`auth`, `projects`, `tasks`, `memberships`, `admin`…) regroupe ses pages,
  ses composants et son module d'appels API ; le design system partagé vit dans `components/ui`.

```
UniProject/
├── package.json                 scripts racine (setup, dev, seed, seed:reset, test, lint, build)
├── backend/
│   ├── server.js                point d'entrée : vérifie l'environnement, connecte MongoDB, démarre l'API
│   ├── scripts/
│   │   ├── seed.js              données de démonstration
│   │   └── make-admin.js        promeut un compte existant administrateur
│   ├── src/
│   │   ├── app.js               création de l'application Express (sécurité, CORS, routes, erreurs)
│   │   ├── config/              env.js (variables d'environnement), db.js (connexion + index)
│   │   ├── routes/              une table de routes par ressource, index.js les monte sous /api
│   │   ├── controllers/         adaptateurs HTTP, sans logique métier
│   │   ├── services/            règles métier : access, auth, user, project, membership, task, dashboard, admin
│   │   ├── models/              User, Project, Task, Membership (+ format JSON commun)
│   │   ├── middleware/          auth (protect, adminOnly), rateLimit, errorHandler
│   │   └── utils/               HttpError, asyncHandler, validators
│   └── tests/                   tests d'API (un fichier par domaine)
└── frontend/
    ├── index.html
    └── src/
        ├── main.jsx             fournisseurs (routeur, thème, session, notifications)
        ├── app/                 App.jsx (table des routes), NotFoundPage
        ├── styles/index.css     jetons du design system (thème Tailwind 4, clair et sombre)
        ├── lib/                 client API, formatage, libellés, hooks génériques
        ├── components/
        │   ├── ui/              design system : Button, Field, Card, Badge, Modal, Table, Tabs…
        │   └── layout/          PublicLayout, AppLayout (barre latérale), Brand
        └── features/
            ├── auth/            session, connexion, inscription, garde de routes
            ├── theme/           thème clair/sombre
            ├── home/            page d'accueil
            ├── dashboard/       tableau de bord
            ├── projects/        liste, détail, création, édition, équipe, invitations d'un projet
            ├── tasks/           tableau des tâches, formulaire, « Mes tâches »
            ├── memberships/     boîte de réception des invitations et demandes
            ├── admin/           statistiques, utilisateurs, encadrants
            └── profile/         compte et mot de passe
```

## Installation

Prérequis : **Node.js 22 ou plus récent** et une base **MongoDB 7 ou plus récente**, au choix :

- **MongoDB local** : installer [MongoDB Community Server](https://www.mongodb.com/try/download/community)
  et le laisser tourner sur `mongodb://127.0.0.1:27017` ;
- **MongoDB Atlas** : créer un cluster gratuit, un utilisateur de base de données, autoriser son
  adresse IP dans *Network Access*, puis copier la chaîne de connexion
  (`mongodb+srv://utilisateur:motdepasse@cluster0.xxxxx.mongodb.net/uniproject`).

```bash
git clone https://github.com/malekbenamor02/UniProject.git
cd UniProject
npm install            # outils racine
npm run setup          # dépendances du backend et du frontend

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Sous Windows (PowerShell), remplacer `cp` par `Copy-Item`.

Éditer ensuite `backend/.env` :

- `MONGO_URI` : l'adresse de votre base (locale ou Atlas) ;
- `JWT_SECRET` : une longue chaîne aléatoire, par exemple générée avec
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

```bash
npm run seed           # facultatif : comptes, projets et tâches de démonstration
npm run dev            # API sur http://localhost:5000/api, interface sur http://localhost:5173
```

`npm run seed` refuse de toucher une base qui contient déjà des données ;
`npm run seed:reset` l'efface puis la remplit à nouveau.

Sans les données de démonstration, créez votre compte depuis `/signup`, puis rendez-le
administrateur : `npm run make-admin --prefix backend -- votre.email@exemple.com`.

### Variables d'environnement

`backend/.env`

| Variable              | Rôle                                                                  | Exemple                                    |
| --------------------- | --------------------------------------------------------------------- | ------------------------------------------ |
| `PORT`                | port de l'API                                                         | `5000`                                     |
| `MONGO_URI`           | chaîne de connexion MongoDB (obligatoire)                             | `mongodb://127.0.0.1:27017/uniproject`     |
| `CLIENT_URL`          | origine(s) autorisée(s) par CORS, séparées par des virgules           | `http://localhost:5173`                    |
| `JWT_SECRET`          | secret de signature des jetons, 32 caractères minimum (obligatoire)   | chaîne aléatoire                           |
| `JWT_EXPIRES_IN`      | durée de validité d'une session                                       | `7d`                                       |
| `AUTH_RATE_LIMIT_MAX` | échecs autorisés par IP et par 15 minutes sur l'authentification      | `20`                                       |
| `TRUST_PROXY`         | `true` si l'API est derrière un proxy (Render, Railway, Nginx…)        | `false`                                    |

`frontend/.env`

| Variable       | Rôle                    | Exemple                     |
| -------------- | ----------------------- | --------------------------- |
| `VITE_API_URL` | adresse de base de l'API | `http://localhost:5000/api` |

### Scripts

| Commande (racine)  | Effet                                                      |
| ------------------ | ---------------------------------------------------------- |
| `npm run setup`    | installe les dépendances du backend et du frontend         |
| `npm run dev`      | lance l'API (rechargement automatique) et l'interface Vite |
| `npm run seed`     | insère les données de démonstration                        |
| `npm run seed:reset` | efface la base puis insère les données de démonstration  |
| `npm test`         | lance les tests de l'API (base MongoDB en mémoire)         |
| `npm run lint`     | analyse le code du frontend (oxlint)                       |
| `npm run build`    | construit l'interface de production dans `frontend/dist`   |

Dans `backend/` : `npm start`, `npm run dev`, `npm run seed`, `npm run make-admin -- <email>`, `npm test`.
Dans `frontend/` : `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.

Le premier `npm test` télécharge un binaire MongoDB pour la base en mémoire (une seule fois).

## Comptes de démonstration

Créés par `npm run seed`, tous avec le mot de passe **`Demo12345`** :

| E-mail                              | Profil                                                              |
| ----------------------------------- | ------------------------------------------------------------------- |
| `admin@uniproject.local`            | administrateur                                                      |
| `nadia.trabelsi@uniproject.local`   | enseignante, encadre « Application de gestion de bibliothèque »     |
| `salim.haddad@uniproject.local`     | propriétaire de la bibliothèque, invité sur la station météo        |
| `malek.benamor@uniproject.local`    | propriétaire de la station météo (privé), membre de la bibliothèque |
| `ines.gharbi@uniproject.local`      | propriétaire de l'étude (public), membre de la bibliothèque         |
| `youssef.mansour@uniproject.local`  | membre de la station météo, demande en attente sur l'étude          |

## Pages

| Route                 | Accès         | Contenu                                                                                         |
| --------------------- | ------------- | ----------------------------------------------------------------------------------------------- |
| `/`                   | public        | présentation de la plateforme                                                                   |
| `/login`              | public        | connexion                                                                                       |
| `/signup`             | public        | création de compte                                                                              |
| `/dashboard`          | connecté      | compteurs de mes tâches, tâches en retard et à rendre sous 7 jours, avancement de mes projets   |
| `/projects`           | connecté      | projets visibles : tous, les miens, rejoints, publics ; recherche par titre ou catégorie        |
| `/projects/new`       | connecté      | création d'un projet                                                                            |
| `/projects/:id`       | selon projet  | détail : description, dates, encadrant ; onglets Tâches, Équipe et En attente (propriétaire) ; modifier, supprimer, quitter, demander à rejoindre |
| `/projects/:id/edit`  | propriétaire, admin | modification du projet                                                                    |
| `/tasks`              | connecté      | toutes mes tâches assignées, filtre par statut, changement de statut                            |
| `/invitations`        | connecté      | invitations et demandes reçues (accepter, refuser) ou envoyées (annuler)                        |
| `/supervised`         | connecté      | projets que j'encadre                                                                           |
| `/profile`            | connecté      | modifier nom et e-mail, changer de mot de passe                                                 |
| `/admin`              | admin         | statistiques, rôles des utilisateurs, attribution et retrait des encadrants                     |
| toute autre route     | public        | page 404                                                                                        |

## API

Toutes les routes sont préfixées par `/api`. Sauf mention contraire, elles exigent l'en-tête
`Authorization: Bearer <token>`. Les erreurs ont la forme `{ "message": "…" }`.

### Authentification et utilisateurs

| Méthode | Chemin                  | Qui                | Effet                                                                  |
| ------- | ----------------------- | ------------------ | ---------------------------------------------------------------------- |
| GET     | `/health`               | public             | état de l'API                                                          |
| POST    | `/auth/signup`          | public, limité     | inscription `{ nom, email, password }` (8 caractères min.), renvoie `{ token, user }` |
| POST    | `/auth/login`           | public, limité     | connexion `{ email, password }`, renvoie `{ token, user }`             |
| GET     | `/auth/me`              | connecté           | profil courant                                                         |
| PATCH   | `/auth/me`              | connecté           | modifier `{ nom, email }`                                              |
| PUT     | `/auth/me/password`     | connecté, limité   | changer de mot de passe `{ currentPassword, newPassword }`             |
| GET     | `/users/search?q=&projectId=` | connecté     | recherche par nom ou e-mail (2 caractères min., 10 résultats), renvoie `id`, `nom`, `email` ; avec `projectId`, exclut le propriétaire et les personnes déjà membres ou en attente |

### Projets

| Méthode | Chemin                              | Qui                          | Effet                                                       |
| ------- | ----------------------------------- | ---------------------------- | ----------------------------------------------------------- |
| GET     | `/projects?filter=&q=`              | connecté                     | projets visibles ; `filter` = `all`, `public`, `mine`, `joined` |
| POST    | `/projects`                         | connecté                     | créer un projet (le créateur en devient propriétaire)       |
| GET     | `/projects/supervised`              | connecté                     | projets dont je suis l'encadrant                            |
| GET     | `/projects/:id`                     | qui peut voir le projet      | `{ project, members, viewer }` (`viewer` décrit mon rôle)   |
| PATCH   | `/projects/:id`                     | propriétaire, admin          | modifier titre, description, catégorie, dates, statut, visibilité |
| DELETE  | `/projects/:id`                     | propriétaire, admin          | supprimer le projet, ses tâches et ses adhésions            |
| GET     | `/projects/:id/requests`            | propriétaire                 | invitations et demandes en attente du projet                |
| DELETE  | `/projects/:id/members/:userId`     | propriétaire, ou le membre lui-même | retirer un membre / quitter le projet ; ses tâches sont désassignées |
| PUT     | `/projects/:id/supervisor`          | admin                        | `{ supervisorId }` pour attribuer, `null` pour retirer      |

### Invitations et demandes d'adhésion

| Méthode | Chemin                          | Qui                       | Effet                                                         |
| ------- | ------------------------------- | ------------------------- | ------------------------------------------------------------- |
| GET     | `/memberships?box=&statut=`     | connecté                  | mes adhésions ; `box` = `received` ou `sent`                   |
| POST    | `/memberships`                  | propriétaire (invitation), tout connecté (demande sur projet public) | `{ projectId, type: "invitation", recipientId }` ou `{ projectId, type: "demande" }` |
| PATCH   | `/memberships/:id`              | destinataire              | répondre `{ statut: "accepted" \| "rejected" }`                |
| DELETE  | `/memberships/:id`              | expéditeur                | annuler une invitation ou une demande encore en attente       |

### Tâches

| Méthode | Chemin                                              | Qui                                       | Effet                                  |
| ------- | --------------------------------------------------- | ----------------------------------------- | -------------------------------------- |
| GET     | `/tasks?projectId=&statut=&priorite=&assignedTo=&q=` | équipe du projet                          | tâches filtrées ; `assignedTo` = `me`, `none` ou un identifiant ; sans `projectId`, toutes les tâches de mes projets |
| POST    | `/tasks`                                            | propriétaire, membres                     | créer une tâche                        |
| PATCH   | `/tasks/:id`                                        | créateur (encore membre), propriétaire, admin ; la personne assignée pour le seul `statut` | modifier |
| DELETE  | `/tasks/:id`                                        | créateur (encore membre), propriétaire, admin | supprimer                           |

### Tableau de bord et administration

| Méthode | Chemin                     | Qui      | Effet                                                                 |
| ------- | -------------------------- | -------- | --------------------------------------------------------------------- |
| GET     | `/dashboard`               | connecté | compteurs, tâches en retard ou proches, avancement de mes projets      |
| GET     | `/admin/stats`             | admin    | utilisateurs, projets, tâches et demandes en attente                   |
| GET     | `/admin/users?q=`          | admin    | utilisateurs avec leur nombre de projets                               |
| PATCH   | `/admin/users/:id/role`    | admin    | `{ role: "user" \| "admin" }` (pas sur son propre compte)              |
| GET     | `/admin/projects`          | admin    | tous les projets avec propriétaire et encadrant                        |

## Règles d'accès

| Rôle sur un projet | Voir                    | Tâches                                        | Gérer le projet |
| ------------------ | ----------------------- | --------------------------------------------- | --------------- |
| Propriétaire       | oui                     | créer, modifier et supprimer toutes           | oui, invite, retire des membres |
| Membre accepté     | oui                     | créer ; modifier et supprimer les siennes ; changer le statut de celles qui lui sont assignées | quitter |
| Encadrant          | oui                     | lecture seule                                 | non             |
| Administrateur     | tous les projets        | modifier et supprimer toutes (modération), pas de création | modifier, supprimer, attribuer l'encadrant |
| Autre utilisateur  | projets publics, sans les tâches | aucune                               | demander à rejoindre |

- Un projet privé est invisible (réponse 404) pour qui n'en fait pas partie.
- Le jeton ne contient que l'identifiant : le rôle est relu en base à chaque requête, donc un
  compte supprimé ou rétrogradé perd ses droits immédiatement.
- Une seule invitation ou demande en attente par personne et par projet (index unique en base).
- Inscription, connexion et changement de mot de passe sont limités à `AUTH_RATE_LIMIT_MAX`
  échecs par IP et par 15 minutes.

## Design system

Défini dans `frontend/src/styles/index.css` (thème Tailwind 4) et `frontend/src/components/ui`.

- **Couleurs sémantiques**, déclinées en clair et en sombre : `canvas`, `surface`, `surface-muted`,
  `line`, `line-strong`, `fg`, `fg-muted`, `fg-subtle`, `accent` (bleu encre), `success`,
  `warning`, `danger`, chacune avec sa variante `-soft` pour les fonds.
- **Typographie** : IBM Plex Sans (400 à 700, embarquée), échelle Tailwind avec un `text-2xs`
  pour les badges, chiffres tabulaires pour les compteurs et les dates.
- **Rayons** `sm` 4 px, `md` 6 px, `lg` 10 px, `xl` 14 px ; **ombres** `xs`, `card`, `overlay`.
- **Composants** : `Button` / `ButtonLink` (primary, secondary, ghost, danger, danger-ghost),
  `Field` avec `Input`, `Select`, `Textarea` et leurs variantes `TextField`…, `Card`, `Badge`,
  `Avatar`, `Modal` (élément `<dialog>` natif), `ConfirmDialog`, `Table`, `Tabs`,
  `SegmentedControl`, `EmptyState`, `Alert`, `ErrorState`, `Toast`, `PageHeader`,
  `ProgressBar`, `StatCard`, `Spinner`.
- **Accessibilité** : chaque champ a son libellé et ses messages reliés par `aria-describedby`,
  focus visible sur tous les éléments interactifs, onglets navigables au clavier, fenêtres
  modales qui piègent le focus et se ferment avec Échap, notifications annoncées (`aria-live`).
