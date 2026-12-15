import { scrollToId } from './core'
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
    if (h.startsWith('ver-')) return ['ver', h.slice(4)]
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
  section: (id: string) => `#ver-${id}`,
}

/** Cuántas pantallas abrimos dentro de la página: permite "regresar" a la pantalla anterior. */
let depth = 0

export function navigate(href: string) {
  depth++
  window.location.hash = href.slice(1)
}

/** Regresa a la pantalla anterior (por ejemplo, del detalle de un servicio a la lista). */
export function backRoute() {
  if (depth > 0) {
    depth--
    window.history.back()
  } else closeRoute()
}

export function closeRoute() {
  depth = 0
  const base = window.location.pathname + window.location.search
  window.history.pushState(null, '', base)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** Lleva a una sección de la portada, cerrando antes cualquier pantalla abierta. */
export function goTo(id: string) {
  if (window.location.hash.length > 1) {
    closeRoute()
    setTimeout(() => scrollToId(id), 380)
  } else scrollToId(id)
}
