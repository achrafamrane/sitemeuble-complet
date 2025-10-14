#!/bin/bash

# Script de test des endpoints API pour SiteMeuble Backend
# Assurez-vous que le backend est démarré sur http://localhost:8089

BASE_URL="http://localhost:8089/api"

echo "🧪 Test des endpoints API SiteMeuble Backend"
echo "=============================================="

# Test de santé de l'application
echo "1. Test de santé de l'application..."
curl -s "$BASE_URL/actuator/health" | jq '.' || echo "❌ Health check failed"
echo ""

# Test des catégories
echo "2. Test des catégories..."
curl -s "$BASE_URL/categories" | jq '.[0:2]' || echo "❌ Categories endpoint failed"
echo ""

# Test des produits
echo "3. Test des produits..."
curl -s "$BASE_URL/products" | jq '.[0:2]' || echo "❌ Products endpoint failed"
echo ""

# Test des produits vedettes
echo "4. Test des produits vedettes..."
curl -s "$BASE_URL/products/featured" | jq '.[0:2]' || echo "❌ Featured products endpoint failed"
echo ""

# Test des produits par catégorie
echo "5. Test des produits par catégorie (canapes)..."
curl -s "$BASE_URL/products/category/canapes" | jq '.[0:2]' || echo "❌ Products by category endpoint failed"
echo ""

# Test des promotions
echo "6. Test des promotions..."
curl -s "$BASE_URL/promotions" | jq '.[0:2]' || echo "❌ Promotions endpoint failed"
echo ""

# Test des packs
echo "7. Test des packs..."
curl -s "$BASE_URL/packs" | jq '.[0:2]' || echo "❌ Packs endpoint failed"
echo ""

# Test de recherche de produits
echo "8. Test de recherche de produits..."
curl -s "$BASE_URL/products/search?search=canapé" | jq '.[0:2]' || echo "❌ Product search endpoint failed"
echo ""

# Test d'un produit spécifique
echo "9. Test d'un produit spécifique (ID: 1)..."
curl -s "$BASE_URL/products/1" | jq '.' || echo "❌ Product by ID endpoint failed"
echo ""

echo "✅ Tests terminés !"
echo ""
echo "📋 Résumé des endpoints testés :"
echo "- GET /api/actuator/health"
echo "- GET /api/categories"
echo "- GET /api/products"
echo "- GET /api/products/featured"
echo "- GET /api/products/category/{slug}"
echo "- GET /api/promotions"
echo "- GET /api/packs"
echo "- GET /api/products/search"
echo "- GET /api/products/{id}"
echo ""
echo "🔗 Base URL: $BASE_URL"
echo "🌐 Frontend peut maintenant utiliser ces endpoints !"
