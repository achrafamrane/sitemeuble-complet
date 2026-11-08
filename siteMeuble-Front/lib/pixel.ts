import { API_CONFIG } from "./config"

declare global {
  interface Window {
    fbq?: (...args: any[]) => void
    _fbq?: any
    ttq?: {
      track: (event: string, params?: Record<string, any>) => void
      page: () => void
      identify: (params?: Record<string, any>) => void
      [key: string]: any
    }
    __AMRANE_PIXEL_INITIALIZED__?: boolean
  }
}

export interface PixelItem {
  id: string | number
  name?: string
  category?: string
  price: number
  quantity?: number
}

export interface AdClickData {
  fbclid?: string
  ttclid?: string
  utmSource?: string
  utmCampaign?: string
  utmMedium?: string
  utmContent?: string
}

const DEFAULT_CURRENCY = "DZD"
const isBrowser = (): boolean => typeof window !== "undefined"

// Cookie & Storage Keys
const COOKIE_PIXEL_KEY = "_amrane_meta_pixel_"
const COOKIE_FBCLID_KEY = "_amrane_fbclid_"
const COOKIE_FBC_KEY = "_amrane_fbc_"
const LOCAL_STORAGE_PIXEL_KEY = "_amrane_meta_pixel_"
const LOCAL_STORAGE_FBCLID_KEY = "_amrane_fbclid_"
const LOCAL_STORAGE_FBC_KEY = "_amrane_fbc_"

let activePixelId: string | null = null
const activeTikTokPixelIds = new Set<string>()

const logDebug = (event: string, data?: any) => {
  if (process.env.NODE_ENV === "development") {
    console.log(`🎯 [Meta Pixel] ${event}`, data ?? "")
  }
}

/**
 * Generate a standard UUID v4 for deduplication of non-purchase events
 */
export const generateEventId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return "evt_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now().toString(36)
}

/**
 * Set a first-party cookie (90 days, SameSite=Lax, Secure if https)
 */
export const setFirstPartyCookie = (name: string, value: string, days = 90) => {
  if (!isBrowser()) return
  const maxAge = days * 24 * 60 * 60
  const isSecure = window.location.protocol === "https:"
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax${
    isSecure ? "; Secure" : ""
  }`
}

/**
 * Read a first-party cookie by name
 */
export const getFirstPartyCookie = (name: string): string | null => {
  if (!isBrowser()) return null
  const match = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]+)"))
  return match ? decodeURIComponent(match[2]) : null
}

/**
 * Read the standard Meta _fbp cookie created by fbevents.js
 */
export const getFbpCookie = (): string | undefined => {
  if (!isBrowser()) return undefined
  const match = document.cookie.match(/(^|;\s*)_fbp=([^;]+)/)
  return match ? decodeURIComponent(match[2]) : undefined
}

/**
 * Build standard Meta fbc string: fb.1.<timestamp_ms>.<fbclid>
 */
export const buildFbc = (fbclid: string): string => {
  return `fb.1.${Date.now()}.${fbclid}`
}

/**
 * Get stored fbclid from cookie or localStorage
 */
export const getStoredFbclid = (): string | null => {
  if (!isBrowser()) return null
  return getFirstPartyCookie(COOKIE_FBCLID_KEY) || localStorage.getItem(LOCAL_STORAGE_FBCLID_KEY) || null
}

/**
 * Get or build valid fbc parameter
 */
export const getFbcValue = (): string | undefined => {
  if (!isBrowser()) return undefined

  // 1. Official _fbc cookie if already created by Meta pixel
  const officialFbc = getFirstPartyCookie("_fbc")
  if (officialFbc) return officialFbc

  // 2. Custom stored fbc
  const storedFbc = getFirstPartyCookie(COOKIE_FBC_KEY) || localStorage.getItem(LOCAL_STORAGE_FBC_KEY)
  if (storedFbc) return storedFbc

  // 3. Construct from stored fbclid if available
  const fbclid = getStoredFbclid()
  if (fbclid) {
    const fbc = buildFbc(fbclid)
    setFirstPartyCookie(COOKIE_FBC_KEY, fbc, 90)
    try {
      localStorage.setItem(LOCAL_STORAGE_FBC_KEY, fbc)
    } catch {}
    return fbc
  }

  return undefined
}

/**
 * Retrieve stored pixel ID from cookie (mirrored in localStorage)
 */
export const getStoredPixelId = (): string | null => {
  if (!isBrowser()) return null
  const fromCookie = getFirstPartyCookie(COOKIE_PIXEL_KEY)
  if (fromCookie && /^\d{10,25}$/.test(fromCookie.trim())) {
    return fromCookie.trim()
  }
  try {
    const fromStorage = localStorage.getItem(LOCAL_STORAGE_PIXEL_KEY)
    if (fromStorage && /^\d{10,25}$/.test(fromStorage.trim())) {
      return fromStorage.trim()
    }
  } catch {}
  if (activePixelId && /^\d{10,25}$/.test(activePixelId.trim())) {
    return activePixelId.trim()
  }
  return null
}

let defaultPixelPromise: Promise<string | null> | null = null

/**
 * Fetch default active pixel ID from GET /api/tracking/config.
 * Returns ONLY the pixel ID, never the token.
 */
export const fetchDefaultPixelId = async (): Promise<string | null> => {
  if (!isBrowser()) return null
  if (defaultPixelPromise) return defaultPixelPromise

  defaultPixelPromise = (async () => {
    try {
      const res = await fetch(`${API_CONFIG.apiUrl}/tracking/config`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })
      if (!res.ok) return null
      const data = await res.json()
      if (data?.pixelId && typeof data.pixelId === "string" && /^\d{10,25}$/.test(data.pixelId.trim())) {
        return data.pixelId.trim()
      }
      return null
    } catch {
      return null
    }
  })()

  return defaultPixelPromise
}

/**
 * Ensure pixel is initialized:
 * If URL has no pixel and none is stored, fetch default pixel ID from GET /api/tracking/config
 * and init with it.
 */
export const ensurePixelInitialized = async (): Promise<string | null> => {
  if (!isBrowser()) return null

  // 1. Check URL parameters
  const params = new URLSearchParams(window.location.search)
  const urlPixel = params.get("pixel") || params.get("fb_pixel")
  if (urlPixel && /^\d{10,25}$/.test(urlPixel.trim())) {
    const clean = urlPixel.trim()
    setFirstPartyCookie(COOKIE_PIXEL_KEY, clean, 90)
    try {
      localStorage.setItem(LOCAL_STORAGE_PIXEL_KEY, clean)
    } catch {}
    initFacebookPixel(clean)
    return clean
  }

  // 2. Check stored pixel
  const stored = getStoredPixelId()
  if (stored) {
    if (!activePixelId) initFacebookPixel(stored)
    return stored
  }

  // 3. Fallback to default pixel from backend
  const defaultId = await fetchDefaultPixelId()
  if (defaultId) {
    initFacebookPixel(defaultId)
    return defaultId
  }

  return null
}

/**
 * Get active pixel IDs and stored click attribution (compatible with useDynamicPixels)
 */
export const getActivePixelIds = (): {
  facebookPixelIds: string[]
  tiktokPixelIds: string[]
  clicks: AdClickData
} => {
  const metaPixel = getStoredPixelId()
  const fbclid = getStoredFbclid()
  return {
    facebookPixelIds: metaPixel ? [metaPixel] : [],
    tiktokPixelIds: Array.from(activeTikTokPixelIds),
    clicks: { fbclid: fbclid || undefined },
  }
}

/**
 * Automatically captures ad parameters on first load from URL query strings.
 * ONLY accepts 'pixel' (or 'fb_pixel') and 'fbclid'.
 * NEVER accepts token or test_event_code from the URL!
 * If a new pixel ID appears in the URL, it replaces the old one.
 */
export const captureAdParameters = (urlOrParams?: string | URLSearchParams): {
  pixelId?: string
  fbclid?: string
  fbc?: string
  fbp?: string
} => {
  if (!isBrowser()) return {}

  let params: URLSearchParams
  if (typeof urlOrParams === "string") {
    const query = urlOrParams.includes("?") ? urlOrParams.split("?")[1] : urlOrParams
    params = new URLSearchParams(query)
  } else if (urlOrParams instanceof URLSearchParams) {
    params = urlOrParams
  } else {
    params = new URLSearchParams(window.location.search)
  }

  // Detect pixel parameter in URL (e.g. ?pixel=123456789012345)
  const urlPixel = params.get("pixel") || params.get("fb_pixel")
  if (urlPixel && /^\d{10,25}$/.test(urlPixel.trim())) {
    const cleanPixel = urlPixel.trim()
    setFirstPartyCookie(COOKIE_PIXEL_KEY, cleanPixel, 90)
    try {
      localStorage.setItem(LOCAL_STORAGE_PIXEL_KEY, cleanPixel)
    } catch {}
    initFacebookPixel(cleanPixel)
  }

  // Detect fbclid parameter (automatically appended by Meta Ads clicks)
  const urlFbclid = params.get("fbclid")
  if (urlFbclid && urlFbclid.trim()) {
    const cleanFbclid = urlFbclid.trim()
    setFirstPartyCookie(COOKIE_FBCLID_KEY, cleanFbclid, 90)
    try {
      localStorage.setItem(LOCAL_STORAGE_FBCLID_KEY, cleanFbclid)
    } catch {}
    const newFbc = buildFbc(cleanFbclid)
    setFirstPartyCookie(COOKIE_FBC_KEY, newFbc, 90)
    try {
      localStorage.setItem(LOCAL_STORAGE_FBC_KEY, newFbc)
    } catch {}
  }

  // If no URL pixel but we have a stored pixel, initialize it.
  // Otherwise, fallback to the default pixel from backend config.
  const storedPixel = getStoredPixelId()
  if (storedPixel && !activePixelId) {
    initFacebookPixel(storedPixel)
  } else if (!urlPixel && !storedPixel && !activePixelId) {
    ensurePixelInitialized().catch(() => {})
  }

  return {
    pixelId: storedPixel || undefined,
    fbclid: getStoredFbclid() || undefined,
    fbc: getFbcValue(),
    fbp: getFbpCookie(),
  }
}

/**
 * Load fbevents.js and call fbq('init', pixelId) dynamically with stored pixel ID.
 * If there is no pixel ID, do NOT load the pixel.
 */
export const initFacebookPixel = (pixelId: string) => {
  if (!isBrowser() || !pixelId?.trim()) return
  const cleanId = pixelId.trim()
  if (!/^\d{10,25}$/.test(cleanId)) return

  activePixelId = cleanId

  // Set up Meta Pixel stub
  if (!window.fbq) {
    const fbq: any = function () {
      if (fbq.callMethod) {
        fbq.callMethod.apply(fbq, arguments)
      } else {
        fbq.queue.push(arguments)
      }
    }
    if (!window._fbq) window._fbq = fbq
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = "2.0"
    fbq.queue = []
    window.fbq = fbq

    const existingScript = document.getElementById("fb-pixel-script")
    if (!existingScript) {
      const script = document.createElement("script")
      script.id = "fb-pixel-script"
      script.async = true
      script.src = "https://connect.facebook.net/en_US/fbevents.js"
      document.head.appendChild(script)
    }
  }

  try {
    window.fbq?.("init", cleanId)
    logDebug(`Initialized with Pixel ID: ${cleanId}`)
  } catch (err) {
    console.warn("Failed to initialize Meta Pixel dynamically", err)
  }
}

/**
 * Initialize TikTok Pixel (optional companion)
 */
export const initTikTokPixel = (pixelId: string) => {
  if (!isBrowser() || !pixelId?.trim()) return
  const cleanId = pixelId.trim()
  activeTikTokPixelIds.add(cleanId)

  if (!window.ttq) {
    const w = window as any
    const ttq: any = (w.ttq = w.ttq || [])
    ttq.methods = [
      "page",
      "track",
      "identify",
      "instances",
      "debug",
      "on",
      "off",
      "once",
      "ready",
      "alias",
      "group",
      "enableCookie",
      "disableCookie",
      "holdConsent",
      "revokeConsent",
      "grantConsent",
    ]
    ttq.setAndDefer = function (t: any, e: any) {
      t[e] = function () {
        t.push([e].concat(Array.prototype.slice.call(arguments, 0)))
      }
    }
    for (let i = 0; i < ttq.methods.length; i++) {
      ttq.setAndDefer(ttq, ttq.methods[i])
    }
    ttq.instance = function (t: any) {
      const e = ttq._i[t] || []
      for (let n = 0; n < ttq.methods.length; n++) {
        ttq.setAndDefer(e, ttq.methods[n])
      }
      return e
    }
    ttq.load = function (e: any, n: any) {
      const r = "https://analytics.tiktok.com/i18n/pixel/events.js"
      ttq._i = ttq._i || {}
      ttq._i[e] = []
      ttq._i[e]._u = r
      ttq._t = ttq._t || {}
      ttq._t[e] = +new Date()
      ttq._o = ttq._o || {}
      ttq._o[e] = n || {}
      const existingScript = document.getElementById("tiktok-pixel-script")
      if (!existingScript) {
        const a = document.createElement("script")
        a.id = "tiktok-pixel-script"
        a.type = "text/javascript"
        a.async = true
        a.src = r + "?sdkid=" + e + "&lib=ttq"
        document.head.appendChild(a)
      }
    }
  }

  try {
    window.ttq?.load?.(cleanId)
    window.ttq?.page?.()
  } catch {}
}

/**
 * Runtime update helper
 */
export const updateDynamicPixels = (config: {
  facebookPixelId?: string | null
  tiktokPixelId?: string | null
}) => {
  if (!isBrowser()) return
  if (config.facebookPixelId?.trim()) {
    initFacebookPixel(config.facebookPixelId.trim())
  }
  if (config.tiktokPixelId?.trim()) {
    initTikTokPixel(config.tiktokPixelId.trim())
  }
}

/**
 * Initialize from stored pixel
 */
export const initializeFromStoredAdPixels = () => {
  if (!isBrowser()) return
  const stored = getStoredPixelId()
  if (stored) {
    initFacebookPixel(stored)
  }
}

/**
 * Dispatch companion event to the backend CAPI endpoint (asynchronously)
 * Does NOT send any access token or sensitive credentials.
 */
const sendBackendCompanionEvent = async (params: {
  eventName: string
  eventId: string
  customData?: Record<string, any>
  userData?: { email?: string; phone?: string }
}) => {
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  try {
    const fbp = getFbpCookie()
    const fbc = getFbcValue()
    const eventSourceUrl = typeof window !== "undefined" ? window.location.href : undefined

    await fetch(`${API_CONFIG.apiUrl}/tracking/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pixelId,
        eventName: params.eventName,
        eventId: params.eventId,
        eventSourceUrl,
        fbp,
        fbc,
        customData: params.customData,
        userData: params.userData,
      }),
    })
  } catch {
    // Non-blocking silently
  }
}

/**
 * Track PageView with deduplication eventID
 */
export const trackPageView = (url?: string) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()

  if (window.fbq) {
    try {
      window.fbq("track", "PageView", {}, { eventID: eventId })
      logDebug("PageView", { eventId })
    } catch (err) {
      console.warn("Error tracking Meta PageView", err)
    }
  }

  sendBackendCompanionEvent({ eventName: "PageView", eventId })
}

/**
 * Track ViewContent with deduplication eventID
 */
export const trackViewContent = ({
  id,
  name,
  category,
  price,
  currency = DEFAULT_CURRENCY,
}: {
  id: string | number
  name: string
  category?: string
  price: number
  currency?: string
  adFacebookPixelId?: string
  adTikTokPixelId?: string
  [key: string]: any
}) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()
  const cleanId = String(id)
  const cleanPrice = Number(price) || 0

  const payload = {
    content_ids: [cleanId],
    content_name: name,
    content_category: category,
    content_type: "product",
    value: cleanPrice,
    currency,
  }

  if (window.fbq) {
    try {
      window.fbq("track", "ViewContent", payload, { eventID: eventId })
      logDebug("ViewContent", { id: cleanId, name, price: cleanPrice, eventId })
    } catch (err) {
      console.warn("Error tracking Meta ViewContent", err)
    }
  }

  sendBackendCompanionEvent({ eventName: "ViewContent", eventId, customData: payload })
}

/**
 * Track AddToCart with deduplication eventID
 */
export const trackAddToCart = ({
  id,
  name,
  category,
  price,
  quantity = 1,
  currency = DEFAULT_CURRENCY,
}: {
  id: string | number
  name: string
  category?: string
  price: number
  quantity?: number
  currency?: string
  adFacebookPixelId?: string
  adTikTokPixelId?: string
  [key: string]: any
}) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()
  const cleanId = String(id)
  const cleanPrice = Number(price) || 0
  const qty = Number(quantity) || 1
  const totalValue = cleanPrice * qty

  const payload = {
    content_ids: [cleanId],
    content_name: name,
    content_category: category,
    content_type: "product",
    value: totalValue,
    currency,
    contents: [
      {
        id: cleanId,
        quantity: qty,
        item_price: cleanPrice,
      },
    ],
  }

  if (window.fbq) {
    try {
      window.fbq("track", "AddToCart", payload, { eventID: eventId })
      logDebug("AddToCart", { id: cleanId, totalValue, eventId })
    } catch (err) {
      console.warn("Error tracking Meta AddToCart", err)
    }
  }

  sendBackendCompanionEvent({ eventName: "AddToCart", eventId, customData: payload })
}

/**
 * Track InitiateCheckout with deduplication eventID
 */
export const trackInitiateCheckout = ({
  items,
  total,
  currency = DEFAULT_CURRENCY,
}: {
  items: PixelItem[]
  total: number
  currency?: string
}) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()
  const contentIds = items.map((item) => String(item.id))
  const contents = items.map((item) => ({
    id: String(item.id),
    content_id: String(item.id),
    content_name: item.name,
    content_category: item.category,
    quantity: item.quantity || 1,
    item_price: item.price,
    price: item.price,
  }))

  const payload = {
    content_ids: contentIds,
    content_type: "product",
    num_items: items.length,
    value: total,
    currency,
    contents,
  }

  if (window.fbq) {
    try {
      window.fbq("track", "InitiateCheckout", payload, { eventID: eventId })
      logDebug("InitiateCheckout", { total, itemsCount: items.length, eventId })
    } catch (err) {
      console.warn("Error tracking Meta InitiateCheckout", err)
    }
  }

  sendBackendCompanionEvent({ eventName: "InitiateCheckout", eventId, customData: payload })
}

/**
 * Track Purchase with deduplication eventID (exact orderNumber matching CAPI)
 */
export const trackPurchase = ({
  orderId,
  items,
  total,
  currency = DEFAULT_CURRENCY,
}: {
  orderId: string | number
  items: PixelItem[]
  total: number
  currency?: string
}) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = String(orderId)
  const contentIds = items.map((item) => String(item.id))

  const payload = {
    content_ids: contentIds,
    content_type: "product",
    num_items: items.length,
    value: total,
    currency,
    order_id: eventId,
    contents: items.map((item) => ({
      id: String(item.id),
      quantity: item.quantity || 1,
      item_price: item.price,
    })),
  }

  if (window.fbq) {
    try {
      window.fbq("track", "Purchase", payload, { eventID: eventId })
      logDebug("Purchase", { orderId: eventId, total, itemsCount: items.length })
    } catch (err) {
      console.warn("Error tracking Meta Purchase", err)
    }
  }
}

/**
 * Track Search
 */
export const trackSearch = (query: string) => {
  if (!isBrowser() || !query?.trim()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()
  const cleanQuery = query.trim()

  if (window.fbq) {
    try {
      window.fbq("track", "Search", { search_string: cleanQuery }, { eventID: eventId })
      logDebug("Search", { query: cleanQuery })
    } catch (err) {
      console.warn("Error tracking Meta Search", err)
    }
  }

  sendBackendCompanionEvent({
    eventName: "Search",
    eventId,
    customData: { search_string: cleanQuery },
  })
}

/**
 * Track Contact / Lead
 */
export const trackContact = (params?: {
  name?: string
  email?: string
  phone?: string
  subject?: string
}) => {
  if (!isBrowser()) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()

  if (window.fbq) {
    try {
      window.fbq("track", "Contact", params, { eventID: eventId })
      window.fbq("track", "Lead", params, { eventID: eventId })
      logDebug("Contact/Lead", params)
    } catch (err) {
      console.warn("Error tracking Meta Contact", err)
    }
  }

  sendBackendCompanionEvent({
    eventName: "Contact",
    eventId,
    customData: params,
    userData: { email: params?.email, phone: params?.phone },
  })
}

/**
 * Track Custom Event
 */
export const trackCustomEvent = (eventName: string, data?: Record<string, any>) => {
  if (!isBrowser() || !eventName) return
  const pixelId = getStoredPixelId()
  if (!pixelId) return

  const eventId = generateEventId()

  if (window.fbq) {
    try {
      window.fbq("trackCustom", eventName, data, { eventID: eventId })
      logDebug(`Custom: ${eventName}`, data)
    } catch (err) {
      console.warn(`Error tracking Meta custom event ${eventName}`, err)
    }
  }
}

/**
 * Get current ad tracking parameters for order payload.
 * Returns only pixelId, fbclid, fbc, and fbp.
 * NEVER returns or touches any access token!
 */
export const getAdTrackingPayload = (): {
  pixelId?: string
  fbclid?: string
  fbc?: string
  fbp?: string
} => {
  if (!isBrowser()) return {}
  return {
    pixelId: getStoredPixelId() || undefined,
    fbclid: getStoredFbclid() || undefined,
    fbc: getFbcValue(),
    fbp: getFbpCookie(),
  }
}
