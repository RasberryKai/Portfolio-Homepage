// Optional argument: an inspected local copy of the public tracker.
// The default double implements its queue and transform contract offline.
import {html} from './build.mjs'
import proxy from '../api/event.js'
import routes from '../vercel.json' with {type:'json'}
import {JSDOM, VirtualConsole} from 'jsdom'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const tracker = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : `
{
  const {q = [], o} = window.plausible
  if (!o.hashBasedRouting || o.autoCapturePageviews) throw Error('Unexpected pageview configuration')
  window.plausible = (n, {url: u} = {}) => {
    const data = o.transformRequest({n, u, v:37, d:location.hostname, h:1})
    if (data) fetch(o.endpoint, {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify(data)})
  }
  window.plausible.v = 'mock'
  for (const args of q) window.plausible(...args)
}
`
const home = 'https://kaikueppers.com/'
const wait = (ms = 150) => new Promise(resolve => setTimeout(resolve, ms))
const errors = []
const upstream = []
process.env.VERCEL_ENV = 'production'
globalThis.fetch = async (target, options) => {
  assert.equal(target, 'https://plausible.io/api/event')
  upstream.push(JSON.parse(options.body))
  return new Response(null, {status:202})
}
const consoleLog = new VirtualConsole().on('jsdomError', e => errors.push(e.message)).on('error', e => errors.push(String(e)))

async function visit(url, setup = () => {}, referrer) {
  const views = []
  const deliveries = []
  const dom = new JSDOM(html, {url, referrer, pretendToBeVisual:true, runScripts:'dangerously',
    virtualConsole:consoleLog, beforeParse(w) {
      w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {}
      w.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }
      w.Response = Response
      w.fetch = async (target, options) => {
        assert.equal(target, home + 'visits/event')
        assert.equal(options.method, 'POST')
        assert.equal(options.credentials, 'omit')
        assert.equal(options.referrerPolicy, 'origin')
        const event = JSON.parse(options.body)
        views.push(event)
        const response = proxy.fetch(new Request(target, {
          method: 'POST',
          headers: {...options.headers, origin:w.location.origin,
            'user-agent':'Mozilla/5.0', 'x-vercel-forwarded-for':'192.0.2.1'},
          body:options.body
        }))
        deliveries.push(response)
        return response
      }
      setup(w)
    }})
  const w = dom.window
  for (let i=0; i<40 && !w.document.querySelector('main'); i++) await wait(50)
  await wait()
  function load() {
    const scripts = w.document.head.querySelectorAll('script[src]')
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, home + 'visits/script.js')
    assert.equal(scripts[0].referrerPolicy, 'no-referrer')
    assert.equal(scripts[0].crossOrigin, 'anonymous')
    w.eval(tracker)
  }
  async function go(hash) { w.location.hash = hash; await wait() }
  async function checkDelivery() {
    for (const response of await Promise.all(deliveries)) assert.equal(response.status,202)
    assert.deepEqual(upstream.splice(0), views)
  }
  return {w, views, load, go, checkDelivery}
}

{
  const tags = '?utm_source=linkedin&utm_medium=profile&utm_campaign=portfolio&utm_content=featured'
  const {w, views, load, go, checkDelivery} = await visit(home + tags + '&email=private&gclid=123&utm_term=name#lectern',
    undefined, 'https://www.linkedin.com/in/private?secret=hidden')
  await go('tradity')
  await go('lectern')
  load()
  assert.equal(views.length, 3)
  assert.equal(views[0].r, 'https://www.linkedin.com/')
  assert.equal(views[0].u, home + tags + '#lectern')
  w.history.back()
  await wait()
  assert.equal(w.location.hash, '#tradity')
  await go('work')
  await go('projects')
  await go('private-token')
  await go('qualitas-pro')
  await go('cgi-door-james')
  await go('working-with-ai-agents')
  w.dispatchEvent(new w.Event('blur'))
  w.plausible('Outbound Link: Click')
  assert.deepEqual(views.slice(1).map(e => e.u), ['#tradity','#lectern','#tradity','','#qualitas-pro','#cgi-door-james','#working-with-ai-agents'].map(route => home + tags + route))
  assert.ok(views.slice(1).every(e => e.r === null))
  for (const e of views) {
    assert.deepEqual(Object.keys(e).sort(), ['d','h','n','r','u','v'])
    assert.equal(e.d, 'kaikueppers.com')
    assert.equal(e.h, 1)
    assert.equal(e.n, 'pageview')
  }
  console.log('PASS  Plausible',w.plausible.v, 'direct entry, delayed load, project navigation, back, anchors, referrer and tags')
  w.document.querySelector('.analytics-notice button').click()
  await go('lectern')
  assert.equal(w.localStorage.plausible_ignore, 'true')
  assert.equal(views.length, 8)
  await checkDelivery()
  w.close()
}
{
  const {w, views, load, go, checkDelivery} = await visit(home+'?utm_source=cv&utm_campaign=portfolio&utm_content=someone%40example.com&utm_medium=98765')
  load()
  await go('projects')
  assert.equal(views.length, 1)
  assert.equal(views[0].r, null)
  assert.equal(views[0].u, home+'?utm_source=cv&utm_campaign=portfolio')
  w.document.querySelector('.cover.lectern').click()
  await wait()
  assert.equal(views.length, 2)
  assert.equal(views[1].u, home+'?utm_source=cv&utm_campaign=portfolio#lectern')
  await checkDelivery()
  w.close()
}
for (const [url, setup] of [
  ['https://portfolio-preview.vercel.app/'], ['http://localhost/'],
  [home, w => { w.localStorage.plausible_ignore = 'true' }],
  [home, w => { w.navigator.doNotTrack = '1' }],
  [home, w => { w.navigator.globalPrivacyControl = true }],
  [home, w => Object.defineProperty(w.navigator,'webdriver',{value:true})],
  [home, w => Object.defineProperty(w.navigator,'userAgent',{value:'Headless browser'})],
  [home, w => Object.defineProperty(w, 'localStorage', {get(){throw Error('disabled')}})]
]) {
  const {w, views, checkDelivery} = await visit(url, setup)
  assert.equal(w.document.querySelectorAll('script[src]').length, 0)
  assert.equal(views.length, 0)
  assert.ok(w.document.querySelector('.cover.lectern'))
  await checkDelivery()
  w.close()
}
for (const {destination} of routes.redirects) {
  const entry = new URL(destination, home).href
  const {w, views, load, checkDelivery} = await visit(entry)
  load()
  for (const selector of ['.cover.qualitas-pro', '.next-project', '.next-project', '.next-project', '.all-work', '.essay-link']) {
    w.document.querySelector(selector).click()
    await wait()
  }
  assert.deepEqual(views.map(view => view.u), [
    '', '#qualitas-pro', '#lectern', '#tradity', '#cgi-door-james', '', '#working-with-ai-agents'
  ].map(hash => entry + hash))
  await checkDelivery()
  w.close()
}
console.log('PASS  Both LinkedIn links through the built app and event function to a mock upstream')
assert.deepEqual(errors, [])
console.log('PASS  Click navigation, campaign filtering, opt-out, GPC, DNT, automation, blocked storage and previews')
