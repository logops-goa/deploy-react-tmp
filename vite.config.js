import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function healthEndpoint() {
  const respond = (req, res, next) => {
    if (req.url !== '/health') return next()

    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ status: 'healthy' }))
  }

  return {
    name: 'health-endpoint',
    configureServer(server) {
      server.middlewares.use(respond)
    },
    configurePreviewServer(server) {
      server.middlewares.use(respond)
    },
  }
}

export default defineConfig({
  plugins: [react(), healthEndpoint()],
})