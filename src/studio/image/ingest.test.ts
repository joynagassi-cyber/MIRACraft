import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import { graphicExportChecks } from '../graphic-export-report.ts'
import { effectiveDpi, readImageInfo } from './ingest.ts'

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
  ifd.writeUInt32LE(0, 14)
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
  sof[9] = 3
  const bytes = Buffer.concat([Buffer.from([0xff, 0xd8]), app1, sof, Buffer.from([0xff, 0xd9])])
  return `data:image/jpeg;base64,${bytes.toString('base64')}`
}

test('les dimensions sont lues dans l’en-tête PNG ou JPEG, pas devinées', () => {
  assert.deepEqual(readImageInfo(pngDataUrl(1234, 567)), { format: 'png', width: 1234, height: 567, orientation: 1 })
  assert.deepEqual(readImageInfo(jpegDataUrl(800, 600, 1)), { format: 'jpeg', width: 800, height: 600, orientation: 1 })
  assert.equal(readImageInfo('data:image/gif;base64,R0lGODlhAQABAAAAACw='), null)
  assert.equal(readImageInfo('https://exemple.test/photo.jpg'), null)
})

test('une photo mal orientée arrive droite : l’orientation EXIF est lue, pas devinée', () => {
  const rotated = readImageInfo(jpegDataUrl(800, 600, 6))
  assert.equal(rotated?.orientation, 6)
  assert.equal(rotated?.width, 600)
  assert.equal(rotated?.height, 800)
  const normal = readImageInfo(jpegDataUrl(800, 600, 1))
  assert.equal(normal?.width, 800)
})

test('le DPI effectif se calcule à la taille placée, pas à la taille du fichier', () => {
  // 1 000 px posés sur 2,54 cm (300 px à 300 dpi) valent 1 000 dpi ; sur 10,16 cm, 250 dpi.
  assert.equal(effectiveDpi(1000, 300, 300), 1000)
  assert.equal(Math.round(effectiveDpi(1000, 1200, 300)), 250)
  assert.equal(effectiveDpi(0, 300, 300), 0)
})

test('une image sous 300 dpi pour l’impression est refusée avec son chiffre', () => {
  const document = createDemoDocument()
  const page = document.pages[0]
  const withImage = {
    ...document,
    pages: [{
      ...page,
      dpi: 300,
      objects: [
        { id: 'photo-faible', name: 'Photo faible', kind: 'image' as const, x: 0, y: 0, width: 1200, height: 800, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, imageData: pngDataUrl(1000, 667) },
        { id: 'photo-bonne', name: 'Photo bonne', kind: 'image' as const, x: 0, y: 0, width: 300, height: 200, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, imageData: pngDataUrl(1200, 800) },
      ],
    }],
  }
  const pdf = graphicExportChecks(withImage, 'pdf').find((check) => check.ruleId === 'EXP-RES-001')
  assert.equal(pdf?.status, 'fail')
  assert.match(pdf?.message ?? '', /photo-faible à 250 dpi/)
  const png = graphicExportChecks(withImage, 'png').find((check) => check.ruleId === 'EXP-RES-001')
  assert.equal(png?.status, 'pass')
  assert.match(png?.message ?? '', /seuil 150/)
})

test('un export sans image mesurable sort non vérifié, jamais conforme', () => {
  const document = createDemoDocument()
  const check = graphicExportChecks(document, 'pdf').find((item) => item.ruleId === 'EXP-RES-001')
  assert.equal(check?.status, 'skipped')
  assert.match(check?.message ?? '', /aucune image placée/)
})
