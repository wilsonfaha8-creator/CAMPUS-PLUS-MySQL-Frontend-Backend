npm# CAMPUS+

Plateforme communautaire de produits, compétences et opportunités pour les étudiants.

## Architecture du projet

Le grand dossier `CAMPUS-PLUS` contient deux applications séparées :

```text
CAMPUS-PLUS/
├── frontend/          # React + Vite : interface web
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── .env.example
│
├── backend/           # Node.js + Express : API et logique métier
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── server.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

- **React** construit les pages et composants visibles.
- **Vite** lance le serveur de développement et construit le frontend.
- **Node.js + Express** exécutent le backend et exposent les API REST.
- **Prisma** facilite les opérations entre le backend et la base SQL.
- **MySQL** stocke les comptes et les données de l'application.

Le frontend et le backend sont deux applications distinctes, rangées dans un même grand dossier. Ils communiquent par HTTP via l'API Express.

## Prérequis

1. Node.js LTS et npm.
2. MySQL Server et un outil de gestion (par exemple MySQL Workbench).
3. Une base de données MySQL nommée `campus_plus`.

## 1. Créer la base MySQL

Dans MySQL Workbench ou un terminal MySQL, exécute :

```sql
CREATE DATABASE campus_plus
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Garde ton nom d'utilisateur et ton mot de passe MySQL. L'exemple ci-dessous utilise `root`, mais tu peux utiliser un utilisateur MySQL dédié.

## 2. Configurer et lancer le backend

Ouvre un terminal VS Code dans le dossier `CAMPUS-PLUS/backend` :

```bash
npm install
```

Copie `backend/.env.example` vers `backend/.env`, puis renseigne `DATABASE_URL`, `JWT_SECRET` et tes trois identifiants Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`). Tu les trouveras dans le tableau de bord Cloudinary, dans les détails de ton compte.

Exemple :

```env
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL="mysql://root:TON_MOT_DE_PASSE@localhost:3306/campus_plus"
JWT_SECRET=REMPLACE_MOI_PAR_UNE_LONGUE_CLE_ALEATOIRE
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=TON_CLOUD_NAME
CLOUDINARY_API_KEY=TA_CLE_API
CLOUDINARY_API_SECRET=TON_SECRET_API
```

Si ton mot de passe contient des caractères spéciaux (`@`, `#`, `/`, etc.), il doit être encodé pour une URL de connexion. Ne partage jamais ton fichier `.env` ni tes identifiants Cloudinary. Si les identifiants Cloudinary sont absents, l'API démarre, mais les routes d'upload répondent avec une erreur de configuration explicite.

Créer les tables MySQL à partir du schéma Prisma :

```bash
npx prisma migrate dev --name initial
```

Générer le client Prisma :

```bash
npx prisma generate
```

Démarrer l'API :

```bash
npm run dev
```

L'API démarre normalement sur `http://localhost:3000`. Vérifie-la avec `http://localhost:3000/api/health`.

## 3. Configurer et lancer le frontend

Ouvre un deuxième terminal dans `CAMPUS-PLUS/frontend` :

```bash
npm install
```

Copie `frontend/.env.example` vers `frontend/.env`. Pour le développement local, conserve :

```env
VITE_API_URL=http://localhost:3000/api
```

Démarre le frontend :

```bash
npm run dev
```

Vite affiche l'adresse locale, généralement `http://localhost:5173`.

## 4. Utiliser les deux serveurs

Les deux terminaux doivent rester ouverts pendant le développement :

- Terminal 1 : `backend/` avec `npm run dev` (port 3000).
- Terminal 2 : `frontend/` avec `npm run dev` (port 5173).

Pour arrêter un serveur, utilise `Ctrl + C` dans son terminal.

## API déjà préparée

- `GET /api/health` : vérifier que l'API répond.
- `POST /api/auth/register` : créer un compte avec e-mail ou téléphone.
- `POST /api/auth/login` : se connecter.
- `GET /api/auth/me` : récupérer le compte connecté avec un jeton Bearer.
- `GET /api/listings/products`, `/services`, `/opportunities` : consulter les publications actives.
- `POST /api/listings/products`, `/services`, `/opportunities` : publier une annonce avec un jeton Bearer. Les annonces sont associées au compte connecté et enregistrées dans MySQL.
- `DELETE /api/listings/:resource/:id` : supprimer sa publication et ses photos Cloudinary (`resource` vaut `products`, `services` ou `opportunities`).
- Les photos des annonces et du profil sont téléversées vers Cloudinary ; leurs URL sont ensuite enregistrées dans MySQL.

## État fonctionnel et prochaines étapes

Cette archive est une base de développement, pas encore une application entièrement terminée :

- Les pages et le design React existants sont conservés dans `frontend/`.
- L'inscription, la connexion et les publications Market, Skills et Opportunities utilisent l'API Express.
- Le schéma Prisma est configuré pour MySQL.
- La connexion réelle à MySQL doit être renseignée dans `backend/.env`, puis les migrations doivent être exécutées.
- Les photos et les outils de gestion du tableau d'administration ne sont pas encore enregistrés par le backend.
- L'authentification téléphone ne réalise pas encore de vérification par SMS.

## Sécurité

- Les mots de passe sont hachés avec bcrypt.
- Le backend utilise Helmet, CORS et une limitation de débit sur les routes d'authentification.
- Cette version pédagogique conserve le jeton JWT dans `localStorage`. Une mise en production demande un durcissement supplémentaire, notamment des cookies `HttpOnly`, `Secure`, `SameSite`, la récupération de compte, la vérification des contacts et des contrôles d'accès complets.
- Ne publie jamais `backend/.env`, `JWT_SECRET` ou les identifiants MySQL.
- Les variables `VITE_` sont visibles dans le navigateur : n'y place aucun secret serveur.
