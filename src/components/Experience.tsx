import { motion } from 'motion/react'
import { LazyVideo, Reveal, SectionHead } from './ui'

const steps = [
  { n: '01', title: 'Diagnóstico', text: 'Revisamos tu auto contigo: estado de la pintura, uso diario y lo que quieres lograr.', img: 'img/exp/diagnostico-576.webp', alt: 'Revisión de un auto gris en el taller' },
  { n: '02', title: 'Personalización', text: 'Definimos el servicio, el color, el acabado y las piezas a cubrir. Sin sorpresas.', img: 'img/exp/personalizacion-576.webp', alt: 'Ferrari azul con wrap frente al taller' },
  { n: '03', title: 'Preparación', text: 'Lavado de detalle y descontaminación para que la película o el vinil asienten perfecto.', img: 'img/exp/preparacion-576.webp', alt: 'Espuma de lavado sobre la carrocería' },
  { n: '04', title: 'Instalación', text: 'Especialistas instalan pieza por pieza, cuidando orillas, juntas y detalles.', img: 'img/exp/instalacion-576.webp', alt: 'Especialista instalando PPF sobre el frente de un BMW', video: 'video/ppf-instalacion.mp4' },
  { n: '05', title: 'Entrega', text: 'Revisamos el resultado contigo, te explicamos los cuidados y la garantía.', img: 'img/proj/jaguar-1-1179.webp', alt: 'Jaguar F-Type con wrap satinado listo para entrega' },
]

export default function Experience() {
  return (
    <section id="nosotros" className="section bg-ink-2">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Experiencia VANTORE" title="La diferencia está en los detalles." intro="Así trabajamos cada proyecto, de la primera revisión a la entrega." />
        </Reveal>

        <ol className="relative space-y-14 md:space-y-24">
          <span className="absolute top-2 bottom-2 left-[15px] w-px bg-white/10 md:left-1/2" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.n} className={`relative grid items-center gap-6 pl-12 md:grid-cols-2 md:gap-16 md:pl-0 ${i % 2 ? 'md:[&>*:nth-child(2)]:order-2' : ''}`}>
              <span className="absolute top-1 left-0 grid size-8 place-items-center bg-ink-2 font-display text-[11px] ring-1 ring-white/25 md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2" aria-hidden="true">
                {s.n}
              </span>
              <motion.div
                className="overflow-hidden bg-ink-3"
                initial={{ clipPath: 'inset(12% 12% 12% 12%)', opacity: 0.4 }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="aspect-[4/3] md:aspect-[5/4]">
                  {s.video ? (
                    <LazyVideo src={s.video} poster={s.img} className="h-full w-full object-cover" label={s.alt} />
                  ) : (
                    <img src={s.img} alt={s.alt} loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
              </motion.div>
              <Reveal className={i % 2 ? 'md:pr-10 md:text-right' : 'md:pl-10'}>
                <p className="font-display text-sm text-accent">{s.n}</p>
                <h3 className="mt-2 text-3xl font-semibold md:text-4xl">{s.title}</h3>
                <p className={`mt-3 max-w-md text-[16px] leading-relaxed text-mute ${i % 2 ? 'md:ml-auto' : ''}`}>{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
