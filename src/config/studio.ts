/** Design Studio: vehículos, colores y acabados disponibles. */

export interface StudioVehicle {
  id: string
  label: string
  available: boolean
  base?: string
  mask?: string
  model?: string
}

export const vehicles: StudioVehicle[] = [
  { id: 'deportivo', label: 'Deportivo', available: true, base: 'img/cfg/deportivo.webp', mask: 'img/cfg/deportivo-mask.png', model: 'BMW M4' },
  { id: 'sedan', label: 'Sedán', available: true, base: 'img/cfg/sedan.webp', mask: 'img/cfg/sedan-mask.png', model: 'BMW Serie 3' },
  { id: 'suv', label: 'SUV', available: false },
  { id: 'pickup', label: 'Pick-up', available: true, base: 'img/cfg/pickup.webp', mask: 'img/cfg/pickup-mask.png', model: 'Ford Lobo' },
  { id: 'hatchback', label: 'Hatchback', available: false },
]

export interface StudioColor {
  id: string
  label: string
  hex: string
}

export const colors: StudioColor[] = [
  { id: 'negro', label: 'Negro', hex: '#0d0d0f' },
  { id: 'blanco-perla', label: 'Blanco perla', hex: '#ece9e2' },
  { id: 'gris-nardo', label: 'Gris Nardo', hex: '#878b8d' },
  { id: 'azul-electrico', label: 'Azul eléctrico', hex: '#1f57f5' },
  { id: 'verde-militar', label: 'Verde militar', hex: '#4a5426' },
  { id: 'rojo-deportivo', label: 'Rojo deportivo', hex: '#c0121e' },
  { id: 'amarillo-racing', label: 'Amarillo racing', hex: '#ffc400' },
  { id: 'morado', label: 'Morado', hex: '#5a2a8c' },
  { id: 'naranja', label: 'Naranja', hex: '#ff6410' },
  { id: 'plata', label: 'Plata', hex: '#b9bdc3' },
]

export type FinishId = 'mate' | 'satinado' | 'brillante' | 'metalico' | 'cromado' | 'tornasol'

export interface StudioFinish {
  id: FinishId
  label: string
  /** Muestra visual de textura (CSS). */
  swatch: string
}

export const finishes: StudioFinish[] = [
  { id: 'mate', label: 'Mate', swatch: 'linear-gradient(160deg,#3a3a3a,#2c2c2c)' },
  { id: 'satinado', label: 'Satinado', swatch: 'linear-gradient(160deg,#4a4a4a 0%,#2b2b2b 55%,#3d3d3d 100%)' },
  { id: 'brillante', label: 'Brillante', swatch: 'linear-gradient(160deg,#6a6a6a 0%,#1d1d1d 45%,#555 50%,#1d1d1d 60%)' },
  { id: 'metalico', label: 'Metálico', swatch: 'radial-gradient(circle at 30% 30%,#9a9a9a 0 1px,transparent 1.5px) 0 0/5px 5px,linear-gradient(160deg,#666,#2a2a2a)' },
  { id: 'cromado', label: 'Cromado', swatch: 'linear-gradient(160deg,#f2f2f2 0%,#6d6d6d 35%,#e6e6e6 55%,#3a3a3a 80%,#cfcfcf 100%)' },
  { id: 'tornasol', label: 'Tornasol', swatch: 'linear-gradient(135deg,#3b2a6d,#1f6f86 40%,#6d2a5c 75%,#2d5d2a)' },
]
