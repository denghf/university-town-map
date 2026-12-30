import { districtDetails } from './districtDetails.js'
import * as T from 'three'
import { bakeArchitecture } from '../bakedLight.js'
import { libraryCourt } from '../libraryCourt.js'
import { streamGate } from './gateDetails.js'
import { southGate } from '../southGate.js'
import { residence } from '../residence.js'
import { garden } from '../garden.js'
import { landmarkNext } from '../landmarkNext.js'
import { landmarkPlus } from '../landmarkPlus.js'
import { rearView } from '../rearView.js'
import { cabinMirror } from '../cabinMirror.js'
import { facadeDetail } from '../facadeDetail.js'
import { streetDetail } from '../streetDetail.js'
import { parkLife } from '../parkLife.js'
import { nearTrees } from '../nearTrees.js'
import { illumination } from '../illumination.js'
import { lakeside } from '../lakeside.js'
import { makeFleet } from '../fleet.js'
import { access } from '../access.js'
import { furniture } from '../furniture.js'
import { terrain } from '../terrain.js'
import { architecture } from '../buildings.js'
import { districts } from '../budget.js'
import { cacheSigns } from '../geometry.js'

// Preserve construction order: streets use the building doors, then visibility
// indexing sees the completed scenery before static buffers are packed.
export async function createCampus({ scene, d, solid, report, handheld, renderer, camera, cab, car }) {
  report(19, '正在构建教学区与生活区…')
  await new Promise((r) => setTimeout(r, 15))
  cacheSigns(scene)
  const fitEntrances = architecture(scene, d, solid)
  const baked = bakeArchitecture(scene)
  const lake = terrain(scene, d, solid)
  lakeside(scene, d, solid)
  furniture(scene, d, solid)
  const doors = access(scene, d, solid)
  fitEntrances(doors)
  report(23, '正在布置校园道路…')
  if (handheld) await new Promise((r) => setTimeout(r, 16))
  const fleet = makeFleet(scene, d, solid)
  const reversing = rearView(renderer, scene, cab, camera, fleet)
  const glassMirror = cabinMirror(renderer, scene, cab, camera, fleet)
  const street = streetDetail(scene, d, solid),
    facades = facadeDetail(scene, d, solid, doors)
  const libraryDetail = landmarkPlus(scene, d, solid, doors)
  const studyCourt = libraryCourt(scene, d, solid)
  const wings = landmarkNext(scene, d)
  const grove = garden(scene, d, solid)
  const halls = residence(scene, d, solid, doors)
  const districtArt = districtDetails(scene, d, doors)
  southGate(scene, d)
  const gate = streamGate(scene, handheld)
  renderer.domElement.addEventListener('webglcontextlost', gate.clear)
  const lightStreet = illumination(scene, d, doors)
  lightStreet.vehicle(car)
  const updateDistrict = districts(scene, camera)
  const nearCanopy = nearTrees(scene, d),
    wildlife = parkLife(scene, d)
  const lod = []
  let lodX = Infinity,
    lodZ = Infinity
  function indexRanges() {
    scene.traverse((o) => {
      if (o.isMesh && o.userData.range) {
        o.updateWorldMatrix(true, false)
        if (o.isInstancedMesh) o.computeBoundingBox()
        else if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
        const box = (o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox)
          .clone()
          .applyMatrix4(o.matrixWorld)
        lod.push([o, box, o.userData.range])
      }
    })
  }
  function update(st, dt, snap, quality) {
    const { x, z, alt, vehicle, cam, flight, walking } = st
    const { economy, portable, premium, pressure, qual, profile } = quality
    gate.update(st, quality)
    const elevated = flight && alt > 72
    const farScale = pressure >= 2 ? 0.85 : 1
    updateDistrict(
      x,
      z,
      (flight ? (portable || economy ? 1.55 : 2.1) : cam === 3 ? 2 : premium ? 1.65 : 1) * farScale
    )
    nearCanopy.update(
      x,
      z,
      flight ? alt : cam === 3 && !walking ? st.aerial || 89 : alt,
      economy || pressure >= 3,
      st,
      qual,
      snap
    )
    street.update(st, dt, economy || pressure >= 2)
    facades.update(st, dt, economy || pressure >= 2, qual, snap)
    wings.update(st, dt, economy || pressure >= 2)
    grove.update(st, dt, economy || pressure >= 2)
    halls.update(st, dt, economy || pressure >= 2)
    districtArt.update(st, dt, economy || pressure >= 2)
    libraryDetail.update(st, dt, economy || pressure >= 2)
    studyCourt.update(st, dt, economy || pressure >= 2)
    wildlife.update(st, dt, economy || pressure >= 2)
    fleet.update(x, z, vehicle?.base ? null : vehicle, camera)
    if (snap || Math.abs(lodX - x) + Math.abs(lodZ - z) > 1.5) {
      lodX = x
      lodZ = z
      const detail = (economy ? 0.76 : profile.range) * (elevated ? 0.9 : 1) * farScale
      for (let i = 0; i < lod.length; i++) {
        const [o, bounds, limit] = lod[i]
        const dx = Math.max(0, bounds.min.x - x, x - bounds.max.x),
          dz = Math.max(0, bounds.min.z - z, z - bounds.max.z)
        // Hysteresis prevents small steering corrections toggling a whole block.
        const margin = o.visible && !snap ? Math.min(22, limit * 0.11) : 0
        o.visible = dx * dx + dz * dz < (detail * limit + (cam === 3 ? 88 : 12) + margin) ** 2
      }
    }
  }
  const vec = new T.Vector3()
  const clipMatrix = new T.Matrix4(),
    view = new T.Frustum()
  const lakes = d.shore.map((r) => {
    const box = new T.Box3()
    for (const [x, z] of r.p) box.expandByPoint(vec.set(x, 0.02, z))
    return box.expandByScalar(0.3)
  })
  function waterInSight() {
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(
      clipMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
    for (const box of lakes)
      if (box.distanceToPoint(camera.position) < 300 && view.intersectsBox(box)) return true
    return false
  }
  const isNear = (x, z) =>
    (x < -17 && x > -490 && z < 150 && z > -554) ||
    (x < -464 && z < -770) ||
    (x > -80 && x < 60 && z < 112 && z > -410)
  function reflect(st, elapsed, snap, cameraSwitch, lens, lighting, quality) {
    const { x, z, speed, yaw } = st
    const { hour, weather } = lighting
    const { portable, economy, mobileDrive, pressure, refl } = quality
    lake.userData.refresh = !!(snap || cameraSwitch || lens || !lake.visible)
    lake.userData.sky = hour * 4 + weather.kind
    // The chase camera sits above the helicopter. Skip the extra scene pass
    // when the lake shader would discard its reflection at that eye height.
    const mirrorCeiling = portable || economy ? 58 : 76
    lake.userData.mirrorWeight = T.MathUtils.smoothstep(
      mirrorCeiling - camera.position.y,
      0,
      mirrorCeiling - 30
    )
    // Use the panorama and wave shader while driving on mobile.
    lake.visible =
      refl && !mobileDrive && lake.userData.mirrorWeight > 0.001 && isNear(x, z) && waterInSight()
    lake.userData.interval =
      portable || economy ? (Math.abs(speed) < 0.05 && !yaw ? 100 : 66) + pressure * 16 : 48
    lake.material.uniforms.time.value = elapsed
  }
  return {
    gate,
    baked,
    doors,
    fleet,
    lightStreet,
    facades,
    nearCanopy,
    reversing,
    glassMirror,
    indexRanges,
    update,
    reflect,
    invalidate() {
      lodX = Infinity
    },
  }
}
