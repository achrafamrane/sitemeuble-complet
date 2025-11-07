import { useState, useEffect } from 'react'
import { API_CONFIG } from '@/lib/config'

interface HeroImage {
  id: number
  imageUrl: string
  isPrimary: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export function useHeroImage() {
  const [heroImages, setHeroImages] = useState<HeroImage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHeroImages = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`${API_CONFIG.apiUrl}/hero-image`)
        
        if (!response.ok) {
          if (response.status === 404) {
            // No hero images exist, which is fine
            setHeroImages([])
            return
          }
          throw new Error(`Failed to fetch hero images: ${response.status}`)
        }
        
        const data = await response.json()
        setHeroImages(data)
      } catch (err) {
        console.error('Error fetching hero images:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch hero images')
        setHeroImages([])
      } finally {
        setLoading(false)
      }
    }

    fetchHeroImages()
  }, [])

  // Get primary image or first image
  const primaryImage = heroImages.find(img => img.isPrimary) || heroImages[0] || null

  return { heroImages, primaryImage, loading, error }
}

