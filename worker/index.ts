/**
 * Worker de VANTORE: sirve la landing (archivos estáticos) y la API del
 * simulador "Sube tu auto", que cambia el color de wrap sobre la foto del cliente
 * con un modelo de edición de imágenes de Google (Gemini).
 *
 * Variables:
 *  - GEMINI_API_KEY (secreto, obligatorio para activar el simulador)
 *  - GEMINI_MODEL (opcional, por defecto gemini-2.5-flash-image)
 *  - MONTHLY_LIMIT (tope de imágenes al mes; protege el gasto)
 *  - PER_CAR_LIMIT, PER_IP_DAILY_LIMIT
 *  - GEMINI_ENDPOINT (solo para pruebas locales)
 *
 * La foto no se guarda: se envía al modelo, se devuelve el resultado y se descarta.
 */

interface KV {
  get(key: string): Promise<string | null>
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>
}

interface ImagesBinding {
  input(stream: ReadableStream<Uint8Array>): {
    transform(t: Record<string, unknown>): ReturnType<ImagesBinding['input']>
    output(o: { format: string; quality?: number }): Promise<{ response(): Response }>
  }
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> }
  IMAGES?: ImagesBinding
  SIMULADOR: KV
  GEMINI_API_KEY?: string
  GEMINI_MODEL?: string
  GEMINI_ENDPOINT?: string
  MONTHLY_LIMIT?: string
  PER_CAR_LIMIT?: string
  PER_IP_DAILY_LIMIT?: string
}

const COLORS: Record<string, { name: string; hex: string }> = {
  negro: { name: 'deep black', hex: '#0d0d0f' },
  'blanco-perla': { name: 'pearl white', hex: '#ece9e2' },
  'gris-nardo': { name: 'Nardo grey (flat medium grey)', hex: '#878b8d' },
  'azul-electrico': { name: 'electric blue', hex: '#1f57f5' },
  'verde-militar': { name: 'military olive green', hex: '#4a5426' },
  'rojo-deportivo': { name: 'sport red', hex: '#c0121e' },
  'amarillo-racing': { name: 'racing yellow', hex: '#ffc400' },
  morado: { name: 'deep purple', hex: '#5a2a8c' },
  naranja: { name: 'bright orange', hex: '#ff6410' },
  plata: { name: 'silver', hex: '#b9bdc3' },
}

const FINISHES: Record<string, string> = {
  mate: 'matte finish: no gloss, soft diffuse light, no sharp reflections',
  satinado: 'satin finish: low sheen with soft, wide highlights',
  brillante: 'high-gloss finish: deep shine with crisp, clear reflections',
  metalico: 'gloss metallic finish with fine metallic flake that sparkles in the highlights',
  cromado: 'chrome finish: mirror-like, highly reflective metallic surface tinted in the chosen color',
  tornasol: 'iridescent color-shift (chameleon) finish whose hue shifts across the curves of the body panels',
}

const MAX_BASE64 = 3_000_000 // ~2.2 MB de imagen

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

function buildPrompt(color: { name: string; hex: string }, finish: string) {
  return [
    'Edit this photo of a vehicle to preview a vinyl wrap.',
    `Change ONLY the color of the painted body panels to ${color.name} (approximately ${color.hex}) with a ${finish}.`,
    'Keep everything else exactly as in the original photo: the same vehicle, model, camera angle, framing, crop and background;',
    'the same wheels, rims, tires, brake calipers, glass and window tint, headlights, taillights, grille, badges, emblems, black and chrome trim, mirrors glass and license plate.',
    'Preserve the original lighting, shadows and environment reflections on the body so the result looks like a real photograph.',
    'Do not add, remove or move any object, text, people or logos. Return a single photorealistic image.',
  ].join(' ')
}

function b64ToBytes(b64: string) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function bytesToB64(bytes: Uint8Array) {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

/**
 * El modelo devuelve PNG (~2-3 MB). Se convierte a JPEG con Cloudflare Images
 * para que cargue rápido en celular. Si el servicio no está disponible, se
 * entrega la imagen original.
 */
async function optimize(env: Env, img: { mime: string; data: string }) {
  if (!env.IMAGES) return img
  try {
    const stream = new Blob([b64ToBytes(img.data)]).stream()
    const res = (await env.IMAGES.input(stream).transform({ width: 1280, fit: 'scale-down' }).output({ format: 'image/jpeg', quality: 84 })).response()
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (!bytes.length) return img
    return { mime: 'image/jpeg', data: bytesToB64(bytes) }
  } catch (e) {
    console.error('images_optimize_failed', String(e))
    return img
  }
}

async function incr(kv: KV, key: string, ttl: number) {
  const n = Number((await kv.get(key)) || '0') + 1
  await kv.put(key, String(n), { expirationTtl: ttl })
  return n
}

async function handleWrap(request: Request, env: Env) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405)
  if (!env.GEMINI_API_KEY) return json({ error: 'not_configured', message: 'El simulador estará disponible muy pronto.' }, 503)

  let body: { image?: string; mime?: string; color?: string; finish?: string; carId?: string }
  try {
    body = await request.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const color = COLORS[body.color ?? '']
  const finish = FINISHES[body.finish ?? '']
  const mime = body.mime ?? 'image/jpeg'
  if (!color || !finish || !body.image || !/^image\/(jpeg|png|webp)$/.test(mime)) return json({ error: 'bad_request' }, 400)
  if (body.image.length > MAX_BASE64) return json({ error: 'too_large', message: 'La foto es muy pesada. Intenta con otra.' }, 413)
  const carId = (body.carId ?? '').replace(/[^a-f0-9]/g, '').slice(0, 64)
  if (carId.length < 16) return json({ error: 'bad_request' }, 400)

  const perCar = Number(env.PER_CAR_LIMIT || 3)
  const perIp = Number(env.PER_IP_DAILY_LIMIT || 9)
  const monthly = Number(env.MONTHLY_LIMIT || 900)
  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  const now = new Date()
  const month = now.toISOString().slice(0, 7)
  const day = now.toISOString().slice(0, 10)

  const kv = env.SIMULADOR
  const [carCount, ipCount, monthCount] = await Promise.all([
    kv.get(`car:${carId}`),
    kv.get(`ip:${ip}:${day}`),
    kv.get(`month:${month}`),
  ]).then((v) => v.map((x) => Number(x || '0')))

  if (monthCount >= monthly)
    return json({ error: 'monthly_limit', message: 'El simulador alcanzó su límite de este mes. Escríbenos por WhatsApp y te mostramos opciones.' }, 429)
  if (carCount >= perCar)
    return json({ error: 'car_limit', remaining: 0, message: 'Ya usaste las simulaciones para este auto. En el taller te mostramos más opciones con muestras reales.' }, 429)
  if (ipCount >= perIp) return json({ error: 'ip_limit', message: 'Alcanzaste el máximo de simulaciones por hoy.' }, 429)

  const model = env.GEMINI_MODEL || 'gemini-2.5-flash-image'
  const endpoint = env.GEMINI_ENDPOINT || `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data: body.image } }, { text: buildPrompt(color, finish) }] }],
      generationConfig: { responseModalities: ['IMAGE'] },
    }),
  })

  if (!res.ok) {
    console.error('gemini_error', res.status, (await res.text()).slice(0, 500))
    return json({ error: 'upstream', message: 'No pudimos generar la simulación. Intenta de nuevo en un momento.' }, 502)
  }

  type Part = { inlineData?: { mimeType: string; data: string }; inline_data?: { mime_type: string; data: string } }
  const data = (await res.json()) as { candidates?: { content?: { parts?: Part[] } }[] }
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data)
  const img = part?.inlineData ? { mime: part.inlineData.mimeType, data: part.inlineData.data } : part?.inline_data ? { mime: part.inline_data.mime_type, data: part.inline_data.data } : null
  if (!img) return json({ error: 'no_image', message: 'No detectamos bien el auto en la foto. Prueba con una foto completa, de lado o de tres cuartos y con buena luz.' }, 422)

  // Solo se cuentan las simulaciones que sí se entregaron.
  const [newCar] = await Promise.all([
    incr(kv, `car:${carId}`, 60 * 60 * 24 * 30),
    incr(kv, `ip:${ip}:${day}`, 60 * 60 * 26),
    incr(kv, `month:${month}`, 60 * 60 * 24 * 40),
  ])

  const out = await optimize(env, img)
  return json({ image: out.data, mime: out.mime, remaining: Math.max(0, perCar - newCar) })
}

async function handleStatus(env: Env, url: URL) {
  if (!env.GEMINI_API_KEY) return json({ enabled: false })
  const carId = (url.searchParams.get('car') ?? '').replace(/[^a-f0-9]/g, '').slice(0, 64)
  const perCar = Number(env.PER_CAR_LIMIT || 3)
  const used = carId ? Number((await env.SIMULADOR.get(`car:${carId}`)) || '0') : 0
  return json({ enabled: true, perCar, remaining: Math.max(0, perCar - used) })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/wrap') return handleWrap(request, env)
    if (url.pathname === '/api/status') return handleStatus(env, url)
    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404)
    return env.ASSETS.fetch(request)
  },
}
