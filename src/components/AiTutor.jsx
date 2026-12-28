import { useEffect, useRef, useState } from 'react'
import { AI_ENDPOINT, TURNSTILE_SITE_KEY } from '../ai-public-config.js'

const isDev = import.meta.env.DEV
let widgetLoader
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!widgetLoader) {
    widgetLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = () => {
        if (window.turnstile) resolve(window.turnstile)
        else { widgetLoader = undefined; script.remove(); reject(new Error('Turnstile unavailable')) }
      }
      script.onerror = () => {
        widgetLoader = undefined; script.remove(); reject(new Error('Turnstile unavailable'))
      }
      document.head.appendChild(script)
    })
  }
  return widgetLoader
}

export default function AiTutor({ info, step, pos, snippet, question, scope, program, onAnswer }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState('')
  const [challengeToken, setChallengeToken] = useState('')
  const [challengeError, setChallengeError] = useState(false)
  const [challengeAttempt, setChallengeAttempt] = useState(0)
  const widget = useRef(null)
  const widgetId = useRef(null)
  const short = (value, max = 200) => String(value ?? '').slice(0, max)
  const global = scope === 'global'
  const context = {
    scope: global ? 'Seluruh kode' : 'Langkah aktif',
    code: global ? String(program ?? '') : short(snippet, 1000),
    activeLine: step.n,
    executionStep: pos + 1,
    note: 'Baris setelah langkah aktif belum tentu sudah dieksekusi. Bedakan isi kode dari hasil eksekusi.',
    explanation: short(step.desc, 400),
    variable: short(info?.name),
    before: short(info?.old),
    after: short(info?.result),
    operands: (info?.operands || []).slice(0, 12).map(term => ({
      name: short(term.token, 60),
      value: short(term.value, 150),
      sourceLine: term.origin?.line ?? null
    }))
  }
  const payload = { question, context }
  const body = JSON.stringify({ ...payload, ...(isDev ? {} : { turnstileToken: challengeToken }) })
  const tooLong = JSON.stringify(context).length > 8000 ||
    new TextEncoder().encode(body).length > 12000

  useEffect(() => {
    if (isDev || !open || tooLong) return
    let cancelled = false
    setChallengeToken('')
    setChallengeError(false)
    loadTurnstile().then(ts => {
      if (cancelled || !widget.current) return
      widgetId.current = ts.render(widget.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action: 'aluri_ask',
        appearance: 'interaction-only',
        callback: token => { if (!cancelled) setChallengeToken(token) },
        'expired-callback': () => { if (!cancelled) setChallengeToken('') },
        'error-callback': () => { if (!cancelled) { setChallengeToken(''); setChallengeError(true) } }
      })
    }).catch(() => { if (!cancelled) setChallengeError(true) })
    return () => {
      cancelled = true
      if (widgetId.current !== null && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [open, tooLong, challengeAttempt])

  async function ask() {
    if (busy || tooLong || !question.trim() || (!isDev && !challengeToken)) return
    setBusy(true)
    setAnswer('')
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(35000),
      })
      const data = await res.json()
      if (res.ok && data.answer) {
        onAnswer({ question, scope, answer: data.answer })
        setOpen(false)
      } else {
        setAnswer(data.error || 'AI belum tersedia. Gunakan hint lokal.')
      }
    } catch {
      setAnswer('AI belum tersedia. Gunakan hint lokal.')
    } finally {
      setBusy(false)
      if (!isDev) {
        setChallengeToken('')
        if (widgetId.current !== null && window.turnstile) window.turnstile.reset(widgetId.current)
      }
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      {!open ? (
        <button type="button" className="outline" onClick={() => setOpen(true)}>
          {global ? 'Tanya seluruh kode dengan AI' : 'Jelaskan dengan AI'}
        </button>
      ) : (
        <div className="qa" style={{ padding: 12 }}>
          <small>
            {global ? 'Seluruh kode' : 'Baris aktif'} dan konteks eksekusi akan dikirim ke Cloudflare Workers AI untuk menjawab pertanyaan ini. Jangan sertakan rahasia atau data pribadi. Hint lokal tetap tersedia tanpa pengiriman data.
          </small>
          <details style={{ marginTop: 8 }}>
            <summary>Lihat data yang akan dikirim</summary>
            <p>{question}</p>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: 180, overflow: 'auto', fontSize: 12 }}>{context.code}</pre>
            <small>Langkah {pos + 1} / Baris {step.n}</small>
            <details><summary>Detail konteks eksekusi</summary><pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12 }}>{JSON.stringify(payload, null, 2)}</pre></details>
          </details>
          {tooLong && <p role="status">Kode terlalu panjang untuk AI. Gunakan langkah aktif atau persingkat kode.</p>}
          {!isDev && !tooLong && (
            <>
              <div ref={widget} style={{ marginTop: 8 }} />
              {challengeError && <p role="status">Verifikasi belum berhasil. <button type="button" className="outline" onClick={() => setChallengeAttempt(n => n + 1)}>Coba lagi</button></p>}
              {!challengeToken && !challengeError && <small>Menyiapkan verifikasi keamanan...</small>}
            </>
          )}
          <button type="button" className="outline" disabled={busy || tooLong || (!isDev && !challengeToken)} onClick={ask}>
            {busy ? 'Menjawab...' : 'Kirim konteks & tanya AI'}
          </button>
          {answer && <p role="status" style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>{answer}</p>}
          <small style={{ display: 'block' }}>Kuota publik prototipe: 5 pertanyaan per alamat jaringan per hari. Setelah habis, gunakan hint lokal.</small>
        </div>
      )}
    </div>
  )
}
