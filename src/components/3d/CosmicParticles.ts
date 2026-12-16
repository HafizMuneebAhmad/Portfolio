import * as T from 'three'
import { sceneSettings } from './settings'

export class CosmicParticles {
  readonly points:T.Points<T.BufferGeometry,T.ShaderMaterial>
  constructor() {
    let seed=1947
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const n=sceneSettings.particles, geometry=new T.BufferGeometry()
    const position=new Float32Array(n*3), size=new Float32Array(n), shade=new Float32Array(n)
    for(let i=0;i<n;i++){
      position.set([(random()-.5)*24,(random()-.5)*15,-1-random()*10],i*3)
      size[i]=.65+random()**3*2.2;shade[i]=random()
    }
    geometry.setAttribute('position',new T.BufferAttribute(position,3))
    geometry.setAttribute('aSize',new T.BufferAttribute(size,1));geometry.setAttribute('aShade',new T.BufferAttribute(shade,1))
    const material=new T.ShaderMaterial({uniforms:{uTime:{value:0},uDpr:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute float aSize,aShade; uniform float uTime,uDpr; varying float vShade;
      void main(){vShade=aShade;vec3 p=position;p.y+=sin(uTime*.09+p.x)*.12;p.x+=cos(uTime*.06+p.z)*.1;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(aSize*uDpr*10./-mv.z,1.,5.);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying float vShade; void main(){float r=length(gl_PointCoord-.5)*2.;
      float a=(1.-smoothstep(.06,1.,r))*(.35+.55*vShade);gl_FragColor=vec4(mix(vec3(.36,.76,.91),vec3(.74,.59,1.),vShade),a);}`
    })
    this.points=new T.Points(geometry,material)
  }
  update(time:number,dpr:number){this.points.material.uniforms.uTime.value=time;this.points.material.uniforms.uDpr.value=dpr}
}
