import { ShieldCheck, Star } from 'lucide-react'
import { certifications, deliveryPhotos, googleReviews, googleReviewsUrl, materialBrands, testimonials } from '../config/trust'
import { site } from '../config/site'
import { Carousel, Reveal, SectionHead } from './ui'

/** Solo se muestran los bloques con información verificada. */
export default function Trust() {
  const hasAny = googleReviews.length || testimonials.length || certifications.length || materialBrands.length || deliveryPhotos.length || site.warranty
  if (!hasAny) return null

  return (
    <section id="confianza" className="py-6 md:py-10">
      <div className="container-x">
        {(googleReviews.length > 0 || testimonials.length > 0) && (
          <Reveal>
            <SectionHead eyebrow="Confianza" title="Respaldo por escrito." />
          </Reveal>
        )}

        {site.warranty && (
          <div className="metal flex items-center gap-4 px-5 py-4 ring-1 ring-white/10 md:px-8 md:py-5">
            <ShieldCheck className="size-7 shrink-0 text-accent" />
            <p className="text-[15px] leading-snug md:text-lg">
              <strong className="font-semibold">Garantía de {site.warranty.years} años por escrito</strong>
              <span className="text-mute"> en {site.warranty.appliesTo.charAt(0).toLowerCase() + site.warranty.appliesTo.slice(1)}.</span>
            </p>
          </div>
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
