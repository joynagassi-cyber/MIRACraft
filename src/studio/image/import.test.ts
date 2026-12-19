import assert from 'node:assert/strict'
import test from 'node:test'
import { planImageImport } from './import.ts'

function pngDataUrl(width: number, height: number): string {
  const header = Buffer.alloc(24)
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(header, 0)
  header.writeUInt32BE(13, 8)
  header.write('IHDR', 12, 'ascii')
  header.writeUInt32BE(width, 16)
  header.writeUInt32BE(height, 20)
  return `data:image/png;base64,${header.toString('base64')}`
}

function jpegDataUrl(width: number, height: number, orientation: number): string {
  const tiff = Buffer.alloc(8)
  tiff.write('II', 0, 'latin1')
  tiff.writeUInt16LE(0x2a, 2)
  tiff.writeUInt32LE(8, 4)
  const ifd = Buffer.alloc(18)
  ifd.writeUInt16LE(1, 0)
  ifd.writeUInt16LE(0x0112, 2)
  ifd.writeUInt16LE(3, 4)
  ifd.writeUInt32LE(1, 6)
  ifd.writeUInt16LE(orientation, 10)
  const exif = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff, ifd])
  const app1 = Buffer.alloc(4 + exif.length)
  app1.writeUInt16BE(0xffe1, 0)
  app1.writeUInt16BE(exif.length + 2, 2)
  exif.copy(app1, 4)
  const sof = Buffer.alloc(19)
  sof.writeUInt16BE(0xffc0, 0)
  sof.writeUInt16BE(17, 2)
  sof[4] = 8
  sof.writeUInt16BE(height, 5)
  sof.writeUInt16BE(width, 7)
  const bytes = Buffer.concat([Buffer.from([0xff, 0xd8]), app1, sof, Buffer.from([0xff, 0xd9])])
  return `data:image/jpeg;base64,${bytes.toString('base64')}`
}

const page = { pageWidth: 1080, pageHeight: 1350, pageDpi: 300 }

test('une image importée prend sa taille naturelle, pas une taille arbitraire', () => {
  const plan = planImageImport(pngDataUrl(600, 400), page)
  assert.equal(plan.ok, true)
  if (!plan.ok) return
  assert.deepEqual(plan.box, { x: 240, y: 475, width: 600, height: 400 })
  assert.equal(Math.round(plan.effectiveDpi), 300)
})

test('une photo mal orientée est tournée à l’import, pas laissée de travers', () => {
  const plan = planImageImport(jpegDataUrl(800, 600, 6), page)
  assert.equal(plan.ok, true)
  if (!plan.ok) return
  assert.equal(plan.rotation, 90)
  assert.deepEqual({ width: plan.box.width, height: plan.box.height }, { width: 600, height: 800 })
  const mirrored = planImageImport(jpegDataUrl(800, 600, 2), page)
  assert.equal(mirrored.ok, false)
  assert.equal(!mirrored.ok && mirrored.reason, 'MIRRORED_ORIENTATION')
})

test('un format non supporté est refusé avec son motif, jamais importé en silence', () => {
  const gif = planImageImport('data:image/gif;base64,R0lGODlhAQABAAAAACw=', page)
  assert.equal(gif.ok, false)
  assert.equal(!gif.ok && gif.reason, 'UNSUPPORTED_FORMAT')
  assert.match(!gif.ok ? gif.message : '', /PNG ou JPEG/)
})

test('une image trop grande est refusée avec ses dimensions mesurées', () => {
  const huge = planImageImport(pngDataUrl(9000, 9000), { ...page, maxPixels: 40_000_000 })
  assert.equal(huge.ok, false)
  assert.equal(!huge.ok && huge.reason, 'TOO_LARGE')
  assert.match(!huge.ok ? huge.message : '', /9000 × 9000 = 81000000 pixels/)
})
