// Compile only the shared outdoor shaders, avatar and flight deck. No
// disconnected rooms, challenges or quest assets in the University Town boot.
export function createWarmup({
  renderer,
  camera,
  scene,
  lighting,
  settings,
  paint,
  parallel,
  fx,
  flightStart,
  compact,
  getCanopy,
}) {
  return async function prepare(st, phase) {
    renderer.setDrawingBufferSize(360, Math.max(1, Math.round(360 / camera.aspect)), 1)
    await phase(32, '正在准备中轴草坪与校园光照…')
    lighting.daylight(0)
    lighting.setWeather(0)
    const view = {
      ...st,
      x: st.dock.x,
      z: st.dock.z,
      angle: st.dock.angle,
      alt: 79,
      cam: 0,
      vehicle: null,
      walking: false,
      flight: {
        pitch: 0,
        roll: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        near: st.dock,
        t: 0,
        rpm: 1,
        ground: false,
        mode: 'manual',
      },
    }
    if (parallel) {
      if (fx) fx.queueScreen()
      renderer.compile(scene, camera)
      if (flightStart) {
        const cab = getCanopy()
        renderer.compile(cab.scene, cab.camera)
      }
      renderer.getContext().flush()
      const pending = renderer.info.programs.filter((p) => p.isReady && p.getUniforms)
      const count = pending.length,
        deadline = performance.now() + 9000
      while (pending.length && performance.now() < deadline) {
        for (let i = pending.length - 1; i >= 0; i--)
          if (pending[i].isReady()) {
            pending[i].getUniforms()
            pending.splice(i, 1)
          }
        await phase(34 + Math.floor(23 * (1 - pending.length / count)), '正在准备光影与材质…')
      }
    }
    await phase(60, '正在准备图书馆和教学区…')
    paint(
      { ...st, x: -490.53, z: -3762, walking: true, body: Math.PI, angle: Math.PI, vehicle: null, cam: 0 },
      0,
      true
    )
    if (!compact || flightStart) {
      await phase(73, '正在准备小谷围岛全景…')
      paint(view, 0, true)
    }
    await phase(84, '正在准备逸仙大道与北门…')
    paint({ ...st, cam: 1 }, 0, true)
    paint(st, 0, true)
    settings.size()
    await phase(98, '即将抵达中大东校园…')
    paint(st, 0.016, true)
  }
}
