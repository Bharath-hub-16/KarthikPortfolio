import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { projects, skills, matches, comparisonLabel } from '../src/content.js'
import sharp from 'sharp'

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
const select = (filter, query = '') => projects.filter(p => matches(p,filter,query)).map(p => p.id)

test('filters and search can be combined and cleared', () => {
  assert.deepEqual(select('all'),['wellness','detection','sales'])
  assert.deepEqual(select('analytics'),['wellness','sales'])
  assert.deepEqual(select('full-stack'),['wellness'])
  assert.deepEqual(select('machine learning'),['detection'])
  assert.deepEqual(select('all','  FLaSK '),['wellness','detection'])
  assert.deepEqual(select('analytics','flask'),['wellness'])
  assert.deepEqual(select('all','cohort'),['sales'])
  assert.deepEqual(select('full-stack','cohort'),[])
  assert.deepEqual(select('all','<script>'),[])
  assert.equal(Object.keys(skills).length,7)
})

test('comparison reports the correct proportions at both ends and the default', () => {
  assert.equal(comparisonLabel(0),'0% draft, 100% live')
  assert.equal(comparisonLabel(45),'45% draft, 55% live')
  assert.equal(comparisonLabel(100),'100% draft, 0% live')
})

test('all fragment targets exist and IDs are unique', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  assert.equal(ids.length,new Set(ids).size)
  for (const [,key] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(key),key)
})

test('both download controls point to the supplied, unmodified PDF',async () => {
  const downloads = [...html.matchAll(/href="(\/[^"]+\.pdf)" download/g)]
  assert.equal(downloads.length,2)
  for (const [,url] of downloads) {
    const file = await readFile(new URL('../public'+url,import.meta.url))
    assert.equal(file.subarray(0,5).toString(),'%PDF-')
    assert.equal(file.byteLength,168251)
  }
})

test('portrait asset is square, high resolution and transparent',async () => {
  const file = await readFile(new URL('../public/portrait.webp',import.meta.url))
  const { format, hasAlpha, width, height } = await sharp(file).metadata()
  assert.equal(format,'webp')
  assert.ok(hasAlpha && width===height && width >= 1024)
})
