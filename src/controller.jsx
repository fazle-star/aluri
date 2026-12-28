import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { icons } from './data/icons.js'
import examples from './data/examples.json'
import { pythonRun, getAssets } from './engine/runner.js'
import { createIntro } from './intro.js'
import { installGuide } from './guide.js'
import { Examples, History } from './components/CodeMenus.jsx'
import { createHistoryStore } from './history.js'

export function mountAluri() {
  const aluri = createIntro(highlight)
  const historyStore = createHistoryStore()
  window.addEventListener('storage', historyStore.onStorage)
  let menuRoot = null

  const $ = (id) => document.getElementById(id)
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
    )
  const icon = (name) =>
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
    (icons[name] || icons.info) +
    '</svg>'

  const on = (id, fn) => $(id).addEventListener('click', fn)
  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem('jejak.' + key) ?? 'null') ?? fallback
    } catch {
      return fallback
    }
  }
  function save(k, v) {
    try {
      localStorage.setItem('jejak.' + k, JSON.stringify(v))
      return true
    } catch {
      return false
    }
  }
  let program = examples[0][3],
    steps = examples[0][4],
    pos = 4,
    editing = false,
    playing = false,
    isDemo = true,
    prediction = false,
    speed = read('speed', 1),
    timer,
    noticeTimer,
    modalClose,
    runCtrl
  let textSize = read('size', 1.235)
  const dia = $('modal'),
    content = $('content'),
    editor = $('code')
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const roles = {
    print: 'square-terminal',
    def: 'code-xml',
    branch: 'git-branch',
    loop: 'repeat',
    call: 'parentheses',
    return: 'corner-down-right',
    set: 'brackets',
    arg: 'equal',
    done: 'circle-check',
    error: 'circle-alert',
    line: 'code-xml',
  }
  const pad = (i) => String(i).padStart(2, '0')
  const colors = String.raw`#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:def|if|else|elif|return|for|in|not|and|or|while|break|continue|class|import|as|from|pass|try|except|finally|raise|with|lambda|yield|is|global|del|assert|async|await)\b|\b(?:\d+(?:\.\d*)?|True|None|False)\b|[a-zA-Z_]\w*(?=\s*\()|[-*/%=+<>!]+`
  function highlight(s) {
    const matcher = new RegExp(colors, 'g')
    let m,
      end = 0,
      html = ''
    while ((m = matcher.exec(s))) {
      const t = m[0]
      const c =
        t[0] === '#'
          ? 'comment'
          : /^["']/.test(t)
            ? 'str'
            : /^(?:\d|True|None|False)/.test(t)
              ? 'numb'
              : /^[-*/%=+<>!]/.test(t)
                ? 'op'
                : /^(?:print|input|len|str|int|float|sum|range|list|dict|set|enumerate|type|sorted|abs|zip|min|max)$/.test(
                      t,
                    )
                  ? 'builtin'
                  : /^\s*\(/.test(s.slice(m.index + t.length)) &&
                      !/^(?:if|for|while|return)$/.test(t)
                    ? 'func'
                    : 'kw'
      html += esc(s.slice(end, m.index)) + '<span class="' + c + '">' + esc(t) + '</span>'
      end = m.index + t.length
    }
    return html + esc(s.slice(end))
  }
  function toast(msg) {
    clearTimeout(noticeTimer)
    $('notice').textContent = msg
    $('notice').classList.add('show')
    noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 3100)
  }
  // Examples and history share an overlay. The navbar stays interactive.
  const shade = $('menuShade')
  let activeMenu = null
  function close() {
    const cb = modalClose
    modalClose = null
    const menu = activeMenu
    activeMenu = null
    if (menuRoot) {
      menuRoot.unmount()
      menuRoot = null
    }
    dia.close()
    dia.className = ''
    if (menu) {
      for (const effect of menu.effects) effect.cancel()
      shade.hidden = true
      document.body.classList.remove('menuOpen', 'keepMenuGutter')
      menu.main.inert = false
      $(menu.id).setAttribute('aria-expanded', 'false')
      dia.style.removeProperty('--menu-top')
      if (!$('intro').open && menu.focus?.isConnected) menu.focus.focus({ preventScroll: true })
    }
    if (cb) cb()
  }
  function openBox(title, html, cb) {
    stop()
    if (dia.open) close()
    modalClose = cb
    $('dialogTitle').textContent = title
    content.innerHTML = html
    dia.showModal()
    dia.scrollTop = 0
  }
  function sizeMenu() {
    if (!activeMenu) return
    const top = document.querySelector('header').getBoundingClientRect().bottom
    dia.style.setProperty('--menu-top', Math.max(0, top) + 'px')
  }
  function openMenu(id, title, children) {
    stop()
    if (dia.open) close()
    const main = $('guidePage').hidden ? $('workspace') : $('guidePage')
    const focus = main.contains(document.activeElement) ? document.activeElement : $(id)
    const menu = (activeMenu = { id, main, focus, effects: [] })
    main.inert = true
    $(id).setAttribute('aria-expanded', 'true')
    if (innerWidth > document.documentElement.clientWidth)
      document.body.classList.add('keepMenuGutter')
    document.body.classList.add('menuOpen')
    $('dialogTitle').textContent = title
    content.replaceChildren()
    menuRoot = createRoot(content)
    flushSync(() => menuRoot.render(children))
    dia.className = 'menuPanel'
    shade.hidden = false
    sizeMenu()
    dia.show()
    content.scrollTop = 0
    $('close').focus({ preventScroll: true })
    if (reduce.matches || !dia.animate) return
    const easing = 'cubic-bezier(.2,.72,.25,1)'
    const show = (el, first, duration, delay = 0) =>
      menu.effects.push(
        el.animate([first, { opacity: 1, transform: 'none' }], {
          duration,
          delay,
          easing,
          fill: 'backwards',
        }),
      )
    show(shade, { opacity: 0 }, 290)
    show(dia, { opacity: 0, transform: 'translateY(16px) scale(.975)' }, 360)
    ;[...content.children]
      .slice(0, 6)
      .forEach((row, i) =>
        show(row, { opacity: 0, transform: 'translateY(7px)' }, 275, 48 + i * 21),
      )
  }
  function dismissMenu(after) {
    const menu = activeMenu
    if (!menu) return
    if (menu.closing) {
      if (after) menu.after = after
      return
    }
    menu.closing = true
    menu.after = after
    const finish = () => {
      if (activeMenu !== menu) return
      close()
      menu.after?.()
    }
    if (reduce.matches || !dia.animate || document.hidden) {
      finish()
      return
    }
    // Start from the visible frame even if the entrance is still playing.
    const hide = (el, transform) => {
      const style = getComputedStyle(el)
      const effect = el.animate(
        [
          { opacity: style.opacity, transform: style.transform },
          { opacity: 0, transform },
        ],
        { duration: 235, easing: 'cubic-bezier(.36,0,.44,1)', fill: 'forwards' },
      )
      menu.effects.push(effect)
      return effect.finished
    }
    Promise.all([hide(dia, 'translateY(13px) scale(.98)'), hide(shade, 'none')]).then(
      finish,
      finish,
    )
  }
  function pickCode(action) {
    dismissMenu(() => {
      // Prepare the selected code before revealing the editor.
      action()
      if (!$('guidePage').hidden) document.dispatchEvent(new Event('aluri:select-code'))
    })
  }
  function requestClose() {
    if (activeMenu) dismissMenu()
    else close()
  }
  on('close', requestClose)
  on('menuShade', () => dismissMenu())
  window.addEventListener('resize', sizeMenu)
  document.addEventListener('keydown', (e) => {
    if (activeMenu && e.key === 'Escape') {
      e.preventDefault()
      dismissMenu()
    }
  })
  dia.oncancel = (e) => {
    e.preventDefault()
    requestClose()
  }
  dia.onclick = (e) => {
    if (e.target !== dia) return
    let b = dia.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      requestClose()
  }
  function item(id, ic, title, subtitle = '', more = '') {
    return (
      '<button class="item" id="' +
      id +
      '">' +
      icon(ic) +
      '<span>' +
      esc(title) +
      (subtitle ? '<small>' + esc(subtitle) + '</small>' : '') +
      '</span>' +
      (more || icon('chevron-right')) +
      '</button>'
    )
  }
  function paintLines() {
    const ls = program.split('\n')
    $('codePanel').classList.toggle('long', ls.length > 7)
    $('lines').innerHTML = ls
      .map(
        (s, i) =>
          '<div class="codeLine" id="l' +
          (i + 1) +
          '"><span class="num">' +
          (i + 1) +
          '</span><span>' +
          highlight(s) +
          '</span></div>',
      )
      .join('')
    $('demo').hidden = !isDemo
    $('viewer').scrollTop = 0
    $('viewer').scrollLeft = 0
    $('scrub').max = steps.length - 1
  }
  function positionLine(n, kind) {
    const old = document.querySelector('.codeLine.active')
    if (old) {
      old.className = 'codeLine'
      old.removeAttribute('aria-current')
      old.querySelector('svg')?.remove()
    }
    const line = $('l' + n)
    if (!line) return
    line.className = 'codeLine active ' + (kind === 'error' ? 'error' : '')
    line.setAttribute('aria-current', 'step')
    line.firstChild.insertAdjacentHTML('afterbegin', icon('arrow-right'))
    const box = $('viewer')
    if (
      line.offsetTop < box.scrollTop ||
      line.offsetTop + line.offsetHeight > box.scrollTop + box.clientHeight
    )
      box.scrollTo({
        top: line.offsetTop - box.clientHeight * 0.42,
        behavior: reduce.matches ? 'auto' : 'smooth',
      })
  }
  function rich(text, rows) {
    let names = rows.map((r) => r[0]).filter((t) => /^[a-zA-Z_]\w*$/.test(t))
    return String(text)
      .split(/(\b(?:\d+(?:\.\d+)?|[a-zA-Z_]\w*)\b)/g)
      .map((x) =>
        names.includes(x)
          ? '<code>' + esc(x) + '</code>'
          : /^(?:\d|True$|False$)/.test(x)
            ? '<strong>' + esc(x) + '</strong>'
            : esc(x),
      )
      .join('')
  }
  function render() {
    const s = steps[pos],
      prev = steps[pos - 1]
    positionLine(s.n, s.kind)
    $('stepNo').textContent = 'Langkah ' + pad(pos + 1)
    $('total').textContent = '/ ' + pad(steps.length)
    $('atLine').textContent = 'Baris ' + s.n
    $('event').className = s.kind === 'error' ? 'error' : s.kind === 'done' ? 'done' : ''
    $('event').innerHTML = icon(roles[s.kind] || 'code-xml') + esc(s.title)
    $('reason').innerHTML = rich(s.desc, s.rows)
    $('traceError').hidden = !s.detail
    $('traceError').textContent = s.detail || ''
    $('values').innerHTML =
      s.rows
        .map(([k, v, scope]) => {
          let old = prev?.rows.find((a) => a[0] === k && a[2] === scope)?.[1],
            changed = old !== v
          return (
            '<tr><td>' +
            esc(k) +
            '</td><td class="' +
            (changed ? 'changed' : '') +
            '">' +
            (changed && old !== undefined ? '<small>' + esc(old) + ' → </small>' : '') +
            esc(v) +
            '</td><td>' +
            esc(scope) +
            '</td></tr>'
          )
        })
        .join('') || '<tr><td colspan="3" class="muted">Belum ada variabel.</td></tr>'
    const change = $('values').querySelector('.changed')
    if (change) $('vars').scrollTop = change.offsetTop - $('vars').offsetTop - 42
    const output = $('output')
    output.textContent = s.out || 'Belum ada output.'
    output.className = s.out ? '' : 'empty'
    output.scrollTop = output.scrollHeight
    $('stack').innerHTML = s.stack
      .map(
        (fn, i) =>
          '<div class="frame ' +
          (i === s.stack.length - 1 && i !== 0 ? 'here' : '') +
          '">' +
          esc(fn) +
          '</div>',
      )
      .join(icon('arrow-down'))
    $('stack').scrollTop = $('stack').scrollHeight
    $('scrub').value = pos
    $('scrub').setAttribute('aria-valuetext', 'Langkah ' + (pos + 1) + ' dari ' + steps.length)
    const short =
      steps.length <=
      (innerWidth <= 800 ? 14 : Math.max(10, Math.floor($('track').offsetWidth / 22)))
    $('ticks').className = short ? '' : 'compact'
    $('ticks').style.setProperty(
      '--progress',
      (steps.length === 1 ? 100 : (pos / (steps.length - 1)) * 100) + '%',
    )
    $('ticks').innerHTML =
      short && steps.length > 1
        ? steps
            .map(
              (_, i) =>
                '<span class="dot ' + (pos === i ? 'now' : pos > i ? 'past' : '') + '"></span>',
            )
            .join('')
        : '<span class="dot now"></span>'
    $('back').disabled = pos === 0
    $('reset').disabled = pos === 0
    $('next').innerHTML =
      pos === steps.length - 1 ? 'Ulangi' + icon('rotate-ccw') : 'Lanjut' + icon('arrow-right')
    if (pos === steps.length - 1 && playing) stop()
  }
  function playButton() {
    $('play').innerHTML = icon(playing ? 'pause' : 'play')
    $('play').className = playing ? '' : 'paused'
    $('play').title = playing ? 'Jeda' : 'Putar'
    $('play').setAttribute('aria-label', $('play').title)
  }
  function stop() {
    clearTimeout(timer)
    playing = false
    playButton()
  }
  function go(i) {
    stop()
    pos = Math.max(0, Math.min(steps.length - 1, i))
    render()
  }
  function auto() {
    clearTimeout(timer)
    if (playing)
      timer = setTimeout(() => {
        advance()
        if (playing) auto()
      }, 1750 / speed)
  }
  function play() {
    if (playing) return stop()
    if (pos === steps.length - 1) go(0)
    playing = true
    playButton()
    auto()
  }
  function advance() {
    if (pos === steps.length - 1) return go(0)
    const current = steps[pos],
      next = steps[pos + 1]
    if (prediction && next.kind === 'print' && next.out !== current.out) {
      const answer = next.out.slice(current.out.length).trim()
      openBox(
        'Mode Prediksi',
        '<p>Apa yang akan dicetak pada baris ' +
          next.n +
          '?</p><div class="snippet" style="min-height:0">' +
          highlight(program.split('\n')[next.n - 1].trim()) +
          '</div><form id="guessForm"><label>Prediksimu<input id="answer" autocomplete="off"></label></form><p id="feedback" role="status" hidden></p><button id="reveal" class="solid">Cek Jawaban</button><button id="pass" class="outline">Lewati</button>',
      )
      $('answer').focus()
      const submit = () => {
        const right = $('answer').value.trim() === answer
        $('answer').disabled = true
        $('feedback').hidden = false
        $('feedback').textContent =
          (right ? 'Tepat! ' : 'Output yang benar adalah ' + (answer || 'baris kosong') + '. ') +
          next.desc
        $('reveal').textContent = 'Lanjut'
        $('reveal').onclick = pass
        $('pass').hidden = true
      }
      const pass = () => {
        close()
        go(pos + 1)
      }
      $('reveal').onclick = submit
      on('pass', pass)
      $('guessForm').onsubmit = (e) => {
        e.preventDefault()
        submit()
      }
      return
    }
    pos++
    render()
  }
  function togglePrediction() {
    prediction = !prediction
    $('predict').setAttribute('aria-pressed', prediction)
    if (prediction) {
      go(0)
      toast('Mode Prediksi aktif. Tebak hasil sebelum setiap print().')
    } else toast('Mode Prediksi nonaktif.')
  }
  function actions() {
    on('next', () => {
      stop()
      advance()
    })
    on('back', () => go(pos - 1))
    on('play', play)
    on('reset', () => go(0))
    $('scrub').oninput = (e) => go(Number(e.target.value))
    $('speed').value = String(speed)
    $('speed').onchange = (e) => {
      speed = Number(e.target.value)
      save('speed', speed)
      auto()
    }
    on('predict', togglePrediction)
  }
  function paintCode() {
    $('paint').innerHTML = highlight(editor.value) + '\n'
    $('numbers').textContent = editor.value
      .split('\n')
      .map((_, i) => i + 1)
      .join('\n')
    syncScroll()
  }
  function syncScroll() {
    $('paint').scrollTop = editor.scrollTop
    $('paint').scrollLeft = editor.scrollLeft
    $('numbers').scrollTop = editor.scrollTop
  }
  function editMode(yes, value = program, keepDraft = false) {
    stop()
    editing = yes
    document.body.classList.toggle('editing', yes)
    $('inspector').hidden = $('viewer').hidden = $('timeline').hidden = yes
    document.querySelector('.editHelp').hidden =
      $('writing').hidden =
      document.querySelector('.editActions').hidden =
        !yes
    $('demo').hidden = yes || !isDemo
    $('edit').innerHTML = yes ? icon('undo-2') + 'Batal' : icon('pencil') + 'Edit Kode'
    if (yes && keepDraft) {
      editor.focus({ preventScroll: true })
      syncScroll()
    } else if (yes) {
      editor.value = value
      paintCode()
      editor.focus({ preventScroll: true })
      editor.setSelectionRange(0, 0)
      editor.scrollTop = 0
      editor.scrollLeft = 0
      getAssets().catch(() => {})
    } else {
      paintLines()
      render()
    }
  }
  function loadTrace(code, result, isExample = false, idx = 0) {
    program = code
    steps = result
    pos = Math.min(idx, result.length - 1)
    isDemo = isExample
    editMode(false)
    if (innerWidth < 801)
      $('codePanel').scrollIntoView({
        block: 'start',
        behavior: reduce.matches ? 'auto' : 'smooth',
      })
  }
  function remember(source) {
    const label =
      examples.find((ex) => ex[3] === source)?.[0] ||
      source
        .split('\n')
        .find((l) => l.trim())
        ?.slice(0, 45) ||
      'main.py'
    if (!historyStore.remember(source, label)) toast('Riwayat hanya tersedia selama sesi ini.')
  }
  function expand(force) {
    const active = document.body.classList.toggle(
      'wide',
      force ?? !document.body.classList.contains('wide'),
    )
    $('expand').innerHTML = icon(active ? 'minimize-2' : 'maximize-2')
    $('expand').title = active ? 'Perkecil editor' : 'Perbesar editor'
    $('expand').setAttribute('aria-label', $('expand').title)
    if (!editing) render()
  }
  function editActions() {
    on('edit', () => editMode(!editing))
    on('editorTab', () => {
      if (!editing) editMode(true)
      else editor.focus()
    })
    on('copy', async () => {
      const source = editing ? editor.value : program
      try {
        await navigator.clipboard.writeText(source)
        toast('Kode disalin.')
      } catch {
        openBox(
          'Salin kode',
          '<textarea id="manual" readonly rows="9">' +
            esc(source) +
            '</textarea><p>Salin teks yang dipilih.</p>',
        )
        $('manual').select()
      }
    })
    on('clear', () => {
      editor.value = ''
      paintCode()
      editor.focus()
    })
    on('expand', () => expand())
    editor.oninput = paintCode
    editor.onscroll = syncScroll
    editor.onkeydown = (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault()
        editor.setRangeText('    ', editor.selectionStart, editor.selectionEnd, 'end')
        paintCode()
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (e.ctrlKey || e.metaKey) return run()
        const line = editor.value.slice(0, editor.selectionStart).split('\n').pop()
        editor.setRangeText(
          '\n' + line.match(/^\s*/)[0] + (line.trimEnd().endsWith(':') ? '    ' : ''),
          editor.selectionStart,
          editor.selectionEnd,
          'end',
        )
        paintCode()
        const y =
          editor.value.slice(0, editor.selectionStart).split('\n').length *
          parseFloat(getComputedStyle(editor).lineHeight)
        if (y > editor.clientHeight + editor.scrollTop)
          editor.scrollTop = y - editor.clientHeight + 8
      }
    }
    on('run', run)
  }
  function askInput(prompt, no) {
    return new Promise((resolve) => {
      openBox(
        'Menunggu input',
        '<form id="inForm"><label>' +
          esc(prompt || 'Masukkan nilai ke-' + no) +
          '<input id="inputVal" autocomplete="off"></label></form><button id="send" class="solid">Kirim</button>',
        () => resolve(null),
      )
      $('inputVal').focus()
      const send = () => {
        const answer = $('inputVal').value
        modalClose = null
        close()
        resolve(answer)
      }
      on('send', send)
      $('inForm').onsubmit = (e) => {
        e.preventDefault()
        send()
      }
    })
  }
  async function compute(source) {
    const inputs = []
    for (;;) {
      const ctrl = new AbortController()
      runCtrl = ctrl
      openBox(
        'Menjalankan Python',
        '<div class="wait">' +
          icon('loader-circle') +
          '</div><p>Kode diproses di browser ini. Pemuatan pertama bisa memerlukan beberapa detik.</p><button id="cancel" class="outline">Batalkan</button>',
        () => ctrl.abort(),
      )
      on('cancel', close)
      let result
      try {
        result = await pythonRun(source, inputs, ctrl.signal)
        if (ctrl.signal.aborted) return null
      } catch (e) {
        if (ctrl.signal.aborted) return null
        openBox(
          'Eksekusi terhenti',
          '<p>' + esc(e.message) + '</p><button id="dismiss" class="solid">Kembali</button>',
        )
        on('dismiss', close)
        return null
      } finally {
        runCtrl = null
      }
      close()
      if (result.steps) return result.steps
      if (inputs.length >= 20) {
        toast('Maksimal 20 input per penelusuran.')
        return null
      }
      const value = await askInput(result.prompt, inputs.length + 1)
      if (value === null) return null
      inputs.push(value)
    }
  }
  async function run() {
    if (runCtrl) return
    const src = editor.value
    if (!src.trim()) {
      toast('Tulis kode Python terlebih dahulu.')
      editor.focus()
      return
    }
    const trace = await compute(src)
    if (trace) {
      remember(src)
      loadTrace(src, trace)
      if (trace.at(-1).kind === 'error' && trace.length > 1)
        toast('Ada error di baris ' + trace.at(-1).n + '. Telusuri langkah penyebabnya.')
    }
  }
  function sample(i) {
    if (dia.open) close()
    const ex = examples[i]
    if (!ex[4].length) {
      editMode(true, ex[3])
      return
    }
    loadTrace(ex[3], ex[4], true)
    remember(ex[3])
  }
  function showExamples() {
    openMenu(
      'examples',
      'Contoh Python',
      <Examples examples={examples} select={(i) => pickCode(() => sample(i))} />,
    )
  }
  function showHistory() {
    openMenu(
      'history',
      'Riwayat',
      <History
        store={historyStore}
        browse={() => dismissMenu(showExamples)}
        select={(source) => pickCode(() => editMode(true, source))}
        clear={() => dismissMenu(confirmDelete)}
      />,
    )
  }
  function confirmDelete() {
    openBox(
      'Hapus semua riwayat?',
      '<p>Riwayat di profil browser ini akan dihapus. Kode di editor tetap ada.</p><button id="confirm" class="solid">Hapus riwayat</button><button id="cancel" class="outline">Batal</button>',
    )
    on('confirm', () => {
      const cleared = historyStore.clear()
      close()
      toast(
        cleared ? 'Riwayat dihapus.' : 'Gagal menghapus dari browser. Periksa izin penyimpanan.',
      )
    })
    on('cancel', showHistory)
  }
  function compareSetup(a = editing ? editor.value : program, b = examples[1][3]) {
    openBox(
      'Bandingkan kode',
      '<p>Jalankan dua versi Python, lalu telusuri keduanya pada nomor langkah yang sama.</p><div class="pair"><label>Kode A<textarea maxlength="18000" rows="10" id="codeA" spellcheck="false">' +
        esc(a) +
        '</textarea></label><label>Kode B<textarea maxlength="18000" rows="10" id="codeB" spellcheck="false">' +
        esc(b) +
        '</textarea></label></div><p id="invalid" role="alert"></p><button class="solid" id="compareRun">Bandingkan</button>',
    )
    dia.className = 'compare'
    on('compareRun', async () => {
      const a = $('codeA').value,
        b = $('codeB').value
      if (!a.trim() || !b.trim()) {
        $('invalid').textContent = 'Isi kedua kode terlebih dahulu.'
        return
      }
      const first = await compute(a)
      if (!first) return
      const second = await compute(b)
      if (!second) return
      let i = 0,
        max = Math.max(first.length, second.length)
      openBox(
        'Bandingkan kode',
        '<div id="pair" class="pair"></div><div class="spaced"><button class="choice" id="cprev">Kembali</button><b id="ci"></b><button class="choice chosen" id="cnext">Lanjut</button></div><button id="revise" class="outline">Edit kedua kode</button>',
      )
      dia.className = 'compare'
      function update() {
        $('pair').innerHTML = [first, second]
          .map((t, j) => {
            const s = t[Math.min(i, t.length - 1)]
            return (
              '<div><h3>Kode ' +
              (j ? 'B' : 'A') +
              ' · ' +
              Math.min(i + 1, t.length) +
              '/' +
              t.length +
              '</h3><pre class="snippet">' +
              (j ? b : a)
                .split('\n')
                .map(
                  (l, k) =>
                    '<span class="' +
                    (s.n === k + 1 ? 'live' : '') +
                    '">' +
                    esc(l || ' ') +
                    '</span>',
                )
                .join('') +
              '</pre><h3>' +
              esc(s.title) +
              '</h3><div class="comparedDesc">' +
              esc(s.desc) +
              '</div><h3>Variabel</h3><div class="comparedDesc">' +
              esc(s.rows.map((r) => r[0] + ' = ' + r[1]).join(', ') || '—') +
              '</div><h3>Output</h3><pre class="smallOut">' +
              esc(s.detail || s.out || '—') +
              '</pre></div>'
            )
          })
          .join('')
        $('ci').textContent = i + 1 + ' / ' + max
        $('cprev').disabled = i === 0
        $('cnext').disabled = i === max - 1
        document
          .querySelectorAll('.snippet .live')
          .forEach((l) => (l.parentNode.scrollTop = l.offsetTop - l.parentNode.offsetTop - 50))
      }
      on('cprev', () => {
        i--
        update()
      })
      on('cnext', () => {
        i++
        update()
      })
      on('revise', () => compareSetup(a, b))
      update()
    })
  }
  function applySize() {
    document.documentElement.style.setProperty('--code', textSize + 'rem')
    document.documentElement.style.setProperty('--scale', textSize / 1.235)
    if (editing) paintCode()
  }
  function settings() {
    openBox(
      'Pengaturan',
      '<p>Ukuran teks kode</p><div class="spaced">' +
        [1, 1.235, 1.5]
          .map(
            (sz, i) =>
              '<button id="sz' +
              i +
              '" class="choice ' +
              (sz === textSize ? 'chosen' : '') +
              '">' +
              ['Kecil', 'Sedang', 'Besar'][i] +
              '</button>',
          )
          .join('') +
        '</div><hr style="width:100%;border:0;border-top:1px solid #dfd8c8">' +
        item(
          'predictMenu',
          'lightbulb',
          'Mode Prediksi',
          'Tebak hasil sebelum ditampilkan.',
          '<span class="switch"></span>',
        ) +
        item(
          'compare',
          'git-compare-arrows',
          'Bandingkan Kode',
          'Telusuri dua program berdampingan.',
        ) +
        item('keymap', 'keyboard', 'Panduan singkat') +
        item(
          'themePanel',
          'eye',
          document.documentElement.dataset.theme === 'dark' ? 'Mode terang' : 'Mode gelap',
        ) +
        item('replay', 'circle-play', 'Lihat intro aluri'),
    )
    $('predictMenu').setAttribute('aria-pressed', prediction)
    on('predictMenu', () => {
      close()
      togglePrediction()
    })
    on('compare', () => compareSetup())
    on('keymap', () =>
      openBox(
        'Panduan singkat',
        '<p><b>Editor</b> membuka kode untuk ditulis atau ditempel. Pilih <b>Visualisasikan Kode</b> untuk menjalankannya di browser.</p><p>Polanya mengikuti eksekusi Python. Satu baris bisa muncul beberapa kali. Setiap langkah menyimpan nilai variabel, output, dan urutan pemanggilan fungsi saat itu.</p><p><b>Scope</b> menunjukkan di mana variabel tersedia. <b>Call Stack</b> menunjukkan fungsi yang sedang berjalan dan siapa pemanggilnya.</p><p>Gunakan <code>←</code> dan <code>→</code> untuk berpindah langkah, <code>Spasi</code> untuk putar atau jeda dan <code>Ctrl + Enter</code> untuk menjalankan kode.</p><p class="muted">Demo memakai rekaman eksekusi contoh. Kode yang diedit dijalankan lewat Pyodide. Maksimal 600 langkah dan 40 panggilan bertingkat. Modul eksternal dan koneksi jaringan tidak tersedia. Untuk input, program diulang dengan jawaban yang sudah diberikan.</p>',
      ),
    )
    on('themePanel', () => {
      aluri.toggleTheme()
      settings()
    })
    on('replay', intro)
    ;[1, 1.235, 1.5].forEach((sz, i) =>
      on('sz' + i, () => {
        textSize = sz
        save('size', sz)
        applySize()
        document
          .querySelectorAll('.choice')
          .forEach((btn, idx) => btn.classList.toggle('chosen', idx === i))
      }),
    )
  }
  function languages() {
    openBox(
      'Mau menelusuri bahasa apa?',
      item('py', 'code-xml', 'Python', 'Tersedia di browser', icon('check')) +
        '<button class="item" disabled>JavaScript · Segera hadir</button><button class="item" disabled>PHP · Segera hadir</button>',
    )
    on('py', () => {
      close()
      editMode(true)
    })
  }
  function intro() {
    stop()
    if (dia.open) close()
    aluri.open()
  }
  function setup() {
    $('shortcuts').innerHTML = [0, 2, 3]
      .map((i) => item('shortcut' + i, examples[i][2], examples[i][0]))
      .join('')
    ;[0, 2, 3].forEach((i) => on('shortcut' + i, () => sample(i)))
    on('browse', showExamples)
    on('examples', showExamples)
    on('history', showHistory)
    on('settings', settings)
    on('mobileMenu', settings)
    on('language', languages)
    aluri.init()
    document.addEventListener('keydown', (e) => {
      if (
        $('workspace').inert ||
        dia.open ||
        $('intro').open ||
        $('tour').open ||
        !$('guidePage').hidden ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (e.key === 'Escape' && document.body.classList.contains('wide')) return expand(false)
      if (editing || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(pos - 1)
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stop()
        advance()
      }
      if (e.code === 'Space' && !e.target.matches('button, a')) {
        e.preventDefault()
        play()
      }
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop()
    })
    let resize
    window.addEventListener('resize', () => {
      clearTimeout(resize)
      resize = setTimeout(() => {
        if (!editing && $('guidePage').hidden) render()
      }, 100)
    })
    actions()
    editActions()
    applySize()
    paintLines()
    render()
    playButton()
  }
  setup()
  installGuide({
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
    getMenu: () => activeMenu,
    getEditor: () => ({ program, steps, pos, editing, isDemo }),
    setEditor: (state) => {
      ;({ program, steps, pos, isDemo } = state)
    },
  })
}
