function sandboxFrame() {
  let worker
  addEventListener('message', (e) => {
    if (e.source !== parent || worker || !e.data?.script) return
    try {
      worker = new Worker(
        URL.createObjectURL(new Blob([e.data.script], { type: 'application/javascript' })),
      )
      worker.onmessage = (m) => parent.postMessage(m.data, '*')
      worker.onerror = (e) =>
        parent.postMessage({ failure: e.message || 'Worker tidak tersedia' }, '*')
      worker.postMessage(e.data.payload)
    } catch (err) {
      parent.postMessage({ failure: String(err) }, '*')
    }
  })
  parent.postMessage({ ready: true }, '*')
}

sandboxFrame()
