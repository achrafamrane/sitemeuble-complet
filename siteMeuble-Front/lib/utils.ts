import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Constructs a full image URL from a backend image path or URL
 * Handles both full URLs and relative paths
 */
export function getImageUrl(imagePath: string | null | undefined, fallback: string = "/placeholder.svg"): string {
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

  // If it starts with uploads/ (without leading slash)
  if (imagePath.startsWith("uploads/")) {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
    const SERVER_BASE_URL = API_BASE_URL.replace('/api', '')
    return `${SERVER_BASE_URL}/${imagePath}`
  }
  
  // If it's a relative path starting with /, return as is (will be relative to the site)
  if (imagePath.startsWith("/")) {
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

/**
 * Downloads a single order PDF by order number or ID
 */
export async function downloadSingleOrderPdf(orderNumber?: string, orderId?: number | string): Promise<void> {
  if (!orderNumber && !orderId) {
    console.error('Either orderNumber or orderId must be provided')
    return
  }

  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
    const endpoint = orderNumber
      ? `${API_BASE_URL}/orders/pdf/order/${encodeURIComponent(orderNumber.trim())}`
      : `${API_BASE_URL}/orders/${orderId}/pdf`

    const response = await fetch(endpoint)
    if (!response.ok) {
      throw new Error('Erreur lors du téléchargement du bon de commande PDF')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bon_de_commande_${orderNumber || orderId}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error downloading single order PDF:', error)
  }
}