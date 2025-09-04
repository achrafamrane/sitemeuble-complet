@echo off
REM Script de test des endpoints API pour SiteMeuble Backend
REM Assurez-vous que le backend est démarré sur http://localhost:8080

set BASE_URL=http://localhost:8080/api

echo 🧪 Test des endpoints API SiteMeuble Backend
echo ==============================================

REM Test de santé de l'application
echo 1. Test de santé de l'application...
curl -s "%BASE_URL%/actuator/health"
echo.

REM Test des catégories
echo 2. Test des catégories...
curl -s "%BASE_URL%/categories"
echo.

REM Test des produits
echo 3. Test des produits...
curl -s "%BASE_URL%/products"
echo.

REM Test des produits vedettes
echo 4. Test des produits vedettes...
curl -s "%BASE_URL%/products/featured"
echo.

REM Test des produits par catégorie
echo 5. Test des produits par catégorie (canapes)...
curl -s "%BASE_URL%/products/category/canapes"
echo.

REM Test des promotions
echo 6. Test des promotions...
curl -s "%BASE_URL%/promotions"
echo.

REM Test des packs
echo 7. Test des packs...
curl -s "%BASE_URL%/packs"
echo.

REM Test de recherche de produits
echo 8. Test de recherche de produits...
curl -s "%BASE_URL%/products/search?search=canapé"
echo.

REM Test d'un produit spécifique
echo 9. Test d'un produit spécifique (ID: 1)...
curl -s "%BASE_URL%/products/1"
echo.

echo ✅ Tests terminés !
echo.
echo 📋 Résumé des endpoints testés :
echo - GET /api/actuator/health
echo - GET /api/categories
echo - GET /api/products
echo - GET /api/products/featured
echo - GET /api/products/category/{slug}
echo - GET /api/promotions
echo - GET /api/packs
echo - GET /api/products/search
echo - GET /api/products/{id}
echo.
echo 🔗 Base URL: %BASE_URL%
echo 🌐 Frontend peut maintenant utiliser ces endpoints !
pause
