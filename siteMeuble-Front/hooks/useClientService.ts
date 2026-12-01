import { useState, useEffect } from 'react';
import { API_CONFIG } from '@/lib/config';

export interface ClientServiceData {
  id: number;
  companyName: string;
  companyNameAr?: string;
  subtitle?: string;
  subtitleAr?: string;
  showAddToCart?: boolean;
  address: string;
  phone: string;
  email: string;
  workingDays: string;
  workingHours: string;
  logoUrl?: string;
  logoAltText?: string;
  experienceYears?: number;
  experienceDescription?: string;
  experienceDescriptionAr?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  websiteUrl?: string;
  facebookPixelId?: string;
  metaPixelId?: string;
  tiktokPixelId?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UseClientServiceReturn {
  clientService: ClientServiceData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useClientService = (): UseClientServiceReturn => {
  const [clientService, setClientService] = useState<ClientServiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClientService = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_CONFIG.apiUrl}/client-service/active`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          // No active client service found, this is not an error
          setClientService(null);
          setLoading(false);
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Validate that we have the required fields
      if (data && typeof data === 'object') {
        setClientService(data);
      } else {
        throw new Error('Invalid response data format');
      }
    } catch (err) {
      console.error('Error fetching client service:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch client service data');
      // Don't clear existing data on error, keep showing cached data if available
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientService();
  }, []);

  const refetch = () => {
    fetchClientService();
  };

  return {
    clientService,
    loading,
    error,
    refetch
  };
};
