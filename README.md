# UniProject

Plateforme collaborative de gestion des projets étudiants, développée avec la pile **MERN** (MongoDB, Express, React, Node.js).

Les étudiants créent des projets publics ou privés, constituent leurs équipes par invitations et demandes d'adhésion, répartissent des tâches et suivent l'avancement. Un enseignant peut encadrer des projets en lecture seule, et un administrateur supervise la plateforme.

## Fonctionnalités

- Inscription, connexion, session par jeton JWT
- Projets publics ou privés (création, modification, suppression, recherche, filtres)
- Équipes : invitations (par le créateur) et demandes d'adhésion (sur les projets publics)
- Tâches : priorité, statut, échéance, assignation à un membre, signalement des retards
- Tableau de bord étudiant : projets, tâches par statut, échéances, progression
- Espace enseignant : projets encadrés et avancement, en lecture seule
- Espace administrateur : statistiques, utilisateurs, projets, attribution des encadrants
- Mode clair et mode sombre

## Rôles et droits

Deux rôles seulement dans la base : `user` et `admin`. Un enseignant est un utilisateur ordinaire désigné par un administrateur comme encadrant d'un projet (`supervisorId`).

| Capacité | Non-membre | Membre | Créateur | Encadrant | Admin |
|---|---|---|---|---|---|
| Voir un projet public | oui | oui | oui | oui | oui |
| Voir un projet privé | non | oui | oui | oui | oui |
| Modifier ou supprimer le projet | non | non | oui | non | oui |
| Inviter quelqu'un | non | non | oui | non | non |
| Demander à rejoindre (projet public) | oui | non | non | non | non |
| Voir les tâches | non | oui | oui | oui | oui |
| Créer une tâche | non | oui | oui | non | non |
| Modifier ou supprimer une tâche | non | celles qu'il a créées | toutes | non | toutes |
| Changer le statut d'une tâche | non | les siennes et celles qui lui sont assignées | toutes | non | toutes |
| Attribuer un encadrant | non | non | non | non | oui |

Toutes ces règles sont appliquées **côté backend**. L'interface ne fait que masquer ce qui serait refusé.

## Technologies

| Partie | Technologies |
|---|---|
| Backend | Node.js, Express 4, Mongoose, MongoDB, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`, `helmet` |
| Frontend | React, Vite, React Router (`react-router-dom`), Hooks, Context, Tailwind CSS, `fetch` |
| Tests | Postman (collection fournie), MongoDB Compass |

## Prérequis

- Node.js 22 ou plus récent (testé avec la version 22.17)
- MongoDB en local (port 27017 par défaut)
- Git
- Postman et MongoDB Compass pour les tests

## Installation

Depuis la racine du projet (Invite de commandes Windows) :

```bat
cd backend
npm install
copy .env.example .env
```

Ouvre `backend\.env` et remplace la valeur de `JWT_SECRET` par une chaîne longue et aléatoire. Pour en générer une :

```bat
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Puis le frontend :

```bat
cd ..\frontend
npm install
```

## Variables d'environnement (`backend/.env`)

| Variable | Rôle | Exemple |
|---|---|---|
| `PORT` | Port de l'API | `5000` |
| `MONGO_URI` | Adresse de la base MongoDB | `mongodb://127.0.0.1:27017/uniproject` |
| `CLIENT_URL` | Adresse du frontend autorisée par CORS | `http://localhost:5173` |
| `JWT_SECRET` | Clé de signature des jetons (longue, aléatoire, jamais versionnée) | *(à générer)* |
| `JWT_EXPIRES_IN` | Durée de validité d'un jeton | `7d` |
| `ALLOW_ADMIN_SIGNUP` | Autorise la création d'un compte admin à l'inscription. À laisser à `false` | `false` |

Le fichier `.env` est ignoré par Git ; `.env.example` sert de modèle.

Si tu changes le port de l'API, adapte aussi la constante `API_URL` dans `frontend/src/api.js`.

## Lancer l'application

Deux terminaux, avec MongoDB démarré :

```bat
cd backend
npm run dev
```

```bat
cd frontend
npm run dev
```

- API : http://localhost:5000
- Application : http://localhost:5173

## Créer un compte administrateur

L'inscription ne crée jamais d'administrateur (sauf si `ALLOW_ADMIN_SIGNUP=true`, déconseillé). Méthode recommandée :

1. Inscris-toi normalement depuis l'application.
2. Dans MongoDB Compass, ouvre la base `uniproject`, collection `users`, modifie ce compte et mets `role` à `"admin"`.
3. Déconnecte-toi puis reconnecte-toi : la barre de navigation affiche le lien « Administration ».

## Structure du projet

```text
UniProject/
├── backend/
│   ├── server.js                  connexion MongoDB puis démarrage
│   ├── .env.example
│   └── src/
│       ├── app.js                 middlewares, routes, 404, erreurs
│       ├── models/                User, Project, Membership, Task
│       ├── controllers/           auth, project, membership, task, user, admin, dashboard
│       ├── routes/                une route par ressource
│       └── middleware/auth.js     protect et adminOnly
├── frontend/
│   └── src/
│       ├── main.jsx, App.jsx      routeur et routes
│       ├── api.js                 appels fetch centralisés
│       ├── context/               AuthContext, ThemeContext
│       ├── hooks/                 useAuth, useTheme
│       ├── components/            Navbar, Layout, ProtectedRoute, formulaires, etc.
│       └── pages/                 une page par écran
└── docs/
    ├── UniProject.postman_collection.json
    └── captures/                  captures Postman, Compass et interface
```

## API REST

Toutes les erreurs renvoient `{ "message": "..." }`. Sauf mention contraire, les routes exigent un jeton : `Authorization: Bearer <token>`.

| Méthode et route | Accès | Rôle |
|---|---|---|
| `POST /api/auth/signup` | public | Inscription, renvoie un jeton |
| `POST /api/auth/login` | public | Connexion, renvoie un jeton |
| `GET /api/auth/me` | connecté | Utilisateur courant |
| `GET /api/projects` | connecté | Projets visibles (`?filter=public` ou `mine`) |
| `POST /api/projects` | connecté | Créer un projet |
| `GET /api/projects/supervised` | connecté | Projets encadrés par l'utilisateur |
| `GET /api/projects/:id` | selon visibilité | Détail avec créateur, encadrant, membres |
| `PUT /api/projects/:id` | créateur, admin | Modifier (partiel) |
| `DELETE /api/projects/:id` | créateur, admin | Supprimer avec ses tâches et adhésions |
| `PUT /api/projects/:id/supervisor` | admin | Attribuer ou retirer l'encadrant |
| `GET /api/memberships` | connecté | Invitations et demandes concernant l'utilisateur (`?filter=received` ou `sent`) |
| `POST /api/memberships` | selon le type | Inviter (créateur) ou demander à rejoindre (projet public) |
| `PUT /api/memberships/:id` | destinataire | Accepter ou refuser |
| `GET /api/tasks` | équipe du projet | Tâches (`?projectId=...`) |
| `POST /api/tasks` | créateur, membres | Créer une tâche |
| `PUT /api/tasks/:id` | voir le tableau des droits | Modifier (partiel) |
| `DELETE /api/tasks/:id` | créateur de la tâche, créateur du projet, admin | Supprimer |
| `GET /api/dashboard` | connecté | Indicateurs du tableau de bord |
| `GET /api/users/search?email=` | connecté | Retrouver un utilisateur par e-mail exact (id et nom) |
| `GET /api/admin/users` | admin | Liste des utilisateurs |
| `GET /api/admin/stats` | admin | Statistiques globales |

## Pages de l'application

| Adresse | Accès | Contenu |
|---|---|---|
| `/` | public | Accueil |
| `/login`, `/signup` | public | Connexion, inscription |
| `/dashboard` | connecté | Tableau de bord |
| `/projects`, `/projects/new` | connecté | Liste et création de projets |
| `/projects/:id` | connecté | Détail, équipe, tâches |
| `/invitations` | connecté | Invitations et demandes |
| `/teacher` | connecté | Projets encadrés (lien visible si l'utilisateur encadre un projet) |
| `/admin` | admin | Administration |

Après la connexion, un administrateur arrive sur `/admin` et les autres utilisateurs sur `/dashboard`.

## Tests

### Postman

1. Importer `docs/UniProject.postman_collection.json`.
2. Dans l'onglet **Variables** de la collection, renseigner `adminEmail` et `adminPassword` (compte administrateur existant) dans la colonne *Current value*.
3. Backend lancé, choisir **Run collection** et laisser l'ordre par défaut. Toutes les vérifications doivent réussir.

La collection crée ses propres comptes de test (avec un identifiant unique par exécution) et supprime ses projets, tâches et adhésions à la fin. Les comptes de test restent dans la collection `users` et peuvent être supprimés dans Compass.

### MongoDB Compass

À vérifier dans la base `uniproject` : les quatre collections (`users`, `projects`, `memberships`, `tasks`) existent ; `password` commence par `$2` (haché) ; `owner` correspond à l'`_id` du créateur ; `role` est présent ; la suppression d'un projet supprime aussi ses tâches et ses adhésions.

## Ajouts à valider

Trois ajouts dépassent le tableau de routes du cahier des charges. Ils ont été validés pendant le développement et sont à signaler à l'enseignant :

- `GET /api/dashboard` : indicateurs du tableau de bord calculés côté serveur
- `GET /api/users/search?email=` : retrouver un camarade à inviter, sans exposer de liste d'utilisateurs
- champs `projectTitre`, `ownerNom` et `targetNom` ajoutés aux éléments de `GET /api/memberships` (sans e-mail)

Les choix techniques et leurs justifications, ainsi que les points marqués **[À confirmer]**, sont détaillés dans `docs/CHOIX_ET_JUSTIFICATIONS.md`.
