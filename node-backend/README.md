# Amrane Meuble Backend - Node.js (NestJS + Prisma)

Backend de l'application **Amrane Meuble**, migré de **Spring Boot (Java 21)** vers **Node.js (NestJS + Prisma ORM)** avec TypeScript, préservant une compatibilité stricte à 100% avec les applications frontales existantes.

---

## 🚀 Technologies

- **Framework**: [NestJS 10](https://nestjs.com/) (Architecture modulaire, Dependency Injection, Contrôleurs, Services, Guards)
- **ORM**: [Prisma ORM 5](https://www.prisma.io/) avec introspection directe de la base de données PostgreSQL
- **Base de données**: PostgreSQL (port `5433`)
- **Authentification**: JWT (`@nestjs/jwt`, `passport-jwt`, `bcrypt`)
- **Temps Réel / WebSocket**: Socket.io (`@nestjs/websockets`, `@nestjs/platform-socket.io`)
- **Génération PDF**: PDFKit avec support complet de la typographie arabe (`Amiri-Regular.ttf`)
- **Stockage de Fichiers**: Multer (`/uploads/` avec exposition statique)
- **Documentation API**: OpenAPI / Swagger UI accessible sur `/swagger-ui.html` et `/api-docs`

---

## 📁 Structure du Projet

```
node-backend/
├── prisma/
│   └── schema.prisma          # Schéma de base de données PostgreSQL (21 tables)
├── src/
│   ├── common/
│   │   ├── all-exceptions.filter.ts    # Formatage des erreurs identique à Spring Boot
│   │   └── transform.interceptor.ts   # Sérialisation BigInt & Decimal en JSON
│   ├── prisma/
│   │   ├── prisma.service.ts
│   │   └── prisma.module.ts
│   ├── modules/
│   │   ├── auth/              # Inscription, Connexion, Profil, Refresh, JWT Strategy & Guard
│   │   ├── users/             # Gestion des administrateurs et utilisateurs
│   │   ├── categories/        # Catégories, slugs, compteurs de produits
│   │   ├── products/          # Produits, recherche/filtres, images, couleurs, statistiques
│   │   ├── packs/             # Packs de meubles, articles associés, économies
│   │   ├── orders/            # Commandes, calcul des frais, statuts, dashboards & statistiques
│   │   ├── wilayas/           # 58 Wilayas algériennes, régions, communes
│   │   ├── delivery-companies/# Compagnies de livraison (ex: Yalidine)
│   │   ├── delivery-prices/   # Tarification par région et wilaya
│   │   ├── promotions/        # Codes promo, remises en pourcentage/montant, validité
│   │   ├── reviews/           # Avis clients, notation, modération (approbation)
│   │   ├── contacts/          # Messages du formulaire de contact, archivage
│   │   ├── client-service/    # Informations de contact, réseaux sociaux, horaires
│   │   ├── hero-images/       # Bannières d'accueil, image principale, ordre
│   │   ├── notifications/     # Historique des notifications & WebSocket Gateway
│   │   ├── upload/            # Upload d'images (logos, catégories, produits, packs, banners)
│   │   └── pdf/               # Générateur de facture / bon de commande PDF avec arabe
│   ├── app.module.ts
│   └── main.ts                # Configuration CORS, port 8089, Swagger, static files
├── uploads/                   # Répertoire de stockage des fichiers téléchargés
├── .env                       # Variables d'environnement
├── package.json
└── tsconfig.json
```

---

## ⚙️ Configuration (.env)

Le fichier `.env` est configuré avec les paramètres de votre base PostgreSQL :

```env
PORT=8089
DATABASE_URL="postgresql://postgres:admin@localhost:5433/postgres?schema=public"
JWT_SECRET="site_meuble_super_secret_jwt_key_2026_amrane_meuble_secure_token"
JWT_EXPIRATION="86400s"
UPLOAD_DIR="./uploads"
CORS_ORIGINS="http://localhost:3000,http://localhost:3001,http://localhost:3002"
```

---

## 📦 Installation et Démarrage

### 1. Installation des dépendances
```bash
npm install
```

### 2. Synchronisation Prisma
```bash
# Générer le client Prisma TypeScript
npx prisma generate
```

### 3. Compilation
```bash
npm run build
```

### 4. Lancement de l'application
```bash
# Mode Développement avec rechargement automatique
npm run start:dev

# Mode Production
npm run start:prod
```

L'application écoute sur le port **`8089`** (identique à Spring Boot).

---

## 🔌 Points de Terminaison (Endpoints API)

### 📄 Documentation Swagger
- **Swagger UI**: [http://localhost:8089/swagger-ui.html](http://localhost:8089/swagger-ui.html)
- **JSON Schema**: [http://localhost:8089/api-docs](http://localhost:8089/api-docs)

### 🔐 Authentification (`/api/auth`)
- `POST /api/auth/signin` : Connexion administrateur
- `POST /api/auth/signup` : Inscription d'un nouvel administrateur
- `GET  /api/auth/profile` : Profil de l'utilisateur connecté (nécessite Bearer Token)
- `POST /api/auth/refresh-token` : Rafraîchissement du JWT

### 🪑 Produits (`/api/products`)
- `GET    /api/products` : Liste paginée avec filtres (`categoryId`, `inStock`, `featured`, `search`)
- `GET    /api/products/:id` : Détails d'un produit
- `POST   /api/products` : Création avec images et couleurs
- `PUT    /api/products/:id` : Mise à jour complète
- `DELETE /api/products/:id` : Suppression
- `GET    /api/products/statistics` : Statistiques d'inventaire

### 📦 Commandes (`/api/orders`)
- `GET  /api/orders` : Liste paginée des commandes
- `POST /api/orders` : Création de commande avec calcul auto des frais & numéro de commande
- `GET  /api/orders/:id` : Détails d'une commande
- `PUT  /api/orders/:id/status` : Mise à jour du statut (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
- `GET  /api/orders/:id/pdf` : Téléchargement de la facture PDF
- `GET  /api/orders/statistics/today` : Statistiques du jour
- `GET  /api/orders/statistics/month` : Statistiques du mois
- `GET  /api/orders/statistics/year` : Statistiques de l'année
- `GET  /api/orders/statistics/monthly-sales` : Ventes mensuelles de l'année
- `GET  /api/orders/statistics/weekly-orders` : Commandes des 7 derniers jours
- `GET  /api/orders/statistics/regions` : Répartition par région/wilaya

### 📍 Wilayas & Livraison
- `GET /api/wilayas` : 58 Wilayas algériennes avec leurs communes respectives
- `GET /api/wilayas/region/:region` : Wilayas filtrées par région
- `GET /api/delivery-companies` : Compagnies de livraison (ex: Yalidine)
- `GET /api/delivery-prices/calculate` : Calcul automatique du tarif selon la wilaya/région

### 🔔 WebSocket (Temps Réel)
- Connexion: `ws://localhost:8089` (Socket.io)
- Événements émis lors de nouvelles commandes: `newOrder`, `orderCreated`
- Topic Spring STOMP compatible: `/topic/orders`
