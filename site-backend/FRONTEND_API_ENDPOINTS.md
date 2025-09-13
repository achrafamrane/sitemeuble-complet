# API Endpoints pour le Frontend SiteMeuble

## Base URL
```
http://localhost:8080/api
```

## 🔗 Endpoints Principaux

### 📁 **Categories**
```http
GET /api/categories
```
**Réponse :** Liste de toutes les catégories
```json
[
  {
    "id": 1,
    "name": "Chambres à coucher",
    "description": "Meubles pour chambres à coucher modernes et élégantes",
    "image": "/placeholder.svg?height=300&width=300&text=Bedroom",
    "icon": "🛏️",
    "productCount": 25,
    "slug": "chambres-a-coucher"
  }
]
```

### 🛋️ **Products**

#### Tous les produits
```http
GET /api/products
```

#### Produits vedettes
```http
GET /api/products/featured
```

#### Produits par catégorie
```http
GET /api/products/category/{categorySlug}
```
**Exemple :** `/api/products/category/canapes`

#### Produit par ID
```http
GET /api/products/{id}
```

#### Recherche de produits
```http
GET /api/products/search?search=canapé&category=canapes&minPrice=50000&maxPrice=100000&inStock=true
```

**Réponse type :**
```json
[
  {
    "id": 1,
    "name": "Canapé d'angle moderne",
    "description": "Canapé d'angle spacieux et confortable...",
    "price": 89000,
    "discountPrice": 75000,
    "originalPrice": 89000,
    "image": "/placeholder.svg?height=400&width=400&text=Canapé+moderne",
    "images": [
      "/placeholder.svg?height=400&width=400&text=Canapé+moderne",
      "/placeholder.svg?height=400&width=400&text=Canapé+vue+2"
    ],
    "category": "canapes",
    "inStock": true,
    "rating": 4.5,
    "reviewCount": 24,
    "featured": true,
    "availableColors": [
      {
        "name": "Gris",
        "hex": "#6B7280"
      }
    ],
    "specifications": "Dimensions: 220 x 160 x 85 cm\nMatériau: Tissu polyester",
    "features": ["Coussins déhoussables", "Structure en bois massif"],
    "dimensions": "220 x 160 x 85 cm",
    "material": "Tissu polyester",
    "style": "Moderne",
    "idealUse": "Salon, séjour"
  }
]
```

### 🎯 **Promotions**
```http
GET /api/promotions
```

**Réponse :**
```json
[
  {
    "id": 1,
    "title": "Soldes d'été - 30% de réduction",
    "description": "Profitez de 30% de réduction sur tous les canapés",
    "image": "/placeholder.svg?height=300&width=400&text=Soldes+été",
    "type": "PERCENTAGE",
    "discount": 30,
    "code": "SUMMER30",
    "validFrom": "2024-06-01T00:00:00",
    "validUntil": "2024-08-31T23:59:59",
    "isActive": true,
    "applicableCategories": ["canapes"],
    "minOrderAmount": 50000
  }
]
```

### 📦 **Packs**
```http
GET /api/packs
```

**Réponse :**
```json
[
  {
    "id": 1,
    "name": "Pack Salon Complet",
    "description": "Ensemble complet pour votre salon",
    "image": "/placeholder.svg?height=300&width=600&text=Pack+Salon",
    "products": ["1", "2", "3"],
    "originalPrice": 199000,
    "packPrice": 159000,
    "savings": 40000,
    "features": [
      "Canapé 3 places en tissu",
      "Table basse en verre trempé",
      "Meuble TV avec rangements"
    ],
    "category": "salon",
    "isAvailable": true,
    "validUntil": "2024-08-31T23:59:59"
  }
]
```

### 🛒 **Orders**

#### Créer une commande
```http
POST /api/orders
Content-Type: application/json
```

**Body :**
```json
{
  "items": [
    {
      "product": {
        "id": 1
      },
      "quantity": 1,
      "unitPrice": 89000,
      "totalPrice": 89000
    }
  ],
  "total": 89000,
  "shippingCost": 0,
  "address": {
    "nom": "Doe",
    "prenom": "John",
    "email": "john@example.com",
    "telephone": "0555123456",
    "wilaya": "Alger",
    "commune": "Bab Ezzouar",
    "adresse": "Cité 5 Juillet"
  }
}
```

#### Commandes par email
```http
GET /api/orders/email/{email}
```

## 🔧 Configuration Frontend

### Variables d'environnement
```javascript
// .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
```

### Exemple d'utilisation avec fetch
```javascript
// Récupérer les catégories
const fetchCategories = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/categories`);
  const categories = await response.json();
  return categories;
};

// Récupérer les produits vedettes
const fetchFeaturedProducts = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/products/featured`);
  const products = await response.json();
  return products;
};

// Rechercher des produits
const searchProducts = async (searchTerm, category, minPrice, maxPrice) => {
  const params = new URLSearchParams();
  if (searchTerm) params.append('search', searchTerm);
  if (category) params.append('category', category);
  if (minPrice) params.append('minPrice', minPrice);
  if (maxPrice) params.append('maxPrice', maxPrice);
  
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/products/search?${params}`);
  const products = await response.json();
  return products;
};

// Créer une commande
const createOrder = async (orderData) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderData),
  });
  const order = await response.json();
  return order;
};
```

## 🚀 Démarrage Rapide

1. **Démarrer le backend :**
   ```bash
   cd site-backend
   mvn spring-boot:run
   ```

2. **Tester les endpoints :**
   ```bash
   # Test des catégories
   curl http://localhost:8080/api/categories
   
   # Test des produits
   curl http://localhost:8080/api/products
   
   # Test des produits vedettes
   curl http://localhost:8080/api/products/featured
   ```

3. **Le backend sera disponible sur :**
   - API : `http://localhost:8080/api`
   - Health Check : `http://localhost:8080/api/actuator/health`

## 📝 Notes Importantes

- Tous les endpoints supportent CORS pour `http://localhost:3000`
- Les réponses sont en format JSON
- Les IDs sont des entiers (Long)
- Les prix sont en centimes (BigDecimal)
- Les dates sont au format ISO 8601
- Les images utilisent des URLs placeholder pour la démonstration
