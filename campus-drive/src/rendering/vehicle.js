import { north, roadY } from '../sysu/geo.js'
import { hillGrade, inEastLawn } from '../world/eastHill.js'
import * as T from 'three'
import { rideWheels } from '../ride.js'
import { makeCockpit } from '../cockpit.js'
import { canvasTex, deckY } from '../geometry.js'
const { sin, PI } = Math

export function mountCar(scene, cockpit, car) {
  const rig = new T.Group()
  rig.add(car)
  scene.add(rig)
  const wheels = ['FL', 'FR', 'RL', 'RR'].map((k) => car.getObjectByName(k)),
    brakes = [],
    lamps = []
  car.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = o.receiveShadow = true
    if (o.material.name.startsWith('BrakeLens')) brakes.push(o.material)
    if (o.material.name.startsWith('HeadLens')) lamps.push(o.material)
  })
  const shade = new T.Mesh(
    new T.PlaneGeometry(2.82, 5.05),
    new T.MeshBasicMaterial({
      map: canvasTex(128, 128, (g) => {
        let v = g.createRadialGradient(64, 64, 17, 64, 64, 64)
        v.addColorStop(0, 'rgba(2,8,9,.60)')
        v.addColorStop(0.67, 'rgba(6,10,13,.35)')
        v.addColorStop(1, 'rgba(4,7,8,0)')
        g.fillStyle = v
        g.fillRect(0, 0, 128, 128)
      }),
      transparent: true,
      depthWrite: false,
    })
  )
  shade.rotation.x = -PI / 2
  shade.position.y = 0.036
  rig.add(shade)
  const cab = makeCockpit()
  cockpit.add(cab)
  return { car, rig, cab, wheels, brakes, lamps, shade }
}

// The owned car stays parked when the player walks, flies or borrows a vehicle.
export function createVehicleView({ scene, model, fleet, lightStreet, hero, pilot }) {
  const { car, rig, wheels, brakes, lamps, shade } = model
  const alternate = new T.Group(),
    shade2 = shade.clone()
  alternate.add(shade2)
  scene.add(alternate)
  let replacement = null,
    current = null
  function groundRotation(node, x, z, angle, alt) {
    if (north(x, z)) {
      function grade(direction, span) {
        const dx = sin(direction) * span * 0.5,
          dz = -Math.cos(direction) * span * 0.5
        return Math.atan((roadY(x + dx, z + dz, alt) - roadY(x - dx, z - dz, alt)) / span)
      }
      node.rotation.set(grade(angle, 2.6), -angle, grade(angle + PI / 2, 1.65), 'YXZ')
    } else if (inEastLawn(x, z)) {
      node.rotation.set(hillGrade(x, z, angle, 2.6), -angle, hillGrade(x, z, angle + PI / 2, 1.65), 'YXZ')
    } else {
      const s = sin(angle) * 1.1
      node.rotation.set(
        alt > 0.01 && alt < 5.72 ? Math.atan((deckY(x + s) - deckY(x - s)) / 2.2) : 0,
        -angle,
        0,
        'YXZ'
      )
    }
  }
  function update(st, dt, snap, warm) {
    const { vehicle, walking, flight, chassis, base, x, z, angle, cam, alt, braking } = st
    const h = 0.078 + alt
    const lampPower = lightStreet(st)
    const own = !vehicle || vehicle.base
    const parked = walking || !own || flight
    const active = own ? rig : alternate
    if (vehicle !== current) {
      if (replacement) alternate.remove(replacement)
      replacement = own ? null : fleet.model(vehicle)
      if (replacement) {
        alternate.add(replacement)
        lightStreet.vehicle(replacement)
      }
      current = vehicle
      snap = true
    }
    alternate.visible = !own && cam !== 1
    rig.visible = parked ? (x - base.x) ** 2 + (z - base.z) ** 2 < 142 ** 2 : cam !== 1
    car.visible = true
    if (parked) {
      rig.position.set(base.x, 0.078 + base.alt, base.z)
      groundRotation(rig, base.x, base.z, base.angle, base.alt)
      car.rotation.set(0, 0, 0)
      car.position.y = 0
      if (snap) rideWheels(car, wheels, { speed: 0, steer: 0 }, 0)
      if (snap) rig.updateMatrixWorld(true)
    }
    if (!walking && !flight) {
      active.position.set(x, h, z)
      groundRotation(active, x, z, angle, alt)
      const body = replacement || car,
        info = body.userData
      const roll = chassis?.roll || 0,
        pitch = chassis?.pitch || 0,
        heave = chassis?.heave || 0
      body.rotation.z = roll
      body.rotation.x = pitch
      body.position.y = heave
      rideWheels(body, info.wheels || wheels, st, dt)
      for (let m of info.brakes || brakes) {
        m.emissive.setHex(0xfa210b)
        m.emissiveIntensity = braking ? 2.76 : lampPower > 0.25 ? 0.61 : 0.18
      }
      for (let m of info.lamps || lamps)
        m.emissiveIntensity = lampPower > 0 ? 1.4 + lampPower * 1.86 : warm ? 0.65 : 0.14
      active.updateMatrixWorld(true)
      hero.root.visible = false
    }
    if (flight) hero.root.visible = false
    pilot.update(st, dt, replacement || car)
    return snap
  }
  return {
    update,
    alternate,
    get replacement() {
      return replacement
    },
  }
}
