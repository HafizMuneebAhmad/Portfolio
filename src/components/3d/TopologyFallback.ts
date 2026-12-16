import { agents, topology } from './agentTopology'

export function topologyFallback(canvas:HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = 720
  canvas.height = 570
  ctx.translate(360,260)
  const width = 235
  for (let layer = topology.layers - 1; layer >= 0; layer--) {
    const y = 82 + layer*28
    if (layer > 0) {
      const depth = 7
      ctx.beginPath()
      ctx.moveTo(-width,y); ctx.lineTo(0,y+77); ctx.lineTo(width,y)
      ctx.lineTo(width,y+depth); ctx.lineTo(0,y+77+depth)
      ctx.lineTo(-width,y+depth); ctx.closePath()
      ctx.fillStyle = layer%2 ? '#563d92' : '#176178'
      ctx.fill()
    }
    ctx.beginPath()
    ctx.moveTo(-width,y); ctx.lineTo(0,y-77); ctx.lineTo(width,y); ctx.lineTo(0,y+77); ctx.closePath()
    ctx.fillStyle = layer%2 ? '#211846' : '#0b2336'
    ctx.strokeStyle = layer%2 ? '#b497ff' : '#67e9ff'
    ctx.fill(); ctx.stroke()
    ctx.globalAlpha = .36
    for (let i=1;i<8;i++) {
      const p = i/8
      ctx.beginPath()
      ctx.moveTo(-width+width*p,y-77*p);ctx.lineTo(width*p,y+77*(1-p))
      ctx.moveTo(-width+width*p,y+77*p);ctx.lineTo(width*p,y-77*(1-p));ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
  ctx.lineWidth = 2
  for (const [offset,color] of [[0,'#64eaff'],[11,'#9078ee']] as const) {
    ctx.beginPath();ctx.ellipse(0,-55,237+offset,87+offset,-.09,0,Math.PI*2)
    ctx.strokeStyle=color;ctx.stroke()
  }
  for (const agent of agents) {
    const x = Math.cos(agent.angle)*236, y = -55+Math.sin(agent.angle)*85
    ctx.strokeStyle = agent.hue
    ctx.globalAlpha = .48
    ctx.beginPath();ctx.moveTo(0,-55);ctx.lineTo(x,y);ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = agent.hue
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-7,-7,14,14);ctx.restore()
  }
  ctx.fillStyle = '#d9fbff'
  ctx.beginPath();ctx.moveTo(0,-81);ctx.lineTo(23,-55);ctx.lineTo(0,-29);ctx.lineTo(-23,-55);ctx.closePath();ctx.fill()
}
