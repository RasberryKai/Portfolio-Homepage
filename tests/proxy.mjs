import assert from 'node:assert/strict'
import script from '../api/script.js'
import event from '../api/event.js'
import config from '../vercel.json' with { type: 'json' }

assert.deepEqual(config.rewrites, [
  {source:'/visits/script.js', destination:'/api/script'},
  {source:'/visits/event', destination:'/api/event'}
])
const origin = 'https://kaikueppers.com'
const example = {n:'pageview', v:37, d:'kaikueppers.com', h:1, u:origin+'/', r:null}
const agent = 'Mozilla/5.0'
const ip = '192.0.2.1'
const headers = {
  origin, 'content-type':'text/plain;charset=UTF-8', 'user-agent':agent,
  'x-vercel-forwarded-for':ip, 'sec-fetch-site':'same-origin',
  cookie:'discard', authorization:'discard', 'x-debug-request':'true',
  'x-forwarded-for':'192.0.2.44', 'cf-connecting-ip':'192.0.2.55'
}
const calls = []
let response = () => new Response(null, {status:202})
globalThis.fetch = async (target, options) => {
  calls.push({target, options})
  return response()
}
function post(payload=example, extra={}, url=origin+'/visits/event') {
  const h = new Headers(headers)
  for (const [k,v] of Object.entries(extra)) v === null ? h.delete(k) : h.set(k,v)
  return event.fetch(new Request(url, {method:'POST', headers:h,
    body:typeof payload === 'string' ? payload : JSON.stringify(payload)}))
}
const getScript = (extra={}, method='GET') => script.fetch(new Request(origin+'/visits/script.js', {
  method, headers:{...headers,...extra}
}))
async function status(promise, expected) {
  const result = await promise
  assert.equal(result.status, expected)
  assert.equal(await result.text(), '')
  assert.match(result.headers.get('cache-control'), /no-store/)
}

process.env.VERCEL_ENV = 'preview'
await status(post(), 404)
await status(getScript(), 404)
process.env.VERCEL_ENV = 'production'
await status(post(example, {}, 'https://preview.vercel.app/api/event'), 404)
await status(post(example, {}, origin+'/api/event?url=https://example.com/'), 404)
await status(getScript({},'POST'), 405)
await status(event.fetch(new Request(origin+'/api/event')), 405)
for (const h of [{'sec-gpc':'1'}, {dnt:'1'}, {'user-agent':'Headless browser'}]) {
  await status(getScript(h),204)
  await status(post(example,h),204)
}
for (const h of [{origin:'null'}, {origin:'https://example.com'}, {'sec-fetch-site':'cross-site'}]) {
  await status(getScript(h),403)
  await status(post(example,h),403)
}
await status(post(example, {origin:null}),403)
await status(post(example, {'content-type':'application/xml'}),415)
await status(post(example, {'content-encoding':'gzip'}),415)
await status(post('x'.repeat(2050)),413)
await status(post('{'),400)
for (const invalid of [{n:'engagement'},{d:'example.org'},{h:0},{u:origin+'/#unknown'},
  {u:origin+'/private'},{u:'https://example.com/'},{u:'https://name@kaikueppers.com/'}]) {
  await status(post({...example,...invalid}),400)
}
for (const bad of [null,'','invalid','192.0.2.4, 192.0.2.1']) {
  await status(post(example,{'x-vercel-forwarded-for':bad}),503)
}
assert.equal(calls.length,0)

response = () => new Response('/* mock */',{headers:{'content-type':'text/javascript','set-cookie':'discard'}})
const js = await getScript()
assert.equal(js.status,200)
assert.equal(await js.text(),'/* mock */')
assert.equal(js.headers.has('set-cookie'),false)
const first = calls.shift()
assert.equal(first.target,'https://plausible.io/js/pa-6noGSBtfrR8ZKhbKr8oKR.js')
assert.equal(first.options.headers,undefined)
assert.equal(first.options.redirect,'manual')

response = () => new Response(null,{status:202,headers:{'x-plausible-dropped':'1','set-cookie':'discard'}})
const data = {...example, u:origin+'/?utm_source=linkedin&email=hidden&utm_content=featured#lectern',
  r:'https://www.linkedin.com/in/example?query=discard', props:{ignore:true}}
const result = await post(data)
assert.equal(result.headers.get('x-plausible-dropped'),'1')
assert.equal(result.headers.has('set-cookie'),false)
await status(result,202)
const {target,options} = calls.shift()
assert.equal(target,'https://plausible.io/api/event')
assert.equal(options.redirect,'manual')
assert.deepEqual(options.headers,{'Content-Type':'text/plain','User-Agent':agent,'X-Forwarded-For':ip})
assert.deepEqual(JSON.parse(options.body), {...example,
  u:origin+'/?utm_source=linkedin&utm_content=featured#lectern', r:'https://www.linkedin.com/'})

const metadata = {origin:null,'sec-fetch-mode':'cors','sec-fetch-dest':'empty',referer:origin+'/',
  'x-vercel-forwarded-for':'2001:db8::1'}
await status(post(example,metadata),202)
assert.equal(calls.shift().options.headers['X-Forwarded-For'],'2001:db8::1')
await status(post(example,{...metadata,origin:'null'}),403)
await status(post(example,{...metadata,referer:origin+'/?utm_source=linkedin'}),403)
assert.equal(calls.length,0)
response = () => Response.redirect('https://example.org/')
await status(post(),502)
await status(getScript(),502)
response = () => { throw Error('offline') }
await status(post(),502)
await status(getScript(),502)
console.log('PASS  Vercel functions, fixed upstreams, privacy, origin fallback, IP, sanitization and failures')
