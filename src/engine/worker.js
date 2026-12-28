function runWorker() {
  self.onmessage = async ({ data: { files, source, values, engine } }) => {
    try {
      const indexURL = 'https://runtime.invalid/'
      const names = ['pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
      self.fetch = async (url) => {
        const i = names.findIndex((s) => String(url) === indexURL + s)
        if (i < 0) throw Error('Offline')
        return new Response(files[i], {
          headers: {
            'Content-Type': ['application/wasm', 'application/zip', 'application/json'][i],
          },
        })
      }
      const py = await loadPyodide({ indexURL, jsglobals: Object.create(null) })
      py.globals.set('source_text', source)
      py.globals.set('input_list', JSON.stringify(values))
      self.postMessage({ running: true })
      const result = py.runPython(engine + '\ntrace_code(source_text,json.loads(input_list))')
      self.postMessage({ result })
    } catch (err) {
      self.postMessage({ failure: String(err).slice(-240) })
    }
  }
}

runWorker()
