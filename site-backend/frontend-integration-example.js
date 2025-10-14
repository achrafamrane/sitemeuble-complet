// Exemple d'intégration frontend avec le backend SiteMeuble
// Ce fichier montre comment utiliser les APIs depuis votre frontend React/Next.js

const API_BASE_URL = 'http://localhost:8089/api';

// ===== SERVICE POUR LES CATÉGORIES =====
export const categoryService = {
  // Récupérer toutes les catégories
  async getAllCategories() {
    const response = await fetch(`${API_BASE_URL}/categories`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  },

  // Récupérer les catégories avec des produits
  async getCategoriesWithProducts() {
    const response = await fetch(`${API_BASE_URL}/categories/with-products`);
    if (!response.ok) throw new Error('Failed to fetch categories with products');
    return response.json();
  },

  // Récupérer une catégorie par slug
  async getCategoryBySlug(slug) {
    const response = await fetch(`${API_BASE_URL}/categories/slug/${slug}`);
    if (!response.ok) throw new Error('Failed to fetch category');
    return response.json();
  }
};

// ===== SERVICE POUR LES PRODUITS =====
export const productService = {
  // Récupérer tous les produits
  async getAllProducts(page = 0, size = 10) {
    const response = await fetch(`${API_BASE_URL}/products?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  // Récupérer les produits vedettes
  async getFeaturedProducts() {
    const response = await fetch(`${API_BASE_URL}/products/featured`);
    if (!response.ok) throw new Error('Failed to fetch featured products');
    return response.json();
  },

  // Récupérer les produits par catégorie
  async getProductsByCategory(categorySlug, page = 0, size = 10) {
    const response = await fetch(`${API_BASE_URL}/products/category/${categorySlug}?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch products by category');
    return response.json();
  },

  // Récupérer un produit par ID
  async getProductById(id) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    return response.json();
  },

  // Rechercher des produits
  async searchProducts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.inStock !== undefined) params.append('inStock', filters.inStock);
    if (filters.page) params.append('page', filters.page);
    if (filters.size) params.append('size', filters.size);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await fetch(`${API_BASE_URL}/products/search?${params}`);
    if (!response.ok) throw new Error('Failed to search products');
    return response.json();
  },

  // Récupérer les produits en stock
  async getInStockProducts(page = 0, size = 10) {
    const response = await fetch(`${API_BASE_URL}/products/in-stock?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch in-stock products');
    return response.json();
  },

  // Récupérer les produits les mieux notés
  async getTopRatedProducts(page = 0, size = 10) {
    const response = await fetch(`${API_BASE_URL}/products/top-rated?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch top-rated products');
    return response.json();
  },

  // Récupérer les produits en promotion
  async getDiscountedProducts() {
    const response = await fetch(`${API_BASE_URL}/products/discounted`);
    if (!response.ok) throw new Error('Failed to fetch discounted products');
    return response.json();
  }
};

// ===== SERVICE POUR LES PROMOTIONS =====
export const promotionService = {
  // Récupérer toutes les promotions actives
  async getActivePromotions() {
    const response = await fetch(`${API_BASE_URL}/promotions/active`);
    if (!response.ok) throw new Error('Failed to fetch promotions');
    return response.json();
  },

  // Récupérer une promotion par code
  async getPromotionByCode(code) {
    const response = await fetch(`${API_BASE_URL}/promotions/active/code/${code}`);
    if (!response.ok) throw new Error('Failed to fetch promotion');
    return response.json();
  },

  // Valider un code de promotion
  async validatePromotionCode(code, orderAmount) {
    const response = await fetch(`${API_BASE_URL}/promotions/validate?code=${code}&orderAmount=${orderAmount}`);
    if (!response.ok) throw new Error('Failed to validate promotion');
    return response.json();
  },

  // Calculer la remise
  async calculateDiscount(code, orderAmount) {
    const response = await fetch(`${API_BASE_URL}/promotions/calculate-discount?code=${code}&orderAmount=${orderAmount}`);
    if (!response.ok) throw new Error('Failed to calculate discount');
    return response.json();
  }
};

// ===== SERVICE POUR LES PACKS =====
export const packService = {
  // Récupérer tous les packs disponibles
  async getAvailablePacks() {
    const response = await fetch(`${API_BASE_URL}/packs/available`);
    if (!response.ok) throw new Error('Failed to fetch packs');
    return response.json();
  },

  // Récupérer les packs par catégorie
  async getPacksByCategory(category) {
    const response = await fetch(`${API_BASE_URL}/packs/category/${category}`);
    if (!response.ok) throw new Error('Failed to fetch packs by category');
    return response.json();
  },

  // Récupérer un pack par ID
  async getPackById(id) {
    const response = await fetch(`${API_BASE_URL}/packs/${id}`);
    if (!response.ok) throw new Error('Failed to fetch pack');
    return response.json();
  }
};

// ===== SERVICE POUR LES COMMANDES =====
export const orderService = {
  // Créer une commande
  async createOrder(orderData) {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });
    if (!response.ok) throw new Error('Failed to create order');
    return response.json();
  },

  // Récupérer les commandes par email
  async getOrdersByEmail(email) {
    const response = await fetch(`${API_BASE_URL}/orders/email/${email}`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  // Récupérer une commande par numéro
  async getOrderByNumber(orderNumber) {
    const response = await fetch(`${API_BASE_URL}/orders/order-number/${orderNumber}`);
    if (!response.ok) throw new Error('Failed to fetch order');
    return response.json();
  },

  // Mettre à jour le statut d'une commande
  async updateOrderStatus(orderId, status) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status?status=${status}`, {
      method: 'PUT',
    });
    if (!response.ok) throw new Error('Failed to update order status');
    return response.json();
  }
};

// ===== EXEMPLES D'UTILISATION =====

// Exemple 1: Récupérer les catégories et produits vedettes
export const loadHomePageData = async () => {
  try {
    const [categories, featuredProducts, promotions] = await Promise.all([
      categoryService.getAllCategories(),
      productService.getFeaturedProducts(),
      promotionService.getActivePromotions()
    ]);

    return {
      categories,
      featuredProducts,
      promotions
    };
  } catch (error) {
    console.error('Error loading home page data:', error);
    throw error;
  }
};

// Exemple 2: Recherche de produits avec filtres
export const searchProductsWithFilters = async (searchTerm, category, priceRange) => {
  try {
    const filters = {
      search: searchTerm,
      category: category,
      minPrice: priceRange?.min,
      maxPrice: priceRange?.max,
      inStock: true,
      page: 0,
      size: 20,
      sortBy: 'name',
      sortOrder: 'asc'
    };

    return await productService.searchProducts(filters);
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};

// Exemple 3: Créer une commande
export const createOrderFromCart = async (cartItems, customerInfo) => {
  try {
    const orderData = {
      items: cartItems.map(item => ({
        product: { id: item.product.id },
        quantity: item.quantity,
        unitPrice: item.product.price,
        totalPrice: item.product.price * item.quantity
      })),
      total: cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0),
      shippingCost: 0,
      address: {
        nom: customerInfo.lastName,
        prenom: customerInfo.firstName,
        email: customerInfo.email,
        telephone: customerInfo.phone,
        wilaya: customerInfo.wilaya,
        commune: customerInfo.commune,
        adresse: customerInfo.address
      }
    };

    return await orderService.createOrder(orderData);
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// ===== HOOKS REACT (si vous utilisez React) =====

// Hook pour les catégories
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await categoryService.getAllCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
};

// Hook pour les produits
export const useProducts = (filters = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await productService.searchProducts(filters);
        setProducts(data.content || data); // Gérer la pagination
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [JSON.stringify(filters)]);

  return { products, loading, error };
};

export default {
  categoryService,
  productService,
  promotionService,
  packService,
  orderService,
  loadHomePageData,
  searchProductsWithFilters,
  createOrderFromCart,
  useCategories,
  useProducts
};
