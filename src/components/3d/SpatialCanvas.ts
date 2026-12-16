import * as T from 'three'
import type { FrameState, MotionController } from '../../motion'
import { AgentOrchestration } from './AgentOrchestration'
import { studioEnvironment } from './studioEnvironment'
import { CosmicParticles } from './CosmicParticles'
import { SceneRig } from './SceneRig'
import { sceneSettings as S } from './settings'

export class SpatialCanvas {
  private readonly renderer:T.WebGLRenderer
  private readonly scene=new T.Scene()
  private readonly rig:SceneRig
  private readonly core=new AgentOrchestration()
  private readonly dust=new CosmicParticles()
  private env:T.WebGLRenderTarget
  private readonly resize:ResizeObserver
  private readonly unsubscribe:()=>void
  private lost=false
  private dirty=true
  private lastScroll=-1
  private lastPaused=false
  private readonly events=new AbortController()
  private readonly labels:HTMLElement[]
  private readonly projected = new T.Vector3()
  constructor(canvas:HTMLCanvasElement,anchor:HTMLElement,clock:MotionController, context:WebGL2RenderingContext){
    this.renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'high-performance'})
    this.renderer.setClearColor(S.void,0)
    this.renderer.transmissionResolutionScale=.55
    this.renderer.toneMapping=T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure=1.08
    this.labels = Array.from(anchor.querySelectorAll<HTMLElement>('.agent-label'))
    this.env=studioEnvironment(this.renderer)
    this.scene.environment=this.env.texture
    this.rig=new SceneRig(anchor)
    const rim=new T.DirectionalLight(S.violet,3.4);rim.position.set(2,2,2)
    const strip=new T.DirectionalLight(0xffffff,2.8);strip.position.set(-1,4,-2)
    this.scene.add(this.core.group,this.dust.points,this.rig.light,rim,strip)
    const measure=()=>{
      this.renderer.setPixelRatio(Math.max(1,Math.min(devicePixelRatio,S.dprCap)))
      this.renderer.setSize(innerWidth,innerHeight,false)
      this.rig.measure();this.dirty=true
    }
    this.resize=new ResizeObserver(measure);this.resize.observe(document.body);this.resize.observe(anchor)
    window.addEventListener('resize',measure,{signal:this.events.signal})
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();this.lost=true;delete document.documentElement.dataset.webgl
    },{signal:this.events.signal})
    canvas.addEventListener('webglcontextrestored',()=>{
      this.env.dispose();this.env=studioEnvironment(this.renderer);this.scene.environment=this.env.texture
      this.lost=false;this.dirty=true
    },{signal:this.events.signal})
    measure()
    this.unsubscribe=clock.subscribe(state=>this.draw(state))
  }
  private draw(state:FrameState) {
    if(this.lost || (state.paused && this.lastPaused && !this.dirty && this.lastScroll===state.scroll)) return
    this.dirty=false;this.lastScroll=state.scroll;this.lastPaused=state.paused
    this.rig.apply(state,this.core.group)
    this.core.update(state.time,state.x,state.y)
    this.dust.update(state.time,this.renderer.getPixelRatio())
    this.renderer.render(this.scene,this.rig.camera)
    this.positionLabels(state.scroll)
    if(document.documentElement.dataset.webgl!=='ready') document.documentElement.dataset.webgl='ready'
  }
  private positionLabels(scroll:number){
    if(!this.labels.length || innerWidth < 960) return
    if(scroll > innerHeight*.34) {
      this.labels.forEach(label => { if(label.style.opacity!=='0') label.style.opacity='0' })
      return
    }
    const box = this.labels[0].parentElement!.getBoundingClientRect()
    this.core.nodePositions().forEach((node,index) => {
      node.getWorldPosition(this.projected).project(this.rig.camera)
      const x = (this.projected.x+1)*innerWidth/2-box.left
      const y = (1-this.projected.y)*innerHeight/2-box.top
      this.labels[index].style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      this.labels[index].style.opacity = String(Math.max(0,1-scroll/(innerHeight*.34)))
    })
  }
  dispose(){
    this.unsubscribe();this.events.abort();this.resize.disconnect()
    const geometries=new Set<T.BufferGeometry>(), materials=new Set<T.Material>()
    this.scene.traverse(obj=>{
      if(obj instanceof T.Mesh || obj instanceof T.LineSegments || obj instanceof T.Points){
        geometries.add(obj.geometry)
        const list=Array.isArray(obj.material)?obj.material:[obj.material]
        list.forEach(material=>materials.add(material))
      }
    })
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
    this.env.dispose();this.renderer.dispose();delete document.documentElement.dataset.webgl
  }
}
