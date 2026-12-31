import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// jsdom doesn't execute ES module scripts. Inline only our built, single-file
// entry for these tests. External resources stay disabled.
const index = readFileSync('dist/index.html', 'utf8')
const moduleTag = index.match(/<script type="module"[^>]*src="(\/assets\/[^"]+.js)"><\/script>/)
const js = readFileSync('dist' + moduleTag[1], 'utf8')
assert.doesNotMatch(js, /<\/script>|import\.meta/)
export const css = readFileSync('dist' + index.match(/href="(\/assets\/[^"]+.css)"/)[1], 'utf8')
export function builtPage(path) {
  return readFileSync('dist'+path, 'utf8').replace(moduleTag[0], '')
    .replace('</body>', () => '<script>' + js + '</script></body>')
}
export const html = builtPage('/index.html')
