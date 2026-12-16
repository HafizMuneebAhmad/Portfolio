import * as T from 'three'
import type { FrameState } from '../../motion'
import { sceneSettings as S } from './settings'

interface Pose { at:number; x:number; y:number; size:number; distance:number; focusX:number }
export class SceneRig {
  readonly camera=new T.PerspectiveCamera(35,1,.1,45)
  readonly light=new T.PointLight(S.cyan,15,12,2)
  private poses:Pose[]=[]
  private readonly look=new T.Vector3()
  constructor(private anchor:HTMLElement){}
  measure(){
    const w=innerWidth,h=innerHeight,box=this.anchor.getBoundingClientRect()
    const limit=Math.max(1,document.documentElement.scrollHeight-h)
    const fraction=(name:string)=>Math.min(1,Math.max(0,((document.getElementById(name)?.offsetTop ?? 0)-h*.22)/limit))
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
    this.poses=[
      {at:0,x:(box.left+box.width/2)/w,y:(box.top+scrollY+box.height*.43)/h,size:Math.min(box.width/4.25,box.height/3.2),distance:7.4,focusX:0},
      {at:fraction('projects'),x:.94,y:.71,size:Math.min(w*.11,66),distance:8.1,focusX:.25},
      {at:fraction('skills'),x:.95,y:.47,size:Math.min(w*.09,55),distance:8.2,focusX:.25},
      {at:fraction('about'),x:.95,y:.65,size:Math.min(w*.1,62),distance:8.1,focusX:.19},
      {at:fraction('contact'),x:.92,y:.63,size:Math.min(w*.12,80),distance:7.9,focusX:.18}
    ]
  }
  apply(state:FrameState,core:T.Group){
    const p=state.paused ? 0 : state.progress
    const i=this.poses.findIndex((pose,index)=>index>0 && p<=pose.at)
    const a=this.poses[i<0?this.poses.length-1:i-1], b=this.poses[i<0?this.poses.length-1:i]
    const t=T.MathUtils.smoothstep(p,a.at,b.at+.000001)
    const mix=(key:keyof Pose)=>T.MathUtils.lerp(a[key],b[key],t)
    const dz=mix('distance'), worldHeight=2*dz*Math.tan(T.MathUtils.degToRad(17.5))
    const px=mix('x'), py=mix('y')-(state.paused?state.scroll/innerHeight:0), focus=mix('focusX')
    this.camera.position.set(focus+state.x*.15,state.y*.1,dz)
    this.camera.lookAt(this.look.set(focus,0,0))
    core.position.set((px-.5)*worldHeight*this.camera.aspect+focus,(.5-py)*worldHeight+.035*Math.sin(state.time*.65),0)
    core.scale.setScalar(mix('size')*worldHeight/innerHeight)
    core.visible = !state.paused || state.scroll < this.anchor.offsetHeight + innerHeight
    this.light.position.set(core.position.x-2+state.x*2,core.position.y+2+state.y,3.5)
  }
}
