import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only endpoint that runs the AI generator server-side so the API key
// never reaches the browser. POST /api/generate { prompt } -> { node }.
function aiGeneratorPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'pigment-ai-generator',
    configureServer(server) {
      // Make the key available to the handler's `new Anthropic()`.
      if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY
      server.middlewares.use('/api/generate', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        // Imported lazily so the SDK isn't pulled into the client bundle.
        const { handleGenerate } = await server.ssrLoadModule('/server/generate.ts')
        await handleGenerate(req, res)
      })
      // Page/selection AI edits: POST /api/edit { currentTree, instruction, scope }.
      server.middlewares.use('/api/edit', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        const { handleEdit } = await server.ssrLoadModule('/server/edit.ts')
        await handleEdit(req, res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), aiGeneratorPlugin(env)],
  }
})
