import { site } from '../config/site'
import { services } from '../config/services'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './ui'
import { scrollToId, track } from '../lib/core'
import { routeHref } from '../lib/route'
import { WaLink } from './ui'

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 pt-14 pb-32 sm:px-8 md:pb-14 lg:px-14">
      <div className="container-x grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="img/logo.webp" alt="VANTORE Luxury Automotive Studio" className="h-12 w-auto" loading="lazy" width={640} height={192} />
          <p className="mt-4 max-w-xs text-sm text-mute">PPF, wrap, detailing y polarizado en Tlalnepantla, Estado de México.</p>
        </div>
        <nav aria-label="Servicios">
          <p className="eyebrow mb-4">Servicios</p>
          <ul className="space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.id}>
                <a href={routeHref.service(s.id)} className="text-fg/80 hover:text-fg">{s.name === 'PPF' ? 'Protección de pintura PPF' : s.name.charAt(0) + s.name.slice(1).toLowerCase()}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-4">Síguenos</p>
          <div className="flex gap-4 text-fg/80">
            <a href={site.social.instagram} target="_blank" rel="noopener" aria-label="Instagram" onClick={() => track('click_instagram', { source: 'footer' })}><InstagramIcon className="size-6" /></a>
            <a href={site.social.facebook} target="_blank" rel="noopener" aria-label="Facebook"><FacebookIcon className="size-6" /></a>
            {site.social.tiktok && <a href={site.social.tiktok} target="_blank" rel="noopener" aria-label="TikTok"><TikTokIcon className="size-6" /></a>}
          </div>
          <a href={routeHref.privacy} className="mt-6 block text-sm text-mute underline-offset-4 hover:underline">Aviso de privacidad</a>
        </div>
      </div>
      <p className="container-x mt-12 text-xs text-mute">© {new Date().getFullYear()} {site.name}. Todos los derechos reservados.</p>
    </footer>
  )
}

/** Barra inferior discreta en móvil: Cotizar + WhatsApp. */
export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/85 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn btn-primary min-h-11 text-[14px]" onClick={() => { track('start_quote', { source: 'mobile_bar' }); scrollToId('cotizar') }}>
          Cotizar
        </button>
        <WaLink message="Hola VANTORE, me gustaría recibir información." source="mobile_bar" className="btn btn-ghost min-h-11 text-[14px]">
          <WhatsAppIcon className="size-4" /> WhatsApp
        </WaLink>
      </div>
    </div>
  )
}

/** Acceso persistente a WhatsApp en escritorio. */
export function FloatingWhatsApp() {
  return (
    <WaLink message="Hola VANTORE, me gustaría recibir información." source="floating" className="fixed right-6 bottom-6 z-40 hidden size-14 place-items-center rounded-full bg-fg text-ink shadow-2xl transition hover:scale-105 md:grid" aria-label="Escribir por WhatsApp">
      <WhatsAppIcon className="size-6" />
    </WaLink>
  )
}
