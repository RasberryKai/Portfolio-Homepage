// Only the public custom domain participates. Local builds and previews
// have no analytics requests or local storage access.
const origin = 'https://kaikueppers.com'
const website = '2d930971-19ca-44b2-bdd8-3d3390b06679'
// Reuse the existing footer key so prior opt-outs stay in force.
const preference = 'plausible_ignore'
export const production = location.origin === origin && window.top === window.self

function excluded() {
  return navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => /^(1|yes)$/i.test(v)) ||
    /bot|crawler|spider|headless|playwright|puppeteer|webdriver|lighthouse|synthetic|vercel-screenshot/i.test(navigator.userAgent) ||
    navigator.webdriver || window.Cypress || window._phantom || window.__nightmare
}

export function privacyState() {
  if (!production || excluded()) return 'disabled'
  try {
    if (localStorage.getItem('umami.disabled')) return 'disabled'
    if (paused) return 'session'
    return localStorage.getItem(preference) === 'true' ? 'off' : 'on'
  } catch {
    return 'disabled'
  }
}

let paused = false
export function setPaused(value) {
  if (value) pending.length = 0
  try {
    if (value) localStorage.setItem(preference, 'true')
    else localStorage.removeItem(preference)
    paused = false
    return privacyState()
  } catch {
    paused = true
    return 'session'
  }
}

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
    if (privacyState() !== 'on') return
    // Supply only the sanitized pageview, never Umami's default URL or metadata.
    approved.add(view)
    window.umami.track(() => view)
  }
}

function install() {
  // Permit only objects passed by this router, once. Reject automatic events,
  // identification and any calls made after preferences change.
  window.portfolioBeforeSend = (type, payload) =>
    type === 'event' && approved.delete(payload) && privacyState() === 'on' ? payload : null
  window.addEventListener('storage', () => {
    if (privacyState() !== 'on') pending.length = 0
  })

  const script = document.createElement('script')
  script.src = '/u.js'
  script.defer = true
  script.referrerPolicy = 'no-referrer'
  script.crossOrigin = 'anonymous'
  Object.assign(script.dataset, {
    websiteId: website, domains: location.hostname, hostUrl: origin,
    autoTrack: 'false', doNotTrack: 'true', fetchCredentials: 'omit',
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
  if (privacyState() !== 'on' || !window.fetch || !window.ResizeObserver ||
      previous === route || pending.length >= 50) return
  const landing = previous === undefined
  previous = route
  pending.push({website, hostname: location.hostname, url: pageURL(route), referrer: landing ? referral() : undefined})
  if (landing) install()
  flush()
}
