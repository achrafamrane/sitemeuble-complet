import { useState, useEffect } from 'react';
import { API_CONFIG } from '@/lib/config';

export interface ExperienceData {
  experienceYears?: number;
  experienceDescription?: string;
}

interface UseExperienceReturn {
  experience: ExperienceData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useExperience = (): UseExperienceReturn => {
  const [experience, setExperience] = useState<ExperienceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExperience = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_CONFIG.apiUrl}/client-service/active`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // No active client service found, this is not an error
          setExperience(null);
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Extract only experience data
      setExperience({
        experienceYears: data.experienceYears,
        experienceDescription: data.experienceDescription
      });
    } catch (err) {
      console.error('Error fetching experience:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch experience data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperience();
  }, []);

  const refetch = () => {
    fetchExperience();
  };

  return {
    experience,
    loading,
    error,
    refetch
  };
};
