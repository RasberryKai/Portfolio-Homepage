import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import routes from './vercel.json' with { type: 'json' }

const landings = routes.rewrites.filter(rule => rule.source.startsWith('/from/'))

// Let share crawlers see the requested URL without running React. Keep
// duplicate pages out of search results and share the homepage's assets.
function landingHTML(html, path) {
  const url = 'https://kaikueppers.com' + path
  return html
    .replace('<link rel="canonical" href="https://kaikueppers.com/"/>',
      '<meta name="robots" content="noindex,follow"/>\n<link rel="canonical" href="' + url + '"/>')
    .replace('property="og:url" content="https://kaikueppers.com/"', 'property="og:url" content="' + url + '"')
}

// Exercise the production routes locally without proxying analytics.
function localRoutes(server) {
  server.middlewares.use((req, res, next) => {
    const { pathname, search } = new URL(req.url, 'http://localhost')
    const landing = landings.find(rule => rule.source === pathname)
    if (landing) {
      if (!server.transformIndexHtml) req.url = landing.destination + search
      return next()
    }
    if (pathname === '/u.js' || /^\/(from|api)\//.test(pathname)) {
      res.writeHead(404)
      return res.end()
    }
    next()
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'linkedin-landings',
    enforce: 'post',
    configureServer: localRoutes,
    configurePreviewServer: localRoutes,
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return
      const path = new URL(ctx.originalUrl || ctx.path, 'http://localhost').pathname
      if (landings.some(rule => rule.source === path)) return landingHTML(html, path)
    },
    generateBundle(_, bundle) {
      for (const {source, destination} of landings) {
        this.emitFile({
          type: 'asset', fileName: destination.slice(1),
          source: landingHTML(bundle['index.html'].source, source)
        })
      }
    }
  }]
})
