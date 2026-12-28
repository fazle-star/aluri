import { isGuide, setRoute } from './routes.js'
import { updateHead } from './seo.js'
export function installGuide({
  $,
  on,
  reduce,
  aluri,
  examples,
  highlight,
  editor,
  dia,
  go,
  editMode,
  stop,
  syncScroll,
  render,
  close,
  expand,
  dismissMenu,
  getMenu,
  getEditor,
  setEditor,
}) {
  const root = document.body,
    header = document.querySelector('header')
  const page = $('guidePage'),
    journey = $('guideJourney'),
    stage = $('gStage'),
    scene = stage.querySelector('.gWorld')
  const hero = scene.querySelector('.gHero'),
    screen = $('gScreen'),
    lesson = $('gLesson')
  const articles = [...lesson.querySelectorAll('article')],
    markers = [...lesson.querySelectorAll('button:not(#toQuiz)')]
  const hot = screen.querySelector('.gHighlight'),
    source = [...screen.querySelectorAll('.gSource>div>span')]
  const vars = [...screen.querySelectorAll('.gData b')]
  const small = matchMedia('(max-width:800px)')
  const clip = (x) => Math.max(0, Math.min(1, x))
  const ease = (p) => {
    p = clip(p)
    return p * p * (3 - 2 * p)
  }
  const lerp = (a, b, k) => a + (b - a) * k
  const snap = (y, smooth = false) =>
    window.scrollTo({
      top: Math.max(0, y),
      behavior: smooth && !reduce.matches ? 'smooth' : 'instant',
    })
  const svg = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const key in attrs) el.setAttribute(key, attrs[key])
    return el
  }
  for (let i = 0; i < 46; i++) {
    const n = i - 22
    const d =
      'M-45 ' +
      (135 + n * 5.4) +
      ' C240 ' +
      (75 - n * 5) +
      ' 118 ' +
      (465 + n * 7) +
      ' 445 ' +
      (490 + n * 2.3) +
      ' S975 ' +
      (693 - n * 9) +
      ' 1110 ' +
      (385 - n * 2.4) +
      ' S1290 ' +
      (90 + n * 9) +
      ' 1490 ' +
      (160 + n * 5)
    $('gStrands').append(
      svg('path', { d, 'stroke-width': 0.9, opacity: 0.16 + 0.16 * Math.cos(n / 16) }),
    )
  }
  const path = $('threadRoute'),
    pathLen = path.getTotalLength()
  const cursors = [0.187, 0.86].map((start, i) => {
    const group = svg('g', {}),
      color = i ? 'var(--signal)' : 'var(--done)'
    group.append(
      svg('circle', { r: 16, fill: color, opacity: 0.13 }),
      svg('circle', { r: 8, fill: color }),
    )
    $('gBeads').append(group)
    return { group, start, travel: i ? -0.082 : 0.083 }
  })
  function placeBeads(k) {
    cursors.forEach(({ group, start, travel }) => {
      const p = path.getPointAtLength(pathLen * (start + travel * k))
      group.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')')
    })
  }
  placeBeads(0)
  for (const f of [0.058, 0.119, 0.794, 0.945]) {
    const point = path.getPointAtLength(f * pathLen)
    const color = f < 0.5 ? 'var(--done)' : 'var(--signal)'
    $('gBeads').append(
      svg('circle', {
        cx: point.x,
        cy: point.y,
        r: 5,
        fill: 'var(--paper)',
        stroke: color,
        'stroke-width': 2,
      }),
    )
  }
  const lines = source.map((s) => s.textContent),
    chars = lines.join('').length
  page.querySelectorAll('.gSource>div>span').forEach((s) => {
    s.innerHTML = highlight(s.textContent)
  })
  const values = vars.map((b) => b.querySelector('em').textContent)
  let currentChars = -1,
    lastLine = -2,
    lastChapter = -2,
    raf = 0,
    layout,
    preview = 0,
    clock
  function trace(row, count = chars) {
    if (currentChars !== count) {
      currentChars = count
      for (let i = 0; i < source.length; i++) {
        const s = lines[i].slice(0, Math.max(0, count))
        if (source[i].textContent !== s) source[i].innerHTML = highlight(s)
        count -= lines[i].length
      }
    }
    if (row === lastLine) return
    lastLine = row
    hot.style.opacity = row < 0 ? '0' : '1'
    hot.style.transform = 'translateY(' + Math.max(0, row) * 100 + '%)'
    vars.forEach((b, i) => {
      b.classList.toggle('waiting', row < i)
      b.querySelector('em').textContent = row >= i ? values[i] : '–'
    })
    $('gResult').textContent = row === 3 ? '6000' : '–'
    $('gResult').classList.toggle('waiting', row !== 3)
  }
  function previewMode(active) {
    if (!active) {
      if (clock) clearInterval(clock)
      clock = null
      return
    }
    if (clock) return
    preview = 0
    trace(preview)
    clock = setInterval(() => {
      if (!document.hidden) {
        preview = (preview + 1) % 4
        trace(preview)
      }
    }, 1250)
  }
  function measure() {
    if (page.hidden) return
    const nav = header.offsetHeight
    page.style.setProperty('--navH', nav + 'px')
    journey.classList.remove('linear')
    const H = stage.offsetHeight,
      W = scene.offsetWidth,
      w = screen.offsetWidth,
      h = screen.offsetHeight
    const mobile = small.matches
    const base = hero.offsetTop + hero.offsetHeight
    const compact =
      reduce.matches ||
      H < 370 ||
      base > H * 0.84 ||
      h + (mobile ? lesson.offsetHeight + 34 : 38) > H ||
      (!mobile && lesson.offsetHeight + 45 > H)
    journey.classList.toggle('linear', compact)
    if (compact) {
      hero.inert = lesson.inert = false
      articles.forEach((a) => a.removeAttribute('aria-hidden'))
      previewMode(false)
      trace(3)
      placeBeads(0)
      lastChapter = -2
    } else {
      const s = mobile ? 0.96 : Math.min(1.15, (W * 0.63) / w)
      const toY = mobile ? (H - h - lesson.offsetHeight) * 0.42 : (H - h) * 0.5
      const fromY = base + Math.max(26, Math.min(H * 0.09, (H - base - h * s) * 0.52))
      lesson.style.top = mobile
        ? toY + h + Math.max(22, (H - h - lesson.offsetHeight) * 0.28) + 'px'
        : ''
      layout = {
        fromX: (W - w * s) / 2,
        fromY,
        toX: mobile ? (W - w) / 2 : W * 0.947 - w,
        toY,
        s,
        mobile,
      }
    }
    layout = {
      ...layout,
      compact,
      H,
      nav,
      travel: journey.offsetHeight - H,
      maxY: document.documentElement.scrollHeight - innerHeight,
    }
    update()
  }
  function update() {
    raf = 0
    if (page.hidden || !layout) return
    const { compact, fromX, fromY, toX, toY, s, mobile, travel, maxY } = layout
    header.style.setProperty('--read', clip(scrollY / Math.max(1, maxY)))
    if (compact) return
    // A single continuous timeline, driven by the native scroll position.
    const t = clip(scrollY / travel) * 4.35
    const shift = ease(t / 0.91),
      fade = ease(t / 0.55)
    scene.style.setProperty('--shift', shift)
    if (t < 1.25 || lastChapter < 1) placeBeads(shift)
    hero.style.opacity = 1 - fade
    hero.style.transform = 'translateY(' + -fade * 85 + 'px) scale(' + (1 - fade * 0.13) + ')'
    hero.inert = t > 0.51
    lesson.inert = t < 0.54
    lesson.style.opacity = ease((t - 0.54) / 0.32)
    lesson.style.transform = mobile ? 'translateX(-50%)' : 'translateY(-50%)'
    screen.style.transform =
      'translate3d(' +
      lerp(fromX, toX, shift) +
      'px,' +
      lerp(fromY, toY, shift) +
      'px,0) rotateX(' +
      (1 - shift) * (mobile ? 3 : 8) +
      'deg) scale(' +
      lerp(s, 1, shift) +
      ')'
    // Complete the text transition even if scrolling stops between chapters.
    const chapter = Math.min(3, Math.max(0, Math.floor(t - 0.5)))
    if (chapter !== lastChapter) {
      lastChapter = chapter
      markers.forEach((b, i) => {
        b.classList.toggle('done', i < chapter)
        b.setAttribute('aria-current', i === chapter ? 'step' : 'false')
        const a = articles[i]
        a.setAttribute('aria-hidden', i === chapter ? 'false' : 'true')
        a.style.opacity = i === chapter ? '1' : '0'
        a.style.transform = 'translateY(' + Math.sign(i - chapter) * 25 + 'px)'
      })
    }
    previewMode(t < 0.19)
    if (t >= 0.19 && t < 1.5) trace(-1, Math.round(chars * clip((t - 0.19) / 0.67)))
    else if (t >= 1.5) trace(t < 1.86 ? 0 : t < 2.5 ? 1 : t < 3.5 ? 2 : 3)
  }
  const schedule = () => {
    if (!page.hidden && !raf) raf = requestAnimationFrame(update)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  function jump(i) {
    if (layout.compact) {
      snap(scrollY + screen.getBoundingClientRect().top - layout.nav - 16, true)
      return
    }
    snap((layout.travel * (i + 1)) / 4.35, true)
  }
  on('readGuide', () => jump(0))
  markers.forEach((b, i) => (b.onclick = () => jump(i)))
  on('toQuiz', () => {
    $('gQuestion').focus({ preventScroll: true })
    snap(scrollY + $('gPractice').getBoundingClientRect().top - layout.nav, true)
  })
  const quiz = page.querySelector('.gQuizCode'),
    answers = [...page.querySelectorAll('.gChoices button')]
  function clearGuess() {
    quiz.classList.remove('answered')
    answers.forEach((b) => {
      b.disabled = false
      delete b.dataset.answer
      b.removeAttribute('aria-pressed')
    })
    $('gFeedback').textContent = ''
    $('gRetry').hidden = true
    $('guessOutput').textContent = '?'
  }
  answers.forEach(
    (btn) =>
      (btn.onclick = () => {
        const right = btn.textContent === '15'
        answers.forEach((b) => {
          b.disabled = true
          b.setAttribute('aria-pressed', String(b === btn))
        })
        btn.dataset.answer = right ? 'yes' : 'miss'
        $('gFeedback').textContent = right
          ? 'Tepat! x tetap 5. Python menyimpan 5 + 10 di y, lalu mencetak 15.'
          : 'Belum tepat. x bernilai 5. Baris kedua menyimpan 5 + 10 di y, jadi print(y) mencetak 15.'
        quiz.classList.add('answered')
        $('guessOutput').textContent = '15'
        $('gRetry').hidden = false
        $('gRetry').focus({ preventScroll: true })
      }),
  )
  on('gRetry', () => {
    clearGuess()
    answers[0].focus({ preventScroll: true })
  })

  // Use the real viewer with the built-in example. Keep the current trace and
  // the original textarea node intact, including its selection and scroll.
  const tour = $('tour'),
    spot = $('tSpot'),
    card = $('tCard')
  const demo = examples[0],
    seenKey = 'aluri.editorTour.v1'
  let seen = false,
    backup,
    index = 0,
    returnY = 0
  try {
    seen = localStorage.getItem(seenKey) === 'seen'
  } catch {}
  const tips = [
    [
      'Kenali editor',
      'Ini contoh Python. Pilih <b>Edit Kode</b> untuk menulis sendiri, lalu <b>Visualisasikan Kode</b> untuk menjalankannya.',
      '#codePanel',
      4,
    ],
    [
      'Ikuti baris aktif',
      'Saat <code>mesin(x + 10)</code> dipanggil, <code>x</code> bernilai 5. Berapa nilai yang diterima <code>angka</code>?',
      '.codeLine.active',
      2,
    ],
    [
      'Lihat nilai variabel',
      '<code>angka</code> menerima <b>15</b> di dalam <code>mesin()</code>. Nilai <code>x</code> tetap <b>5</b>. Kolom <b>Scope</b> menunjukkan di mana tiap nama bisa dipakai.',
      '#vars',
      3,
    ],
    [
      'Periksa hasilnya',
      '<b>Output</b> menampilkan 15 saat <code>print(angka)</code> berjalan. <b>Call Stack</b> menunjukkan bahwa program utama memanggil <code>mesin(15)</code>.',
      '#inspector .lower',
      4,
    ],
    [
      'Atur langkahmu',
      'Tekan <b>Lanjut</b> atau <b>Kembali</b>, geser titik di timeline, atau tekan <b>Putar</b>. Coba satu langkah di demo ini.',
      '#timeline',
      4,
    ],
  ]
  function place() {
    if (!tour.open) return
    const W = tour.clientWidth,
      H = tour.clientHeight
    const target = document.querySelector(tips[index][2])
    const cw = card.offsetWidth,
      ch = card.offsetHeight
    let r = target.getBoundingClientRect()
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
    const gap = 20,
      edge = 14
    const side = W - r.right > cw + gap + edge || r.left > cw + gap + edge
    const floor = index === 4 ? H : Math.min(H, $('timeline').getBoundingClientRect().top - 8)
    if (
      r.top < 10 ||
      r.bottom > floor - 2 ||
      (!side && Math.max(r.top, H - r.bottom) < ch + gap + edge)
    ) {
      const room = side ? floor : Math.min(H - ch - gap - edge, floor)
      snap(scrollY + r.top - Math.max(edge, (room - r.height) * 0.5))
      r = target.getBoundingClientRect()
    }
    const top = Math.max(6, r.top - 4),
      left = Math.max(6, r.left - 4),
      right = Math.min(W - 6, r.right + 4)
    let bottom = Math.min(H - 6, r.bottom + 4),
      x,
      y
    if (side) {
      x = W - right >= cw + gap ? right + gap : left - cw - gap
      y = clamp((top + bottom - ch) / 2, edge, H - ch - edge)
    } else {
      x = (W - cw) / 2
      if (top >= ch + gap + edge && H - bottom < ch + gap + edge) y = top - ch - gap
      else {
        y = Math.min(bottom + gap, H - ch - edge)
        if (y < bottom) bottom = Math.max(top + 16, y - 10)
      }
    }
    Object.assign(spot.style, {
      left: left + 'px',
      top: top + 'px',
      width: right - left + 'px',
      height: Math.max(12, bottom - top) + 'px',
      borderRadius: index === 1 ? '7px' : '16px',
    })
    Object.assign(card.style, {
      left: clamp(x, edge, W - cw - edge) + 'px',
      top: clamp(y, edge, H - ch - edge) + 'px',
    })
  }
  function showTip(i) {
    index = i
    const [title, desc, , step] = tips[i]
    go(step)
    const row = document.querySelector('.codeLine.active'),
      view = $('viewer')
    if (row)
      view.scrollTo({
        left: 0,
        top: Math.max(0, row.offsetTop - view.clientHeight * 0.45),
        behavior: 'instant',
      })
    $('tName').textContent = title
    $('tDesc').innerHTML = desc
    $('tCount').textContent = 'Tur editor · ' + (i + 1) + ' / ' + tips.length
    $('tSkip').textContent = 'Lewati tur'
    $('tNext').textContent = i === 0 ? 'Mulai tur' : i === 4 ? 'Selesai' : 'Lanjut'
    $('tPrev').disabled = i === 0
    $('tChoices').hidden = i !== 1
    $('tTry').hidden = i !== 4
    $('tTryStep').disabled = false
    $('tNote').hidden = true
    $('tNote').textContent = ''
    $('tChoices')
      .querySelectorAll('button')
      .forEach((b) => {
        delete b.dataset.answer
        b.removeAttribute('aria-pressed')
      })
    $('tDots').innerHTML = tips
      .map((_, k) => '<i class="' + (k === i ? 'active' : '') + '"></i>')
      .join('')
    card.scrollTop = 0
    place()
    $('tNext').focus({ preventScroll: true })
    if (!reduce.matches)
      card.animate(
        [
          { opacity: 0.35, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 235, easing: 'ease-out' },
      )
  }
  function startTour() {
    if (tour.open || dia.open || $('intro').open) return
    stop()
    backup = {
      ...getEditor(),
      y: scrollY,
      top: $('viewer').scrollTop,
      left: $('viewer').scrollLeft,
      draftY: editor.scrollTop,
      draftX: editor.scrollLeft,
      focus: document.activeElement,
    }
    setEditor({ program: demo[3], steps: demo[4], isDemo: true, pos: 4 })
    editMode(false)
    tour.showModal()
    showTip(0)
    requestAnimationFrame(() => {
      if (tour.open) tour.classList.add('ready')
    })
  }
  function finishTour() {
    if (!tour.open) return
    seen = true
    try {
      localStorage.setItem(seenKey, 'seen')
    } catch {}
    tour.classList.remove('ready')
    tour.close()
    setEditor(backup)
    editMode(false)
    if (backup.editing) {
      editMode(true, editor.value, true)
      editor.scrollTop = backup.draftY
      editor.scrollLeft = backup.draftX
      syncScroll()
    } else {
      $('viewer').scrollTo({ top: backup.top, left: backup.left, behavior: 'instant' })
      if (backup.focus?.isConnected) backup.focus.focus({ preventScroll: true })
    }
    snap(backup.y)
    backup = null
  }
  function firstTime() {
    if (!seen && page.hidden && !$('intro').open && !dia.open) startTour()
  }
  $('intro').addEventListener('close', firstTime)
  on('tSkip', finishTour)
  on('tPrev', () => {
    if (index > 0) showTip(index - 1)
  })
  on('tNext', () => (index === 4 ? finishTour() : showTip(index + 1)))
  tour.oncancel = (e) => {
    e.preventDefault()
    finishTour()
  }
  const hint = (msg) => {
    $('tNote').hidden = false
    $('tNote').textContent = msg
    place()
  }
  $('tChoices')
    .querySelectorAll('button')
    .forEach(
      (b) =>
        (b.onclick = () => {
          for (const option of $('tChoices').children) {
            delete option.dataset.answer
            option.setAttribute('aria-pressed', String(b === option))
          }
          const correct = b.textContent === '15'
          b.dataset.answer = correct ? 'yes' : 'miss'
          hint(
            correct
              ? 'Tepat! Python menghitung 5 + 10 sebelum memanggil fungsi.'
              : 'Itu nilai x. Tambahkan 10 dulu, lalu coba lagi.',
          )
        }),
    )
  on('tTryStep', () => {
    go(5)
    $('tTryStep').disabled = true
    hint('Langkah 6. Fungsi selesai dan Python kembali ke baris 5. Output 15 tetap ada.')
  })
  // Route changes do not unload the editor or run the user's code again.
  const switchTab = (guide) => {
    $('workspace').hidden = guide
    page.hidden = !guide
    root.classList.toggle('guiding', guide)
    for (const b of [$('guideTab'), $('editorTab')]) {
      const active = guide === (b === $('guideTab'))
      b.classList.toggle('selected', active)
      if (active) b.setAttribute('aria-current', 'page')
      else b.removeAttribute('aria-current')
    }
    updateHead(guide)
  }
  // Animate the live panels in place. Swap the layout and its scroll position
  // only while the paper layer is opaque, keeping the navbar above both pages.
  const work = $('workspace'),
    paper = $('pagePaper')
  let motion = null
  function panels(isGuide) {
    return isGuide
      ? [
          [scene.querySelector('.gRibbons'), 0, 385, 8],
          [hero, 24, 415, 20],
          [lesson, 24, 415, 20],
          [screen, 76, 404, 26],
          [page.querySelector('.gTest'), 18, 420, 18],
          [page.querySelector('.gEnd'), 65, 410, 23],
        ]
      : [
          [$('headline'), 0, 370, -10],
          [$('codePanel'), 30, 390, -16],
          [work.querySelector('.inspector:not([hidden])'), 64, 380, -16],
          [$('timeline'), 95, 360, -12],
        ]
  }
  // Both pages share one reversible playhead. At the midpoint only paper and
  // the navbar are visible, so it is safe to exchange layouts and scroll offsets.
  const split = 455,
    end = split + 480
  function displayGuide(guide) {
    if (guide) {
      clearGuess()
      switchTab(true)
      snap(0)
      measure()
    } else {
      previewMode(false)
      switchTab(false)
      snap(returnY)
      if (getEditor().editing) syncScroll()
      else render()
    }
  }
  function arrived(guide, after) {
    if (guide) $('guideTitle').focus({ preventScroll: true })
    else {
      $('editorTab').focus({ preventScroll: true })
      after?.()
    }
  }
  function shiftPage(guide, after, animated = true) {
    if (motion) {
      motion.guide = guide
      motion.after = after
      page.inert = work.inert = true
      if (!animated) motion.finish()
      return
    }
    if (!animated || reduce.matches || !paper.animate || document.hidden) {
      displayGuide(guide)
      arrived(guide, after)
      return
    }
    const job = { guide, after }
    motion = job
    let at = page.hidden ? 0 : end,
      last = performance.now(),
      frame
    const clips = []
    const clear = () => {
      for (const a of clips) a.cancel()
      clips.length = 0
    }
    function prepare(isGuide) {
      // Only touch opacity and translate. The scroll demo owns its transform.
      const clip = (el, frames, delay, duration, easing = 'cubic-bezier(.34,.02,.32,1)') => {
        const a = el.animate(frames, { delay, duration, easing, fill: 'both' })
        a.pause()
        clips.push(a)
      }
      clip(paper, [{ opacity: 1 }, { opacity: 0 }], 0, 136, 'ease-out')
      for (const [el, delay, duration, distance] of panels(isGuide)) {
        if (!el || el.hidden) continue
        const rect = el.getBoundingClientRect()
        if (!rect.height || rect.top > innerHeight || rect.bottom < 0) continue
        const opacity = Number(getComputedStyle(el).opacity)
        if (opacity)
          clip(
            el,
            [
              { opacity: 0, translate: '0 ' + distance + 'px' },
              { opacity, translate: '0 0' },
            ],
            delay,
            duration,
          )
      }
    }
    function swap(isGuide) {
      clear()
      const parts = [...header.querySelectorAll('.identity,nav,.right')]
      const old = parts.map((el) => el.getBoundingClientRect())
      displayGuide(isGuide)
      // Ease any small shift caused by the scrollbar.
      parts.forEach((el, i) => {
        const r = el.getBoundingClientRect(),
          dx = old[i].left - r.left,
          dy = old[i].top - r.top
        if (Math.abs(dx) + Math.abs(dy) > 0.5) {
          el.animate(
            [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
            { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' },
          )
        }
      })
      prepare(isGuide)
    }
    function finish(runAfter = true) {
      if (motion !== job) return
      cancelAnimationFrame(frame)
      clear()
      motion = null
      root.classList.remove('changingPage')
      page.inert = work.inert = false
      if (job.guide === page.hidden) displayGuide(job.guide)
      if (runAfter) arrived(job.guide, job.after)
    }
    function tick(now) {
      if (motion !== job) return
      const dt = Math.max(0, now - last)
      last = now
      at = Math.min(end, Math.max(0, at + (job.guide ? dt : -dt)))
      try {
        const isGuide = at >= split
        if (isGuide === page.hidden) swap(isGuide)
        const progress = Math.abs(at - split)
        for (const a of clips) a.currentTime = progress
        // Controls can accept input as soon as they are legible.
        page.inert = work.inert = isGuide !== job.guide || progress < 230
        if (at === (job.guide ? end : 0)) finish()
        else frame = requestAnimationFrame(tick)
      } catch {
        finish()
      }
    }
    root.classList.add('changingPage')
    page.inert = work.inert = true
    job.finish = finish
    try {
      prepare(!page.hidden)
      tick(last)
    } catch {
      finish()
    }
  }
  function navigate(guide, after = firstTime, changeURL = true, animated = true) {
    if (motion?.guide === guide) return
    if (!motion && guide !== page.hidden) {
      if (guide) snap(0, true)
      return
    }
    if (guide) {
      if (tour.open) finishTour()
      if (dia.open) close()
      if (root.classList.contains('wide')) expand(false)
      stop()
      if (page.hidden) returnY = scrollY
    }
    if (changeURL && guide !== isGuide()) setRoute(guide, guide && !motion)
    shiftPage(guide, after, animated)
  }
  on('guideTab', () => navigate(true))
  header.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button, a')
      if (!b) return
      if (b.tagName === 'A') {
        // Let the browser open real links in a new tab for modified clicks.
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) {
          e.stopPropagation()
          return
        }
        e.preventDefault()
      }
      if (b.id === 'logo') {
        e.stopImmediatePropagation()
        // Leave the visible page in place, fading any picker in the same beat.
        if (getMenu()) {
          getMenu().after = null
          dismissMenu()
        }
        if (motion) {
          motion.guide = !page.hidden
          motion.finish(false)
        }
        if (isGuide()) setRoute(false)
        stop()
        if (page.hidden) aluri.open()
        else {
          previewMode(false)
          aluri.open(() => displayGuide(false))
        }
        return
      }
      if (getMenu()) {
        e.stopImmediatePropagation()
        const toggle = getMenu().id === b.id || b.classList.contains('selected')
        dismissMenu(toggle ? null : () => b.click())
        return
      }
      if (b.id === 'examples' || b.id === 'history') {
        motion?.finish(false)
        return
      }
      if (b.id === 'guideTab') return
      if (b.id === 'editorTab' && (motion || !page.hidden)) {
        e.stopImmediatePropagation()
        navigate(false)
      } else if (motion || !page.hidden) {
        // Workspace settings and language controls belong to the editor.
        motion?.finish(false)
        if (!page.hidden) navigate(false, null, true, false)
      }
    },
    true,
  )
  for (const el of [work, page]) {
    el.addEventListener('click', () => motion?.finish(), true)
  }
  for (const id of ['startTour', 'gTourAgain']) on(id, () => navigate(false, startTour))
  on('gEdit', () => navigate(false))
  document.addEventListener('aluri:select-code', () => {
    returnY = 0
    navigate(false, () => {
      if (getEditor().editing) editor.focus({ preventScroll: true })
    })
  })
  const route = () => {
    if (getMenu()) close()
    if (location.hash === '#panduan') setRoute(true)
    if (isGuide() && $('intro').open) $('intro').close()
    if (!$('intro').open) navigate(isGuide(), firstTime, false)
  }
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  window.addEventListener('popstate', route)
  window.addEventListener('resize', () => {
    motion?.finish()
    measure()
    place()
  })
  reduce.addEventListener('change', () => {
    motion?.finish()
    measure()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) motion?.finish()
  })
  document.fonts.ready.then(() => {
    measure()
    place()
  })
  if (location.hash === '#panduan') setRoute(true)
  if (isGuide()) navigate(true, null, false, false)
  else $('editorTab').setAttribute('aria-current', 'page')
}
