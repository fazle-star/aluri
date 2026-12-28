export default function aluriAiDev() {
  return {
    name: 'aluri-ai-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/aluri-ai', async (req, res) => {
        const send = (status, data) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(JSON.stringify(data))
        }
        const address = req.socket.remoteAddress
        if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address)) {
          return send(403, { error: 'Hanya untuk pengujian lokal.' })
        }
        if (req.method !== 'POST') return send(405, { error: 'Gunakan POST.' })
        const origin = req.headers.origin
        if (origin !== 'http://' + req.headers.host) {
          return send(403, { error: 'Origin tidak diizinkan.' })
        }
        if (!req.headers['content-type']?.includes('application/json')) {
          return send(415, { error: 'Gunakan JSON.' })
        }
        const token = process.env.ALURI_AI_TEST_TOKEN
        if (!token) return send(503, { error: 'Token tes lokal belum disetel.' })
        try {
          const chunks = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size > 12000) return send(413, { error: 'Input terlalu panjang.' })
            chunks.push(chunk)
          }
          const body = Buffer.concat(chunks).toString('utf8')
          const response = await fetch(
            'https://aluri-ai.fazle-star.workers.dev/ask',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
              },
              body,
              signal: AbortSignal.timeout(30000),
            },
          )
          const data = await response.json()
          return send(response.status, response.ok
            ? { answer: data.answer }
            : { error: 'AI belum tersedia. Coba hint lokal.' })
        } catch {
          return send(503, { error: 'AI belum tersedia. Coba hint lokal.' })
        }
      })
    },
  }
}