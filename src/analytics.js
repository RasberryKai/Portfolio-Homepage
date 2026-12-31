// Only the public custom domain participates. Local builds and previews
// have no analytics requests or local storage access.
const origin = 'https://kaikueppers.com'
const endpoint = origin + '/visits/event'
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
    return localStorage.getItem(preference) === 'true' ? 'off' : 'on'
  } catch {
    return 'disabled'
  }
}

let paused = false
export function setPaused(value) {
  if (value) {
    pending.length = 0
    if (window.plausible?.q) window.plausible.q.length = 0
  }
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
    if (url.origin !== origin && /^https?:$/.test(url.protocol)) return url.protocol + '//' + url.hostname + '/'
  } catch { /* No usable referral */ }
  return null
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

function allowed() {
  return !paused && privacyState() === 'on'
}

function install() {
  // Plausible v37 sends engagement outside transformRequest. Restrict its
  // endpoint to pageviews even on blur or after a mid-session opt-out.
  const send = window.fetch.bind(window)
  window.fetch = function (resource, options) {
    if (resource !== endpoint) return send(resource, options)
    let payload
    try { payload = JSON.parse(options?.body) } catch { return Promise.resolve(Response.error()) }
    if (!allowed() || payload?.n !== 'pageview') return Promise.resolve(Response.error())
    // Keep only the public origin
    // in Referer and never send the query string or site cookies.
    return send(endpoint, {...options, credentials: 'omit', referrerPolicy: 'origin', redirect: 'error'})
  }

  // Privacy-friendly analytics by Plausible
  window.plausible = window.plausible || function () {
    (window.plausible.q = window.plausible.q || []).push(arguments)
  }
  window.plausible.init = window.plausible.init || function (options) { window.plausible.o = options }
  window.plausible.init({
    endpoint, hashBasedRouting: true, autoCapturePageviews: false,
    outboundLinks: false, fileDownloads: false, formSubmissions: false,
    transformRequest({n, v, d, h, u}) {
      if (n !== 'pageview' || pending[0]?.url !== u) return null
      const {r} = pending.shift()
      if (!allowed()) return null
      return {n, v, d, h, u, r}
    }
  })
  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.crossOrigin = 'anonymous'
  script.src = '/visits/script.js'
  document.head.appendChild(script)
}

const pending = []
let previous
export function pageview(route) {
  if (!allowed() || !window.fetch || !window.ResizeObserver || previous === route || pending.length >= 50) return
  const landing = previous === undefined
  if (landing) install()
  previous = route
  const url = pageURL(route)
  pending.push({url, r: landing ? referral() : null})
  window.plausible('pageview', {url})
}
