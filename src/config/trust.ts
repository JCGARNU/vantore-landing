/**
 * Confianza y reputación. Solo información verificada.
 * Un arreglo vacío oculta su bloque automáticamente.
 */

export interface Review {
  author: string
  rating: number
  text: string
  date: string
  source: 'Google'
}

export const googleReviews: Review[] = []
export const googleReviewsUrl: string | null = null

export const testimonials: { author: string; vehicle: string; text: string }[] = []
export const certifications: { name: string; logo?: string }[] = []
/** Marcas de película y vinil que usa Vantore. Pendiente de confirmar. */
export const materialBrands: { name: string; logo?: string }[] = []
export const deliveryPhotos: { src: string; alt: string }[] = []

/** Comparadores antes/después. Solo fotos reales; `demo` marca un ejemplo ilustrativo. */
export interface BeforeAfterItem {
  category: 'correccion' | 'color' | 'interior' | 'polarizado'
  label: string
  before?: string
  after?: string
  demo?: 'studio-recolor'
}

export const beforeAfter: BeforeAfterItem[] = [
  { category: 'correccion', label: 'Corrección de pintura' },
  { category: 'color', label: 'Cambio de color', demo: 'studio-recolor' },
  { category: 'interior', label: 'Detailing interior' },
  { category: 'polarizado', label: 'Polarizado' },
]
