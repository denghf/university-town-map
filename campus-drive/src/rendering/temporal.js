import * as T from 'three'

// Reuse subpixel samples supplied by motion and MSAA. No projection jitter:
// stationary shots, cockpit overlays and the reflection cameras stay still.
// RGB is scene-linear radiance, A is positive view-space distance in metres.
export function temporal(source, depth, pixel, vertexShader) {
  const history = [0, 1].map(
    () =>
      new T.WebGLRenderTarget(1, 1, {
        type: T.HalfFloatType,
        depthBuffer: false,
        generateMipmaps: false,
      })
  )
  let index = 0,
    valid = false
  const previous = new T.Matrix4(),
    transform = new T.Matrix4()
  const uniforms = {
    source: { value: source },
    depth: { value: depth },
    pixel: { value: pixel },
    history: { value: history[1].texture },
    toPrevious: { value: transform },
    linearDepth: { value: new T.Vector2() },
    reuse: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    depthTest: false,
    depthWrite: false,
    fragmentShader: `
 varying vec2 screenUV;
 uniform highp sampler2D source,depth,history;
 uniform mat4 toPrevious;
 uniform vec2 linearDepth,pixel;
 uniform float reuse;
 void main(){
  vec2 uv=screenUV;
  float z=texture2D(depth,uv).r;
  float d=linearDepth.x/(linearDepth.y-z);
  vec3 c=texture2D(source,uv).rgb;
  gl_FragColor=vec4(c,d);
  if(d<10.||z>=1.)return;
  float farMix=smoothstep(10.,35.,d);
  // Four bilinear footprints cover the 3x3 neighbourhood. This also
  // catches diagonal rails and wires without extra texture fetches.
  vec2 dx=pixel*.67,dy=vec2(dx.x,-dx.y);
  vec3 a=texture2D(source,uv+dx).rgb,b=texture2D(source,uv-dx).rgb;
  vec3 e=texture2D(source,uv+dy).rgb,f=texture2D(source,uv-dy).rgb;
  vec3 lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f)));
  // Isolated lines narrower than one pixel need more filtering than silhouettes.
  vec3 mean=(a+b+e+f)*.25;
  vec3 delta=abs(mean-c)/(.055+hi-lo);
  float detail=clamp(max(max(delta.r,delta.g),delta.b),0.,1.);
  vec3 result=mix(c,mean,farMix*(.24+.42*detail));
  vec4 old=toPrevious*vec4(uv*2.-1.,z*2.-1.,1.);
  vec2 at=old.xy/max(old.w,.0001)*.5+.5;
  if(reuse>0.&&old.w>0.&&all(greaterThan(at,pixel))&&all(lessThan(at,1.-pixel))){
   vec4 h=texture2D(history,at);
   float expected=d*old.w;
   float gap=abs(h.a-expected)/max(expected,1.);
   float travel=length((uv-at)/pixel);
   float agree=1.-smoothstep(.025,.115,gap);
   // Constrain newly revealed edges and moving traffic to the current neighbourhood.
   vec3 clipped=clamp(h.rgb,lo,hi);
   vec3 diff=abs(clipped-result)/(.06+max(hi,result));
   float change=max(max(diff.x,diff.y),diff.z);
   float weight=reuse*agree*farMix*(1.-smoothstep(.27,.66,change))
                *(1.-smoothstep(13.,55.,travel));
   result=mix(result,clipped,weight);
  }
  gl_FragColor.rgb=result;
 }`,
  })
  function resolve(renderer, camera, stage, quad, ortho, w, h, reset) {
    const target = history[index],
      last = history[1 - index]
    if (w !== target.width || h !== target.height) {
      for (const t of history) t.setSize(w, h)
      valid = false
    }
    const { near, far } = camera
    uniforms.linearDepth.value.set((near * far) / (far - near), far / (far - near))
    uniforms.history.value = last.texture
    uniforms.reuse.value = valid && !reset ? 0.8 : 0
    transform.multiplyMatrices(previous, camera.matrixWorld).multiply(camera.projectionMatrixInverse)
    previous.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    renderer.setRenderTarget(target)
    quad.material = material
    renderer.render(stage, ortho)
    index = 1 - index
    valid = true
    return target.texture
  }
  return {
    resolve,
    material,
    bytes() {
      return history[0].width > 1 ? history[0].width * history[0].height * 16 : 0
    },
    reset() {
      valid = false
    },
    release() {
      valid = false
      for (const t of history) t.setSize(1, 1)
    },
  }
}
