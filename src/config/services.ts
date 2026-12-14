export type ServiceId = 'ppf' | 'wrap' | 'detailing' | 'polarizado'

export interface Service {
  id: ServiceId
  name: string
  intent: string
  summary: string
  image: { src: string; srcSet?: string; alt: string; position?: string }
  benefits: string[]
  applications: string[]
  options: string[]
  faqs: { q: string; a: string }[]
  quoteLabel: string
  seo: { title: string; description: string }
}

const img = (base: string, widths: number[]) => ({
  src: `img/${base}-${widths[0]}.webp`,
  srcSet: widths.map((w) => `img/${base}-${w}.webp ${w}w`).join(', '),
})

export const services: Service[] = [
  {
    id: 'ppf',
    name: 'PPF',
    intent: 'Quiero proteger mi pintura.',
    summary:
      'Película de protección transparente que cubre la pintura original contra piedras, rayones del día a día, insectos y excremento de aves.',
    image: { ...img('services/ppf', [576]), alt: 'Instalación de película PPF sobre el frente de un Ferrari rojo en el taller de Vantore', position: '50% 40%' },
    benefits: [
      'Conserva la pintura original y el valor de reventa.',
      'Prácticamente invisible: el color de tu auto no cambia.',
      'Garantía de 12 años por escrito.',
      'Cubre piezas exteriores y, si lo necesitas, piezas interiores.',
    ],
    applications: ['Autos nuevos recién salidos de agencia', 'Autos de colección y deportivos', 'Uso diario en carretera', 'Zonas de alto impacto como frente y espejos'],
    options: ['Protección Essential', 'Full Front', 'Full Body', 'Protección personalizada por pieza'],
    faqs: [
      { q: '¿Cuánto tiempo tarda la instalación?', a: 'Depende del paquete y del estado de la pintura. Te damos el tiempo exacto al revisar tu auto.' },
      { q: '¿Se nota la película?', a: 'Está diseñada para ser transparente y respetar el color y brillo original. Puedes verla en persona en el taller.' },
      { q: '¿Qué cubre la garantía?', a: 'Vantore entrega la garantía de 12 años por escrito. Te explicamos sus condiciones al cotizar.' },
    ],
    quoteLabel: 'Cotizar PPF',
    seo: { title: 'Instalación de PPF en Tlalnepantla | VANTORE CAR STUDIO', description: 'Protección de pintura automotriz con PPF y garantía de 12 años por escrito. Cotiza por WhatsApp.' },
  },
  {
    id: 'wrap',
    name: 'WRAP',
    intent: 'Quiero cambiar el color de mi auto.',
    summary:
      'Cambio de color con vinil automotriz sin tocar la pintura original. Total o por piezas, en acabado mate, satinado, brillante y más.',
    image: { ...img('services/wrap', [1179, 640]), alt: 'Jaguar F-Type con wrap negro satinado en el estudio de Vantore', position: '50% 55%' },
    benefits: ['Cambias de color sin repintar.', 'La pintura original queda protegida debajo.', 'Acabados que la pintura no ofrece fácilmente.', 'Se puede aplicar a todo el auto o solo a piezas.'],
    applications: ['Cambio de color total', 'Techo, cofre o espejos en contraste', 'Dechrome de molduras', 'Personalización de motos y pick-ups'],
    options: ['Full wrap', 'Wrap parcial', 'Mate, satinado, brillante, metálico, cromado y tornasol'],
    faqs: [
      { q: '¿Daña la pintura?', a: 'El vinil se coloca sobre la pintura original. Te explicamos los cuidados al entregar tu auto.' },
      { q: '¿Puedo ver el color antes?', a: 'Sí. Usa el Design Studio de esta página como referencia y en el taller te mostramos muestras reales.' },
    ],
    quoteLabel: 'Cotizar wrap',
    seo: { title: 'Wrap automotriz y cambio de color | VANTORE CAR STUDIO', description: 'Cambia el color de tu auto con wrap automotriz en Tlalnepantla. Mate, satinado, brillante y más.' },
  },
  {
    id: 'detailing',
    name: 'DETAILING',
    intent: 'Quiero recuperar su brillo.',
    summary: 'Lavado de detalle, descontaminación y corrección de pintura para que tu auto vuelva a verse como de exhibición, por fuera y por dentro.',
    image: { ...img('services/detailing', [576]), alt: 'Espuma de lavado de detalle sobre la carrocería de un auto', position: '50% 50%' },
    benefits: ['Brillo y profundidad de color.', 'Reduce marcas y micro rayones visibles.', 'Interior limpio y cuidado.', 'Prepara la superficie antes de PPF o wrap.'],
    applications: ['Detailing exterior', 'Detailing interior', 'Corrección de pintura', 'Preparación para venta o evento'],
    options: ['Exterior', 'Interior', 'Corrección de pintura', 'Completo'],
    faqs: [{ q: '¿Cuál necesito?', a: 'Lo definimos al revisar tu auto. La asesoría no tiene costo.' }],
    quoteLabel: 'Cotizar detailing',
    seo: { title: 'Detailing automotriz en Tlalnepantla | VANTORE CAR STUDIO', description: 'Detailing exterior e interior y corrección de pintura. Agenda una valoración por WhatsApp.' },
  },
  {
    id: 'polarizado',
    name: 'POLARIZADO',
    intent: 'Quiero mayor privacidad y confort.',
    summary: 'Película para cristales que da privacidad y ayuda a sentir menos calor y deslumbramiento dentro del auto.',
    image: { ...img('services/polarizado', [1600, 800]), alt: 'Range Rover Velar de perfil con cristales polarizados en estudio', position: '62% 50%' },
    benefits: ['Más privacidad.', 'Menos deslumbramiento al manejar.', 'Interior más fresco y cómodo.', 'Aspecto más elegante.'],
    applications: ['Laterales y medallón', 'Parabrisas', 'Auto completo'],
    options: ['Te asesoramos sobre el nivel de oscurecimiento adecuado'],
    faqs: [{ q: '¿Qué tan oscuro puede ir?', a: 'Te recomendamos el nivel según tu uso y la normativa aplicable. Lo vemos contigo en el taller.' }],
    quoteLabel: 'Cotizar polarizado',
    seo: { title: 'Polarizado automotriz | VANTORE CAR STUDIO', description: 'Polarizado de cristales para privacidad y confort. Cotiza por WhatsApp.' },
  },
]

export const serviceById = (id: string | undefined) => services.find((s) => s.id === id)
