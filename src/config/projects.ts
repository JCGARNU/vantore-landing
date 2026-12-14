import type { ServiceId } from './services'

export interface ProjectImage {
  src: string
  srcSet?: string
  alt: string
  w: number
  h: number
  /** true cuando el fondo fue reemplazado digitalmente (el auto es real). */
  editedBackground?: boolean
}

export interface Project {
  id: string
  brand: string
  model: string
  year: number | null
  service: ServiceId
  serviceLabel: string
  material: string | null
  finish: string | null
  duration: string | null
  images: ProjectImage[]
  video: string | null
  /** Proporción de la portada en la galería editorial. */
  cover: 'wide' | 'tall' | 'square'
}

const im = (base: string, widths: number[], w: number, h: number, alt: string, editedBackground = false): ProjectImage => ({
  src: `img/proj/${base}-${widths[0]}.webp`,
  srcSet: widths.length > 1 ? widths.map((x) => `img/proj/${base}-${x}.webp ${x}w`).join(', ') : undefined,
  alt,
  w,
  h,
  editedBackground,
})

/**
 * Proyectos reales trabajados por Vantore (fotos del taller).
 * Los campos en null se ocultan. Completar año, material, acabado y tiempo con Vantore.
 */
export const projects: Project[] = [
  {
    id: 'range-rover-velar',
    brand: 'Range Rover',
    model: 'Velar',
    year: null,
    service: 'wrap',
    serviceLabel: 'Wrap',
    material: null,
    finish: null,
    duration: null,
    cover: 'wide',
    video: null,
    images: [
      im('velar-1', [1600, 800], 1600, 1000, 'Range Rover Velar de perfil en estudio', true),
      im('velar-2', [960], 960, 1280, 'Frente del Range Rover Velar'),
      im('velar-3', [960], 960, 1280, 'Detalle trasero del Range Rover Velar'),
      im('velar-4', [576], 576, 1024, 'Rin y costado del Range Rover Velar'),
    ],
  },
  {
    id: 'jaguar-f-type',
    brand: 'Jaguar',
    model: 'F-Type',
    year: null,
    service: 'wrap',
    serviceLabel: 'Full wrap',
    material: null,
    finish: 'Negro satinado',
    duration: null,
    cover: 'square',
    video: null,
    images: [im('jaguar-1', [1179, 640], 1179, 1159, 'Jaguar F-Type con wrap negro satinado en el estudio de Vantore')],
  },
  {
    id: 'ferrari-ppf',
    brand: 'Ferrari',
    model: '',
    year: null,
    service: 'ppf',
    serviceLabel: 'PPF',
    material: null,
    finish: null,
    duration: null,
    cover: 'square',
    video: 'video/ferrari-ppf.mp4',
    images: [
      im('ferrari-3', [1200, 640], 1200, 1100, 'Ferrari rojo afuera del taller'),
      im('ferrari-1', [576], 576, 1024, 'Instalación de PPF sobre el cofre de un Ferrari rojo'),
      im('ferrari-2', [576], 576, 1024, 'Especialista de Vantore asentando la película PPF'),
    ],
  },
  {
    id: 'bmw-m4',
    brand: 'BMW',
    model: 'M4 Convertible',
    year: null,
    service: 'wrap',
    serviceLabel: 'Color wrap',
    material: null,
    finish: 'Azul brillante',
    duration: null,
    cover: 'wide',
    video: null,
    images: [
      im('m4-1', [1600, 800], 1600, 1000, 'BMW M4 con wrap azul en estudio', true),
      im('m4-2', [1200, 640], 1200, 1600, 'BMW M4 azul en el taller'),
    ],
  },
  {
    id: 'corvette-c8',
    brand: 'Chevrolet',
    model: 'Corvette',
    year: null,
    service: 'detailing',
    serviceLabel: 'Detailing',
    material: null,
    finish: null,
    duration: null,
    cover: 'wide',
    video: null,
    images: [
      im('corvette-1', [1600, 800], 1600, 1000, 'Corvette amarillo de frente en estudio', true),
      im('corvette-2', [1200, 640], 1200, 1600, 'Corvette amarillo afuera del taller'),
    ],
  },
  {
    id: 'mercedes-gle',
    brand: 'Mercedes-Benz',
    model: 'GLE Coupé',
    year: null,
    service: 'ppf',
    serviceLabel: 'PPF + detailing',
    material: null,
    finish: null,
    duration: null,
    cover: 'square',
    video: null,
    images: [im('mercedes-1', [1080, 640], 1080, 850, 'Mercedes-Benz blanco con PPF y detailing')],
  },
  {
    id: 'tesla-model-y',
    brand: 'Tesla',
    model: 'Model Y',
    year: null,
    service: 'wrap',
    serviceLabel: 'Color wrap',
    material: null,
    finish: 'Rojo',
    duration: null,
    cover: 'wide',
    video: null,
    images: [im('tesla-1', [1080, 640], 1080, 740, 'Tesla Model Y con wrap rojo')],
  },
  {
    id: 'range-rover-sport',
    brand: 'Range Rover',
    model: 'Sport',
    year: null,
    service: 'ppf',
    serviceLabel: 'PPF + detailing',
    material: null,
    finish: null,
    duration: null,
    cover: 'square',
    video: null,
    images: [im('rrsport-1', [1080, 640], 1080, 810, 'Range Rover Sport blanco con PPF y detailing')],
  },
  {
    id: 'bmw-serie-3',
    brand: 'BMW',
    model: 'Serie 3',
    year: null,
    service: 'wrap',
    serviceLabel: 'Color wrap',
    material: null,
    finish: 'Azul',
    duration: null,
    cover: 'wide',
    video: null,
    images: [im('bmw3-1', [1080, 640], 1080, 740, 'BMW Serie 3 con wrap azul')],
  },
  {
    id: 'chevrolet-camaro',
    brand: 'Chevrolet',
    model: 'Camaro',
    year: null,
    service: 'wrap',
    serviceLabel: 'Color wrap',
    material: null,
    finish: 'Naranja',
    duration: null,
    cover: 'square',
    video: null,
    images: [im('camaro-1', [1080, 640], 1080, 800, 'Chevrolet Camaro con wrap naranja en el taller')],
  },
  {
    id: 'ford-lobo',
    brand: 'Ford',
    model: 'Lobo',
    year: null,
    service: 'wrap',
    serviceLabel: 'Color wrap',
    material: null,
    finish: 'Blanco',
    duration: null,
    cover: 'wide',
    video: null,
    images: [im('lobo-1', [1080, 640], 1080, 740, 'Ford Lobo con wrap blanco')],
  },
  {
    id: 'jeep-wrangler',
    brand: 'Jeep',
    model: 'Wrangler',
    year: null,
    service: 'wrap',
    serviceLabel: 'Wrap',
    material: null,
    finish: null,
    duration: null,
    cover: 'wide',
    video: null,
    images: [im('wrangler-1', [1080, 640], 1080, 730, 'Jeep Wrangler con wrap')],
  },
]

export const projectById = (id: string | undefined) => projects.find((p) => p.id === id)
export const projectTitle = (p: Project) => [p.brand, p.model].filter(Boolean).join(' ')
