import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import routes from './vercel.json' with { type: 'json' }

// Exercise the same entry links in development and local production previews.
// Local servers never fetch the analytics script or relay events.
function localRoutes(server) {
  server.middlewares.use((req, res, next) => {
    const { pathname } = new URL(req.url, 'http://localhost')
    const redirect = routes.redirects.find(rule => rule.source === pathname)
    if (redirect) {
      res.writeHead(307, { Location: redirect.destination })
      return res.end()
    }
    if (routes.rewrites.some(rule => rule.source === pathname) || /^\/(from|api)\//.test(pathname)) {
      res.writeHead(404)
      return res.end()
    }
    next()
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'local-routes',
    configureServer: localRoutes,
    configurePreviewServer: localRoutes
  }]
})
