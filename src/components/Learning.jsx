import { useState, useRef, useEffect } from 'react'
import Icon from './Icon.jsx'
import { describeTerm, stepSummary, questionsFor, matchQuestion } from '../learning.js'

export function StepHelp({ info, open, onToggle, goTo, returnTo, ask, step }) {
  const [all, setAll] = useState(false)
  const terms = info?.operands || []
  const more = terms.length - 3
  const math = info?.calculation && info.result !== undefined
  return (
    <>
      <div className="aid-nav">
        <div role="group" aria-label="Tampilan langkah">
          <button aria-pressed={!open} aria-controls="vars" onClick={() => onToggle(false)}>
            Variabel
          </button>
          <button aria-pressed={open} aria-controls="origins" onClick={() => onToggle(true)}>
            <Icon name="git-branch" /> Asal nilai
          </button>
        </div>
        <button className="ask-step" onClick={ask} aria-haspopup="dialog">
          <Icon name="circle-help" /> Masih bingung?
        </button>
      </div>
      <div id="origins" hidden={!open}>
        {open && (
          <>
            {math ? (
              <div className="calculation" aria-label="Perhitungan dan hasil">
                <span>{info.calculation}</span>
                <b>=</b>
                <strong>{info.result}</strong>
              </div>
            ) : (
              <p className="aid-note">{stepSummary(info, step)}</p>
            )}
            {terms.length > 0 && (
              <ol className="sources" id="operand-list">
                {terms.slice(0, all ? terms.length : 3).map((term, i) => (
                  <li key={i}>
                    <code>{term.value}</code>
                    <div>
                      {describeTerm(term, info)}{' '}
                      {term.origin && (
                        <button
                          className="source-jump"
                          onClick={() => goTo(term.origin.index)}
                          title={'Lihat langkah ' + (term.origin.index + 1)}
                          aria-label={
                            'Baris ' + term.origin.line + ', langkah ' + (term.origin.index + 1)
                          }
                        >
                          Baris {term.origin.line}
                          {term.origin.line !== term.origin.index + 1
                            ? ' · langkah ' + (term.origin.index + 1)
                            : ''}
                          <Icon name="corner-down-right" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {more > 0 && (
              <button
                className="return-trace"
                aria-controls="operand-list"
                aria-expanded={all}
                onClick={() => setAll(!all)}
              >
                {all ? 'Tampilkan lebih sedikit' : 'Lihat ' + more + ' nilai lainnya'}
                <Icon name="chevron-down" />
              </button>
            )}
            {(info?.partial || (!info && ['set', 'line', 'error'].includes(step.kind))) && (
              <p className="aid-note">
                Data belum cukup untuk menjelaskan semua bagian baris ini. Cek tabel Variabel atau
                kembali satu langkah.
              </p>
            )}
          </>
        )}
        {open && returnTo && (
          <button className="return-trace" onClick={returnTo.run}>
            <Icon name="undo-2" />
            Kembali ke baris {returnTo.line} · langkah {returnTo.step}
          </button>
        )}
      </div>
    </>
  )
}

export function Questions({ info, step, pos, nextLine }) {
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const [missing, setMissing] = useState(false)
  const questions = questionsFor(info, step, nextLine)
  const list = useRef(null)
  function find(e) {
    e.preventDefault()
    const match = matchQuestion(questions, query)
    setMissing(match < 0)
    if (match < 0) return
    setActive(match)
    requestAnimationFrame(() => list.current?.querySelector('[aria-expanded="true"]')?.focus())
  }
  return (
    <div className="question-list" ref={list}>
      <div className="aid-kicker">
        <Icon name="route" /> Langkah {pos + 1} <span>·</span> Baris {step.n}
        <em>Di perangkat ini</em>
      </div>
      <p className="aid-prompt">Pilih pertanyaan tentang langkah ini.</p>
      {questions.map(([q, a], i) => (
        <div className="qa" key={q}>
          <button
            aria-expanded={active === i}
            aria-controls={'qa-' + i}
            onClick={() => {
              setMissing(false)
              setActive(i === active ? -1 : i)
            }}
          >
            {q}
            <Icon name="chevron-down" />
          </button>
          <p id={'qa-' + i} hidden={active !== i}>
            {a}
          </p>
        </div>
      ))}
      <form className="free-question" role="search" onSubmit={find}>
        <input
          aria-label="Cari pertanyaan di langkah ini"
          value={query}
          onChange={(e) => {
            setMissing(false)
            setQuery(e.target.value)
          }}
          placeholder="Cari nama, angka, atau topik…"
          autoComplete="off"
          maxLength={160}
        />
        <button aria-label="Cari penjelasan" disabled={!query.trim()}>
          <Icon name="arrow-right" />
        </button>
      </form>
      {missing && (
        <p role="status" className="aid-note">
          Topik ini belum ada di langkah ini. Coba kata yang ada di daftar pertanyaan.
        </p>
      )}
      <small>
        Jawaban disusun dari rekaman langkah di browser ini. Pencarian hanya mencakup daftar di
        atas. Kode tidak dikirim ke layanan AI.
      </small>
    </div>
  )
}

export function Guess({ line, step, snippet, expected, hints, advance, disable }) {
  const [answer, setAnswer] = useState('')
  const [status, setStatus] = useState('ready')
  const [level, setLevel] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const field = useRef(null)
  const proceed = useRef(null)
  const right = status === 'correct',
    wrong = status === 'wrong'
  useEffect(() => {
    if (!wrong || level) return
    // Repeated guesses should not restart the five-second delay.
    const timer = window.setTimeout(() => setLevel(1), 5000)
    return () => window.clearTimeout(timer)
  }, [wrong, level])
  useEffect(() => {
    if (right) proceed.current?.focus()
  }, [right])
  function submit(e) {
    e.preventDefault()
    if (right) {
      advance()
      return
    }
    if (answer.trim() === expected) {
      setLevel(0)
      setStatus('correct')
      return
    }
    setAttempt((n) => n + 1)
    setStatus('wrong')
    field.current.focus()
    field.current.select()
  }
  return (
    <form id="guessForm" onSubmit={submit} autoComplete="off">
      <div className="aid-kicker">
        <Icon name="route" />
        Langkah {step} <span>·</span> Baris {line} <em>Output dijeda</em>
      </div>
      <h3>Apa yang akan dicetak?</h3>
      <pre className="predict-code">
        <span>{line}</span>
        <code>{snippet}</code>
      </pre>
      <label htmlFor="answer">Prediksimu</label>
      <input
        ref={field}
        id="answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={right}
        placeholder="Tulis hasilnya di sini"
        aria-describedby="feedback"
        spellCheck="false"
      />
      <div role="status" id="feedback" aria-live="polite" aria-atomic="true">
        {wrong && (
          <div className="wrong-result" key={attempt}>
            <Icon name="circle-alert" />
            <span>Belum tepat. Coba lagi sekarang.</span>
          </div>
        )}
        {wrong && !level && (
          <div className="hint-timer">
            <Icon name="clock" />
            Petunjuk muncul dalam 5 detik.
          </div>
        )}
        {wrong && level > 0 && (
          <div className="hint-box">
            <div>
              <Icon name="lightbulb" />
              Petunjuk {level} dari 2
            </div>
            <p>{hints[level - 1]}</p>
            <button type="button" onClick={() => setLevel(level === 1 ? 2 : 1)}>
              {level === 1 ? 'Petunjuk berikutnya' : 'Petunjuk pertama'}{' '}
              <Icon name={level === 1 ? 'arrow-right' : 'arrow-left'} />
            </button>
          </div>
        )}
        {right && (
          <div className="right-result">
            <Icon name="circle-check" />
            Tepat! Lanjut untuk menjalankan baris {line}.
          </div>
        )}
      </div>
      <div className="guess-actions">
        {!right && (
          <button type="button" className="outline" id="pass" onClick={advance}>
            Lewati
          </button>
        )}
        <button ref={proceed} id="reveal" type="submit" className="solid">
          {right ? 'Lihat output' : wrong ? 'Coba lagi' : 'Cek jawaban'} <Icon name="arrow-right" />
        </button>
      </div>
      {!right && (
        <button type="button" className="disable-prediction" onClick={disable}>
          Matikan Mode Prediksi
        </button>
      )}
    </form>
  )
}

export function Support() {
  return (
    <div className="support-info">
      <p>
        Kalau aluri membantumu belajar, kamu bisa ikut mendukung pengembangannya. Semua fitur inti
        tetap gratis.
      </p>
      <div className="qr-placeholder" aria-label="Tempat gambar QRIS, belum tersedia">
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 20V9h11m28 0h11v11M7 44v11h11m28 0h11V44M18 26h24v8c0 6-4 10-10 10h-4c-6 0-10-4-10-10zM42 27h3a5 5 0 0 1 0 10h-3M25 17v3m9-3v3" />
        </svg>
        <strong>QRIS belum aktif</strong>
        <span>Pratinjau</span>
      </div>
      <button className="outline" disabled>
        <Icon name="save" />
        Simpan gambar QR
      </button>
      <small>Dukungan bersifat sukarela. Belum ada pembayaran yang bisa dilakukan di sini.</small>
    </div>
  )
}
