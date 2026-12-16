import gsap from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { finePointer, motionMedia } from './ui'
import { sceneSettings } from './components/3d/settings'

export interface FrameState {
  time:number; delta:number; progress:number; x:number; y:number; paused:boolean; scroll:number
}
type Listener = (state:FrameState)=>void

/** One display clock for smooth scrolling, camera, light and satellites. */
export class MotionController {
  private lenis?:Lenis
  private readonly listeners=new Set<Listener>()
  private readonly inputs=new AbortController()
  private readonly bounds:ResizeObserver
  private limit=1
  private targetX=0
  private targetY=0
  private userPaused=false
  readonly state:FrameState={time:0,delta:0,progress:0,x:0,y:0,paused:false,scroll:0}
  constructor() {
    const signal=this.inputs.signal
    this.bounds=new ResizeObserver(()=> {this.limit=Math.max(1,document.documentElement.scrollHeight-innerHeight)})
    this.bounds.observe(document.body)
    window.addEventListener('pointermove',event=>{
      if(finePointer.matches && event.pointerType!=='touch') {
        this.targetX=event.clientX/innerWidth*2-1; this.targetY=1-event.clientY/innerHeight*2
      }
    },{passive:true,signal})
    document.addEventListener('pointerleave',()=>{this.targetX=0;this.targetY=0},{signal})
    motionMedia.addEventListener('change',this.sync,{signal})
    finePointer.addEventListener('change',()=>{this.targetX=0;this.targetY=0},{signal})
    this.sync()
    gsap.ticker.add(this.tick)
  }
  private sync=()=>{
    this.state.paused=motionMedia.matches || this.userPaused
    document.documentElement.dataset.motion=this.state.paused?'still':'live'
    this.lenis?.destroy()
    this.lenis=this.state.paused?undefined:new Lenis({lerp:.12,anchors:true,autoRaf:false,
      prevent:el=>el instanceof HTMLDialogElement || el.closest('dialog[open]')!==null})
    if(this.state.paused) { this.state.x=0; this.state.y=0 }
    document.dispatchEvent(new Event('spatialmotionchange'))
  }
  toggle(){ this.userPaused=!this.userPaused;this.sync() }
  private tick=(time:number,deltaMs:number)=>{
    if(document.hidden) return
    this.lenis?.raf(time*1000)
    const state=this.state
    state.delta=Math.min(deltaMs/1000,.06)
    state.scroll=window.scrollY
    state.progress=Math.max(0,Math.min(1,state.scroll/this.limit))
    if(!state.paused){
      state.time+=state.delta
      const damping=1-Math.exp(-state.delta*sceneSettings.pointerDamping)
      state.x+=(this.targetX-state.x)*damping;state.y+=(this.targetY-state.y)*damping
    }
    this.listeners.forEach(fn=>fn(state))
  }
  subscribe(fn:Listener){this.listeners.add(fn); return ()=>{this.listeners.delete(fn)}}
  dispose(){gsap.ticker.remove(this.tick);this.inputs.abort();this.bounds.disconnect();this.lenis?.destroy();this.listeners.clear()}
}
