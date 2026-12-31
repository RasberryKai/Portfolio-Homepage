import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import config from '../vercel.json' with { type:'json' }
import {css} from './build.mjs'

const links = [
  ['/from/linkedin','featured'],
  ['/from/linkedin-about','about']
]
const expected = links.map(([source, label]) => ({
  source, destination:'/?utm_source=linkedin&utm_medium=profile&utm_content='+label, permanent:false
}))
assert.deepEqual(config.redirects, expected)
assert.deepEqual(config.rewrites.map(({source,destination}) => [source, destination]), [
  ['/u.js','https://umami.kueppers-brosch.de/script.js'],
  ['/api/send','https://umami.kueppers-brosch.de/api/send']
])
// Browsers send same-origin cookies with the script request, so /u.js must accept them.
for (const {source, has, missing} of config.rewrites) {
  assert.deepEqual(has, [{type:'host', value:'kaikueppers[.]com'}])
  assert.deepEqual(missing.map(rule => rule.key), source === '/u.js' ?
    ['sec-fetch-site','authorization'] : ['sec-fetch-site','authorization','cookie'])
}
assert.ok(config.headers[0].headers.some(h => h.key === 'Referrer-Policy' && h.value === 'strict-origin'))
const files = readdirSync('dist', {recursive:true,withFileTypes:true})
  .filter(entry => entry.isFile()).map(entry => (entry.parentPath+'/'+entry.name).slice(4))
const text = files.filter(path => /\.(js|css|html)$/.test(path))
  .map(path => readFileSync('dist'+path,'utf8')).join('\n')
for (const file of files) {
  assert.ok(readFileSync('dist'+file).length > 0)
  if (file.startsWith('/assets/')) assert.ok(text.includes(file),file)
}
for (const match of text.matchAll(/\/assets\/[\w.-]+\.(?:woff2|webp|jpg|js|css)/g)) {
  assert.ok(files.includes(match[0]),match[0])
}
assert.match(css,/prefers-reduced-motion/)
assert.match(css,/max-width:759px/)
assert.match(css,/:focus-visible/)
console.log('PASS  Two campaign destinations, responsive CSS, keyboard focus and '+files.length+' output files')

// Optional HTTP checks against an already-running local production preview.
if (process.argv[2]) {
  const base = new URL(process.argv[2])
  assert.equal(base.hostname,'127.0.0.1')
  const request = path => fetch(new URL(path,base), {redirect:'manual'})
  for (const {source,destination} of expected) {
    const response = await request(source)
    assert.equal(response.status,307)
    assert.equal(response.headers.get('location'),destination)
    const page = await request(destination+'#lectern')
    assert.equal(await page.text(),readFileSync('dist/index.html','utf8'))
  }
  for (const path of files) {
    const response = await request(path === '/index.html' ? '/' : path)
    assert.equal(response.status,200,path)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync('dist'+path),path)
  }
  for (const path of ['/from/unknown','/u.js','/api/send']) {
    assert.equal((await request(path)).status,404)
  }
  console.log('PASS  Local production HTTP redirects, preview isolation and all built files')
}
