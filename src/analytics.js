// Only the public custom domain participates. Local builds and previews
// have no analytics requests.
const origin = 'https://kaikueppers.com'
const website = '2d930971-19ca-44b2-bdd8-3d3390b06679'
const production = location.origin === origin && window.top === window.self

// Keep known bots and automation out of the numbers.
const automated = /bot|crawler|spider|headless|playwright|puppeteer|webdriver|lighthouse|synthetic|vercel-screenshot/i.test(navigator.userAgent) ||
  navigator.webdriver || window.Cypress || window._phantom || window.__nightmare

function referral() {
  try {
    const url = new URL(document.referrer)
    if (/^https?:$/.test(url.protocol) && url.hostname !== location.hostname &&
        !url.username && !url.password && url.hostname.length <= 253 &&
        /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname)) return url.protocol + '//' + url.hostname + '/'
  } catch { /* No usable referral */ }
  return undefined
}

// The router passes a known project/essay key or the empty home key.
// Keep the same safe campaign labels across hash changes. Never forward the raw URL.
function pageURL(route) {
  const url = new URL(origin)
  url.hash = route
  const query = new URLSearchParams(location.search)
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const tag = query.get(key)
    if (tag && tag.length <= 40 && /^[a-z]+(?:[-_][a-z]+)*(?:[-_]20\d\d)?$/i.test(tag)) {
      url.searchParams.set(key, tag)
    }
  }
  return url.href
}

const pending = []
const approved = new WeakSet()
let previous
let ready = false

function flush() {
  if (!ready) return
  for (const view of pending.splice(0)) {
    // Supply only the sanitized pageview, never Umami's default URL or metadata.
    approved.add(view)
    window.umami.track(() => view)
  }
}

function install() {
  // Permit only objects passed by this router, once. Reject automatic events
  // and identification.
  window.portfolioBeforeSend = (type, payload) =>
    type === 'event' && approved.delete(payload) ? payload : null

  const script = document.createElement('script')
  script.src = '/u.js'
  script.defer = true
  script.referrerPolicy = 'no-referrer'
  script.crossOrigin = 'anonymous'
  Object.assign(script.dataset, {
    websiteId: website, domains: location.hostname, hostUrl: origin,
    autoTrack: 'false', fetchCredentials: 'omit',
    beforeSend: 'portfolioBeforeSend'
  })
  script.onload = () => {
    ready = typeof window.umami?.track === 'function'
    flush()
  }
  script.onerror = () => { pending.length = 0 }
  document.head.appendChild(script)
}

export function pageview(route) {
  if (!production || automated || !window.fetch || !window.ResizeObserver ||
      previous === route || pending.length >= 50) return
  const landing = previous === undefined
  previous = route
  pending.push({website, hostname: location.hostname, url: pageURL(route), referrer: landing ? referral() : undefined})
  if (landing) install()
  flush()
}
