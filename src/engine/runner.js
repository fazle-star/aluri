import { homePath } from '../routes.js'
import engine from './trace.py?raw'
import workerSource from './worker.js?raw'
import frameSource from './frame.js?raw'
// The iframe is sandboxed without allow-same-origin. Each run gets a new
// opaque-origin worker. All runtime resources come from local static assets.
let assets
export async function getAssets() {
  if (!assets)
    assets = Promise.all(
      [
        'pyodide.js',
        'pyodide.asm.js',
        'pyodide.asm.wasm',
        'python_stdlib.zip',
        'pyodide-lock.json',
      ].map(async (name, i) => {
        const resp = await fetch(homePath + 'runtime/' + name)
        if (!resp.ok) throw Error('Aset Python belum dapat dimuat.')
        return i < 2 ? resp.text() : resp.arrayBuffer()
      }),
    ).catch((e) => {
      assets = null
      throw e
    })
  return assets
}
export async function pythonRun(source, values, signal) {
  const [py, asm, ...files] = await getAssets()
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe')
    frame.sandbox = 'allow-scripts'
    frame.hidden = true
    frame.srcdoc =
      "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'\"><script>" +
      frameSource +
      '<\/script>'
    const script = [py, asm, workerSource].join('\n;\n')
    const finish = (err, val) => {
      clearTimeout(timer)
      frame.remove()
      window.removeEventListener('message', receive)
      signal.removeEventListener('abort', abort)
      if (err) reject(err)
      else resolve(val)
    }
    const abort = () => finish(new DOMException('Dibatalkan', 'AbortError'))
    const timeout = () =>
      finish(new Error('Waktu habis. Periksa perulangan atau coba sederhanakan kode.'))
    let timer = setTimeout(timeout, 26000),
      sent = false,
      started = false
    function receive(e) {
      if (e.source !== frame.contentWindow || e.origin !== 'null') return
      const data = e.data || {}
      if (data.ready && !sent) {
        sent = true
        frame.contentWindow.postMessage({ script, payload: { files, source, values, engine } }, '*')
      } else if (data.running && !started) {
        started = true
        clearTimeout(timer)
        timer = setTimeout(timeout, 5200)
      } else if (data.failure) {
        console.warn(data.failure)
        finish(
          Error(
            'Python belum bisa dimuat. Coba lagi di browser terbaru dengan dukungan WebAssembly.',
          ),
        )
      } else if (typeof data.result === 'string') {
        try {
          const r = JSON.parse(data.result)
          if (
            typeof r.prompt !== 'string' &&
            (!Array.isArray(r.steps) || !r.steps.length || r.steps.length > 650)
          )
            throw Error()
          finish(null, r)
        } catch {
          finish(Error('Hasil penelusuran tidak dapat dibaca.'))
        }
      }
    }
    signal.addEventListener('abort', abort, { once: true })
    window.addEventListener('message', receive)
    document.body.append(frame)
  })
}
