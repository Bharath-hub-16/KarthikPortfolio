import { countText, paintPortrait, typeText } from './effects.js'

const palette = ['#FFA94D','#3BD9EC','#A98BFF','#FF7EB3','#5EE6B0','#FFD43B','#FF8A80','#7AA8FF']
// Resting points surround the sign and copy, leaving the face and controls clear.
const desktop = [
  [.028,.29],[.198,.145],[.33,.397],[.463,.15],[.624,.22],[.81,.135],
  [.937,.33],[.706,.41],[.919,.477],[.967,.67],[.693,.744],[.902,.874],
  [.602,.84],[.39,.788],[.246,.887],[.021,.74],[.337,.557],[.206,.454],
]
const mobile = [
  [.024,.12],[.207,.018],[.347,.116],[.604,.007],[.79,.158],[.928,.066],
  [.105,.304],[.208,.408],[.804,.33],[.93,.32],[.892,.493],[.05,.508],
  [.012,.767],[.964,.822],[.018,.912],[.949,.937],[.055,.611],[.899,.594],
]
const clamp = n => Math.max(0,Math.min(1,n))
const interpolate = (a,b,t) => a + (b-a)*t
const ease = n => 1 - (1-clamp(n))**3
const studio = document.querySelector('#studio')
const hud = document.querySelector('.hud')
const counter = hud.querySelector('.counter')
const meter = hud.querySelector('progress')
const status = hud.querySelector('.status')
const team = hud.querySelector('.team span')
const pointer = '<svg><use href="#pointer"/></svg>'

function makeAgent(id) {
  const el = document.createElement('div')
  el.className = 'agent'
  el.style.color = palette[id % palette.length]
  el.innerHTML = pointer + pointer
  studio.append(el)
  return { id, el, x: innerWidth * ((id*7%19+1)/20), y: id%2 ? innerHeight*.88 : innerHeight*.1, busy:false }
}

function move(agent, x, y, angle = 0) {
  agent.x = x
  agent.y = y
  const half = agent.el.classList.contains('caret') ? 0 : 2
  agent.el.style.transform = `translate3d(${x-half}px,${y-half}px,0) rotate(${angle}deg)`
}

function box(numeric) {
  const frame = document.createElement('div')
  frame.className = numeric ? 'frame numeric' : 'frame'
  frame.style.opacity = 0
  frame.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'
  studio.prepend(frame)
  const badge = frame.lastElementChild
  return (r, drag, fill, opacity) => {
    const w = Math.max(2, Math.round((r.width+8)*drag))
    const h = Math.max(2, Math.round((r.height+8)*drag))
    frame.style.transform = `translate3d(${r.left-4}px,${r.top-4}px,0)`
    frame.style.width = w+'px'
    frame.style.height = h+'px'
    frame.style.opacity = opacity
    frame.classList.toggle('filling',fill)
    badge.textContent = w + ' × ' + h
    if (opacity <= 0) frame.remove()
  }
}

function getDelay(el, i, stage) {
  if (stage.id === 'home') {
    return [0,.06,.11,.16,.21,.1,.03,.24,.46,.61,.84,.99,1.21,1.33,1.44,.63,.89,.76,1.1,.99,1.28,1.18,1.47,1.55][i]
  }
  if (stage.id === 'projects' && i >= 7) {
    const cardIndex = Math.floor((i-7)/7)
    return .44 + cardIndex*.26 + [0,.44,.57,.61,.73,.93,1.1][(i-7)%7]
  }
  return i*.105 + (el.parentElement.closest('[data-layer]') ? .36 : 0)
}

function createJob(el, group) {
  const kind = el.dataset.layer
  const agent = group[0]
  const original = el.textContent
  const frame = box(kind === 'number')
  const origins = group.map(a => [a.x,a.y])
  let type, paint, elapsed = 0, started = false, frameDone = false
  let duration = { number:.76, sign:1.18, paint:1.75, large:.47 }[kind] || .31
  const fly = .27 + (agent.id%4)*.044
  const draw = kind === 'large' || kind === 'sign' ? .42 : .31
  const fillAt = fly + draw
  const revealAt = fillAt + .13
  const letters = kind === 'sign' ? [...el.firstElementChild.children] : []
  function clear() {
    type?.clear()
    paint?.clear()
    if (kind === 'number') el.textContent = original
    el.classList.remove('waiting')
    el.style.removeProperty('opacity')
    el.style.removeProperty('clip-path')
    letters.forEach(l => l.style.removeProperty('opacity'))
    group.forEach(a => {
      a.busy = false
      a.el.classList.remove('caret','brush')
      a.el.classList.add('idle')
    })
  }
  return {
    el, clear,
    tick(dt) {
      elapsed += dt
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) {
        if (!frameDone) frame(r,1,false,0)
        clear()
        return true
      }
      const flight = ease(elapsed / fly)
      const drag = clamp((elapsed - fly) / draw)
      const t = elapsed - revealAt
      if (!frameDone && drag > 0) {
        const opacity = t < 0 ? 1 : 1-clamp(t/.23)
        frame(r,drag,elapsed >= fillAt && t < 0,opacity)
        frameDone = opacity === 0
      }
      // Helpers pull the remaining corners out as the lead agent drags diagonally.
      const offsets = [[drag,drag],[1,0],[0,1],[1,1]]
      for (let i=0;i<group.length;i++) {
        if (!i && started) continue
        const x = r.left - 4 + (r.width+8)*offsets[i][0]
        const y = r.top - 4 + (r.height+8)*offsets[i][1]
        move(group[i],interpolate(origins[i][0],x,flight),interpolate(origins[i][1],y,flight))
      }
      if (t < 0) return false
      if (!started) {
        started = true
        el.classList.remove('waiting')
        if (kind === 'type') {
          type = typeText(el)
          agent.el.classList.add('caret')
          duration = type.duration
        }
        if (kind === 'paint') paint = paintPortrait(el)
      }
      const p = clamp(t/duration)
      if (kind === 'type') {
        const caret = type.update(p)
        move(agent,caret.x,caret.y + caret.height/2)
      } else if (kind === 'sign') {
        const wipe = ease(t/.67)
        el.style.clipPath = `inset(0 -2% ${(1-wipe)*100-2}% -2%)`
        el.style.opacity = (t>.55 && t<.61) || (t>.68 && t<.73) ? .28 : 1
        for (const [index,letter] of [1,5,7].entries()) {
          const blink = t-.77-index*.12
          letters[letter].style.opacity = blink>0 && blink<.085 ? .19 : 1
        }
        move(agent,r.right-3,r.top+r.height*wipe)
      } else if (kind === 'paint') {
        el.style.opacity = ease(t/.45)
        const amount = clamp((t-.31)/1.38)
        const [x,y] = paint.update(amount)
        agent.el.classList.toggle('brush',amount>0 && amount<1)
        move(agent,r.left+x*r.width,r.top+y*r.height,Math.sin(amount*Math.PI*8)*15)
      } else {
        if (kind === 'number') el.textContent = countText(original,ease(p))
        el.style.opacity = ease(p*2)
        move(agent,r.right+3,r.bottom+3)
      }
      if (p < 1) return false
      clear()
      return true
    }
  }
}

export function createStudio(gsap, ScrollTrigger, comparison) {
  const stages = [...document.querySelectorAll('[data-stage]')]
  const layers = stages.map(stage => [...stage.querySelectorAll('[data-layer]')])
  const total = layers.flat().length
  const hero = stages[0]
  const title = hero.querySelector('.sign')
  const actions = hero.querySelector('.actions')
  const cue = hero.querySelector('.utility')
  let titleTop, introBottom
  let agents = [], queue = [], jobs = [], triggers = [], locations = []
  const tops = new Map()
  let built, heroLeft, merge, time, live, previousScroll, reading
  meter.max = total

  function refresh() {
    titleTop = title.getBoundingClientRect().top + scrollY
    introBottom = actions.getBoundingClientRect().bottom + scrollY
    // Show a scroll hint only where it fits between the links and the fixed player.
    const canShowCue = innerWidth <= 640 && !document.documentElement.classList.contains('reduced')
    hero.classList.toggle('has-scroll-cue',canShowCue)
    if (canShowCue && cue.getBoundingClientRect().top + scrollY < introBottom + 8) {
      hero.classList.remove('has-scroll-cue')
    }
    locations = layers.flat().map(el => {
      const r = el.getBoundingClientRect()
      tops.set(el,r.top+scrollY)
      return {el, x:r.left, y:r.top+scrollY, right:r.right, bottom:r.bottom+scrollY, width:r.width}
    })
  }
  function showCounts() {
    counter.textContent = built + ' / ' + total + ' layers'
    meter.value = built
    team.textContent = agents.length + (agents.length === 1 ? ' agent' : ' agents')
  }
  function finish(el) {
    built++
    if (hero.contains(el)) heroLeft--
    if (built === total) {
      live = true
      status.textContent = 'Live'
      hud.classList.add('complete')
      merge = agents.map(a => [a.x,a.y])
    }
    showCounts()
  }

  function startSection(i) {
    const stage = stages[i]
    if (stage.dataset.started) return
    stage.dataset.started = 'yes'
    const count = i===0 ? 18 : Math.min(22,agents.length+2)
    while (agents.length < count) agents.push(makeAgent(agents.length))
    layers[i].forEach((el,index) => queue.push({
      el, at:time+getDelay(el,index,stage), stage:i, index,
    }))
    showCounts()
  }

  function schedule() {
    let free = agents.filter(a => !a.busy)
    const bottom = scrollY + innerHeight
    const atEnd = bottom >= document.documentElement.scrollHeight - 2
    for (const item of queue) {
      if (!free.length) break
      // Let each row enter the frame before building it. Always finish at the
      // scroll limit, including on tall screens and after filtering cards.
      if (item.stage && !atEnd && tops.get(item.el) > bottom - innerHeight*.16) {
        item.deferred = true
        continue
      }
      if (item.deferred) {
        item.deferred = false
        item.at = Math.max(item.at,time+(item.index%4)*.07)
      }
      if (item.at > time || item.el.parentElement.closest('.waiting')) continue
      const r = item.el.getBoundingClientRect()
      item.taken = true
      if (!r.width || !r.height || r.bottom < -24) {
        item.el.classList.remove('waiting')
        finish(item.el)
        continue
      }
      const x = r.left, y = r.top
      free.sort((a,b) => (a.x-x)**2+(a.y-y)**2 - (b.x-x)**2-(b.y-y)**2)
      const size = item.el.dataset.layer === 'large' ? 4 : item.el.dataset.layer === 'paint' ? 3 : 1
      const group = free.splice(0,size)
      group.forEach(a => { a.busy=true; a.el.classList.remove('idle') })
      jobs.push(createJob(item.el,group))
    }
    queue = queue.filter(item => !item.taken)
  }

  function idle(dt) {
    const offset = scrollY - previousScroll
    previousScroll = scrollY
    const h = innerHeight, w = document.documentElement.clientWidth
    const small = w <= 900
    const anchors = small ? mobile : desktop
    const onHero = scrollY < Math.min(200,hero.offsetHeight*.28)
    const visible = onHero ? [] : locations.filter(l => l.width && l.bottom > scrollY+24 && l.y < scrollY+h-70)
    // Visiting the edges of pending and in-progress layers keeps body copy readable.
    const work = visible.filter(l => l.el.classList.contains('waiting') || jobs.some(j => j.el===l.el))
    const targets = work.length >= 5 ? work.concat(visible.slice(0,4)) : visible
    const glide = 1-Math.exp(-dt*5)
    const occupied = []
    for (const a of agents) {
      if (a.busy) continue
      const id = a.id, angle = id*5.33 + time*(.59+(id%4)*.06)
      let [x,y] = anchors[id%anchors.length]
      x *= w
      y = small ? titleTop + y*(introBottom - titleTop) : y*Math.min(h,hero.offsetHeight)
      if (onHero) {
        y -= scrollY
        if (y < 12) y += h-94
        if (id>=18) { x=(id%2 ? .97 : .02)*w; y=(.12+(id-18)*.22)*h }
      } else if (targets.length) {
        const target = targets[(id + Math.floor(time/4 + id*.23)) % targets.length]
        const side = id%2 === 0
        x = side ? target.x-38 : target.right+7
        y = (id%4<2 ? target.y-25 : target.bottom+5) - scrollY
        if (target.width > w*.65 && id%3) {
          x = target.x + target.width*((id*7 % 23)/23)
        }
        if (id%5===0) { x = (side ? .03 : .945) * w; y = h*((id+3)/27) }
      }
      const sway = small ? 5 : onHero ? 12 : 8
      x = Math.max(3,Math.min(w-25,x + Math.sin(angle)*sway))
      y = Math.max(11,Math.min(h-85,y + Math.cos(angle*1.28)*sway))
      if (!onHero) {
        for (let i=0; i<8 && occupied.some(([cx,cy])=>Math.abs(x-cx)<34 && Math.abs(y-cy)<33); i++) {
          x = id%2 ? w-32 : 8
          y = 12+(y+49) % Math.max(100,h-106)
        }
      }
      occupied.push([x,y])
      move(a,interpolate(a.x,x,glide),interpolate(a.y-offset,y,glide),Math.sin(angle)*14)
    }
  }

  function tick(_,ms) {
    if (reading || document.hidden) return
    const dt = Math.min(ms/1000,.06)
    time += dt
    if (live) {
      const p = clamp((time-merge.start)/1.05)
      agents.forEach((a,i) => {
        const k = gsap.parseEase('power3.inOut')(p)
        move(a,interpolate(merge[i][0],innerWidth/2,k),interpolate(merge[i][1],innerHeight/2,k))
      })
      if (p===1) {
        agents.splice(1).forEach(a => a.el.remove())
        agents[0].el.classList.remove('idle')
        agents[0].el.style.color = 'white'
        showCounts()
        gsap.ticker.remove(tick)
      }
      return
    }
    if (queue.length) schedule()
    jobs = jobs.filter(job => {
      if (!job.tick(dt)) return true
      finish(job.el)
      return false
    })
    if (live) merge.start = time
    else idle(dt)
  }

  function stop() {
    gsap.ticker.remove(tick)
    triggers.forEach(trigger => trigger.kill())
    jobs.forEach(job => job.clear())
    agents = []; queue = []; jobs = []; triggers = []
    studio.replaceChildren()
    stages.forEach(s => delete s.dataset.started)
    comparison.clear()
  }
  function reset(reduced) {
    stop()
    built = time = 0
    live = false
    reading = false
    previousScroll = scrollY
    heroLeft = layers[0].length
    hud.classList.remove('complete')
    status.textContent = 'Building'
    layers.flat().forEach(el => el.classList.toggle('waiting', !reduced))
    document.documentElement.classList.remove('preparing')
    if (reduced) return
    refresh()
    startSection(0)
    stages.forEach((stage,i) => {
      if (!i) return
      triggers.push(ScrollTrigger.create({
        trigger:stage, start:'clamp(top 80%)', once:true, onEnter:() => startSection(i),
      }))
    })
    triggers.push(ScrollTrigger.create({
      trigger:'.comparison',start:'clamp(center 60%)',once:true,onEnter:() => comparison.sweep(),
    }))
    gsap.ticker.add(tick)
  }
  return {reset,refresh, get heroReady(){return heroLeft===0}, get busy(){return jobs.length > 0 || queue.some(item => !item.deferred)},
    set paused(value){reading = value} }
}
