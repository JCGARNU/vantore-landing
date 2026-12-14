import { ShieldCheck, Star } from 'lucide-react'
import { certifications, deliveryPhotos, googleReviews, googleReviewsUrl, materialBrands, testimonials } from '../config/trust'
import { site } from '../config/site'
import { Carousel, Reveal, SectionHead } from './ui'

/** Solo se muestran los bloques con información verificada. */
export default function Trust() {
  const hasAny = googleReviews.length || testimonials.length || certifications.length || materialBrands.length || deliveryPhotos.length || site.warranty
  if (!hasAny) return null

  return (
    <section id="confianza" className="section">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Confianza" title="Respaldo por escrito." />
        </Reveal>

        {site.warranty && (
          <Reveal>
            <div className="metal relative grid gap-6 overflow-hidden p-7 ring-1 ring-white/10 md:grid-cols-[auto_1fr] md:items-center md:gap-12 md:p-12">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-[88px] leading-none font-semibold tracking-tighter md:text-[140px]">{site.warranty.years}</span>
                <span className="font-display text-2xl text-mute md:text-3xl">años</span>
              </div>
              <div>
                <p className="flex items-center gap-2 text-lg">
                  <ShieldCheck className="size-5 text-accent" /> {site.warranty.label}
                </p>
                <p className="mt-2 text-mute">{site.warranty.appliesTo}. Te entregamos la garantía en papel y te explicamos sus condiciones antes de iniciar.</p>
              </div>
            </div>
          </Reveal>
        )}

        {googleReviews.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow mb-5">Reseñas de Google</p>
            <Carousel label="Reseñas de Google">
              {googleReviews.map((r) => (
                <figure key={r.author + r.date} className="h-full bg-ink-2 p-6 ring-1 ring-white/10">
                  <div className="flex gap-0.5 text-fg" aria-label={`${r.rating} de 5 estrellas`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`size-4 ${i < r.rating ? 'fill-current' : 'opacity-25'}`} />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-[15px] leading-relaxed">{r.text}</blockquote>
                  <figcaption className="mt-4 text-sm text-mute">{r.author}</figcaption>
                </figure>
              ))}
            </Carousel>
            {googleReviewsUrl && (
              <a href={googleReviewsUrl} target="_blank" rel="noopener" className="mt-4 inline-block text-sm text-mute underline">
                Ver todas en Google
              </a>
            )}
          </div>
        )}

        {testimonials.length > 0 && (
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.author} className="bg-ink-2 p-6 ring-1 ring-white/10">
                <blockquote className="text-[15px] leading-relaxed">{t.text}</blockquote>
                <figcaption className="mt-4 text-sm text-mute">
                  {t.author} · {t.vehicle}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        {(materialBrands.length > 0 || certifications.length > 0) && (
          <div className="mt-14 flex flex-wrap items-center gap-x-12 gap-y-6 border-y border-white/10 py-8 text-mute">
            {[...materialBrands, ...certifications].map((b) => (b.logo ? <img key={b.name} src={b.logo} alt={b.name} className="h-8 w-auto opacity-70" /> : <span key={b.name} className="font-display text-lg">{b.name}</span>))}
          </div>
        )}

        {deliveryPhotos.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow mb-5">Entregas</p>
            <Carousel label="Fotos de entregas">
              {deliveryPhotos.map((d) => (
                <img key={d.src} src={d.src} alt={d.alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              ))}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  )
}
