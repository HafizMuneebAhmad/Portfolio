import gsap from 'gsap'
import type { Project } from '../../data/portfolioData'
import { escape, icon, element } from '../../ui'

export class ProjectModal {
  private origin?:HTMLElement
  private tween?:gsap.core.Tween
  private readonly events=new AbortController()
  constructor(private dialog:HTMLDialogElement){
    const signal=this.events.signal
    dialog.addEventListener('cancel',e=>{e.preventDefault();this.close()},{signal})
    dialog.addEventListener('click',e=>{if(e.target===dialog || (e.target instanceof Element && e.target.closest('[data-close]')))this.close()},{signal})
  }
  open(project:Project,origin:HTMLElement,art:string){
    this.origin=origin;this.tween?.kill()
    this.dialog.innerHTML='<article class="modal-panel glass"><button data-close class="round modal-close" aria-label="Close project">'+icon('close')+'</button><img class="modal-art" src="'+art+'" alt=""><div class="modal-content"><span class="category">'+escape(project.category)+'</span><h2 id="case-title">'+escape(project.title)+'</h2><p>'+escape(project.description)+'</p><h3>Key features</h3><ul class="features">'+project.features.map(f=>'<li>'+icon('check')+escape(f)+'</li>').join('')+'</ul><h3>Tech stack</h3><div class="chips">'+project.tech.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div><div class="case-links">'+[[project.live,'Live demo'],[project.github,'GitHub'],[project.image,'Source image']].filter(([url])=>url && url!=='#').map(([url,label])=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+icon('diagonal')+'</a>').join('')+'</div></div></article>'
    this.dialog.showModal();document.body.classList.add('dialog-open')
    this.dialog.scrollTop=0;element<HTMLButtonElement>('[data-close]',this.dialog).focus({preventScroll:true})
    const pose=this.originPose()
    if(document.documentElement.dataset.motion==='live')this.tween=gsap.fromTo('.modal-panel',pose,{x:0,y:0,z:0,scale:1,opacity:1,duration:.42,ease:'power3.out',clearProps:'transform,opacity'})
  }
  private originPose(){
    const card=this.origin?.closest('article')?.getBoundingClientRect(),panel=element('.modal-panel',this.dialog).getBoundingClientRect()
    return {x:card?card.left+card.width/2-panel.left-panel.width/2:0,y:card?card.top+card.height/2-panel.top-panel.height/2:20,
      z:-100,scale:card?Math.min(.9,card.width/panel.width):.84,opacity:.15}
  }
  private close(){
    if(!this.dialog.open)return
    this.tween?.kill()
    if(document.documentElement.dataset.motion==='still'){this.finishClose();return}
    this.tween=gsap.to('.modal-panel',{...this.originPose(),duration:.22,ease:'power2.in',onComplete:()=>this.finishClose()})
  }
  private finishClose(){
    this.dialog.close()
    document.body.classList.remove('dialog-open')
    this.origin?.focus({preventScroll:true})
  }
  dispose(){this.tween?.kill();this.events.abort();if(this.dialog.open)this.finishClose()}
}
