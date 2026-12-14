import { useEffect, useState } from 'react'

/**
 * Rutas por hash simples (compatibles con enlaces compartidos):
 * #servicio-ppf, #proyecto-<id>, #aviso-de-privacidad.
 * Los anclajes de sección (#servicios) se manejan con scroll y no son rutas.
 */
export function useHashRoute() {
  const read = () => {
    const h = decodeURIComponent(window.location.hash.slice(1))
    if (h.startsWith('servicio-')) return ['servicios', h.slice(9)]
    if (h.startsWith('proyecto-')) return ['proyectos', h.slice(9)]
    if (h === 'aviso-de-privacidad') return ['aviso-de-privacidad']
    return []
  }
  const [route, setRoute] = useState<string[]>(read)
  useEffect(() => {
    const on = () => setRoute(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const routeHref = {
  service: (id: string) => `#servicio-${id}`,
  project: (id: string) => `#proyecto-${id}`,
  privacy: '#aviso-de-privacidad',
}

export function navigate(href: string) {
  window.location.hash = href.slice(1)
}

export function closeRoute() {
  const base = window.location.pathname + window.location.search
  window.history.pushState(null, '', base)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
