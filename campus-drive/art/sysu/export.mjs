// Geometry, UVs, generated labels and plant positions come from the QA game.
// The QA hook exposes the entire model, including off-camera and near meshes.
import { browse } from '../../tests/browser.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { residenceLights } from './residenceLights.mjs'
import { survey } from '../../src/sysu/geo.js'
const folder = '.cache/blend'
fs.mkdirSync(folder, { recursive: true })
const fp = fs.openSync(path.join(folder, 'meshes.bin'), 'w')
let written = 0
try {
  await browse({ editable: true, quality: 'ultra', width: 1390, height: 878 }, async ({ page }) => {
    await page.exposeFunction('savePiece', (file, b64) => {
      const bytes = Buffer.from(b64, 'base64')
      if (!file) {
        fs.writeSync(fp, bytes)
        written += bytes.length
        return
      }
      if (!/^east_[0-9]+\.png$/.test(file)) throw Error('Unexpected name ' + file)
      fs.writeFileSync(path.join(folder, file), bytes)
    })
    const doc = await page.evaluate(
      async (treeIDs) => {
        const { runtime, world } = window.qa
        runtime.stop()
        const { data, east } = world.inspect,
          tex = data.tex
        const template = new Map(Object.entries(tex).map(([k, t]) => [t, k]))
        const pack = [],
          meshes = [],
          materials = [],
          parts = [],
          images = new Map(),
          matIndex = new Map()
        const xyz = new Set(treeIDs)
        const trees = data.treeDetail.sites.filter(([x, z]) => xyz.has(x + '/' + z))
        if (trees.length !== treeIDs.length)
          throw Error('unmatched trees ' + trees.length + '/' + treeIDs.length)
        let start = 0,
          buffered = 0
        function append(stream) {
          const block = [start, stream.length]
          start += stream.byteLength
          parts.push(new Uint8Array(stream.buffer, stream.byteOffset, stream.byteLength))
          buffered += stream.byteLength
          return block
        }
        async function flush() {
          if (!parts.length) return
          const bytes = new Uint8Array(buffered)
          let k = 0
          for (const part of parts) {
            bytes.set(part, k)
            k += part.byteLength
          }
          parts.length = 0
          buffered = 0
          for (let i = 0; i < bytes.length; i += 1572864) {
            const block = bytes.subarray(i, i + 1572864)
            let str = ''
            for (let j = 0; j < block.length; j += 16384)
              str += String.fromCharCode(...block.subarray(j, j + 16384))
            await window.savePiece('', btoa(str))
          }
        }
        async function imageRef(tx) {
          if (!tx) return null
          if (template.has(tx)) return '@' + template.get(tx)
          if (images.has(tx)) return images.get(tx)
          const canvas = tx.image
          if (!canvas.toDataURL) throw Error('Missing raster ' + tx.name)
          const file = 'east_' + images.size + '.png'
          await window.savePiece(file, canvas.toDataURL('image/png').split(',')[1])
          images.set(tx, file)
          return file
        }
        const push = (o, category, tag) => pack.push([o, category, tag])
        const base = world.scene.getObjectByName('草地')
        if (!base?.isMesh || base.geometry.attributes.position.count < 100)
          throw Error('Missing terrain cut-outs')
        base.updateMatrixWorld(true)
        push(base, '全岛地基', 'land')
        east.root.updateMatrixWorld(true)
        east.root.traverse((o) => {
          if (o.isMesh) push(o, o.parent.name, 'east')
        })
        world.aerial.region.updateMatrixWorld(true)
        for (const o of world.aerial.region.children)
          if (
            o.isMesh &&
            !o.isInstancedMesh &&
            [
              '小谷围岛 · 城市肌理',
              '珠江 · 沥滘水道',
              '校外 · 建筑立面',
              '校外 · 屋顶',
              '校外道路',
              '南岸 · 设施',
            ].includes(o.name)
          )
            push(o, '小谷围岛 · 珠江', 'island')
        for (const o of world.scene.children)
          if (o.isMesh && ['树干', '树皮', '树池'].includes(o.name)) {
            const a = o.geometry.attributes.position
            if (a.getZ(0) < -2450) push(o, '绿化 · 林荫道', 'grove')
          }
        for (const [o, group, tag] of pack) {
          const g = o.geometry,
            m = o.material,
            a = g.attributes,
            n = a.position.count
          if (n === 0) continue
          if (!matIndex.has(m)) {
            matIndex.set(m, materials.length)
            const name = m.name || o.name
            materials.push({
              name,
              rough: m.roughness ?? 0.76,
              metal: m.metalness ?? 0,
              map: await imageRef(m.map),
              emissive: await imageRef(m.emissiveMap),
              opacity: m.opacity ?? 1,
              alpha: m.alphaTest || 0,
            })
          }
          const mat = matIndex.get(m)
          const p = new Float32Array(n * 3),
            c = new Float32Array(n * 3)
          const uv = a.uv ? new Float32Array(n * 2) : null
          const faces = g.index
            ? new Uint32Array(g.index.array)
            : Uint32Array.from({ length: n }, (_, i) => i)
          const v = o.position.clone(),
            base = m.color
          for (let i = 0; i < n; i++) {
            v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrixWorld)
            p[i * 3] = v.x
            p[i * 3 + 1] = -v.z
            p[i * 3 + 2] = v.y
            const rgb = m.vertexColors && a.color
            c[i * 3] = (rgb ? rgb.getX(i) : 1) * (base?.r ?? 1)
            c[i * 3 + 1] = (rgb ? rgb.getY(i) : 1) * (base?.g ?? 1)
            c[i * 3 + 2] = (rgb ? rgb.getZ(i) : 1) * (base?.b ?? 1)
            if (uv) {
              uv[2 * i] = a.uv.getX(i) * (m.map?.repeat.x ?? 1)
              uv[2 * i + 1] = a.uv.getY(i) * (m.map?.repeat.y ?? 1)
            }
          }
          meshes.push({
            group,
            name: o.name,
            tag,
            mat,
            p: append(p),
            c: append(c),
            uv: uv ? append(uv) : null,
            faces: append(faces),
          })
          if (buffered >= 2100000) await flush()
        }
        await flush()
        return { meshes, materials, trees, start }
      },
      survey.trees.map(([x, z]) => x + '/' + z)
    )
    if (written !== doc.start) throw Error('incomplete transfer')
    const summarize = (tag) =>
      doc.meshes.filter((m) => m.tag === tag).reduce((a, b) => [a[0] + 1, a[1] + b.faces[1] / 3], [0, 0])
    console.log(
      'meshes and triangles',
      { east: summarize('east'), island: summarize('island'), grove: summarize('grove') },
      'bytes',
      written,
      'trees',
      doc.trees.length
    )
    doc.residenceLights = residenceLights()
    doc.roomLights = (await import('./roomLights.mjs')).roomLights()
    fs.writeFileSync(path.join(folder, 'scene.json'), JSON.stringify(doc))
  })
} finally {
  fs.closeSync(fp)
}
await import('./elevation.mjs')
