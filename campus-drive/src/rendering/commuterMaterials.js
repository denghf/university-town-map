import * as T from 'three'
import { glazing } from './vehicleFinish.js'
export function dynamicPaint(original, driveLight) {
  const mat = original.clone()
  mat.customProgramCacheKey = () => original.customProgramCacheKey() + '-commuter'
  mat.onBeforeCompile = (shader, r) => {
    original.onBeforeCompile.call(original, shader, r)
    shader.uniforms.driveLight = driveLight
    shader.vertexShader =
      `
   attribute vec4 component;
   attribute vec4 runningGear;
   uniform float driveLight;
   varying vec3 optical;
   vec3 rollWheel(vec3 point){
    vec2 sc=runningGear.xy;
    point.yz=mat2(sc.y,sc.x,-sc.x,sc.y)*point.yz;
    if(component.z<0.){
     float a=runningGear.z;
     point.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*point.xz;
    }
    return point;
   }
  ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
    #include <beginnormal_vertex>
    if(component.w>1.5)objectNormal=rollWheel(objectNormal);
  `
        )
        .replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    optical=vec3(0.);
    if(component.w>1.5)transformed=component.xyz+rollWheel(transformed-component.xyz);
    else if(abs(component.w)>.5){
     float flash=step(1.5,abs(runningGear.w))*sign(runningGear.w);
     float brake=runningGear.w-3.*flash;
     float amber=smoothstep(.51,.61,component.x*flash);
     if(component.w>.5)optical.x=(.32+driveLight*4.37)*(1.-component.y)*(1.-amber);
     else optical.y=((.19+.70*driveLight)*(1.-component.z)+brake*3.5)*(1.-amber);
     optical.z=amber;
    }
  `
        )
    shader.fragmentShader =
      'varying vec3 optical;\n' +
      shader.fragmentShader
        .replace(
          '#include <emissivemap_fragment>',
          `
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.86,.94,1.)*optical.x+vec3(1.,.022,.006)*optical.y;
  `
        )
        .replace(
          '#include <opaque_fragment>',
          `
    // The amber segment substitutes the white running light. Otherwise
    // direct sunlight on the lens washes out the daytime indication.
    outgoingLight=mix(outgoingLight,vec3(4.34,.459,.005),optical.z);
    #include <opaque_fragment>
  `
        )
  }
  return mat
}
export function cabinPaint(scene, range) {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.74,
    metalness: 0.025,
    transparent: true,
    depthWrite: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    envMapIntensity: 0.83,
  })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.cabinRange = range
    shader.vertexShader =
      `
   attribute float pane;
   attribute vec3 pivot;
   attribute vec4 runningGear;
   varying float windowFace;
   vec3 poseDriver(vec3 p,float point){
    float a=runningGear.z*(pane< -1.5?-.95:.43);
    mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
    if(pane< -1.5){
     vec2 arm=p.xy-vec2(-.37,pivot.y)*point;
     vec2 move=(r*arm-arm)*pivot.x;
     return p+vec3(move,-.239*move.y);
    }
    vec2 offset=vec2(-.37,pivot.z+.437)*point;
    p.xz=offset+r*(p.xz-offset);
    return p;
   }
  ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
    #include <beginnormal_vertex>
    if(pane<-.5)objectNormal=poseDriver(objectNormal,0.);
   `
        )
        .replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    windowFace=max(0.,pane);
    if(pane<-.5)transformed=poseDriver(transformed,1.);
   `
        )
    shader.fragmentShader =
      'varying float windowFace; uniform float cabinRange;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n if(windowFace>.5)roughnessFactor=.084;'
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n if(windowFace>.5)metalnessFactor=.38;'
        )
        .replace(
          '#include <opaque_fragment>',
          `
    if(windowFace>.5){
     diffuseColor.a=.434;
     #include <opaque_fragment>
     gl_FragColor.a=mix(gl_FragColor.a,1.,smoothstep(cabinRange*.62,cabinRange,length(vViewPosition)));
    }else{
     gl_FragColor=vec4(outgoingLight*.57+diffuseColor.rgb*.056,1.);
    }
   `
        )
  }
  glazing(scene, m)
  return m
}
