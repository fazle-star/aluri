import assert from 'node:assert/strict'
import test from 'node:test'
import { createHistoryStore, HISTORY, ENABLED } from '../src/history.js'

function browser() {
  const data = new Map()
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  }
}

test('18 kode terbaru, tanpa duplikat, bisa dimuat ulang di profil yang sama', () => {
  const a = browser(),
    store = createHistoryStore(() => a)
  for (let i = 1; i <= 23; i++) store.remember('print(' + i + ')', String(i))
  store.remember('print(9)', 'ulang')
  const rows = createHistoryStore(() => a).getSnapshot().items
  assert.equal(rows.length, 18)
  assert.equal(rows[0].label, 'ulang')
  assert.equal(rows.at(-1).label, '6')
  assert.equal(rows.filter((r) => r.source === 'print(9)').length, 1)
  assert.deepEqual(createHistoryStore(() => browser()).getSnapshot().items, [])
})

test('menonaktifkan penyimpanan tidak menghapus kode lama, hapus tidak mengubah preferensi', () => {
  const storage = browser(),
    store = createHistoryStore(() => storage)
  store.remember('a = 1', 'satu')
  store.setEnabled(false)
  const afterReload = createHistoryStore(() => storage)
  afterReload.remember('b = 2', 'dua')
  assert.equal(afterReload.getSnapshot().items.length, 1)
  assert.equal(afterReload.getSnapshot().items[0].source, 'a = 1')
  assert.ok(afterReload.clear())
  assert.equal(storage.getItem(HISTORY), null)
  assert.equal(storage.getItem(ENABLED), 'false')
})

test('format lama tetap terbaca, JSON rusak tidak menghentikan editor', () => {
  const storage = browser()
  storage.setItem(HISTORY, 'ini bukan JSON')
  const store = createHistoryStore(() => storage)
  assert.deepEqual(store.getSnapshot().items, [])
  const row = { source: 'a=1', label: 'kode lama', time: 1 }
  storage.setItem(HISTORY, JSON.stringify([null, 42, {}, row, row]))
  assert.deepEqual(createHistoryStore(() => storage).getSnapshot().items, [row])
})

test('riwayat dan preferensi diperbarui saat tab lain mengubah keduanya', () => {
  const storage = browser(),
    store = createHistoryStore(() => storage)
  let events = 0
  const unsubscribe = store.subscribe(() => events++)
  const row = { source: 'x = 1', label: 'x', time: 1200 }
  store.onStorage({ key: HISTORY, newValue: JSON.stringify([row]) })
  assert.deepEqual(store.getSnapshot().items, [row])
  store.onStorage({ key: ENABLED, newValue: 'false' })
  assert.equal(store.getSnapshot().enabled, false)
  store.onStorage({ key: null, newValue: null })
  assert.deepEqual(store.getSnapshot().items, [])
  assert.equal(events, 4)
  unsubscribe()
})

test('saat storage diblokir atau kuota habis, sesi tetap bisa dipakai', () => {
  for (const getStorage of [
    () => {
      throw Error('blocked')
    },
    () => ({
      ...browser(),
      setItem() {
        throw Error('quota')
      },
    }),
  ]) {
    const store = createHistoryStore(getStorage)
    assert.equal(store.remember('n = 2', 'dua'), false)
    store.remember('n = 3', 'tiga')
    assert.equal(store.getSnapshot().items.length, 2)
    assert.equal(store.getSnapshot().temporary, true)
    store.setEnabled(false)
    store.remember('n = 4', 'empat')
    assert.equal(store.getSnapshot().items.length, 2)
  }
})
