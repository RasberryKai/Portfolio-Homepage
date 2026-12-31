import { isIP } from 'node:net'

const origin = 'https://kaikueppers.com'
const domain = 'kaikueppers.com'
const scriptURL = 'https://plausible.io/js/pa-6noGSBtfrR8ZKhbKr8oKR.js'
const eventURL = 'https://plausible.io/api/event'
const pages = new Set(['', '#lectern', '#tradity', '#qualitas-pro', '#cgi-door-james', '#working-with-ai-agents'])
const tags = new Set(['utm_source','utm_medium','utm_campaign','utm_content'])
const limit = 2048
const empty = (status, headers={}) => new Response(null, {status, headers:{'Cache-Control':'no-store', ...headers}})
async function script(method) {
  const response = await fetch(scriptURL, {method, redirect:'manual', signal:AbortSignal.timeout(8000)})
  if (response.status !== 200 || !/^(application|text)\/javascript(?:;|$)/i.test(response.headers.get('Content-Type') || '')) {
    return empty(502)
  }
  return new Response(method === 'HEAD' ? null : response.body, {headers:{
    'Content-Type':'application/javascript; charset=utf-8',
    'Cache-Control':'private, no-store',
    'Cross-Origin-Resource-Policy':'same-origin',
    'X-Content-Type-Options':'nosniff',
    'Vary':'Sec-GPC, DNT'
  }})
}

async function readEvent(body) {
  const reader = body.getReader()
  const bytes = new Uint8Array(limit)
  let length = 0
  for (;;) {
    const {value, done} = await reader.read()
    if (done) break
    if (length + value.length > limit) {
      await reader.cancel()
      return null
    }
    bytes.set(value, length)
    length += value.length
  }
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes.subarray(0, length)))
}

// Rebuild the six protocol fields. Never relay arbitrary event properties,
// referrer paths, client-selected domains, campaign identifiers or URL tokens.
function pageview(input) {
  if (!input || input.n !== 'pageview' || input.d !== domain || input.h !== 1 ||
      !Number.isSafeInteger(input.v) || input.v < 1 || input.v > 9999 || typeof input.u !== 'string') return null
  const url = new URL(input.u)
  if (url.origin !== origin || url.username || url.password || url.pathname !== '/' || !pages.has(url.hash)) return null
  const page = new URL(origin)
  page.hash = url.hash
  for (const [name,value] of url.searchParams) {
    if (tags.has(name) && value.length <= 40 && /^[a-z]+(?:[-_][a-z]+)*(?:[-_]20\d\d)?$/i.test(value)) {
      page.searchParams.set(name,value)
    }
  }
  let referrer = null
  if (typeof input.r === 'string' && input.r) {
    const ref = new URL(input.r)
    if (/^https?:$/.test(ref.protocol) && ref.hostname !== domain && !ref.username && !ref.password &&
        ref.hostname.length <= 253 && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(ref.hostname)) {
      referrer = ref.protocol + '//' + ref.hostname + '/'
    }
  }
  return {n:'pageview',v:input.v,d:domain,h:1,u:page.href,r:referrer}
}

async function event(request) {
  const h = request.headers
  // Some same-origin fetches arrive without Origin. Only use the browser's
  // Fetch Metadata and the site's origin-only referrer when it is absent.
  // Never substitute for an explicit, mismatching or opaque Origin.
  const sameOriginFetch = !h.has('Origin') &&
    h.get('Sec-Fetch-Site') === 'same-origin' &&
    h.get('Sec-Fetch-Mode') === 'cors' &&
    h.get('Sec-Fetch-Dest') === 'empty' &&
    h.get('Referer') === origin + '/'
  if (h.get('Origin') !== origin && !sameOriginFetch) return empty(403)
  if (!/^text\/plain(?:\s*;\s*charset=utf-8)?$/i.test(h.get('Content-Type') || '') || h.has('Content-Encoding')) return empty(415)
  if (Number(h.get('Content-Length')) > limit) return empty(413)
  if (!request.body) return empty(400)
  // Vercel sets this at the edge. Reject forwarding chains and fail
  // closed if the platform address is missing or malformed.
  const ip = h.get('x-vercel-forwarded-for') || ''
  const agent = h.get('User-Agent')
  if (!isIP(ip) || ip.includes('%') || !agent || agent.length > 1024) return empty(503)
  let data
  try {
    const input = await readEvent(request.body)
    if (input === null) return empty(413)
    data = pageview(input)
  } catch { return empty(400) }
  if (!data) return empty(400)
  const response = await fetch(eventURL, {
    method:'POST', redirect:'manual', signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'text/plain','User-Agent':agent,'X-Forwarded-For':ip},
    body:JSON.stringify(data)
  })
  if (response.status !== 202) return empty(502)
  return empty(202, response.headers.get('x-plausible-dropped') === '1' ? {'x-plausible-dropped':'1'} : {})
}


// Fixed handlers behind the two first-party rewrites. Neither the request URL
// nor client-supplied headers can select the upstream destination.
export async function handle(request, resource) {
  const url = new URL(request.url)
  const h = request.headers
  if (process.env.VERCEL_ENV !== 'production' || url.origin !== origin || url.search) return empty(404)
  const js = resource === 'script'
  if (js ? !['GET','HEAD'].includes(request.method) : request.method !== 'POST') {
    return empty(405, {Allow: js ? 'GET, HEAD' : 'POST'})
  }
  if ((h.has('Sec-Fetch-Site') && !['same-origin','none'].includes(h.get('Sec-Fetch-Site'))) ||
      (h.has('Origin') && h.get('Origin') !== origin)) return empty(403)
  if (h.get('Sec-GPC') === '1' || /^(1|yes)$/i.test(h.get('DNT')) ||
      /bot|crawler|spider|headless|playwright|puppeteer|webdriver|lighthouse|synthetic|vercel-screenshot/i.test(h.get('User-Agent'))) {
    return empty(204)
  }
  try {
    return js ? await script(request.method) : await event(request)
  } catch { return empty(502) }
}
