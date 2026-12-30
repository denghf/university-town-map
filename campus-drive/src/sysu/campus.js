import { mat } from '../geometry.js'
import { workshop, brickTexture } from './kit.js'
import { campusBoundary } from './portals.js'
import { landscape } from './site.js'
import { construction } from './construction.js'
import { academic } from './architecture.js'
import { stoneArch } from './stoneArch.js'
import { eastLibrary, memorial } from './axis.js'
import { sports } from './sport.js'
export function eastCampus(scene, d) {
  const kit = workshop(scene, d)
  const brick = (kit.materials.brick = mat({ map: brickTexture(), roughness: 0.88 }))
  brick.name = 'SYSU_brick'
  landscape(kit, d)
  campusBoundary(kit)
  kit.flush()
  kit.owner('北门 · 国立中山大学牌坊')
  stoneArch(kit)
  kit.owner('逸仙大道 · 纪念像')
  memorial(kit)
  kit.owner('东校园图书馆')
  eastLibrary(kit)
  academic(kit)
  kit.flush()
  construction(kit)
  kit.owner(null)
  sports(kit)
  kit.flush()
  kit.lettering()
  kit.root.updateMatrixWorld(true)
  return { root: kit.root, update: kit.update }
}
