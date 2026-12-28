'use strict'
// The intro runs independently from the code being visualized.
export function createIntro(highlight) {
  const root = document.documentElement
  const stage = document.getElementById('intro')
  const scene = stage.querySelector('.intro-scene')
  const cloud = stage.querySelector('.code-cloud')
  const enter = document.getElementById('start')
  const themeButton = document.getElementById('themeIntro')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const snippets = [
    'def mesin(angka):\n    print(angka)',
    'x = 5\nmesin(x + 10)',
    'for i in range(4):\n    total += i',
    'if x > 0:\n    return x',
    'print("Halo!")',
    'n = len(data)',
    'langkah += 1',
    'hasil = x * 2',
    'x, y = y, x',
    'return a + b',
    'angka = [1, 2, 3]',
    'print(total)',
  ]
  const alphabet = '{}()[]<>_#0123456789+:=/*%'
  const rand = (lo, hi) => Math.random() * (hi - lo) + lo
  const shuffle = (a) => {
    a = a.slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand(0, i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const sun =
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
  const moon = '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>'
  let tick, ctaTimer, ending
  function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light'
    const label = dark ? 'Mode terang' : 'Mode gelap'
    themeButton.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (dark ? sun : moon) + '</svg>'
    themeButton.title = label
    themeButton.setAttribute('aria-label', label)
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0F1726' : '#F7F8FA'
    try {
      localStorage.setItem('aluri.theme', root.dataset.theme)
    } catch {}
  }
  function toggleTheme() {
    setTheme(root.dataset.theme !== 'dark')
  }
  function drawMap() {
    const curve = stage.querySelector('.journeyLine')
    const map = document.getElementById('mapNodes')
    map.replaceChildren()
    for (const [progress, type] of [
      [0.054, 'ring'],
      [0.148, 'filled'],
      [0.245, 'ring'],
      [0.743, 'filled'],
      [0.835, 'red'],
      [0.953, 'ring'],
    ]) {
      const point = curve.getPointAtLength(progress * curve.getTotalLength())
      const dot = document.createElement('i')
      dot.className = type
      Object.assign(dot.style, {
        left: point.x / 14.4 + '%',
        top: point.y / 9 + '%',
        animationDelay: 0.1 + progress * 1.27 + 's',
      })
      map.append(dot)
    }
  }
  // Position slots keep the center, controls and edges clear. Each replay
  // shuffles snippets and varies their placement and character reveal.
  function decrypt(speed = 1) {
    clearTimeout(tick)
    cloud.replaceChildren()
    const multi = shuffle(snippets.slice(0, 4)),
      single = shuffle(snippets.slice(4))
    const texts = [multi[0], multi[1], multi[2], multi[3], ...single.slice(0, 4)]
    const cells = texts.map((text, i) => {
      const el = document.createElement('pre')
      el.style.setProperty('--jx', rand(-1.8, 1.8) + 'vw')
      el.style.setProperty('--jy', rand(-2.7, 2.7) + 'vh')
      const delay = rand(20, 380) / speed
      el.style.animationDelay = delay + 'ms'
      cloud.append(el)
      const spans = Array.from(text, (ch, idx) => {
        const node = document.createTextNode(ch)
        const ends = delay + (315 + rand(0, 305) + (idx / text.length) * rand(670, 890)) / speed
        if (!motion.matches && !/\s/.test(ch))
          node.data = alphabet[Math.floor(rand(0, alphabet.length))]
        el.append(node)
        return { ch, node, ends }
      })
      return { el, text, spans, ready: false }
    })
    const start = performance.now()
    function show() {
      const elapsed = performance.now() - start
      let active = false
      for (const cell of cells) {
        if (cell.ready) continue
        let locked = true
        if (!motion.matches) {
          for (const { ch, node, ends } of cell.spans) {
            if (/\s/.test(ch)) continue
            if (elapsed >= ends) node.data = ch
            else {
              node.data = alphabet[Math.floor(rand(0, alphabet.length))]
              locked = false
            }
          }
        }
        if (locked) {
          cell.el.innerHTML = highlight(cell.text)
          cell.ready = true
        } else active = true
      }
      if (active) tick = setTimeout(show, 68)
    }
    show()
  }
  function play(landed = false) {
    if (!stage.open || ending) return
    clearTimeout(ctaTimer)
    stage.classList.remove('playing', 'arrived')
    enter.disabled = !motion.matches
    void stage.offsetWidth
    // After a return, keep the mark intact and reveal its surroundings.
    stage.classList.add(landed ? 'arrived' : 'playing')
    if (!landed) drawMap()
    decrypt(landed ? 1.7 : 1)
    if (!motion.matches)
      ctaTimer = setTimeout(
        () => {
          enter.disabled = false
        },
        landed ? 650 : 1920,
      )
  }
  function initialIntro() {
    if (!stage.open) stage.showModal()
    play()
    root.classList.remove('boot')
  }
  // The two versions of the mark travel on the same curve. A shared
  // moving edge switches from the paper mark to the inverse navbar mark.
  function animateScene(animations, returning) {
    if (!returning) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    const title = document.getElementById('introTitle')
    const logo = document.getElementById('logo')
    const header = logo.closest('header')
    const from = title.getBoundingClientRect(),
      to = logo.getBoundingClientRect()
    const navHeight = Math.max(0, header.getBoundingClientRect().bottom)
    const dx = to.left + to.width / 2 - from.left - from.width / 2
    const dy = to.top + to.height / 2 - from.top - from.height / 2
    const ease = 'cubic-bezier(.22,.72,.24,1)'
    const animate = (el, frames, duration, delay = 0, easing = ease) => {
      // Mirror the intervals as well as the keyframes so the panels fade first.
      const options = { duration, delay, easing, fill: 'both' }
      if (returning) {
        options.direction = 'reverse'
        options.delay = 1275 - delay - duration
      }
      animations.push(el.animate(frames, options))
    }
    const fly = (el, origin, height) => {
      // Only transform the marks. No layout reads while they're moving.
      const frames = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24,
          bow = t * (1 - t)
        const x = dx * (t + 0.26 * bow - origin)
        const y = dy * (t - 0.36 * bow - origin)
        const size = from.height + (to.height - from.height) * (t + 0.18 * bow)
        return { transform: 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + size / height + ')' }
      })
      animate(el, frames, 850, 30, 'cubic-bezier(.48,.035,.20,1)')
    }
    fly(title, 0, from.height)
    fly(logo, 1, to.height)
    const out = [{ opacity: 1 }, { opacity: 0 }]
    if (!returning) {
      for (const part of scene.querySelectorAll('.intro-top,#repeatIntro,#introTag,#start')) {
        animate(part, [{ opacity: getComputedStyle(part).opacity }, { opacity: 0 }], 185)
      }
      animate(cloud, out, 300)
    }
    animate(scene.querySelector('.sky'), out, 500, 305)
    animate(
      scene,
      [{ clipPath: 'inset(0px 0 0 0)' }, { clipPath: 'inset(' + navHeight + 'px 0 0 0)' }],
      330,
      485,
    )
    animate(
      header,
      [{ clipPath: 'inset(0 0 ' + navHeight + 'px 0)' }, { clipPath: 'inset(0 0 0px 0)' }],
      330,
      485,
    )
    const rise = (el, delay, px, duration = 455) =>
      animate(
        el,
        [
          { opacity: 0, transform: 'translateY(' + px + 'px)' },
          { opacity: 1, transform: 'translateY(0px)' },
        ],
        duration,
        delay,
        returning ? 'ease-in-out' : ease,
      )
    for (const el of header.querySelectorAll('.identity>.divider,#language,nav,.right')) {
      rise(el, 645, -5, 315)
    }
    const guide = document.getElementById('guidePage')
    if (returning && !guide.hidden) {
      animate(guide, [{ opacity: 0 }, { opacity: 1 }], 455, 820, 'ease-in-out')
      return
    }
    rise(document.getElementById('headline'), 665, 10)
    rise(document.getElementById('codePanel'), 750, 18)
    rise(document.querySelector('.inspector:not([hidden])'), 815, 16)
    const timeline = document.getElementById('timeline')
    if (!timeline.hidden) rise(timeline, 885, 12, 390)
  }
  function transition(returning, fast = false, onLanded) {
    if (ending) {
      if (fast) ending(true)
      return
    }
    if (stage.open === returning) return
    clearTimeout(tick)
    clearTimeout(ctaTimer)
    const animations = []
    const finish = (dismiss = false) => {
      if (ending !== finish) return
      ending = null
      window.removeEventListener('resize', finish)
      const stay = returning && dismiss !== true
      if (!stay) stage.close()
      stage.classList.remove('playing', 'arrived', 'travelling', 'returning')
      animations.forEach((a) => a.cancel())
      cloud.replaceChildren()
      if (returning) onLanded?.()
      if (stay) play(true)
    }
    ending = finish
    stage.classList.add('travelling')
    if (returning) {
      stage.classList.add('returning')
      stage.showModal()
    }
    if (fast || motion.matches || !scene.animate) {
      finish()
      return
    }
    try {
      animateScene(animations, returning)
      window.addEventListener('resize', finish, { once: true })
      Promise.all(animations.map((a) => a.finished)).then(finish, finish)
    } catch {
      finish()
    }
  }
  function open(onLanded) {
    transition(true, false, onLanded)
  }
  function leave(fast = false) {
    transition(false, fast)
  }
  function init() {
    let dark = false
    try {
      dark = localStorage.getItem('aluri.theme') === 'dark'
    } catch {}
    setTheme(dark)
    themeButton.onclick = () => {
      if (!ending) toggleTheme()
    }
    document.getElementById('skip').onclick = () => leave(true)
    document.getElementById('repeatIntro').onclick = () => play()
    enter.onclick = () => leave()
    stage.oncancel = (e) => {
      e.preventDefault()
      leave(true)
    }
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target === stage && !enter.disabled) {
        e.preventDefault()
        leave()
      }
    })
    motion.addEventListener?.('change', () => {
      if (ending) ending()
      else if (stage.open) play()
    })
    if (location.hash === '#panduan') root.classList.remove('boot')
    else initialIntro()
    window.addEventListener('pageshow', (e) => {
      if (
        e.persisted &&
        !ending &&
        location.hash !== '#panduan' &&
        !document.querySelector('dialog[open]')
      )
        initialIntro()
    })
  }
  return { init, open, toggleTheme }
}
