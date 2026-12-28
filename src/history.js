// Preserve the previous key when aluri is served from the same origin.
export const HISTORY = 'jejak.history'
export const ENABLED = 'aluri.history.enabled'
export const MAX_HISTORY = 18

function decode(raw) {
  try {
    const rows = JSON.parse(raw)
    if (!Array.isArray(rows)) return []
    const seen = new Set()
    return rows
      .filter((r) => {
        if (
          !r ||
          typeof r.source !== 'string' ||
          !r.source.trim() ||
          r.source.length > 18000 ||
          typeof r.label !== 'string' ||
          !Number.isFinite(r.time) ||
          !Number.isFinite(new Date(r.time).getTime()) ||
          seen.has(r.source)
        )
          return false
        seen.add(r.source)
        return true
      })
      .slice(0, MAX_HISTORY)
      .map(({ label, source, time }) => ({ label: label.slice(0, 80), source, time }))
  } catch {
    return []
  }
}

export function createHistoryStore(getStorage = () => window.localStorage) {
  const listeners = new Set()
  let state = { items: [], enabled: true, temporary: false, preferenceLost: false }
  function update(changes) {
    state = { ...state, ...changes }
    for (const notify of listeners) notify()
  }
  function refresh() {
    try {
      const store = getStorage()
      const enabled = state.preferenceLost ? state.enabled : store.getItem(ENABLED) !== 'false'
      update({ enabled, items: state.temporary ? state.items : decode(store.getItem(HISTORY)) })
    } catch {
      update({ temporary: true, preferenceLost: true })
    }
  }
  function write(items) {
    let temporary = false
    try {
      if (items.length) getStorage().setItem(HISTORY, JSON.stringify(items))
      else getStorage().removeItem(HISTORY)
    } catch {
      temporary = true
    }
    update({ items, temporary })
    return !temporary
  }
  refresh()
  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => state,
    onStorage(event) {
      if (event.key === null || event.key === HISTORY) {
        update({ items: decode(event.newValue), temporary: false })
      }
      if (event.key === null || event.key === ENABLED) {
        update({ enabled: event.newValue !== 'false', preferenceLost: false })
      }
    },
    setEnabled(enabled) {
      let preferenceLost = false
      try {
        getStorage().setItem(ENABLED, String(enabled))
      } catch {
        preferenceLost = true
      }
      update({ enabled, preferenceLost })
    },
    remember(source, label) {
      refresh()
      if (!state.enabled || !source.trim() || source.length > 18000) return true
      const row = { source, label, time: Date.now() }
      return write(
        [row, ...state.items.filter((item) => item.source !== source)].slice(0, MAX_HISTORY),
      )
    },
    clear: () => write([]),
  }
}
