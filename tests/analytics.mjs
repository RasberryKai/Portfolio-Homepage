// Optional argument: an inspected local copy of the public Umami tracker.
// Neither mode loads external resources or sends real requests.
import {html, builtPage} from './build.mjs'
import routes from '../vercel.json' with {type:'json'}
import {JSDOM, VirtualConsole} from 'jsdom'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const tracker = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : `
{
  const config = document.currentScript.dataset
  async function send(type, payload) {
    const view = await window[config.beforeSend](type, payload)
    if (view) await fetch(config.hostUrl + '/api/send', {
      method:'POST', credentials:config.fetchCredentials,
      headers:{'Content-Type':'application/json'}, body:JSON.stringify({type, payload:view})
    })
  }
  window.umami = {
    track: arg => send('event', typeof arg === 'function' ? arg({}) : arg),
    identify: data => send('identify', data)
  }
}
`
const home = 'https://kaikueppers.com/'
const website = '2d930971-19ca-44b2-bdd8-3d3390b06679'
const wait = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms))
const errors = []
const consoleLog = new VirtualConsole().on('jsdomError', e => errors.push(e.message)).on('error', e => errors.push(String(e)))

async function visit(url, setup = () => {}, referrer) {
  const views = []
  const landing = routes.rewrites.find(rule => rule.source === new URL(url).pathname && rule.source.startsWith('/from/'))
  const dom = new JSDOM(landing ? builtPage(landing.destination) : html, {url, referrer, pretendToBeVisual:true, runScripts:'dangerously',
    virtualConsole:consoleLog, beforeParse(w) {
      w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {}
      w.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }
      w.fetch = async (target, options) => {
        // Record assertion failures even if the tracker catches fetch errors.
        try {
          assert.equal(target, home + 'api/send')
          assert.equal(options.method, 'POST')
          assert.equal(options.credentials, 'omit')
          assert.equal(options.headers['Content-Type'], 'application/json')
          const event = JSON.parse(options.body)
          const {url, referrer} = event.payload
          assert.deepEqual(event, {type:'event', payload:{
            website, hostname:'kaikueppers.com', url, ...(referrer ? {referrer} : {})
          }})
          views.push(event.payload)
        } catch (error) { errors.push(error) }
        return Response.json({cache:'mock'})
      }
      setup(w)
    }})
  const w = dom.window
  for (let i=0; i<40 && !w.document.querySelector('main'); i++) await wait(50)
  await wait()
  async function load() {
    const scripts = w.document.head.querySelectorAll('script[src]')
    assert.equal(scripts.length, 1)
    const script = scripts[0]
    assert.equal(script.src, home + 'u.js')
    assert.equal(script.referrerPolicy, 'no-referrer')
    assert.equal(script.crossOrigin, 'anonymous')
    assert.deepEqual({...script.dataset}, {
      websiteId:website, domains:'kaikueppers.com', hostUrl:'https://kaikueppers.com',
      autoTrack:'false', fetchCredentials:'omit', beforeSend:'portfolioBeforeSend'
    })
    Object.defineProperty(w.document, 'currentScript', {value:script, configurable:true})
    w.eval(tracker)
    delete w.document.currentScript
    script.dispatchEvent(new w.Event('load'))
    await wait()
  }
  async function go(hash) { w.location.hash = hash; await wait() }
  return {w, views, load, go}
}

{
  const tags = '?utm_source=linkedin&utm_medium=profile&utm_campaign=portfolio&utm_content=featured'
  const {w, views, load, go} = await visit(home + tags + '&email=private&gclid=123&utm_term=name#lectern',
    undefined, 'https://www.linkedin.com/in/private?secret=hidden')
  await go('tradity')
  await go('lectern')
  await load()
  assert.equal(views.length, 3)
  assert.equal(views[0].referrer, 'https://www.linkedin.com/')
  assert.equal(views[0].url, home + tags + '#lectern')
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
  await w.umami.track('click')
  await w.umami.track({website, url:home+'?secret=hidden'})
  await w.umami.identify({id:'invalid'})
  assert.deepEqual(views.slice(1).map(e => e.url), ['#tradity','#lectern','#tradity','','#qualitas-pro','#cgi-door-james','#working-with-ai-agents'].map(route => home + tags + route))
  assert.ok(views.slice(1).every(e => !e.referrer))
  assert.equal(views.length, 8)
  w.close()
  console.log('PASS  Umami direct entry, delayed load, navigation, back, anchors and filtering')
}

for (const referrer of [undefined, home+'private', 'http://127.0.0.1/token', 'https://user:pass@example.com/']) {
  const {w, views, load, go} = await visit(home+'?utm_source=cv&utm_campaign=portfolio-2026&utm_content=someone%40example.com&utm_medium=98765#secret', undefined, referrer)
  await load()
  await go('projects')
  assert.equal(views.length, 1)
  assert.equal(views[0].referrer, undefined)
  assert.equal(views[0].url, home+'?utm_source=cv&utm_campaign=portfolio-2026')
  w.close()
}

for (const [url, setup] of [
  ['https://portfolio-preview.vercel.app/'], ['http://localhost/'], ['https://www.kaikueppers.com/'],
  [home, w => Object.defineProperty(w.navigator,'webdriver',{value:true})],
  [home, w => Object.defineProperty(w.navigator,'userAgent',{value:'Headless browser'})]
]) {
  const {w, views} = await visit(url, setup)
  assert.equal(w.document.querySelectorAll('script[src]').length, 0)
  assert.equal(views.length, 0)
  assert.ok(w.document.querySelector('.cover.lectern'))
  w.close()
}

// Browser privacy signals and the retired opt-out key do not affect pageviews.
{
  const {w, views, load} = await visit(home, w => {
    w.navigator.doNotTrack = '1'
    w.navigator.globalPrivacyControl = true
    w.localStorage.plausible_ignore = 'true'
  })
  await load()
  assert.equal(views.length, 1)
  w.close()
}
console.log('PASS  Automation, preview isolation, unsafe URL filtering and ignored privacy signals')

for (const path of ['/from/linkedin', '/from/linkedin-about']) {
  const entry = new URL(path, home).href
  for (const setup of [
    w => { w.navigator.globalPrivacyControl = true },
    w => { w.navigator.doNotTrack = '1' },
    w => { w.localStorage.plausible_ignore = 'true' },
    w => { w.localStorage['umami.disabled'] = '1' },
    w => Object.defineProperty(w.navigator, 'userAgent', {value:'LinkedInBot/1.0'})
  ]) {
    const {w, views, go} = await visit(entry, setup)
    await go('lectern')
    assert.ok(w.document.querySelector('.next-project'))
    assert.equal(w.document.querySelector('script[src]'), null)
    assert.deepEqual(views, [])
    w.close()
  }
  {
    const {w, views, load} = await visit(entry + '?utm_source=linkedin&token=private#lectern')
    await load()
    assert.deepEqual(views.map(v => v.url), [entry + '?utm_source=linkedin#lectern'])
    w.close()
  }
  const {w, views, load} = await visit(entry, undefined, 'https://www.linkedin.com/in/private')
  await load()
  assert.equal(w.document.querySelector('link[rel=canonical]').href, entry)
  assert.equal(w.location.href, entry)
  assert.equal(views[0].referrer, 'https://www.linkedin.com/')
  for (const selector of ['.cover.qualitas-pro', '.next-project', '.next-project', '.next-project', '.all-work', '.essay-link']) {
    w.document.querySelector(selector).click()
    await wait()
  }
  assert.deepEqual(views.map(view => view.url), [
    '', '#qualitas-pro', '#lectern', '#tradity', '#cgi-door-james', '', '#working-with-ai-agents'
  ].map(hash => entry + hash))
  assert.equal(w.location.pathname, path)
  assert.ok(views.slice(1).every(view => !view.referrer))
  w.history.back()
  await wait()
  assert.equal(views.length, 8)
  assert.equal(views.at(-1).url, entry)
  w.close()
}
assert.deepEqual(errors, [])
console.log('PASS  Both LinkedIn links through the built app to mocked /api/send')
