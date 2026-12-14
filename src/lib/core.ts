import { tracking, VANTORE_WHATSAPP } from '../config/site'

/* ---------- Almacenamiento seguro ---------- */
export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = sessionStorage.getItem(key)
      return v ? (JSON.parse(v) as T) : fallback
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* sin almacenamiento disponible */
    }
  },
}

/* ---------- UTM ---------- */
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']

export function captureUtm() {
  try {
    const params = new URLSearchParams(window.location.search)
    const found: Record<string, string> = {}
    UTM_KEYS.forEach((k) => {
      const v = params.get(k)
      if (v) found[k] = v
    })
    if (Object.keys(found).length) storage.set('vantore_utm', found)
  } catch {
    /* noop */
  }
}

export const getUtm = (): Record<string, string> => storage.get('vantore_utm', {})

/* ---------- Medición ---------- */
export type EventName =
  | 'view_service'
  | 'select_service'
  | 'start_configurator'
  | 'select_color'
  | 'select_finish'
  | 'select_ppf_package'
  | 'view_project'
  | 'start_quote'
  | 'complete_quote'
  | 'click_whatsapp'
  | 'click_directions'
  | 'click_instagram'

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

export const trackingEnabled = () =>
  Boolean(tracking.gtmId || tracking.ga4Id || tracking.metaPixelId) && storage.get('vantore_consent', false)

/**
 * Registra un evento sin datos personales. Mientras no exista configuración
 * ni consentimiento, no se envía nada a terceros.
 */
export function track(event: EventName, params: Record<string, string | number | boolean | undefined> = {}) {
  const payload = { event, ...params, ...getUtm() }
  if (trackingEnabled()) {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push(payload)
  } else if (import.meta.env.DEV) {
    console.debug('[track]', payload)
  }
}

/* ---------- WhatsApp ---------- */
export function waLink(message: string) {
  return `https://wa.me/${VANTORE_WHATSAPP}?text=${encodeURIComponent(message)}`
}

export function openWhatsApp(message: string, source: string) {
  track('click_whatsapp', { source })
  window.open(waLink(message), '_blank', 'noopener')
}

/* ---------- Utilidades ---------- */
export const prefersReducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
}
