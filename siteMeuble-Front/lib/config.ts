// Company Configuration
export const COMPANY_CONFIG = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME || 'Amrane Meuble',
  watermark: process.env.NEXT_PUBLIC_COMPANY_WATERMARK || 'AMRANE MEUBLE',
} as const;

// Delivery Configuration
export const DELIVERY_CONFIG = {
  minDays: parseInt(process.env.NEXT_PUBLIC_DELIVERY_MIN_DAYS || '5'),
  maxDays: parseInt(process.env.NEXT_PUBLIC_DELIVERY_MAX_DAYS || '15'),
  get deliveryText() {
    return `Livraison sous ${this.minDays}-${this.maxDays} jours ouvrés`;
  },
  get deliveryTextAr() {
    return `التوصيل خلال ${this.minDays}-${this.maxDays} أيام عمل`;
  }
} as const;

// API Configuration
export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  // Ensure the API URL is properly formatted
  get apiUrl() {
    const url = this.baseUrl;
    // Remove trailing slash if present
    return url.endsWith('/') ? url.slice(0, -1) : url;
  }
} as const;

// Debug function to check environment variables
export const debugEnvVars = () => {
  if (typeof window !== 'undefined') {
    console.log('Environment Variables Debug:');
    console.log('NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
    console.log('API_CONFIG.baseUrl:', API_CONFIG.baseUrl);
    console.log('API_CONFIG.apiUrl:', API_CONFIG.apiUrl);
  }
};
