import { Carousel, LazyVideo, SectionHead } from './ui'

const steps = [
  { n: '01', title: 'Diagnóstico', text: 'Revisamos tu auto contigo: estado de la pintura, uso diario y lo que quieres lograr.', img: 'img/exp/diagnostico-576.webp', alt: 'Revisión de un auto gris en el taller' },
  { n: '02', title: 'Personalización', text: 'Definimos el servicio, el color, el acabado y las piezas a cubrir. Sin sorpresas.', img: 'img/exp/personalizacion-576.webp', alt: 'Ferrari azul con wrap frente al taller' },
  { n: '03', title: 'Preparación', text: 'Lavado de detalle y descontaminación para que la película o el vinil asienten perfecto.', img: 'img/exp/preparacion-576.webp', alt: 'Espuma de lavado sobre la carrocería' },
  { n: '04', title: 'Instalación', text: 'Especialistas instalan pieza por pieza, cuidando orillas, juntas y detalles.', img: 'img/exp/instalacion-576.webp', alt: 'Especialista instalando PPF sobre el frente de un BMW', video: 'video/ppf-instalacion.mp4' },
  { n: '05', title: 'Entrega', text: 'Revisamos el resultado contigo, te explicamos los cuidados y la garantía.', img: 'img/proj/jaguar-1-1179.webp', alt: 'Jaguar F-Type con wrap satinado listo para entrega' },
]

/** Proceso de trabajo como catálogo deslizable: una etapa por tarjeta. */
export default function Experience() {
  return (
    <section id="nosotros" className="section">
      <div className="container-x">
        <SectionHead eyebrow="Experiencia VANTORE" title="La diferencia está en los detalles." intro="Así trabajamos cada proyecto, de la primera revisión a la entrega." />
        <Carousel label="Etapas del proceso" itemClass="w-[82%] sm:w-[46%] lg:w-[30%]">
          {steps.map((s) => (
            <article key={s.n} className="h-full bg-ink-2 ring-1 ring-white/10">
              <div className="aspect-[4/5] overflow-hidden bg-ink-3">
                {s.video ? (
                  <LazyVideo src={s.video} poster={s.img} className="h-full w-full object-cover" label={s.alt} />
                ) : (
                  <img src={s.img} alt={s.alt} loading="lazy" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-5">
                <p className="font-display text-sm text-accent">{s.n} / 05</p>
                <h3 className="mt-1 text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.text}</p>
              </div>
            </article>
          ))}
        </Carousel>
      </div>
    </section>
  )
}
