# 🚀 Guide Complet de Déploiement sur Octenium cPanel (Offre Professionnel)

Ce guide décrit pas à pas comment déployer l'intégralité de la plateforme e-commerce Amrane Meuble (**Front Storefront**, **Dashboard Admin** et **Backend NestJS + PostgreSQL**) sur un hébergement cPanel chez Octenium Algérie.

---

## 📋 Résumé de l'Architecture Déployée

| Service | Domaine / Sous-Domaine | Dossier cPanel | Fichier de démarrage |
| :--- | :--- | :--- | :--- |
| **Site Client (Front Storefront)** | `votresite.dz` | `/home/user/front` | `app.js` (ou `server.js`) |
| **Dashboard Administration** | `admin.votresite.dz` | `/home/user/dashboard` | `app.js` (ou `server.js`) |
| **Backend API (NestJS)** | `api.votresite.dz` | `/home/user/backend` | `app.js` |
| **Base de Données** | `localhost:5432` | PostgreSQL cPanel | Import `schema_postgresql.sql` |
| **Fichiers Uploads (Images/PDF)** | `https://api.votresite.dz/uploads/` | `/home/user/backend/uploads` | Géré automatiquement |

---

## 🛠️ Étape 1 : Créer la Base de Données PostgreSQL

1. Connectez-vous à votre **cPanel**.
2. Dans la section **Bases de données**, cliquez sur **Bases de données PostgreSQL**.
3. **Créer une nouvelle base** :
   - Nommez-la par exemple `meuble` (le nom complet sera `votreuser_meuble`).
4. **Créer un utilisateur PostgreSQL** :
   - Nommez-le par exemple `dbuser` (le nom complet sera `votreuser_dbuser`).
   - Générez un mot de passe fort et notez-le précieusement.
5. **Associer l'utilisateur à la base** :
   - Sélectionnez votre utilisateur et votre base, puis cliquez sur **Ajouter**.
   - Cochez **Tous les privilèges** (ALL PRIVILEGES) et validez.
6. **Importer les tables (Schéma SQL)** :
   - Retournez à la page principale de cPanel et ouvrez **phpPgAdmin**.
   - Cliquez sur votre base de données dans la colonne de gauche.
   - Cliquez sur l'onglet **SQL** en haut.
   - Ouvrez le fichier `schema_postgresql.sql` (généré à la racine du projet), copiez tout son contenu et collez-le dans la zone SQL, puis cliquez sur **Exécuter**.
   - ✅ Toutes les tables (`admin_users`, `products`, `orders`, `categories`, etc.) sont créées instantanément !

---

## 🌐 Étape 2 : Configurer les Domaines et Sous-Domaines

Dans cPanel, allez dans la section **Domaines** $\rightarrow$ **Domaines** (ou **Sous-domaines**) :

1. **Domaine principal** : `votresite.dz`
   - Définir la racine du document vers : `front`
2. **Sous-domaine Admin** : `admin.votresite.dz`
   - Créer le sous-domaine avec la racine : `dashboard`
3. **Sous-domaine API** : `api.votresite.dz`
   - Créer le sous-domaine avec la racine : `backend`

---

## 📦 Étape 3 : Générer et Uploader les Archives de Production

### 1. Sur votre machine locale (Mac) :
Ouvrez le terminal dans le projet et lancez le script de packaging automatique :
```bash
./package-for-cpanel.sh
```
Ce script compile les applications et génère dans le dossier `deploy_packages/` :
* `backend.zip`
* `front.zip`
* `dashboard.zip`

### 2. Sur cPanel (Gestionnaire de fichiers / File Manager) :
1. Ouvrez le **Gestionnaire de fichiers** dans cPanel.
2. Téléversez `backend.zip` dans le dossier `/home/votreuser/backend/` et cliquez sur **Extraire** (Extract).
3. Téléversez `front.zip` dans le dossier `/home/votreuser/front/` et cliquez sur **Extraire** (Extract).
4. Téléversez `dashboard.zip` dans le dossier `/home/votreuser/dashboard/` et cliquez sur **Extraire** (Extract).

---

## ⚙️ Étape 4 : Déclarer les 3 Applications dans "Setup Node.js App"

Dans cPanel, cliquez sur l'icône **Setup Node.js App**.

### Application 1 : Le Backend API (NestJS)
* Cliquez sur **Create Application**.
* **Node.js version** : Sélectionnez `20.x` (ou la version la plus récente disponible).
* **Application mode** : `Production`
* **Application root** : `backend`
* **Application URL** : `api.votresite.dz`
* **Application startup file** : `app.js`
* Dans la section **Environment variables**, ajoutez :
  * `PORT` = `8089` (ou laissé par défaut)
  * `DATABASE_URL` = `postgresql://votreuser_dbuser:VotreMotDePasse@localhost:5432/votreuser_meuble?schema=public`
  * `JWT_SECRET` = `bW9uZ3JhbmRzZWNyZXRqd3Rwcm9kdWN0aW9uYW1yYW5lbWV1YmxlMjAyNg==`
  * `UPLOAD_DIR` = `./uploads`
  * `APP_URL` = `https://api.votresite.dz`
  * `CORS_ORIGINS` = `*`
* Cliquez sur **Save**, puis cliquez sur **Run NPM Install** (pour installer les dépendances de production).
* Cliquez sur **Start App**.

---

### Application 2 : Le Front Storefront (Next.js)
* Cliquez sur **Create Application**.
* **Node.js version** : `20.x`
* **Application mode** : `Production`
* **Application root** : `front`
* **Application URL** : `votresite.dz`
* **Application startup file** : `app.js`
* Dans **Environment variables** :
  * `PORT` = `3000`
  * `NODE_ENV` = `production`
  * `NEXT_PUBLIC_API_URL` = `https://api.votresite.dz/api`
* Cliquez sur **Save**, puis sur **Start App**.

---

### Application 3 : Le Dashboard Admin (Next.js)
* Cliquez sur **Create Application**.
* **Node.js version** : `20.x`
* **Application mode** : `Production`
* **Application root** : `dashboard`
* **Application URL** : `admin.votresite.dz`
* **Application startup file** : `app.js`
* Dans **Environment variables** :
  * `PORT` = `3001`
  * `NODE_ENV` = `production`
  * `NEXT_PUBLIC_API_URL` = `https://api.votresite.dz/api`
* Cliquez sur **Save**, puis sur **Start App**.

---

## 🔒 Étape 5 : Activer le SSL (HTTPS) Gratuit

Dans cPanel :
1. Rendez-vous dans **SSL/TLS Status**.
2. Sélectionnez vos domaines (`votresite.dz`, `admin.votresite.dz`, `api.votresite.dz`).
3. Cliquez sur **Run AutoSSL**.
4. Vos 3 domaines seront sécurisés en HTTPS automatiquement sous quelques minutes.

---

## ✅ Étape 6 : Vérification et Tests

* **Documentation API / Swagger** : Ouvrez `https://api.votresite.dz/api-docs` pour vérifier que le backend répond.
* **Boutique Client** : Ouvrez `https://votresite.dz` pour tester la navigation, les produits et la commande.
* **Dashboard Admin** : Ouvrez `https://admin.votresite.dz` pour tester la connexion et l'ajout d'articles.
