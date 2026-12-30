import * as T from 'three'

// The terrace pennants and central flag (including its embroidered stars)
// occupy one static batch. Recover distance from the pole once at load time.
// No independent per-frame transforms and no additional colour draw calls.
export function gateFlags(mesh, weather) {
  const g = mesh.geometry
  const p = g.getAttribute('position')
  const cloth = new T.BufferAttribute(new Float32Array(2 * p.count), 2)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const main = p.getZ(i) < -38
    const rank = Math.ceil((x - 47.92 - Math.sign(x - 47.92) * 9.96 - 0.001) / 3.29)
    const pole = main ? 48 : 47.92 + Math.sign(x - 47.92) * 9.96 + rank * 3.29
    const span = main ? 4.3 : 2.45
    cloth.setXY(i, Math.min(1, Math.max(0, (pole - x) / span)), pole)
  }
  g.setAttribute('cloth', cloth)
  g.boundingSphere.radius += 0.55
  const shadow = (mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }))
  for (const material of [mesh.material, shadow]) {
    material.customProgramCacheKey = () => 'gdut-flag-motion'
    material.onBeforeCompile = (s) => {
      s.uniforms.wind = weather.wind
      s.uniforms.clock = weather.clock
      s.vertexShader =
        `
        uniform float wind,clock;
        attribute vec2 cloth;
        // Slower pressure front follows the same X axis as the trees.
        vec4 drape(){
          float u=cloth.x, x=cloth.y;
          float gust=.81+.31*sin(clock*1.7+x*.19);
          float phase=u*8.7-clock*5.46+x*.34+position.y*.62;
          float flutter=phase*1.74-.63*clock;
          float force=wind*(.68+.32*gust);
          float amplitude=force*u;
          float wave=.145*sin(phase)+.041*sin(flutter);
          float slope=u*(1.2615*cos(phase)+.62*cos(flutter));
          float span=x-position.x;
          return vec4(.036*amplitude*sin(phase),.052*amplitude*cos(phase*.83),
                      amplitude*wave+.019*force*span,force*(wave+slope)*.35);
        }
` +
        s.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
          objectNormal.x+=drape().w*objectNormal.z;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
          transformed+=drape().xyz;`
          )
    }
  }
}
