/**
 * Datos comerciales de VANTORE CAR STUDIO.
 * Todo lo que el negocio puede cambiar vive aquí: teléfonos, redes, horarios,
 * dirección y garantías. Un valor en null oculta automáticamente su bloque.
 */

/** WhatsApp comercial exclusivo de Vantore (formato internacional, sin +). */
export const VANTORE_WHATSAPP = '525554565156'

export const site = {
  name: 'VANTORE CAR STUDIO',
  tagline: 'Luxury Automotive Studio',
  /** Razón social o nombre del titular para el aviso de privacidad. Pendiente de confirmar. */
  legalName: null as string | null,
  /** Dominio definitivo. Pendiente: sin él no se generan sitemap ni URLs canónicas. */
  siteUrl: null as string | null,

  phoneDisplay: '55 5456 5156',
  phoneTel: '+525554565156',
  whatsapp: VANTORE_WHATSAPP,
  email: 'vantorestrudio@gmail.com',

  address: {
    street: 'Calle Roberto Lara y López 33',
    neighborhood: 'Magisterial Vista Bella',
    postalCode: '54055',
    city: 'Tlalnepantla de Baz',
    state: 'Estado de México',
    country: 'MX',
  },

  hours: [{ days: 'Lunes a sábado', open: '10:00', close: '18:00' }],
  hoursSchema: ['Mo-Sa 10:00-18:00'],

  social: {
    instagram: 'https://www.instagram.com/vantorecarstudio/',
    facebook: 'https://www.facebook.com/profile.php?id=1400163123187956',
    tiktok: null as string | null,
  },

  /** Garantía confirmada por Vantore (por escrito). */
  warranty: {
    years: 12,
    label: 'Garantía de 12 años por escrito',
    appliesTo: 'Protección de pintura PPF',
  },
}

export const fullAddress = `${site.address.street}, ${site.address.neighborhood}, ${site.address.postalCode} ${site.address.city}, ${site.address.state}`

export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`
export const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`

/** Integraciones de medición. Mientras estén en null no se carga ningún script. */
export const tracking = {
  gtmId: null as string | null,
  ga4Id: null as string | null,
  metaPixelId: null as string | null,
  googleAdsId: null as string | null,
  /** Endpoint futuro para enviar prospectos a CRM Zaverik / Supabase. */
  crmEndpoint: null as string | null,
}
