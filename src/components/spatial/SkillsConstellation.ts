import { portfolio } from '../../data/portfolioData'
import { element, escape, icon } from '../../ui'

export function skillsConstellation(host:HTMLElement){
  const categories=portfolio.skills.categories
  host.innerHTML='<div role="tablist" aria-label="Skill categories" class="category-tabs">'+categories.map((c,i)=>'<button role="tab" id="skill-tab-'+i+'" aria-controls="skill-panel" data-skill="'+i+'">'+escape(c.name)+'</button>').join('')+'</div><div role="tabpanel" id="skill-panel" class="skill-grid"></div><div class="toolbelt">'+portfolio.skills.tools.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div>'
  const panel=element('#skill-panel',host),tabs=[...host.querySelectorAll<HTMLButtonElement>('[role=tab]')]
  const select=(index:number)=>{
    if(!categories[index])return
    tabs.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1})
    panel.setAttribute('aria-labelledby',tabs[index].id)
    panel.innerHTML=categories[index].items.map(skill=>'<div class="skill-tile glass"><span class="skill-icon">'+icon(['code','pulse','skills'][index]||'skills')+'</span><strong>'+escape(skill.name)+'</strong><span class="percent">'+skill.level+'%</span><meter min="0" max="100" value="'+skill.level+'" aria-label="'+escape(skill.name)+'"></meter></div>').join('')
  }
  const events=new AbortController(),signal=events.signal
  tabs.forEach((b,i)=>b.addEventListener('click',()=>select(i),{signal}))
  host.addEventListener('keydown',e=>{
    const i=tabs.indexOf(document.activeElement as HTMLButtonElement)
    if(i<0 || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
    select(next);tabs[next].focus()
  },{signal})
  select(0)
  return {select,dispose:()=>events.abort()}
}
