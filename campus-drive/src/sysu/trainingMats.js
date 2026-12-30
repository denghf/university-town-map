import { aquatic } from './trainingPlan.js'
import { finishFloor } from './materials.js'
import { floorFinish } from './floorFinish.js'
export function trainingMats(root, kit) {
  const board = finishFloor(kit, 'parquet').map.image
  const { material, stamp } = floorFinish(kit, 'sports', aquatic.areas, {
    left: -12.19,
    top: -12.19,
    size: 24.38,
    tile: 512,
    draw(c, shade, q) {
      const { i } = q
      if (i === 2) {
        for (let a = -3; a < 3; a++)
          for (let b = -3; b < 3; b++) c.drawImage(board, a * 4.2, b * 4.2, 4.206, 4.206)
      } else {
        c.globalCompositeOperation = 'multiply'
        c.fillStyle = ['#586c72', '#cc7159', '', '#6c9c95'][i]
        c.fillRect(-12.25, -12.25, 24.5, 24.5)
        c.globalCompositeOperation = 'source-over'
      }
      for (const s of [-1, 1]) {
        shade(0, s * 11.712, 24.31, 0.205, 0.43, 0.69)
        shade(12.057 * s, 0, 0.139, 23.49, 0.42, 0.63)
      }
      for (const p of aquatic.blocks) {
        if (q !== p.q) continue
        const { s, t } = p,
          x = p.x - q.x,
          z = p.z - q.z
        if (i !== 2) {
          c.fillStyle = ['#344b51', '#b95c4a', '', '#57857f'][i]
          c.fillRect(x - 4.278, z - 4.229, 8.556, 8.458)
          c.strokeStyle = '#d1d9bd9c'
          c.lineWidth = 0.036
          c.strokeRect(x - 4.21, z - 4.145, 8.42, 8.29)
          if (i !== 1)
            for (let j = -4; j <= 4; j++) {
              c.fillStyle = '#0b171d2c'
              c.fillRect(x + j * 0.824, z - 4.21, 0.021, 8.42)
              c.fillRect(x - 4.234, z + j * 0.824, 8.468, 0.029)
            }
        }
        if (i === 1) {
          for (const d of [-1, 0, 1]) {
            const a = x + d * 2.859
            shade(a, z, 1.56, 2.65, 0.32, 0.523)
            for (const r of [-1, 1]) shade(a, z + r * 0.898, 1.325, 0.189, 0.41, 0.233)
          }
        } else if (i === 3) {
          for (let k = -2; k <= 2; k++)
            for (let j = -1; j <= 1; j++) {
              if (s > 0) shade(x + k * 1.559, z + j * 2.785, 0.87, 2.033, 0.68, 0.298)
              else shade(x + k * 1.589, z + j * 2.518, 0.594, 1.267, 0.439, 0.387)
            }
        } else if (i === 2) {
          shade(x, z + t * 4.021, 8.237, 0.347, 0.461, 0.516)
          for (let j = -2; j <= 2; j++)
            for (let k = -1; k <= 1; k++)
              shade(x + j * 1.576, z + k * 2.21 - 0.518 * t, 0.738, 1.827, 0.32, 0.147)
        } else {
          for (const a of [-1, 0, 1])
            for (const v of [-1.667, 1.393]) {
              shade(x + a * 2.74, z + v, 0.425, 1.415, 0.551, 0.34)
              shade(x + a * 2.74, z + v + t * 0.489, 1.809, 0.299, 0.364, 0.334)
            }
          shade(x, z + t * 3.604, 6.152, 0.834, 0.611, 0.407)
        }
      }
    },
  })
  const b = root.layer('场地运动地胶、木地板与近地阴影', material, 155, false)
  return ({ x, z, i }) => {
    const a = 12.065,
      d = 11.735,
      y = 0.041,
      j = b.p.length
    b.quad([-a, y, d], [a, y, d], [a, y, -d], [-a, y, -d], 0xffffff)
    stamp(b, i, j)
    for (let k = j; k < b.p.length; k += 3) {
      b.p[k] += x
      b.p[k + 2] += z
    }
  }
}
