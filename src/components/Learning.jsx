import { AI_ENABLED } from '../ai-public-config.js'
import { useState, useRef, useEffect } from 'react'
import Icon from './Icon.jsx'
import { describeTerm, stepSummary, questionsFor, matchQuestion } from '../learning.js'
import AiTutor from './AiTutor.jsx'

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

// Render the tutor's common Markdown inline styles as React text, never raw HTML.
function inlineCode(text) {
  return text.split(/(`[^`\n]+`)/g).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2
      ? <code key={index}>{part.slice(1, -1)}</code>
      : part
  )
}

function formatAiAnswer(answer) {
  return String(answer ?? '').split(/(`[^`\n]+`|\*\*[^\n]+?\*\*)/g).map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{inlineCode(part.slice(2, -2))}</strong>
    }
    return part
  })
}

export function Questions({ info, step, pos, nextLine, snippet, program, onClose }) {
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [scope, setScope] = useState('step')
  const [responses, setResponses] = useState([])
  const [answersOpen, setAnswersOpen] = useState(false)
  const [missing, setMissing] = useState(false)
  const questions = questionsFor(info, step, nextLine)
  const list = useRef(null)
  const questionInput = useRef(null)
  const answerPanel = useRef(null)
  const answerHeading = useRef(null)
  const showAnswers = answersOpen && responses.length > 0

  function hideAnswers(clear = false) {
    setAnswersOpen(false)
    if (clear) setResponses([])
    questionInput.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!showAnswers) return
    // Bring the latest answer into view, without scrolling the question card.
    answerPanel.current?.scrollTo({ top: 0 })
    answerHeading.current?.focus({ preventScroll: true })
  }, [showAnswers, responses])

  function find(e) {
    e.preventDefault()
    if (!query.trim()) return
    const match = scope === 'global' ? -1 : matchQuestion(questions, query)
    setSubmitted(query.trim())
    setMissing(scope === 'step' && match < 0)
    if (match < 0) return
    setActive(match)
    requestAnimationFrame(() =>
      list.current?.querySelector('[aria-expanded="true"]')?.focus()
    )
  }

  return (
    <div className="question-layout">
      <div className="question-card question-list" ref={list}>
        <div className="dialogTitle">
          <h2>Masih bingung?</h2>
          <button className="icon" id="questionClose" type="button" aria-label="Tutup" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <div className="aid-kicker">
          <Icon name="route" /> Langkah {pos + 1} <span>/</span> Baris {step.n}
          <em>Di perangkat ini</em>
        </div>
        <p className="aid-prompt">Pilih pertanyaan atau tulis pertanyaanmu.</p>
        {questions.map(([q, a], i) => (
          <div className="qa" key={q}>
            <button
              aria-expanded={active === i}
              aria-controls={'qa-' + i}
              onClick={() => {
                setMissing(false)
                setSubmitted('')
                setActive(i === active ? -1 : i)
              }}
            >
              {q}
              <Icon name="chevron-down" />
            </button>
            <p id={'qa-' + i} hidden={active !== i}>{a}</p>
          </div>
        ))}
        {AI_ENABLED && (
          <div className="ai-scope">
            <span className="ai-scope-label">Konteks pertanyaan</span>
            <div className="ai-scope-options" role="group" aria-label="Konteks pertanyaan">
              <button type="button" aria-pressed={scope === 'step'} onClick={() => {
                setScope('step')
                setSubmitted('')
                setMissing(false)
              }}>Langkah aktif</button>
              <button type="button" aria-pressed={scope === 'global'} onClick={() => {
                setScope('global')
                setSubmitted('')
                setMissing(false)
              }}>Seluruh kode <span>AI</span></button>
            </div>
          </div>
        )}
        <form className="free-question" role="search" onSubmit={find}>
          <input
            ref={questionInput}
            aria-label="Tanya tentang kode"
            value={query}
            onChange={e => {
              setMissing(false)
              setSubmitted('')
              setQuery(e.target.value)
            }}
            placeholder="Tanya tentang kode..."
            autoComplete="off"
            maxLength={500}
          />
          <button aria-label="Cari penjelasan" disabled={!query.trim()}>
            <Icon name="arrow-right" />
          </button>
        </form>
        {missing && (
          <p role="status" className="aid-note">
            Belum ada jawaban lokal yang cocok.
          </p>
        )}
        <small>
          Jawaban lokal tidak mengirim kode. AI bersifat opsional dan hanya
          mengirim konteks setelah kamu menyetujuinya.
        </small>
        {AI_ENABLED && submitted && (
          <AiTutor
            key={scope + submitted}
            info={info}
            step={step}
            pos={pos}
            snippet={snippet}
            question={submitted}
            scope={scope}
            program={program}
            onAnswer={entry => {
              setResponses(previous => [...previous, entry].slice(-12))
              setAnswersOpen(true)
            }}
          />
        )}
        {responses.length > 0 && !showAnswers && (
          <button type="button" className="outline reopen-ai-answers" onClick={() => setAnswersOpen(true)}>
            Lihat jawaban AI ({responses.length})
          </button>
        )}
      </div>
      {showAnswers && (
        <section className="ai-answer-panel question-card" ref={answerPanel} aria-labelledby="aiAnswerTitle">
          <div className="dialogTitle ai-answer-heading">
            <h2 id="aiAnswerTitle" ref={answerHeading} tabIndex={-1}>Jawaban Aluri AI</h2>
            <button type="button" className="icon" aria-label="Tutup jawaban AI" onClick={() => hideAnswers()}>
              <Icon name="x" />
            </button>
          </div>
          <div className="ai-answer-meta">
            <small>{responses.length} penjelasan · Terbaru di atas</small>
            <button type="button" className="outline" onClick={() => hideAnswers(true)}>Hapus</button>
          </div>
          {[...responses].reverse().map((entry, i) => (
            <article key={responses.length - 1 - i} className="qa ai-answer-entry">
              <small>{entry.scope === 'global' ? 'Seluruh kode' : 'Langkah aktif'} / AI</small>
              <p className="ai-answer-question">{entry.question}</p>
              <p className="ai-answer-text">{formatAiAnswer(entry.answer)}</p>
            </article>
          ))}
        </section>
      )}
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
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const qrUrl = '/qris.png'
  return (
    <div className="support-info">
      <p>Kalau aluri membantumu belajar, dukungan sukarela membantu pengembangannya. Semua fitur inti tetap gratis.</p>
      {!failed ? (
        <img
          className="support-qr"
          src={qrUrl}
          alt="QRIS GoPay Merchant untuk dukungan aluri"
          width="1200"
          height="1700"
          onLoad={() => setReady(true)}
          onError={() => { setFailed(true); setReady(false) }}
        />
      ) : (
        <p role="status">Gambar QRIS belum tersedia. Silakan coba lagi nanti.</p>
      )}
      {ready && (
        <a className="outline support-download" href={qrUrl} download="aluri-qris.png">
          <Icon name="save" />
          Simpan gambar QRIS
        </a>
      )}
      <small>Scan dengan aplikasi pembayaran yang mendukung QRIS, atau simpan gambar dan buka dari aplikasi pembayaran. Pastikan nama penerima cocok sebelum membayar. Tidak ada nominal minimum dari aluri dan dukungan bersifat sukarela.</small>
    </div>
  )
}
