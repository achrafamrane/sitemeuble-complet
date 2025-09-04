# SiteMeuble Backend

Backend Spring Boot pour l'application de vente de meubles SiteMeuble.

## Technologies utilisées

- **Java 21**
- **Spring Boot 3.5.5**
- **Spring Data JPA**
- **PostgreSQL**
- **Lombok**
- **Maven**

## Prérequis

- Java 21 ou supérieur
- Maven 3.6 ou supérieur
- PostgreSQL 12 ou supérieur

## Installation et configuration

### 1. Configuration de la base de données

Exécutez le script SQL pour créer la base de données et les utilisateurs :

```bash
psql -U postgres -f database-setup.sql
```

Ou connectez-vous à PostgreSQL et exécutez le contenu du fichier `database-setup.sql`.

### 2. Configuration de l'application

Le fichier `application.yml` contient la configuration pour différents environnements :

- **Développement** : `spring.profiles.active=dev`
- **Production** : `spring.profiles.active=prod`
- **Par défaut** : Configuration de base

### 3. Lancement de l'application

```bash
# Compilation
mvn clean compile

# Lancement
mvn spring-boot:run

# Ou avec un profil spécifique
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

L'application sera accessible sur `http://localhost:8080/api`

## Structure du projet

```
src/main/java/com/amrane/site_backend/
├── config/
│   └── DataInitializer.java          # Initialisation des données de démonstration
├── controller/
│   ├── CategoryController.java       # API REST pour les catégories
│   ├── ProductController.java        # API REST pour les produits
│   ├── OrderController.java          # API REST pour les commandes
│   ├── PromotionController.java      # API REST pour les promotions
│   └── PackController.java           # API REST pour les packs
├── entity/
│   ├── Category.java                 # Entité Catégorie
│   ├── Product.java                  # Entité Produit
│   ├── ProductImage.java             # Entité Image de produit
│   ├── ProductColor.java             # Entité Couleur de produit
│   ├── Order.java                    # Entité Commande
│   ├── OrderItem.java                # Entité Article de commande
│   ├── Promotion.java                # Entité Promotion
│   ├── Pack.java                     # Entité Pack
│   └── PackProduct.java              # Entité Relation Pack-Produit
├── repository/
│   ├── CategoryRepository.java       # Repository pour les catégories
│   ├── ProductRepository.java        # Repository pour les produits
│   ├── OrderRepository.java          # Repository pour les commandes
│   ├── OrderItemRepository.java      # Repository pour les articles de commande
│   ├── PromotionRepository.java      # Repository pour les promotions
│   ├── PackRepository.java           # Repository pour les packs
│   └── PackProductRepository.java    # Repository pour les relations pack-produit
└── service/
    ├── CategoryService.java          # Service pour les catégories
    ├── ProductService.java           # Service pour les produits
    ├── OrderService.java             # Service pour les commandes
    ├── PromotionService.java         # Service pour les promotions
    └── PackService.java              # Service pour les packs
```

## API Endpoints

### Catégories
- `GET /api/categories` - Liste toutes les catégories
- `GET /api/categories/with-products` - Catégories avec des produits
- `GET /api/categories/{id}` - Catégorie par ID
- `GET /api/categories/slug/{slug}` - Catégorie par slug
- `POST /api/categories` - Créer une catégorie
- `PUT /api/categories/{id}` - Modifier une catégorie
- `DELETE /api/categories/{id}` - Supprimer une catégorie

### Produits
- `GET /api/products` - Liste tous les produits (avec pagination)
- `GET /api/products/featured` - Produits mis en avant
- `GET /api/products/in-stock` - Produits en stock
- `GET /api/products/category/{categorySlug}` - Produits par catégorie
- `GET /api/products/search` - Recherche de produits (avec filtres)
- `GET /api/products/top-rated` - Produits les mieux notés
- `GET /api/products/discounted` - Produits en promotion
- `GET /api/products/{id}` - Produit par ID
- `POST /api/products` - Créer un produit
- `PUT /api/products/{id}` - Modifier un produit
- `DELETE /api/products/{id}` - Supprimer un produit

### Commandes
- `GET /api/orders` - Liste toutes les commandes (avec pagination)
- `GET /api/orders/{id}` - Commande par ID
- `GET /api/orders/order-number/{orderNumber}` - Commande par numéro
- `GET /api/orders/email/{email}` - Commandes par email
- `GET /api/orders/status/{status}` - Commandes par statut
- `POST /api/orders` - Créer une commande
- `PUT /api/orders/{id}/status` - Modifier le statut d'une commande
- `PUT /api/orders/{id}` - Modifier une commande
- `DELETE /api/orders/{id}` - Supprimer une commande

### Promotions
- `GET /api/promotions` - Liste toutes les promotions
- `GET /api/promotions/active` - Promotions actives
- `GET /api/promotions/{id}` - Promotion par ID
- `GET /api/promotions/code/{code}` - Promotion par code
- `GET /api/promotions/active/code/{code}` - Promotion active par code
- `POST /api/promotions` - Créer une promotion
- `PUT /api/promotions/{id}` - Modifier une promotion
- `DELETE /api/promotions/{id}` - Supprimer une promotion
- `POST /api/promotions/validate` - Valider un code de promotion
- `POST /api/promotions/calculate-discount` - Calculer la remise

### Packs
- `GET /api/packs` - Liste tous les packs
- `GET /api/packs/available` - Packs disponibles
- `GET /api/packs/valid` - Packs valides
- `GET /api/packs/category/{category}` - Packs par catégorie
- `GET /api/packs/{id}` - Pack par ID
- `POST /api/packs` - Créer un pack
- `PUT /api/packs/{id}` - Modifier un pack
- `DELETE /api/packs/{id}` - Supprimer un pack

## Données de démonstration

L'application inclut un `DataInitializer` qui crée automatiquement des données de démonstration au premier lancement :

- 11 catégories de meubles
- 6 produits d'exemple
- 4 promotions
- 4 packs

## Configuration CORS

L'application est configurée pour accepter les requêtes depuis :
- `http://localhost:3000` (développement React)
- `http://localhost:3001`
- Votre domaine de production

## Monitoring

L'application expose des endpoints de monitoring via Spring Actuator :
- `http://localhost:8080/api/actuator/health` - Santé de l'application
- `http://localhost:8080/api/actuator/info` - Informations sur l'application
- `http://localhost:8080/api/actuator/metrics` - Métriques

## Tests

```bash
# Exécuter tous les tests
mvn test

# Exécuter les tests avec couverture
mvn test jacoco:report
```

## Déploiement

### Variables d'environnement pour la production

```bash
export DB_PASSWORD=your_secure_password
export SPRING_PROFILES_ACTIVE=prod
```

### Build pour la production

```bash
mvn clean package -Pprod
java -jar target/site-backend-0.0.1-SNAPSHOT.jar
```

## Support

Pour toute question ou problème, consultez la documentation Spring Boot ou créez une issue dans le repository du projet.
