import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Constructs a full image URL from a backend image path or URL
 * Handles both full URLs and relative paths
 */
export function getImageUrl(imagePath: string | null | undefined, fallback: string = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2ZmZiIvPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBzdHJva2U9IiNjY2MiIGZpbGw9Im5vbmUiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgZmlsbD0iIzY2NiI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+" as const): string {
  if (!imagePath) {
    return fallback
  }
  
  // If it's already a full URL (starts with http:// or https://), return as is
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath
  }
  
  // If it starts with /uploads, construct full URL from backend
  if (imagePath.startsWith("/uploads")) {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
    // Remove /api from the base URL to get the server base URL
    const SERVER_BASE_URL = API_BASE_URL.replace('/api', '')
    return `${SERVER_BASE_URL}${imagePath}`
  }
  
  // If it's a relative path starting with /, return as is (will be relative to the site)
  if (imagePath.startsWith("/")) {
    // Check if it's the old placeholder path and replace with data URI
    if (imagePath === "/placeholder.svg") {
      return "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2ZmZiIvPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBzdHJva2U9IiNjY2MiIGZpbGw9Im5vbmUiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgZmlsbD0iIzY2NiI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
    }
    return imagePath
  }
  
  // Otherwise, assume it's a relative path and prepend backend URL
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
  const SERVER_BASE_URL = API_BASE_URL.replace('/api', '')
  return `${SERVER_BASE_URL}/uploads/${imagePath}`
}

/**
 * Opens the orders page in a new tab with search parameters pre-filled
 * @param email - Email address to search orders for
 * @param phone - Phone number to search orders for (alternative to email)
 */
export function openOrdersInNewTab(email?: string, phone?: string): void {
  if (!email && !phone) {
    console.error('Either email or phone must be provided to open orders page')
    return
  }

  try {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    let url = `${baseUrl}/commandes`
    
    if (email) {
      // Prefer email if available
      url += `?email=${encodeURIComponent(email.trim())}`
    } else if (phone) {
      // Clean phone number (remove non-digits) to match backend format
      const cleanPhone = phone.replace(/\D/g, '')
      url += `?phone=${encodeURIComponent(cleanPhone)}`
    }
    
    // Open in new tab
    window.open(url, '_blank')
  } catch (error) {
    console.error('Error opening orders page:', error)
  }
}

/**
 * Downloads a PDF of all orders for a given email or phone
 * @param email - Email address to download orders PDF for
 * @param phone - Phone number to download orders PDF for (alternative to email)
 * @returns Promise that resolves when PDF is downloaded
 */
export async function downloadOrdersPdf(email?: string, phone?: string): Promise<void> {
  if (!email && !phone) {
    console.error('Either email or phone must be provided to download PDF')
    return
  }

  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
    let endpoint: string
    let identifier: string

    if (email) {
      // Prefer email if available
      endpoint = `${API_BASE_URL}/orders/pdf/email/${encodeURIComponent(email.trim())}`
      identifier = email.trim()
    } else if (phone) {
      // Clean phone number (remove non-digits) to match backend format
      const cleanPhone = phone.replace(/\D/g, '')
      endpoint = `${API_BASE_URL}/orders/pdf/phone/${encodeURIComponent(cleanPhone)}`
      identifier = cleanPhone
    } else {
      return
    }
    
    const response = await fetch(endpoint)
    
    if (!response.ok) {
      throw new Error('Erreur lors du téléchargement du PDF')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `commandes_${identifier}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
  } catch (error) {
    console.error('Error downloading PDF:', error)
    // Don't throw error to avoid breaking the order flow
    // The user can manually download the PDF later if needed
  }
}