import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { setupProjects, setupComparison } from './projects.js'
import { fitSign } from './effects.js'
import { createStudio } from './agents.js'

gsap.registerPlugin(ScrollTrigger)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const reduceMotion = () => motion.matches || new URLSearchParams(location.search).get('motion') === 'reduce'
const filmButton = document.querySelector('[data-film]')
const touchFilm = document.querySelector('.hud-film')
const menu = document.querySelector('.menu')
const nav = document.querySelector('nav')
const dialog = document.querySelector('dialog')
let lenis, studio, refreshID, film = false

function refresh() {
  cancelAnimationFrame(refreshID)
  refreshID = requestAnimationFrame(() => {
    fitSign()
    lenis?.resize()
    studio?.refresh()
    ScrollTrigger.refresh()
  })
}

setupProjects(refresh)
const comparison = setupComparison(gsap)
studio = createStudio(gsap, ScrollTrigger, comparison)
function setFilm(enable) {
  film = enable && !reduceMotion()
  filmButton.setAttribute('aria-pressed',film)
  filmButton.querySelector('span').textContent = film ? 'Stop film' : 'Film mode'
  touchFilm.setAttribute('aria-pressed',film)
  touchFilm.setAttribute('aria-label',film ? 'Stop film mode' : 'Start film mode')
  document.documentElement.classList.toggle('filming',film)
}

function scrollToSection(target, immediate = false) {
  if (lenis) lenis.scrollTo(target, {immediate, duration:1.15, force:true})
  else target.scrollIntoView()
}
function replay() {
  const hero = document.querySelector('#home')
  if (location.hash) history.replaceState(null,'',location.pathname+location.search)
  scrollToSection(hero,true)
  setFilm(film || new URLSearchParams(location.search).has('film'))
  studio.reset(reduceMotion())
  refresh()
}
function toggleFilm() {
  if (reduceMotion()) return
  const enable = !film
  if (enable && scrollY >= document.documentElement.scrollHeight - innerHeight - 2) replay()
  setFilm(enable)
}
function tick(time,ms) {
  if (!lenis) return
  lenis.raf(time*1000)
  if (!film || !studio.heroReady || dialog.open || document.hidden) return
  const speed = comparison.sweeping ? 10 : studio.busy ? 110 : 190
  const next = lenis.animatedScroll + speed * Math.min(ms/1000,.055)
  lenis.scrollTo(Math.min(next,lenis.limit),{ immediate:true })
  if (next >= lenis.limit) setFilm(false)
}

function configureMotion() {
  lenis?.destroy()
  lenis = null
  document.documentElement.classList.toggle('reduced',reduceMotion())
  if (!reduceMotion()) {
    lenis = new Lenis({ lerp:.108, smoothWheel:true, autoRaf:false })
    lenis.on('scroll',ScrollTrigger.update)
  }
  studio.reset(reduceMotion())
  setFilm(new URLSearchParams(location.search).has('film'))
  refresh()
}

function setNavigation(open) {
  menu.setAttribute('aria-expanded',open)
  nav.classList.toggle('open',open)
}
menu.addEventListener('click', () => setNavigation(!nav.classList.contains('open')))
document.addEventListener('click',e => {
  if (!menu.contains(e.target)) setNavigation(false)
  const anchor = e.target.closest('a[href^="#"]')
  if (!anchor || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const target = document.querySelector(anchor.hash)
  if (!target) return
  e.preventDefault()
  if (location.hash !== anchor.hash) history.pushState(null,'',anchor.hash)
  scrollToSection(target)
  target.setAttribute('tabindex','-1')
  target.focus({ preventScroll:true })
})
document.addEventListener('keydown',e => {
  if (e.key==='Escape') {
    if (nav.classList.contains('open')) menu.focus()
    setNavigation(false)
    setFilm(false)
  }
  if (e.target.closest('input,textarea,[contenteditable]') || e.repeat || e.altKey || e.metaKey || e.ctrlKey || dialog.open) return
  if (e.key.toLowerCase()==='f') {
    e.preventDefault()
    toggleFilm()
  } else if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) setFilm(false)
})
for (const name of ['pointerdown','wheel','touchstart']) {
  window.addEventListener(name,e => {
    if (film && !e.target.closest('[data-film],.hud-film,[data-replay]')) setFilm(false)
  },{passive:true})
}
filmButton.addEventListener('click',toggleFilm)
touchFilm.addEventListener('click',toggleFilm)
document.querySelectorAll('[data-replay]').forEach(btn => btn.addEventListener('click',replay))
document.querySelectorAll('details').forEach(d => d.addEventListener('toggle',refresh))
new MutationObserver(() => {
  studio.paused = dialog.open
  if (dialog.open) { lenis?.stop(); setFilm(false) }
  else lenis?.start()
}).observe(dialog,{attributes:true,attributeFilter:['open']})
window.addEventListener('resize',refresh)
motion.addEventListener('change',configureMotion)

async function init() {
  await Promise.allSettled([document.fonts.ready,document.querySelector('.portrait img').decode()])
  fitSign()
  gsap.ticker.add(tick)
  configureMotion()
}
init().catch(error => {
  document.documentElement.classList.remove('preparing')
  document.querySelectorAll('.waiting').forEach(el => el.classList.remove('waiting'))
  console.error(error)
})
