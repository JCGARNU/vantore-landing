import { useState } from 'react'
import { Clock, MapPin, Navigation, Phone } from 'lucide-react'
import { fullAddress, mapsDirectionsUrl, mapsEmbedUrl, site } from '../config/site'
import { FacebookIcon, InstagramIcon, Reveal, SectionHead, TikTokIcon, WhatsAppIcon } from './ui'
import { track, waLink } from '../lib/core'
import { WaLink } from './ui'

export default function Contact() {
  const [mapOn, setMapOn] = useState(false)
  const framed = (() => {
    try {
      return window.self !== window.top
    } catch {
      return true
    }
  })()

  return (
    <>
      <section id="contacto" className="section">
        <div className="container-x">
          <Reveal>
            <SectionHead eyebrow="Contacto" title="Visítanos en el estudio." />
          </Reveal>
          <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-4">
              <div className="relative aspect-[4/3] overflow-hidden bg-ink-3 lg:aspect-auto lg:flex-1">
                <img src="img/contact/taller-640.webp" srcSet="img/contact/taller-640.webp 640w, img/contact/taller-1200.webp 1200w" sizes="(min-width:1024px) 40vw, 100vw" alt="Interior del taller de Vantore con un Corvette amarillo" loading="lazy" className="h-full w-full object-cover object-[50%_45%]" />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="relative aspect-[16/10] overflow-hidden bg-ink-3 ring-1 ring-white/10">
                {mapOn ? (
                  <iframe title="Mapa de ubicación de Vantore Car Studio" src={mapsEmbedUrl} className="h-full w-full grayscale invert-[.92] hue-rotate-180" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                ) : (
                  framed ? (
                    <a href={mapsDirectionsUrl} target="_blank" rel="noopener" onClick={() => track('click_directions')} className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_50%,#222,#111)] text-center">
                    <span>
                      <MapPin className="mx-auto mb-3 size-6 text-accent" />
                      <span className="block font-display text-lg">Ver mapa</span>
                      <span className="mt-1 block text-xs text-mute">Abre Google Maps</span>
                    </span>
                  </a>
                  ) : (
                    <button type="button" onClick={() => setMapOn(true)} className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_50%,#222,#111)] text-center">
                    <span>
                      <MapPin className="mx-auto mb-3 size-6 text-accent" />
                      <span className="block font-display text-lg">Ver mapa</span>
                      <span className="mt-1 block text-xs text-mute">Se carga Google Maps</span>
                    </span>
                  </button>
                  )
                )}
              </div>

              <div className="grid gap-px bg-white/10 sm:grid-cols-2">
                <div className="bg-ink-2 p-5">
                  <p className="eyebrow mb-2 flex items-center gap-2"><MapPin className="size-3.5" /> Dirección</p>
                  <address className="text-[15px] leading-relaxed not-italic">{fullAddress}</address>
                  <a href={mapsDirectionsUrl} target="_blank" rel="noopener" onClick={() => track('click_directions')} className="btn btn-ghost mt-4 min-h-11 w-full">
                    <Navigation className="size-4" /> Cómo llegar
                  </a>
                </div>
                <div className="bg-ink-2 p-5">
                  <p className="eyebrow mb-2 flex items-center gap-2"><Clock className="size-3.5" /> Horario</p>
                  {site.hours.map((h) => (
                    <p key={h.days} className="text-[15px]">
                      {h.days}
                      <span className="block text-mute">{h.open} a {h.close} h</span>
                    </p>
                  ))}
                  <p className="eyebrow mt-5 mb-2 flex items-center gap-2"><Phone className="size-3.5" /> Teléfono</p>
                  <a href={`tel:${site.phoneTel}`} className="text-[15px] underline-offset-4 hover:underline">{site.phoneDisplay}</a>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a href={waLink('Hola VANTORE, me gustaría recibir información.')} target="_blank" rel="noopener" onClick={() => track('click_whatsapp', { source: 'contact' })} className="btn btn-primary flex-1">
                  <WhatsAppIcon /> WhatsApp
                </a>
                <a href={site.social.instagram} target="_blank" rel="noopener" onClick={() => track('click_instagram', { source: 'contact' })} className="btn btn-ghost" aria-label="Instagram">
                  <InstagramIcon />
                </a>
                <a href={site.social.facebook} target="_blank" rel="noopener" className="btn btn-ghost" aria-label="Facebook">
                  <FacebookIcon />
                </a>
                {site.social.tiktok && (
                  <a href={site.social.tiktok} target="_blank" rel="noopener" className="btn btn-ghost" aria-label="TikTok">
                    <TikTokIcon />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  )
}

/** Cierre comercial de la portada. */
export function Closing() {
  return (
    <>
      {/* Cierre comercial */}
      <section className="relative overflow-hidden px-5 py-28 sm:px-8 md:py-40 lg:px-14">
        <img src="img/proj/corvette-1-1600.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/60 to-ink" />
        <div className="relative container-x text-center">
          <h2 className="text-[13vw] leading-[0.9] font-semibold tracking-[-0.04em] sm:text-[9vw] lg:text-[120px]">
            HAZ QUE VOLTEEN<br />A VERTE.
          </h2>
          <p className="mx-auto mt-6 max-w-md text-lg text-fg/80">Descubre todo lo que podemos hacer por tu auto.</p>
          <WaLink message="Hola VANTORE, me gustaría agendar una valoración de mi auto." source="closing" className="btn btn-primary mt-10">
            Agenda una valoración
          </WaLink>
        </div>
      </section>
    </>
  )
}
