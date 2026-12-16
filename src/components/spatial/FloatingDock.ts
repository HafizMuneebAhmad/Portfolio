import { portfolio } from '../../data/portfolioData'
import { element, escape, icon } from '../../ui'

export class FloatingDock {
  private readonly listeners=new AbortController()
  private readonly resize:ResizeObserver
  private queued=0
  constructor(private dock:HTMLElement){
    const order=['home','projects','skills','about','experience','faqs','reviews','contact']
    const sections=order.map(id=>document.getElementById(id)).filter((s):s is HTMLElement=>Boolean(s&&!s.hidden))
    const links=sections.map(s=>({id:s.id,label:portfolio.navigation.find(n=>n.target===s.id)?.label||s.id}))
    this.dock.innerHTML='<span class="dock-indicator" aria-hidden="true"></span>'+links.map(n=>'<a data-magnet href="#'+n.id+'" aria-label="'+escape(n.label)+'">'+icon(n.id)+'<span>'+escape(n.label)+'</span></a>').join('')
    const tabs=[...dock.querySelectorAll('a')]
    const indicator=element('.dock-indicator',dock)
    const actions=element('.hero-hud .hero-actions')
    let previous=''
    const update=(force=false)=>{
      this.queued=0
      const bounds=dock.getBoundingClientRect()
      const ctas=actions.getBoundingClientRect()
      const overlaps=ctas.bottom+8>bounds.top && ctas.top-8<bounds.bottom &&
        ctas.left<bounds.right && ctas.right>bounds.left
      dock.toggleAttribute('data-avoiding-cta',overlaps)
      const target=window.scrollY+innerHeight*.37
      const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2?sections.at(-1)!:
        sections.reduce((active,s)=>s.offsetTop<=target?s:active,sections[0])
      if(current.id===previous&&!force)return
      previous=current.id
      const active=tabs.find(tab=>tab.hash==='#'+current.id)!
      for(const tab of tabs) {
        if(tab.hash===active.hash)tab.setAttribute('aria-current','location')
        else tab.removeAttribute('aria-current')
      }
      indicator.style.width=active.offsetWidth+'px';indicator.style.transform='translateX('+active.offsetLeft+'px)'
    }
    window.addEventListener('scroll',()=>{if(!this.queued)this.queued=requestAnimationFrame(()=>update())},{passive:true,signal:this.listeners.signal})
    this.resize=new ResizeObserver(()=>update(true));this.resize.observe(dock);this.resize.observe(document.body)
    update(true)
  }
  dispose(){this.listeners.abort();cancelAnimationFrame(this.queued);this.resize.disconnect()}
}
