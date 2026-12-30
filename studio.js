(() => {
  const root = document.documentElement
  const deck = document.querySelector('.showcase')
  const stage = deck.querySelector('.folio')
  const cards = [...stage.querySelectorAll('.proof')]
  const nav = deck.querySelector('.proof-nav')
  const [prev, next, pause] = nav.querySelectorAll('button')
  const counter = nav.querySelector('.proof-count')
  const motion = root.classList.contains('mo')
  let current = 0, paused = !motion, visible = false, timer
  let hover = false, pointer = null, swiped = false
  nav.hidden = false
  pause.hidden = !motion

  function schedule() {
    clearTimeout(timer)
    if (!paused && visible && !document.hidden && !hover && !deck.contains(document.activeElement) && !pointer)
      timer = setTimeout(() => show(1), 6000)
  }
  function show(delta, manual = false) {
    current = (current + delta + cards.length) % cards.length
    cards.forEach((card, index) => {
      const slot = (index - current + cards.length) % cards.length
      card.dataset.slot = slot
      card.inert = slot !== 0
      card.toggleAttribute('inert', slot !== 0)
      card.setAttribute('aria-hidden', String(slot !== 0))
    })
    counter.setAttribute('aria-live', manual ? 'polite' : 'off')
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0')
    counter.setAttribute('aria-label', cards[current].getAttribute('aria-label'))
    schedule()
  }
  prev.onclick = () => show(-1, true)
  next.onclick = () => show(1, true)
  pause.onclick = () => {
    paused = !paused
    pause.textContent = paused ? 'Play' : 'Pause'
    schedule()
  }
  deck.addEventListener('focusin', schedule)
  deck.addEventListener('focusout', () => queueMicrotask(schedule))
  deck.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; schedule() })
  deck.addEventListener('pointerleave', () => {
    hover = false
    stage.style.removeProperty('--rx')
    stage.style.removeProperty('--ry')
    schedule()
  })
  stage.addEventListener('pointermove', e => {
    if (!motion || e.pointerType !== 'mouse') return
    const b = stage.getBoundingClientRect()
    stage.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 17 + 'deg')
    stage.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 12 + 'deg')
  })
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.pointerType === 'mouse') return
    swiped = false
    pointer = { x:e.clientX, y:e.clientY }
    schedule()
  })
  stage.addEventListener('pointercancel', () => {pointer = null; schedule()})
  stage.addEventListener('pointerup', e => {
    if (!pointer) return
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y
    pointer = null
    swiped = Math.abs(dx) > Math.max(35, Math.abs(dy))
    if (swiped) show(dx < 0 ? 1 : -1, true)
    else schedule()
  })
  stage.addEventListener('click', e => {
    if (swiped && e.detail) e.preventDefault()
    swiped = false
  }, true)
  document.addEventListener('visibilitychange', schedule)
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .55
    schedule()
  }, {threshold:[0,.55]}).observe(deck)

  const brief = document.querySelector('.brief')
  const needs = [...brief.querySelectorAll('button')]
  const link = brief.querySelector('a')
  function update() {
    const services = needs.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent)
    const subject = services.join(', ') || 'New project'
    const message = ['Hi Scalify,', '', 'I’d like to discuss ' + (services.join(', ') || 'a new project') + '.', '',
      'Business or project name: ', 'What I want to achieve: ', 'Target launch date: ', 'Budget (optional): ', '', 'My name: '].join('\r\n')
    link.href = 'mailto:contact@scalifywpd.tech?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message)
  }
  needs.forEach(b => b.onclick = () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))
    update()
  })
  update()
  brief.hidden = false
})()
