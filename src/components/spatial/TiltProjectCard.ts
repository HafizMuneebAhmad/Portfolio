import { portfolio } from '../../data/portfolioData'
import { escape, element, icon } from '../../ui'
import { ProjectModal } from './ProjectModal'
import { projectArt } from './projectArt'

export function projectShelf(host:HTMLElement,modal:ProjectModal){
  const items=portfolio.projects.items,categories=['All',...new Set(items.map(p=>p.category))]
  host.innerHTML='<div class="filters" aria-label="Project categories">'+categories.map((c,i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-filter="'+escape(c)+'">'+escape(c)+'</button>').join('')+'</div><div class="shelf"></div>'
  const shelf=element('.shelf',host), arts=items.map((_,i)=>projectArt(i))
  shelf.innerHTML=items.map((p,i)=>'<article class="project-frame" data-reveal="'+(i%2)+'" data-category="'+escape(p.category)+'"><div class="project-plane glass"><div class="cover"><img src="'+arts[i]+'" alt=""><span class="cover-mark" aria-hidden="true">'+icon(i%2?'pulse':'code')+'</span></div><div class="project-body"><span class="category">'+escape(p.category)+'</span><h3>'+escape(p.title)+'</h3><p>'+escape(p.summary)+'</p><div class="chips">'+p.tech.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div><button class="case-open" type="button" data-case="'+i+'" aria-label="View case study for '+escape(p.title)+'">View case study '+icon('diagonal')+'</button></div></div></article>').join('')
  const cards=[...shelf.querySelectorAll<HTMLElement>('article')]
  const events=new AbortController()
  host.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return
    const filter=event.target.closest<HTMLButtonElement>('[data-filter]')
    if(filter){
      host.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el===filter)))
      cards.forEach(el=>{el.hidden=filter.dataset.filter!=='All' && el.dataset.category!==filter.dataset.filter})
      return
    }
    const frame=event.target.closest('article')
    if(!frame || window.getSelection()?.toString())return
    const trigger=element<HTMLButtonElement>('[data-case]',frame),i=Number(trigger.dataset.case)
    modal.open(items[i],trigger,arts[i])
  },{signal:events.signal})
  return ()=>events.abort()
}
