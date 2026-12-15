import { fullAddress, site } from '../config/site'
import { Sheet } from './ui'
import { closeRoute } from '../lib/route'

const UPDATED = '15 de diciembre de 2026'

/**
 * Aviso de privacidad integral conforme al artículo 15 de la Ley Federal de Protección
 * de Datos Personales en Posesión de los Particulares (DOF 20/03/2025).
 * Debe revisarlo un abogado y completarse la identidad del responsable antes de publicar.
 */
export default function Privacy({ open }: { open: boolean }) {
  const responsible = site.legalName ? `${site.legalName}, con nombre comercial ${site.name}` : site.name
  return (
    <Sheet open={open} onClose={closeRoute} label="Aviso de privacidad">
      <article className="p-6 pt-16 pb-24 text-[15px] leading-relaxed text-fg/85 md:p-12 [&_h3]:mt-9 [&_h3]:mb-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:text-fg [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
        <p className="eyebrow mb-3">Documento legal</p>
        <h2 className="text-4xl font-semibold text-fg">Aviso de privacidad integral</h2>
        <p className="mt-3 text-sm text-mute">Última actualización: {UPDATED}</p>

        <h3>1. Identidad y domicilio del responsable</h3>
        <p>
          {responsible} (en adelante, “Vantore”), con domicilio en {fullAddress}, es responsable del tratamiento de tus datos personales. Para cualquier asunto relacionado con este aviso puedes escribir a{' '}
          <a className="underline" href={`mailto:${site.email}`}>{site.email}</a> o llamar al {site.phoneDisplay}.
        </p>

        <h3>2. Datos personales que tratamos</h3>
        <p>Para atender tus solicitudes podemos tratar los siguientes datos, que tú nos proporcionas de forma directa en este sitio, por WhatsApp, redes sociales, teléfono o en el taller:</p>
        <ul>
          <li>Identificación y contacto: nombre y número de teléfono o WhatsApp.</li>
          <li>Datos de tu vehículo: marca, modelo, año, color y fotografías del vehículo que decidas compartir.</li>
          <li>Preferencias del servicio, fecha tentativa y comentarios.</li>
          <li>La fotografía de tu vehículo que subas al simulador “Sube tu auto”.</li>
          <li>Datos de facturación, solo si solicitas factura.</li>
        </ul>
        <p>No solicitamos datos personales sensibles. Te pedimos no compartirlos en tus mensajes. En las fotografías de proyectos que publicamos ocultamos las placas de los vehículos.</p>

        <h3>3. Finalidades del tratamiento</h3>
        <p>Finalidades necesarias para la relación que tienes con nosotros:</p>
        <ul>
          <li>Responder tu solicitud de información o cotización.</li>
          <li>Generar la simulación de color de wrap sobre la foto de tu vehículo.</li>
          <li>Agendar valoraciones, citas de recepción y entrega del vehículo.</li>
          <li>Prestar el servicio contratado y darle seguimiento.</li>
          <li>Emitir y dar cumplimiento a la garantía por escrito.</li>
          <li>Facturar y cumplir obligaciones legales.</li>
        </ul>
        <p>Finalidades adicionales, que requieren tu consentimiento:</p>
        <ul>
          <li>Enviarte promociones, novedades y contenido de Vantore.</li>
          <li>Pedirte tu opinión sobre el servicio.</li>
          <li>Publicar fotografías o videos de tu vehículo en nuestros canales, siempre sin placas visibles.</li>
        </ul>
        <p>
          Puedes negar o retirar tu consentimiento para estas finalidades adicionales en cualquier momento, sin que ello afecte el servicio, escribiendo a {site.email} o por WhatsApp al {site.phoneDisplay}.
        </p>

        <h3>4. Transferencias y encargados</h3>
        <p>
          No vendemos ni compartimos tus datos con terceros para sus propios fines. Solo los transferiremos cuando una ley lo exija o lo ordene una autoridad competente. Para comunicarnos contigo usamos servicios de mensajería como WhatsApp, que tratan la información conforme a sus propias políticas. Para generar la simulación del simulador “Sube tu auto”, la fotografía se envía de forma temporal a Google, que actúa como encargado del procesamiento. Vantore no guarda la fotografía ni la imagen generada; solo conserva un identificador anónimo de la foto para limitar el número de simulaciones por vehículo.
        </p>

        <h3>5. Derechos ARCO y revocación del consentimiento</h3>
        <p>
          Tienes derecho a acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento (derechos ARCO), así como a revocar tu consentimiento. Para ejercerlos envía una solicitud a {site.email} que incluya:
        </p>
        <ul>
          <li>Tu nombre y un medio para comunicarte contigo.</li>
          <li>Un documento que acredite tu identidad o, en su caso, la de tu representante.</li>
          <li>La descripción clara de los datos y del derecho que quieres ejercer.</li>
          <li>Cualquier documento que facilite localizar tus datos.</li>
        </ul>
        <p>Te responderemos en los plazos que establece la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y su normativa aplicable, por el mismo medio por el que recibimos tu solicitud.</p>

        <h3>6. Limitar el uso o la divulgación</h3>
        <p>Si ya no quieres recibir promociones, pídelo por cualquiera de nuestros medios de contacto y te incluiremos en nuestro listado interno de exclusión.</p>

        <h3>7. Cookies y tecnologías de seguimiento</h3>
        <p>
          Este sitio no utiliza actualmente cookies de publicidad ni herramientas de análisis de terceros. Si en el futuro las activamos, te lo informaremos y te pediremos tu consentimiento antes de usarlas. Para tu comodidad, el sitio puede guardar en tu navegador, solo durante tu visita, el avance del cotizador. Para evitar abusos del simulador se registra de forma temporal la dirección IP de la conexión y se borra en un plazo máximo de dos días. El mapa de ubicación se carga desde Google únicamente cuando lo solicitas.
        </p>

        <h3>8. Cambios a este aviso</h3>
        <p>Cualquier cambio a este aviso de privacidad se publicará en este mismo sitio, indicando la fecha de la última actualización.</p>

        <h3>9. Autoridad</h3>
        <p>
          Si consideras que tu derecho a la protección de datos personales ha sido vulnerado, puedes acudir ante la Secretaría Anticorrupción y Buen Gobierno, autoridad competente en la materia conforme a la legislación vigente.
        </p>
      </article>
    </Sheet>
  )
}
