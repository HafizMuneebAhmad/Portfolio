import { portfolio as d } from './data/portfolioData'
import { escape as e, icon } from './ui'
import { agents } from './components/3d/agentTopology'

const p=d.personal
const wa=(msg:string)=>'https://wa.me/'+p.whatsapp+'?text='+encodeURIComponent(msg)
const social=(compact=false)=>'<div class="socials">'+p.socials.filter(s=>!compact||['GitHub','LinkedIn'].includes(s.name)).map(s=>'<a data-magnet href="'+e(s.url)+'" aria-label="'+e(s.name)+'" target="_blank" rel="noopener noreferrer">'+icon(s.icon)+(compact?'<span>'+e(s.name)+'</span>':'')+'</a>').join('')+'</div>'
const heading=(eyebrow:string,title:string)=>'<div class="section-heading"><span class="overline"><i></i>'+e(eyebrow)+'</span><h2>'+e(title)+'</h2></div>'
const name=p.name.split(' '),surname=name.pop()
const entry=(it:(typeof d.experience.education)[number])=>'<article class="journey-entry glass"><div class="entry-meta"><span>'+e(it.period)+'</span><span>'+e(it.type)+'</span></div><h3>'+e(it.role)+'</h3><strong>'+e(it.company)+'</strong><div class="entry-place">'+icon('pin')+e(it.location)+'</div><p>'+e(it.description)+'</p><ul class="features">'+it.achievements.map(a=>'<li>'+icon('check')+e(a)+'</li>').join('')+'</ul><div class="chips">'+it.tech.map(t=>'<span>'+e(t)+'</span>').join('')+'</div></article>'

export function renderPage(app:HTMLElement){
  document.title=d.meta.title
  document.querySelector('meta[name=description]')?.setAttribute('content',d.meta.description)
  app.innerHTML=`
  <header class="mast wrap">
    <a href="#home" class="brand"><span class="brand-monogram" aria-hidden="true">${e(p.logo)}</span><span><b>${e(p.name)}</b><small>${e(p.roles[0])}</small></span></a>
    <div class="mast-actions"><span class="availability"><i></i>${e(p.availability)}</span><a data-magnet class="resume" href="${e(p.cv)}" download="${e(p.cvFileName)}">${icon('download')} Resume</a></div>
  </header>
  <main id="main">
    <section id="home" class="hero wrap" aria-label="Introduction">
      <div class="hero-hud glass">
        <span class="role-chip">${icon('pulse')}${e(p.roles[0])}</span>
        <p class="greeting">${e(p.greeting)}</p>
        <h1>${e(name.join(' '))}<br><span>${e(surname)}</span><b>.</b></h1>
        <p class="hero-bio">${e(p.tagline)}</p>
        <div class="hero-actions"><a class="button bright" data-magnet href="#projects">Explore Projects ${icon('arrow')}</a><a class="button ghost" data-magnet href="#contact">Get in Touch ${icon('diagonal')}</a></div>
        <div class="hud-foot"><span class="location">${icon('pin')}${e(p.location)}</span>${social(true)}</div>
      </div>
      <div class="hero-space">
        <div id="core-anchor" aria-hidden="true">
          <canvas class="core-fallback"></canvas>
          ${agents.map(agent=>`<span class="agent-label" style="--node-color:${agent.hue}">${agent.short}</span>`).join('')}
        </div>
        <figure class="topology-caption glass">
          <figcaption class="scene-control"><span class="core-light"></span><span>Multi-agent orchestration</span><button id="motion-control" type="button" aria-label="Pause scene motion">${icon('pause')}</button></figcaption>
          <ul class="agent-legend" aria-label="Orbiting agents">${agents.map(agent=>`<li style="--node-color:${agent.hue}">${agent.name}</li>`).join('')}</ul>
          <p>Transformer attention lattice</p>
        </figure>
      </div>
    </section>
    <section id="projects" class="section wrap">${heading(d.projects.eyebrow,d.projects.title)}<div id="work"></div></section>
    <section id="skills" class="section wrap">${heading(d.skills.eyebrow,d.skills.title)}<div id="constellation"></div></section>
    <section id="about" class="section wrap">${heading(d.about.eyebrow,d.about.title)}
      <div class="about-layout"><figure class="identity glass" data-reveal><img src="${e(p.image)}" width="440" height="440" loading="lazy" alt="Portrait of ${e(p.name)}"><figcaption><b>${e(p.name)}</b><span>${e(p.stampText)}</span></figcaption></figure>
      <div class="bio glass" data-reveal>${d.about.paragraphs.map(s=>'<p>'+e(s)+'</p>').join('')}<div class="role-list">${p.roles.map(s=>'<span>'+e(s)+'</span>').join('')}</div><dl class="info">${d.about.info.map(it=>'<div><dt>'+e(it.label)+'</dt><dd>'+e(it.value)+'</dd></div>').join('')}</dl>
      <div class="metrics">${d.stats.map(s=>'<div><strong>'+e(s.value)+e(s.suffix)+'</strong><span>'+e(s.label)+'</span></div>').join('')}</div></div></div>
      <div class="highlights">${d.about.highlights.map((v,i)=>'<article class="glass" data-reveal="'+i+'">'+icon(['pulse','code','skills'][i])+ '<h3>'+e(v.title)+'</h3><p>'+e(v.text)+'</p></article>').join('')}</div>
    </section>
    <section id="experience" class="section wrap">${heading(d.experience.eyebrow,d.experience.title)}
      <div class="category-tabs" aria-label="Journey categories"><button data-journey="work" aria-pressed="true">Experience</button><button data-journey="education" aria-pressed="false">Education &amp; certifications</button></div>
      <div class="journey" id="work-entries">${d.experience.work.map(entry).join('')}</div><div class="journey" id="education-entries" hidden>${d.experience.education.map(entry).join('')}</div>
    </section>
    <section id="faqs" class="section wrap faq-layout"><div>${heading(d.faqs.eyebrow,d.faqs.title)}<div class="faq-contact glass"><h3>${e(d.faqs.card.title)}</h3><p>${e(d.faqs.card.text)}</p><a href="mailto:${e(p.email)}?body=${encodeURIComponent(d.faqs.card.message)}">${e(d.faqs.card.button)} ${icon('diagonal')}</a></div></div>
      <div class="faq-list glass">${d.faqs.items.map((v,i)=>'<details name="portfolio-faq"'+(i===0?' open':'')+'><summary>'+e(v.question)+icon('chevron')+'</summary><p>'+e(v.answer)+'</p></details>').join('')}</div></section>
    <section id="contact" class="section wrap"><div class="contact glass" data-reveal><div>${heading(d.contact.eyebrow,d.contact.title+' '+d.contact.titleAccent)}<p>${e(d.contact.text)}</p><div class="hero-actions"><a data-magnet class="button bright" href="mailto:${e(p.email)}">${icon('mail')} Send an email</a><a data-magnet class="button ghost" target="_blank" rel="noopener noreferrer" href="${e(wa(d.contact.defaultMessage))}">${icon('whatsapp')} WhatsApp</a></div><div class="quick">${d.contact.quickMessages.map(q=>'<a href="'+e(wa(q.message))+'" target="_blank" rel="noopener noreferrer">'+e(q.label)+icon('diagonal')+'</a>').join('')}</div></div>
      <div class="contact-details"><span>${icon('pin')}${e(p.location)}</span><a href="mailto:${e(p.email)}">${e(p.email)}</a><a href="tel:${e(p.phone.replace(/\s/g,''))}">${e(p.whatsappDisplay)}</a>${social()}</div></div></section>
  </main>
  <footer class="footer wrap"><span>© ${new Date().getFullYear()} ${e(d.footer.text)}</span><a href="#home">Back to top ${icon('diagonal')}</a></footer>
  <nav id="dock" class="dock glass" aria-label="Section navigation"></nav>
  <dialog id="project-modal" aria-labelledby="case-title" data-lenis-prevent></dialog>`
}
