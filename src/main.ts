import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/dm-sans'
import './styles/base.css'
import './styles/spatial.css'
import { renderPage } from './page'
import { MotionController } from './motion'
import { element, icon, motionMedia } from './ui'
import { FloatingDock } from './components/spatial/FloatingDock'
import { ProjectModal } from './components/spatial/ProjectModal'
import { projectShelf } from './components/spatial/TiltProjectCard'
import { skillsConstellation } from './components/spatial/SkillsConstellation'
import { bindSpatialSurfaces, revealSections } from './components/spatial/SpatialGlassCard'
import { topologyFallback } from './components/3d/TopologyFallback'
import type { SpatialCanvas } from './components/3d/SpatialCanvas'

renderPage(element('#app'))
const motion=new MotionController(), modal=new ProjectModal(element<HTMLDialogElement>('#project-modal'))
const stopShelf=projectShelf(element('#work'),modal), skills=skillsConstellation(element('#constellation'))
const dock=new FloatingDock(element('#dock'))
const stopSurfaces=bindSpatialSurfaces(element('#app')), stopReveals=revealSections()
const events=new AbortController(), signal=events.signal
const toggle=element<HTMLButtonElement>('#motion-control')
function paintMotion(){
  toggle.disabled=motionMedia.matches
  const label=motionMedia.matches?'Reduced motion enabled':motion.state.paused?'Resume scene motion':'Pause scene motion'
  toggle.setAttribute('aria-label',label);toggle.title=label;toggle.innerHTML=icon(motion.state.paused?'play':'pause')
}
paintMotion()
toggle.addEventListener('click',()=>motion.toggle(),{signal})
document.addEventListener('spatialmotionchange',paintMotion,{signal})
document.addEventListener('click',event=>{
  if(!(event.target instanceof Element))return
  const journey=event.target.closest<HTMLElement>('[data-journey]')
  if(journey){
    document.querySelectorAll('[data-journey]').forEach(b=>b.setAttribute('aria-pressed',String(b===journey)))
    element('#work-entries').hidden=journey.dataset.journey!=='work'
    element('#education-entries').hidden=journey.dataset.journey!=='education'
  }
},{signal})
topologyFallback(element<HTMLCanvasElement>('.core-fallback'))
const canvas=element<HTMLCanvasElement>('#universe')
const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
let scene:SpatialCanvas|undefined, disposed=false
if(context)import('./components/3d/SpatialCanvas').then(({SpatialCanvas})=>{
  if(!disposed)scene=new SpatialCanvas(canvas,element('#core-anchor'),motion,context)
}).catch(()=>{delete document.documentElement.dataset.webgl})

function dispose(){
  if(disposed)return
  disposed=true;events.abort();scene?.dispose();stopShelf();skills.dispose();dock.dispose();modal.dispose();stopSurfaces();stopReveals();motion.dispose()
}
window.addEventListener('pagehide',e=>{if(!e.persisted) dispose()},{signal})
if(import.meta.hot)import.meta.hot.dispose(dispose)
