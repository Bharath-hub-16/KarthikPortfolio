// The text stays in the layout while the caret advances through the original nodes.
const untyped = globalThis.Highlight && CSS.highlights ? new Highlight() : null
if (untyped) CSS.highlights.set('untyped', untyped)

export function typeText(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const nodes = []
  let total = 0
  while (walker.nextNode()) {
    const node = walker.currentNode
    const range = document.createRange()
    range.selectNodeContents(node)
    untyped?.add(range)
    nodes.push({ node, range, start: total })
    total += node.length
  }
  const caret = document.createRange()
  let previous = -1
  return {
    duration: Math.min(1.55, .21 + total * .021),
    update(fraction) {
      const index = Math.floor(fraction * total)
      if (index !== previous) {
        for (const {node, range, start} of nodes) {
          const offset = Math.min(node.length, Math.max(0, index - start))
          range.setStart(node, offset)
          if (index >= start) caret.setStart(node, offset)
        }
        previous = index
        caret.collapse(true)
        if (!untyped) element.style.clipPath = 'inset(0 ' + (100 - fraction * 100) + '% 0 0)'
      }
      return caret.getBoundingClientRect()
    },
    clear() {
      nodes.forEach(({range}) => untyped?.delete(range))
      element.style.removeProperty('clip-path')
    }
  }
}

// Size the condensed letters to the printable area without forcing a fixed artboard.
export function fitSign() {
  const slot = document.querySelector('.sign')
  const line = slot.firstElementChild
  if (!line.children.length) {
    const letters = [...line.textContent].map(letter => {
      const span = document.createElement('span')
      span.textContent = letter
      return span
    })
    line.replaceChildren(...letters)
  }
  const actualHeight = CSS.supports('text-box-trim:trim-both') ? line.offsetHeight : 138
  const y = CSS.supports('text-box-trim:trim-both') ? 0 : -31
  line.style.transform = `scale(${slot.clientWidth / line.offsetWidth},${slot.clientHeight / actualHeight}) translateY(${y}px)`
}

// A bristled brush reveals the painting over the graphite treatment of the same cutout.
export function paintPortrait(el) {
  const img = el.querySelector('img')
  const canvas = el.querySelector('canvas')
  const context = canvas.getContext('2d')
  const size = canvas.width = canvas.height = Math.min(920,Math.ceil(el.clientWidth * 1.35))
  const passes = 8
  const points = []
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i <= 90; i++) {
      const x = (pass % 2 ? 1-i/90 : i/90) * 1.1 - .05
      const y = (pass + .52) / passes + (.5-x)*.128 + Math.sin(x*5 + pass) * .017
      points.push([x * size,y * size])
    }
  }
  let index = 0
  el.classList.add('painting')
  context.lineCap = 'round'
  return {
    update(p) {
      const last = Math.round(p*(points.length-1))
      if (!img.naturalWidth) return [0,0]
      context.save()
      // Clip drawing to the strip crossed this frame, so the cutout edges
      // don't repeatedly accumulate alpha and old brush passes stay intact.
      const previous = points[Math.max(0,index-1)]
      const margin = .135*size
      const top = Math.min(previous[1],points[last][1]) - margin
      const height = Math.abs(previous[1]-points[last][1]) + margin*2
      context.beginPath()
      context.rect(0,top,size,height)
      context.clip()
      context.globalCompositeOperation = 'source-over'
      context.fillStyle = context.strokeStyle = '#fff'
      // A dense core with dry bristles on either side.
      while (index <= last) {
        const [x,y] = points[index]
        const [a,b] = points[Math.max(0,index-1)]
        context.beginPath()
        context.moveTo(a,b)
        context.lineTo(x,y)
        context.lineWidth = size * .165
        context.stroke()
        for (let i = 0; i < 18; i++) {
          const dy = (i%2 ? 1 : -1) * size * (.08 + i * .0016)
          context.fillRect(x - Math.random()*size*.053,y + dy,size*.04,1 + Math.random()*2.8)
        }
        index++
      }
      context.globalCompositeOperation = 'source-in'
      context.drawImage(img,0,0,size,size)
      context.restore()
      if (p > .97) context.drawImage(img,0,0,size,size)
      return points[last].map(v => Math.min(1,Math.max(0,v / size)))
    },
    clear() {
      el.classList.remove('painting')
      canvas.width = canvas.height = 1
    }
  }
}

export function countText(original, progress) {
  const number = parseFloat(original)
  const digits = original.includes('.') ? original.split('.')[1].length : 0
  const value = (number * progress).toFixed(digits)
  const suffix = original.replace(/^[\d.]+/, '')
  return (original.startsWith('0') ? value.padStart(original.length, '0') : value) + suffix
}
