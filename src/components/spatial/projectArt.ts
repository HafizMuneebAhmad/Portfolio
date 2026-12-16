/** Deterministic illustrations. Sample shapes depict each subject, not measured model results. */
export function projectArt(index:number):string {
  const canvas=document.createElement('canvas'); canvas.width=820;canvas.height=340
  const ctx=canvas.getContext('2d')!
  const color=['89,225,244','175,142,255','114,153,255','107,230,202'][index%4]
  const ink=(alpha:number)=>'rgba('+color+','+alpha+')'
  ctx.fillStyle='#080e1b';ctx.fillRect(0,0,820,340)
  const glow=ctx.createRadialGradient(430,185,5,430,185,385)
  glow.addColorStop(0,ink(.18));glow.addColorStop(1,ink(0));ctx.fillStyle=glow;ctx.fillRect(0,0,820,340)
  const iso=(x:number,y:number,z:number)=>[410+(x-y)*1.14,177+(x+y)*.39-z]
  function line(points:number[][],stroke:string,width=1,fill=''){
    ctx.beginPath();points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)})
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()
  }
  for(let i=-240;i<=240;i+=24){
    line([iso(i,-240,-43),iso(i,240,-43)],ink(.075))
    line([iso(-240,i,-43),iso(240,i,-43)],ink(.075))
  }
  if(index%4===0){
    const wave=(x:number,y:number)=>64*Math.sin(x*.022+y*.006)*Math.exp(-y*y/19000)+28*Math.cos(y*.032-x*.009)
    for(let k=-14;k<14;k++){
      for(let j=-18;j<18;j++){
        const x=j*7.6,y=k*6.8,dx=7.6,dy=6.8
        const quad=[[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]].map(([a,b])=>iso(a,b,wave(a,b)))
        line(quad,ink(.54+(wave(x,y)+90)/580),1,'#102c3b')
      }
    }
  }else if(index%4===1){
    const points:number[][]=[]
    for(let y=0;y<12;y++)for(let x=0;x<18;x++){
      const u=(x-8.5)*15,v=(y-5.5)*15
      const height=93*Math.exp(-((u-35)**2+(v+6)**2)/1900)+26*Math.exp(-((u+52)**2+(v-18)**2)/1000)
      const p=iso(u,v,height-36);points.push(p)
      const i=points.length-1
      if(x)line([points[i-1],p],ink(.44))
      if(y)line([points[i-18],p],ink(.4))
      if(x&&y)line([points[i-19],p],ink(.22))
      ctx.fillStyle=height>52?'#f0baff':ink(.94);ctx.beginPath();ctx.arc(p[0],p[1],height>52?3.3:1.7,0,Math.PI*2);ctx.fill()
    }
  }else if(index%4===2){
    for(let j=0;j<5;j++){
      const z=-45+j*20
      line([iso(-85,-66,z),iso(85,-66,z),iso(85,66,z),iso(-85,66,z)],ink(.85),1.7,'#111d39')
      for(let k=-55;k<55;k+=15)line([iso(-60,k,z),iso(48,k,z)],ink(.45))
      line([iso(85,20,z),iso(115,20,z),iso(140,0,z)],ink(.68))
    }
  }else{
    const nodes=[[-103,-55],[-98,66],[0,0],[93,-61],[110,50],[20,100],[0,-105]]
    for(const [i,[x,y]] of nodes.entries()){
      if(i!==2)line([iso(0,0,0),iso(x,0,0),iso(x,y,0)],ink(.63),2)
      line([iso(x-15,y-15,0),iso(x+15,y-15,0),iso(x+15,y+15,0),iso(x-15,y+15,0)],ink(.85),2,'#123637')
      const p=iso(x,y,0);ctx.fillStyle='#d6ffff';ctx.fillRect(p[0]-2,p[1]-2,4,4)
    }
  }
  return canvas.toDataURL('image/png')
}
