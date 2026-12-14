/**
 * Simulador PPF: zonas y paquetes. Las coberturas son preliminares y configurables;
 * deben validarse con Vantore. No incluye precios ni especificaciones técnicas.
 */

export type ZoneId =
  | 'frontBumper'
  | 'headlights'
  | 'hoodFront'
  | 'hoodRear'
  | 'fenders'
  | 'mirrors'
  | 'pillars'
  | 'roof'
  | 'doors'
  | 'quarters'
  | 'trunk'
  | 'rearBumper'

export const zoneLabels: Record<ZoneId, string> = {
  frontBumper: 'Defensa delantera',
  headlights: 'Faros',
  hoodFront: 'Cofre (franja frontal)',
  hoodRear: 'Cofre completo',
  fenders: 'Salpicaderas delanteras',
  mirrors: 'Espejos',
  pillars: 'Postes y orilla de toldo',
  roof: 'Toldo',
  doors: 'Puertas y estribos',
  quarters: 'Costados traseros',
  trunk: 'Cajuela',
  rearBumper: 'Defensa trasera',
}

export const allZones = Object.keys(zoneLabels) as ZoneId[]

export type PackageId = 'essential' | 'fullFront' | 'fullBody' | 'custom'

export interface PpfPackage {
  id: PackageId
  label: string
  description: string
  benefits: string[]
  zones: ZoneId[]
}

export const packages: PpfPackage[] = [
  {
    id: 'essential',
    label: 'Protección Essential',
    description: 'Lo básico para las zonas que más golpes reciben en ciudad.',
    benefits: ['Protege el frente contra piedras', 'Cuida espejos y faros', 'Buena entrada al PPF'],
    zones: ['frontBumper', 'headlights', 'hoodFront', 'mirrors'],
  },
  {
    id: 'fullFront',
    label: 'Full Front',
    description: 'Todo el frente cubierto, sin líneas visibles a media pieza en el cofre.',
    benefits: ['Ideal para carretera', 'Cofre y salpicaderas completos', 'Frente uniforme'],
    zones: ['frontBumper', 'headlights', 'hoodFront', 'hoodRear', 'fenders', 'mirrors', 'pillars'],
  },
  {
    id: 'fullBody',
    label: 'Full Body',
    description: 'Protección de toda la pintura exterior del auto.',
    benefits: ['Máxima protección', 'Conserva el valor de reventa', 'Toda la carrocería cubierta'],
    zones: [...(Object.keys(zoneLabels) as ZoneId[])],
  },
  {
    id: 'custom',
    label: 'Protección personalizada',
    description: 'Elige pieza por pieza qué quieres proteger.',
    benefits: ['Solo pagas lo que necesitas', 'Combinable con wrap', 'Te asesoramos sin costo'],
    zones: [],
  },
]
