import { PIXEL_CONFIG } from "./config"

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
    __DYNAMIC_PIXELS__?: {
      facebookPixelIds?: string[]
      tiktokPixelIds?: string[]
    }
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

const AD_PIXELS_STORAGE_KEY = "_amrane_ad_pixels_"
const AD_CLICKS_STORAGE_KEY = "_amrane_ad_clicks_"

// Sets of active pixel IDs at runtime (supports ANY number of ads / pixels concurrently)
const activeFacebookPixelIds = new Set<string>()
const activeTikTokPixelIds = new Set<string>()

// In-memory click tracking cache
let cachedAdClicks: AdClickData = {}

// Queues for events triggered before pixels are dynamically initialized
type QueuedEvent = {
  type: string
  payload?: any
}
const metaEventQueue: QueuedEvent[] = []
const tiktokEventQueue: QueuedEvent[] = []

const logDebug = (platform: "Meta" | "TikTok", event: string, data?: any) => {
  if (process.env.NODE_ENV === "development") {
    console.log(`🎯 [${platform} Pixel] ${event}`, data ?? "")
  }
}

/**
 * Retrieve stored ad pixel IDs from sessionStorage
 */
export const getStoredAdPixels = (): { facebookPixelIds: string[]; tiktokPixelIds: string[] } => {
  if (!isBrowser()) return { facebookPixelIds: [], tiktokPixelIds: [] }

  try {
    const raw = sessionStorage.getItem(AD_PIXELS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        facebookPixelIds: Array.isArray(parsed.facebookPixelIds) ? parsed.facebookPixelIds : [],
        tiktokPixelIds: Array.isArray(parsed.tiktokPixelIds) ? parsed.tiktokPixelIds : [],
      }
    }
  } catch (err) {
    // Ignore storage parse error
  }

  return { facebookPixelIds: [], tiktokPixelIds: [] }
}

/**
 * Save ad pixel IDs to sessionStorage to persist across product pages, cart, and checkout
 */
const saveStoredAdPixels = () => {
  if (!isBrowser()) return
  try {
    sessionStorage.setItem(
      AD_PIXELS_STORAGE_KEY,
      JSON.stringify({
        facebookPixelIds: Array.from(activeFacebookPixelIds),
        tiktokPixelIds: Array.from(activeTikTokPixelIds),
      })
    )
  } catch (err) {
    // Storage quota or private browsing error
  }
}

/**
 * Retrieve stored ad click IDs (fbclid, ttclid)
 */
export const getStoredAdClicks = (): AdClickData => {
  if (!isBrowser()) return cachedAdClicks

  try {
    const raw = sessionStorage.getItem(AD_CLICKS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      cachedAdClicks = { ...cachedAdClicks, ...parsed }
    }
  } catch (err) {
    // Ignore
  }

  return cachedAdClicks
}

/**
 * Save ad click IDs to sessionStorage
 */
const saveStoredAdClicks = (data: AdClickData) => {
  if (!isBrowser()) return
  cachedAdClicks = { ...cachedAdClicks, ...data }
  try {
    sessionStorage.setItem(AD_CLICKS_STORAGE_KEY, JSON.stringify(cachedAdClicks))
  } catch (err) {
    // Ignore
  }
}

/**
 * Automatically captures ad parameters from URL query strings (e.g. any ad campaign)
 * Supports:
 * - Facebook pixel: fb_pixel, fbpixel, pixel_fb, meta_pixel, fb_pixel_id, pixel
 * - TikTok pixel: tt_pixel, ttpixel, pixel_tt, tiktok_pixel, tt_pixel_id
 * - Click IDs: fbclid (Meta ad click), ttclid (TikTok ad click)
 * - UTM tags: utm_source, utm_campaign, utm_medium, utm_content
 */
export const captureAdParameters = (urlOrParams?: string | URLSearchParams): {
  facebookPixelId?: string
  tiktokPixelId?: string
  clicks: AdClickData
} => {
  if (!isBrowser()) return { clicks: {} }

  let params: URLSearchParams
  if (typeof urlOrParams === "string") {
    const query = urlOrParams.includes("?") ? urlOrParams.split("?")[1] : urlOrParams
    params = new URLSearchParams(query)
  } else if (urlOrParams instanceof URLSearchParams) {
    params = urlOrParams
  } else {
    params = new URLSearchParams(window.location.search)
  }

  // Detect Facebook Pixel ID from any ad parameter variation
  const fbPixel =
    params.get("fb_pixel") ||
    params.get("fbpixel") ||
    params.get("pixel_fb") ||
    params.get("meta_pixel") ||
    params.get("fb_pixel_id") ||
    params.get("pixel")

  // Detect TikTok Pixel ID from any ad parameter variation
  const ttPixel =
    params.get("tt_pixel") ||
    params.get("ttpixel") ||
    params.get("pixel_tt") ||
    params.get("tiktok_pixel") ||
    params.get("tt_pixel_id")

  // Detect Click IDs and UTM tags from incoming ad traffic
  const fbclid = params.get("fbclid") || undefined
  const ttclid = params.get("ttclid") || undefined
  const utmSource = params.get("utm_source") || undefined
  const utmCampaign = params.get("utm_campaign") || undefined
  const utmMedium = params.get("utm_medium") || undefined
  const utmContent = params.get("utm_content") || undefined

  const clickData: AdClickData = {}
  if (fbclid) clickData.fbclid = fbclid
  if (ttclid) clickData.ttclid = ttclid
  if (utmSource) clickData.utmSource = utmSource
  if (utmCampaign) clickData.utmCampaign = utmCampaign
  if (utmMedium) clickData.utmMedium = utmMedium
  if (utmContent) clickData.utmContent = utmContent

  if (Object.keys(clickData).length > 0) {
    saveStoredAdClicks(clickData)
    logDebug("Meta", "Ad Click Detected (Attribution)", clickData)
  }

  if (fbPixel?.trim()) {
    initFacebookPixel(fbPixel.trim())
  }
  if (ttPixel?.trim()) {
    initTikTokPixel(ttPixel.trim())
  }

  return {
    facebookPixelId: fbPixel || undefined,
    tiktokPixelId: ttPixel || undefined,
    clicks: getStoredAdClicks(),
  }
}

/**
 * Initialize Meta Pixel dynamically with a given Pixel ID
 * Supports multiple pixel IDs simultaneously!
 */
export const initFacebookPixel = (pixelId: string) => {
  if (!isBrowser() || !pixelId?.trim()) return

  const cleanId = pixelId.trim()
  const alreadyActive = activeFacebookPixelIds.has(cleanId)
  activeFacebookPixelIds.add(cleanId)
  saveStoredAdPixels()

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

    // Inject external fbevents.js script
    const existingScript = document.getElementById("fb-pixel-script")
    if (!existingScript) {
      const script = document.createElement("script")
      script.id = "fb-pixel-script"
      script.async = true
      script.src = "https://connect.facebook.net/en_US/fbevents.js"
      document.head.appendChild(script)
    }
  }

  if (!alreadyActive) {
    try {
      window.fbq?.("init", cleanId)
      window.fbq?.("track", "PageView")
      logDebug("Meta", `Active Pixel Registered for Ads: ${cleanId}`)

      // Flush any queued Meta events
      while (metaEventQueue.length > 0) {
        const queued = metaEventQueue.shift()
        if (queued) {
          if (queued.type === "PageView") {
            window.fbq?.("track", "PageView")
          } else if (queued.type === "trackCustom") {
            window.fbq?.("trackCustom", queued.payload?.name, queued.payload?.data)
          } else {
            window.fbq?.("track", queued.type, queued.payload)
          }
        }
      }
    } catch (err) {
      console.warn("Failed to initialize Meta Pixel dynamically", err)
    }
  }
}

/**
 * Initialize TikTok Pixel dynamically with a given Pixel ID
 * Supports multiple pixel IDs simultaneously!
 */
export const initTikTokPixel = (pixelId: string) => {
  if (!isBrowser() || !pixelId?.trim()) return

  const cleanId = pixelId.trim()
  const alreadyActive = activeTikTokPixelIds.has(cleanId)
  activeTikTokPixelIds.add(cleanId)
  saveStoredAdPixels()

  // Set up TikTok Pixel stub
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

  if (!alreadyActive) {
    try {
      window.ttq?.load(cleanId)
      window.ttq?.page()
      logDebug("TikTok", `Active Pixel Registered for Ads: ${cleanId}`)

      // Flush any queued TikTok events
      while (tiktokEventQueue.length > 0) {
        const queued = tiktokEventQueue.shift()
        if (queued) {
          if (queued.type === "page") {
            window.ttq?.page()
          } else {
            window.ttq?.track(queued.type, queued.payload)
          }
        }
      }
    } catch (err) {
      console.warn("Failed to initialize TikTok Pixel dynamically", err)
    }
  }
}

/**
 * Configure or update pixel IDs dynamically at runtime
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

  window.__DYNAMIC_PIXELS__ = {
    facebookPixelIds: Array.from(activeFacebookPixelIds),
    tiktokPixelIds: Array.from(activeTikTokPixelIds),
  }
}

export const getActivePixelIds = () => {
  return {
    facebookPixelIds: Array.from(activeFacebookPixelIds),
    tiktokPixelIds: Array.from(activeTikTokPixelIds),
    clicks: getStoredAdClicks(),
  }
}

/**
 * Initialize all stored ad pixels from session on mount
 */
export const initializeFromStoredAdPixels = () => {
  if (!isBrowser()) return
  const stored = getStoredAdPixels()
  stored.facebookPixelIds.forEach((id) => initFacebookPixel(id))
  stored.tiktokPixelIds.forEach((id) => initTikTokPixel(id))
}

/**
 * Track PageView for Meta and TikTok
 */
export const trackPageView = (url?: string) => {
  if (!isBrowser()) return

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "PageView")
      logDebug("Meta", "PageView", { url, activePixels: Array.from(activeFacebookPixelIds) })
    } catch (err) {
      console.warn("Error tracking Meta PageView", err)
    }
  } else {
    metaEventQueue.push({ type: "PageView", payload: { url } })
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.page()
      logDebug("TikTok", "Pageview", { url, activePixels: Array.from(activeTikTokPixelIds) })
    } catch (err) {
      console.warn("Error tracking TikTok Pageview", err)
    }
  } else {
    tiktokEventQueue.push({ type: "page", payload: { url } })
  }
}

/**
 * Track ViewContent (Product or Pack details view)
 */
export const trackViewContent = ({
  id,
  name,
  category,
  price,
  currency = DEFAULT_CURRENCY,
  adFacebookPixelId,
  adTiktokPixelId,
}: {
  id: string | number
  name: string
  category?: string
  price: number
  currency?: string
  adFacebookPixelId?: string
  adTiktokPixelId?: string
}) => {
  if (!isBrowser()) return

  // If the product has a specific ad pixel, activate it immediately
  if (adFacebookPixelId?.trim()) initFacebookPixel(adFacebookPixelId.trim())
  if (adTiktokPixelId?.trim()) initTikTokPixel(adTiktokPixelId.trim())

  const cleanId = String(id)
  const cleanPrice = Number(price) || 0
  const clicks = getStoredAdClicks()

  const metaPayload = {
    content_ids: [cleanId],
    content_name: name,
    content_category: category,
    content_type: "product",
    value: cleanPrice,
    currency,
    ...(clicks.fbclid ? { fbclid: clicks.fbclid } : {}),
  }

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "ViewContent", metaPayload)
      logDebug("Meta", "ViewContent", { id: cleanId, name, price: cleanPrice })
    } catch (err) {
      console.warn("Error tracking Meta ViewContent", err)
    }
  } else {
    metaEventQueue.push({ type: "ViewContent", payload: metaPayload })
  }

  const tiktokPayload = {
    content_id: cleanId,
    content_type: "product",
    content_name: name,
    content_category: category,
    price: cleanPrice,
    value: cleanPrice,
    currency,
    ...(clicks.ttclid ? { ttclid: clicks.ttclid } : {}),
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("ViewContent", tiktokPayload)
      logDebug("TikTok", "ViewContent", { id: cleanId, name, price: cleanPrice })
    } catch (err) {
      console.warn("Error tracking TikTok ViewContent", err)
    }
  } else {
    tiktokEventQueue.push({ type: "ViewContent", payload: tiktokPayload })
  }
}

/**
 * Track AddToCart
 */
export const trackAddToCart = ({
  id,
  name,
  category,
  price,
  quantity = 1,
  currency = DEFAULT_CURRENCY,
  adFacebookPixelId,
  adTiktokPixelId,
}: {
  id: string | number
  name: string
  category?: string
  price: number
  quantity?: number
  currency?: string
  adFacebookPixelId?: string
  adTiktokPixelId?: string
}) => {
  if (!isBrowser()) return

  if (adFacebookPixelId?.trim()) initFacebookPixel(adFacebookPixelId.trim())
  if (adTiktokPixelId?.trim()) initTikTokPixel(adTiktokPixelId.trim())

  const cleanId = String(id)
  const cleanPrice = Number(price) || 0
  const qty = Number(quantity) || 1
  const totalValue = cleanPrice * qty
  const clicks = getStoredAdClicks()

  const metaPayload = {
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
    ...(clicks.fbclid ? { fbclid: clicks.fbclid } : {}),
  }

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "AddToCart", metaPayload)
      logDebug("Meta", "AddToCart", { id: cleanId, name, totalValue, qty })
    } catch (err) {
      console.warn("Error tracking Meta AddToCart", err)
    }
  } else {
    metaEventQueue.push({ type: "AddToCart", payload: metaPayload })
  }

  const tiktokPayload = {
    content_id: cleanId,
    content_type: "product",
    content_name: name,
    content_category: category,
    price: cleanPrice,
    quantity: qty,
    value: totalValue,
    currency,
    ...(clicks.ttclid ? { ttclid: clicks.ttclid } : {}),
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("AddToCart", tiktokPayload)
      logDebug("TikTok", "AddToCart", { id: cleanId, name, totalValue, qty })
    } catch (err) {
      console.warn("Error tracking TikTok AddToCart", err)
    }
  } else {
    tiktokEventQueue.push({ type: "AddToCart", payload: tiktokPayload })
  }
}

/**
 * Track InitiateCheckout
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

  const clicks = getStoredAdClicks()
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

  const metaPayload = {
    content_ids: contentIds,
    content_type: "product",
    num_items: items.length,
    value: total,
    currency,
    contents: contents.map((c) => ({
      id: c.id,
      quantity: c.quantity,
      item_price: c.item_price,
    })),
    ...(clicks.fbclid ? { fbclid: clicks.fbclid } : {}),
  }

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "InitiateCheckout", metaPayload)
      logDebug("Meta", "InitiateCheckout", { total, itemsCount: items.length })
    } catch (err) {
      console.warn("Error tracking Meta InitiateCheckout", err)
    }
  } else {
    metaEventQueue.push({ type: "InitiateCheckout", payload: metaPayload })
  }

  const tiktokPayload = {
    contents: contents.map((c) => ({
      content_id: c.id,
      content_type: "product",
      content_name: c.content_name,
      quantity: c.quantity,
      price: c.price,
    })),
    value: total,
    currency,
    ...(clicks.ttclid ? { ttclid: clicks.ttclid } : {}),
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("InitiateCheckout", tiktokPayload)
      logDebug("TikTok", "InitiateCheckout", { total, itemsCount: items.length })
    } catch (err) {
      console.warn("Error tracking TikTok InitiateCheckout", err)
    }
  } else {
    tiktokEventQueue.push({ type: "InitiateCheckout", payload: tiktokPayload })
  }
}

/**
 * Track Purchase (Meta: Purchase, TikTok: CompletePayment)
 */
export const trackPurchase = ({
  orderId,
  items,
  total,
  currency = DEFAULT_CURRENCY,
}: {
  orderId?: string | number
  items: PixelItem[]
  total: number
  currency?: string
}) => {
  if (!isBrowser()) return

  const clicks = getStoredAdClicks()
  const contentIds = items.map((item) => String(item.id))
  const cleanOrderId = orderId ? String(orderId) : undefined

  const metaPayload = {
    content_ids: contentIds,
    content_type: "product",
    num_items: items.length,
    value: total,
    currency,
    order_id: cleanOrderId,
    contents: items.map((item) => ({
      id: String(item.id),
      quantity: item.quantity || 1,
      item_price: item.price,
    })),
    ...(clicks.fbclid ? { fbclid: clicks.fbclid } : {}),
  }

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "Purchase", metaPayload)
      logDebug("Meta", "Purchase", { orderId: cleanOrderId, total, itemsCount: items.length })
    } catch (err) {
      console.warn("Error tracking Meta Purchase", err)
    }
  } else {
    metaEventQueue.push({ type: "Purchase", payload: metaPayload })
  }

  const tiktokPayload = {
    contents: items.map((item) => ({
      content_id: String(item.id),
      content_type: "product",
      content_name: item.name,
      quantity: item.quantity || 1,
      price: item.price,
    })),
    value: total,
    currency,
    order_id: cleanOrderId,
    ...(clicks.ttclid ? { ttclid: clicks.ttclid } : {}),
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("CompletePayment", tiktokPayload)
      logDebug("TikTok", "CompletePayment", { orderId: cleanOrderId, total, itemsCount: items.length })
    } catch (err) {
      console.warn("Error tracking TikTok CompletePayment", err)
    }
  } else {
    tiktokEventQueue.push({ type: "CompletePayment", payload: tiktokPayload })
  }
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

  const clicks = getStoredAdClicks()

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "Contact")
      window.fbq("track", "Lead", clicks.fbclid ? { fbclid: clicks.fbclid } : undefined)
      logDebug("Meta", "Contact/Lead", params)
    } catch (err) {
      console.warn("Error tracking Meta Contact", err)
    }
  } else {
    metaEventQueue.push({ type: "Contact", payload: params })
    metaEventQueue.push({ type: "Lead", payload: params })
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("Contact", clicks.ttclid ? { ttclid: clicks.ttclid } : undefined)
      logDebug("TikTok", "Contact", params)
    } catch (err) {
      console.warn("Error tracking TikTok Contact", err)
    }
  } else {
    tiktokEventQueue.push({ type: "Contact", payload: params })
  }
}

/**
 * Track Search
 */
export const trackSearch = (query: string) => {
  if (!isBrowser() || !query?.trim()) return

  const cleanQuery = query.trim()

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("track", "Search", { search_string: cleanQuery })
      logDebug("Meta", "Search", { query: cleanQuery })
    } catch (err) {
      console.warn("Error tracking Meta Search", err)
    }
  } else {
    metaEventQueue.push({ type: "Search", payload: { search_string: cleanQuery } })
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track("Search", { query: cleanQuery })
      logDebug("TikTok", "Search", { query: cleanQuery })
    } catch (err) {
      console.warn("Error tracking TikTok Search", err)
    }
  } else {
    tiktokEventQueue.push({ type: "Search", payload: { query: cleanQuery } })
  }
}

/**
 * Track generic Custom Event
 */
export const trackCustomEvent = (eventName: string, data?: Record<string, any>) => {
  if (!isBrowser() || !eventName) return

  if (activeFacebookPixelIds.size > 0 && window.fbq) {
    try {
      window.fbq("trackCustom", eventName, data)
      logDebug("Meta", `Custom: ${eventName}`, data)
    } catch (err) {
      console.warn(`Error tracking Meta custom event ${eventName}`, err)
    }
  } else {
    metaEventQueue.push({ type: "trackCustom", payload: { name: eventName, data } })
  }

  if (activeTikTokPixelIds.size > 0 && window.ttq) {
    try {
      window.ttq.track(eventName, data)
      logDebug("TikTok", `Custom: ${eventName}`, data)
    } catch (err) {
      console.warn(`Error tracking TikTok custom event ${eventName}`, err)
    }
  } else {
    tiktokEventQueue.push({ type: eventName, payload: data })
  }
}
