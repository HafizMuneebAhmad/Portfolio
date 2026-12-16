import gsap from 'gsap'
import { finePointer } from '../../ui'

export const livePointer=()=>finePointer.matches && document.documentElement.dataset.motion==='live'

// The pointer is measured on the stationary frame, never on its rotating plane.
export class SpatialGlassCard {
  static readonly maxTilt=9
  private readonly events=new AbortController()
  private target=[0,0]
  private current=[0,0]
  private velocity=[0,0]
  private raf=0
  private previous=0
  private elevation=0
  constructor(private host:HTMLElement,private plane:HTMLElement,private intensity=SpatialGlassCard.maxTilt){
    const signal=this.events.signal
    host.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||!livePointer()) return
      const box=host.getBoundingClientRect()
      if (!box.width || !box.height) return
      this.target=[(e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1].map(n=>Math.max(-1,Math.min(1,n)))
      host.dataset.lit='true';this.wake()
    },{signal})
    const leave=()=>{this.target=[0,0];delete host.dataset.lit;this.wake()}
    host.addEventListener('pointerleave',leave,{signal})
    host.addEventListener('pointercancel',leave,{signal})
    document.addEventListener('spatialmotionchange',()=>{if(!livePointer()) this.reset()},{signal})
    finePointer.addEventListener('change',()=>{if(!livePointer()) this.reset()},{signal})
  }
  private wake(){if(!this.raf && livePointer()){this.previous=performance.now();this.raf=requestAnimationFrame(this.step)}}
  private step=(time:number)=>{
    const dt=Math.min((time-this.previous)/1000,.05),omega=17, decay=Math.exp(-omega*dt)
    this.previous=time
    for(let i=0;i<2;i++){
      const gap=this.current[i]-this.target[i], slope=this.velocity[i]+omega*gap
      this.current[i]=this.target[i]+(gap+slope*dt)*decay
      this.velocity[i]=(this.velocity[i]-omega*slope*dt)*decay
    }
    const [x,y]=this.current
    const lift = this.host.dataset.lit ? 1 : 0
    this.elevation += (lift-this.elevation)*(1-decay)
    const capped = (axis:number) => Math.max(-1,Math.min(1,axis))
    this.plane.style.setProperty('--rx',(-capped(y)*this.intensity).toFixed(3)+'deg')
    this.plane.style.setProperty('--ry',(capped(x)*this.intensity).toFixed(3)+'deg')
    this.plane.style.setProperty('--lift',(this.elevation*4).toFixed(2)+'px')
    this.plane.style.setProperty('--glare-x',(50+x*50).toFixed(2)+'%')
    this.plane.style.setProperty('--glare-y',(50+y*50).toFixed(2)+'%')
    const moving = Math.abs(this.elevation-lift)>.001 || this.current.some((v,i)=>Math.abs(v-this.target[i])+Math.abs(this.velocity[i])>.001)
    this.raf=moving?requestAnimationFrame(this.step):0
  }
  private reset(){cancelAnimationFrame(this.raf);this.raf=0;this.elevation=0;this.target=[0,0];this.current=[0,0];this.velocity=[0,0]
    delete this.host.dataset.lit;['--rx','--ry','--lift','--glare-x','--glare-y'].forEach(key=>this.plane.style.removeProperty(key))}
  dispose(){this.events.abort();this.reset()}
}

const surfaceSelector = '.glass, button, summary, .button, .resume, .socials a, .dock a, .quick a, .case-links a, .faq-contact a'

export function bindSpatialSurfaces(root:HTMLElement) {
  const bindings = new Map<HTMLElement, SpatialGlassCard>()
  function attach(plane:HTMLElement) {
    if (bindings.has(plane)) return
    const control = !plane.classList.contains('glass')
    plane.classList.add(control ? 'spatial-control' : 'spatial-plane')
    const frame = plane.closest<HTMLElement>('.project-frame')
    const host = !control && frame ? frame : plane
    bindings.set(plane, new SpatialGlassCard(host, plane))
  }
  const observer = new MutationObserver(records => {
    let removed = false
    records.forEach(record => {
      removed ||= record.removedNodes.length > 0
      record.addedNodes.forEach(node => {
        if (!(node instanceof HTMLElement)) return
        if (node.matches(surfaceSelector)) attach(node)
        node.querySelectorAll<HTMLElement>(surfaceSelector).forEach(attach)
      })
    })
    if (removed) for (const [plane, card] of bindings) {
      if (!root.contains(plane)) { card.dispose(); bindings.delete(plane) }
    }
  })
  root.querySelectorAll<HTMLElement>(surfaceSelector).forEach(attach)
  observer.observe(root, { childList:true, subtree:true })
  return () => { observer.disconnect(); bindings.forEach(card=>card.dispose()) }
}

export function revealSections(){
  const items=[...document.querySelectorAll<HTMLElement>('[data-reveal]')]
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      observer.unobserve(target)
      if(document.documentElement.dataset.motion==='live' && !target.contains(document.activeElement)){
        gsap.fromTo(target,{opacity:.1,y:22,rotationX:-6},{opacity:1,y:0,rotationX:0,duration:.72,ease:'power3.out',clearProps:'transform,opacity',delay:Number((target as HTMLElement).dataset.reveal||0)*.065})
      }
    }
  },{rootMargin:'0px 0px 8px'})
  const finish=()=>{if(document.documentElement.dataset.motion==='still'){gsap.killTweensOf(items);gsap.set(items,{clearProps:'transform,opacity'})}}
  items.forEach(el=>observer.observe(el))
  document.addEventListener('spatialmotionchange',finish)
  return ()=>{observer.disconnect();document.removeEventListener('spatialmotionchange',finish);gsap.killTweensOf(items)}
}
