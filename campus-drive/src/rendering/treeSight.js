// Shared by batched trunk segments, the crossed crown and the instanced
// branches. Every vertex on a tree tests the same world-space root. A plant
// past the avatar must never be punched out by a screen-space aperture.
export const treeSight = `
uniform vec4 treeSubject;
bool coversSubject(vec2 root){
  if(treeSubject.w<=0.) return false;
  vec2 ray=treeSubject.xz-cameraPosition.xz;
  vec2 delta=root-cameraPosition.xz;
  float len2=dot(ray,ray);
  if(len2<.04 || dot(delta,delta)>len2+1.) return false;
  float t=dot(ray,delta)/len2;
  if(t>=1. || t<0.) return false;
  float y=mix(cameraPosition.y,treeSubject.y,t);
  if(y>15. || y<0.) return false;
  vec2 gap=delta-ray*t;
  float radius=.31+treeSubject.w*t;
  return dot(gap,gap)<radius*radius;
}
`

// One centre per cylinder, then expand once as a vertex attribute. The
// whitewash and bark share the root. Low stone edging is always solid.
export function markTrunk(batch, x, z, start) {
  ;(batch.stems ??= []).push(start, batch.p.length / 3, x, z)
}

export function trunkRoots(batch, count) {
  const roots = new Float32Array(count * 2).fill(1e6)
  const { stems } = batch
  for (let i = 0; i < stems.length; i += 4) {
    for (let j = stems[i]; j < stems[i + 1]; j++) {
      roots[2 * j] = stems[i + 2]
      roots[2 * j + 1] = stems[i + 3]
    }
  }
  return roots
}

export function trunkSight(material, subject) {
  material.onBeforeCompile = (s) => {
    s.uniforms.treeSubject = subject
    s.vertexShader =
      treeSight +
      'attribute vec2 trunkRoot;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n if(coversSubject(trunkRoot)) gl_Position=vec4(2.,2.,2.,1.);'
      )
  }
}
