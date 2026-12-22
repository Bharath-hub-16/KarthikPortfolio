import { projects, skills, matches, comparisonLabel } from './content.js'

// Miniature interface illustrations. No sample customer or workout records.
const bars = (values) => values.map(v => `<i style="--value:${v}%"></i>`).join('')
const trend = `<svg viewBox="0 0 320 92" preserveAspectRatio="none">
  <path fill="currentColor" opacity=".12" d="M0 77 40 56 65 63 86 40 122 53 156 20 182 39 212 30 230 39 271 13 294 22 320 4V92H0Z"/>
  <path stroke="currentColor" stroke-width="3" fill="none" d="M0 77 40 56 65 63 86 40 122 53 156 20 182 39 212 30 230 39 271 13 294 22 320 4"/></svg>`

function screen(id) {
  const header = (title, type) => `<div class="mini-header"><b>${title}</b><em>${type}</em></div>`
  if (id === 'wellness') {
    return `<div class="mini wellness">
      ${header('Wellness', 'Activity overview')}
      <div class="panels">
        <div class="chart"><b>Activity</b><div class="bars">${bars([32,62,47,84,56,69,96,74,84,58,76,90])}</div></div>
        <div class="chart"><b>Progress</b><div class="ring"><svg viewBox="0 0 32 32"><path d="M2 16h8l4-10 5 20 4-10h7" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></div></div>
      </div><div class="chart expanded"><b>Activity trends</b>${trend}</div>
    </div>`
  }
  if (id === 'detection') {
    return `<div class="mini detection">
      ${header('Account detection', 'Classification')}
      <div class="panels"><div class="chart"><b>Model accuracy</b><div class="ring">90%</div></div>
      <div class="chart"><b>Profile features</b><div class="bars">${bars([88,54,66,40])}</div></div></div></div>`
  }
  return `<div class="mini sales">
    ${header('Sales performance', 'Cohort analysis')}
    <div class="panels"><div class="chart"><b>Sales trends</b>${trend}</div>
    <div class="chart"><b>Retention</b><div class="heatmap">${Array.from({length:25},(_,i) => `<i style="opacity:${i % 5 > 4-Math.floor(i/5) ? 0.06 : 1-(i%5)*.18-(i%3)*.08}"></i>`).join('')}</div></div></div></div>`
}

const arrow = '<svg class="icon"><use href="#up-right"/></svg>'
function card(project, i) {
  return `<article class="project" data-layer="large">
      <div class="art ${project.id}" aria-hidden="true" data-layer>${screen(project.id)}</div>
      <div class="card-meta"><span data-layer="type">${project.type}</span><span data-layer="number">0${i+1}</span></div>
      <h3 data-layer="type">${project.name}</h3>
      <p data-layer="type">${project.intro}</p>
      <button data-layer aria-label="View ${project.name}">View project ${arrow}</button>
    </article>`
}

export function setupProjects(refresh) {
  const grid = document.querySelector('.project-grid')
  const dialog = document.querySelector('dialog')
  const input = document.querySelector('.search input')
  const tabs = [...document.querySelectorAll('[data-filter]')]
  const empty = document.querySelector('.empty')
  let filter = 'all'
  grid.innerHTML = projects.map(card).join('')
  const cards = [...grid.children]
  function update() {
    let shown = 0
    cards.forEach((el, i) => {
      el.hidden = !matches(projects[i], filter, input.value)
      if (!el.hidden) shown++
    })
    tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.filter === filter))
    document.querySelector('#results').textContent = shown + (shown === 1 ? ' project' : ' projects')
    empty.hidden = !!shown
    refresh()
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    filter = tab.dataset.filter
    update()
  }))
  input.addEventListener('input', update)
  empty.querySelector('button').addEventListener('click', () => {
    input.value = ''
    filter = 'all'
    update()
    input.focus()
  })
  cards.forEach((el,i) => el.querySelector('button').addEventListener('click', () => {
    const item = projects[i]
    dialog.querySelector('article').innerHTML = `
      <div class="art ${item.id}" aria-hidden="true">${screen(item.id)}</div>
      <div class="card-meta">${item.type}</div>
      <h2 id="detail-title">${item.name}</h2><p>${item.details}</p>
      <ul class="tech">${item.tools.map(t=>`<li>${t}</li>`).join('')}</ul>
      <a class="primary" href="${item.repo || document.querySelector('.contacts a[href*="github.com"]').href}" target="_blank" rel="noopener noreferrer">${item.repo ? 'View on GitHub' : 'GitHub profile'} ${arrow}</a>`
    dialog.showModal()
  }))
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
    }
  })
  document.querySelector('.live-screen').innerHTML = document.querySelector('.draft-screen').innerHTML = screen('wellness')

  const list = document.querySelector('.skills')
  const detail = document.querySelector('.skill-detail')
  for (const [group, text] of Object.entries(skills)) {
    const button = document.createElement('button')
    button.dataset.layer = ''
    button.textContent = group
    button.addEventListener('click', () => {
      for (const chip of list.children) chip.setAttribute('aria-pressed', chip === button)
      detail.textContent = text
      refresh()
    })
    list.append(button)
  }
  list.firstElementChild.click()
}

export function setupComparison(gsap) {
  const root = document.querySelector('.comparison')
  const range = root.querySelector('input')
  const position = { value: 45 }
  let tween, touched = false
  const update = () => {
    const value = Math.round(position.value)
    range.value = value
    range.setAttribute('aria-valuetext', comparisonLabel(value))
    root.style.setProperty('--split', position.value + '%')
  }
  const cancel = () => {
    touched = true
    tween?.kill()
  }
  range.addEventListener('pointerdown', cancel)
  range.addEventListener('keydown', cancel)
  range.addEventListener('input', () => {
    cancel()
    position.value = range.valueAsNumber
    update()
  })
  return {
    get sweeping() { return !!tween?.isActive() },
    reset() { tween?.kill(); touched = false; position.value = 45; update() },
    sweep() {
      if (touched || tween) return
      tween = gsap.timeline({ onUpdate: update, defaults: { ease: 'power2.inOut' } })
        .to(position, { value: 96, duration: .72 })
        .to(position, { value: 4, duration: 1.65 })
        .to(position, { value: 45, duration: .95 })
    },
    clear() { this.reset(); tween = null },
  }
}
