// The letter, drifting snow and northern lights share the same wind.
const winterWind={lift:0,px:-1000,py:-1000}
if(!reduce){
 window.addEventListener('pointermove',e=>{
  winterWind.px=e.clientX
  winterWind.py=e.clientY
 },{passive:true})
 document.addEventListener('pointerleave',()=>{winterWind.px=winterWind.py=-1000})
 window.addEventListener('pointerup',e=>{
  if(e.pointerType!=='mouse')winterWind.px=winterWind.py=-1000
 })
}
// Coordinates are fractions of the original village illustration.
function winterNight(){
 const canvas=$('#fx'),ctx=canvas.getContext('2d')
 const flakes=Array.from({length:210},()=>[Math.random(),Math.random(),Math.random()])
 const lamps=[[.103,.055],[.129,.034],[.24,.052],[.266,.057],[.291,.04],[.846,.104],[.87,.115],[.895,.108],[.066,.602],[.842,.62],[.143,.586],[.944,.606],[.257,.596],[.699,.72],[.944,.483],[.142,.465]]
 let last=0,start=null,w,h,H,bottom,unit,openedAt=null
 // Draw at the same coarse pixel scale as the mountains. Each vertical
 // strip follows a moving wave, with a much faster shimmer at its foot.
 const aurora=document.createElement('canvas'),sky=aurora.getContext('2d')
 aurora.width=320;aurora.height=130
 const beam=sky.createLinearGradient(0,-65,0,9)
 beam.addColorStop(0,'#7126ac00')
 beam.addColorStop(.58,'#9952ee91')
 beam.addColorStop(.92,'#51d4ddbf')
 beam.addColorStop(1,'#44e8ee00')
 const edge=sky.createLinearGradient(0,-26,0,6)
 edge.addColorStop(0,'#6437ad00')
 edge.addColorStop(.86,'#df57cda6')
 edge.addColorStop(1,'#af60ff00')
 function lights(t,p){
  if(p<.005)return
  sky.clearRect(0,0,320,130)
  const phase=t*.54+p*.85
  for(let i=0;i<320;i++){
   const x=i/320
   const squash=Math.sin(Math.PI*x)**2
   const height=91+13*Math.cos(x*7-phase)+10*Math.sin(x*11+phase)+5*Math.sin(x*23+phase)
   const shafts=.74+.11*Math.sin(i*.27+t)+.07*Math.sin(i*1.77-t*2)+.08*Math.sin(i*.84+t)
   sky.setTransform(1,0,0,1,i,Math.round(height))
   sky.globalAlpha=squash*shafts
   sky.fillStyle=beam
   sky.fillRect(0,-65,1,74)
   sky.translate(0,Math.round(11*Math.cos(x*11+phase)))
   sky.fillStyle=edge
   sky.fillRect(0,-26,1,32)
  }
  sky.resetTransform()
  ctx.imageSmoothingEnabled=false
  ctx.globalAlpha=.66*p
  ctx.drawImage(aurora,0,0,w,h*.53)
  ctx.globalAlpha=1
 }
 const dot=(x,y,n,color,opacity=1)=>{
  ctx.globalAlpha=Math.max(0,Math.min(1,opacity))
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),n,n)
 }
 function glow(x,y,r,alpha,color='#ff992c'){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color+'00')
  ctx.globalAlpha=alpha
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,n,alpha){
  for(let i=-2;i<=2;i++){
   dot(x+i*n,y,n,'#ffdf95',alpha*(1-.28*Math.abs(i)))
   dot(x,y+i*n,n,'#ffeeae',alpha*(1-.28*Math.abs(i)))
  }
 }
 function meteor(t){
  const cycle=Math.floor(t/7)
  const p=t%7-1
  if(p<0||p>1.5)return
  const side=cycle%2?1:-1
  for(let i=0;i<32;i++){
   const k=p-i*.014
   if(k<0)break
   const x=w*(.5+side*(.14+.24*k)),y=h*(.042+.15*k)
   dot(x,y,unit,'#ffe9b7',(1-i/32)*Math.sin(p*Math.PI/1.5))
   if(i===0)star(x,y,unit,Math.sin(p*Math.PI/1.5))
  }
 }
 function smoke(x,y,t){
  for(let i=0;i<14;i++){
   const u=(t/6+i/14)%1,r=Math.round((.003+.008*u)*w)
   const left=x*w-w*u*(.04+.013*Math.sin(t*1.35+u*7))
   const top=bottom+H*(y-u*.14)
   dot(left,top,r,'#c7afff',.2*Math.sin(u*Math.PI))
   dot(left+r*.55,top-r*.25,r,'#f7dfff',.1*Math.sin(u*Math.PI))
  }
 }
 function cats(t){
  const p=t%9/3
  if(p>1)return
  const s=Math.max(1,Math.round(w/560))
  const x=.217*w+Math.sin(7*p)*s*2,y=bottom+(.61-.09*p)*H
  ;[54,127,127,62,28,8].forEach((row,j)=>{
   for(let i=0;i<7;i++)if(row&(64>>i))dot(x+i*s,y+j*s,s,j<3?'#ff8b89':'#ff396e',Math.sin(p*Math.PI))
  })
 }
 function firework(x,y,t,radius,color){
  if(t<0||t>2.65)return
  const n=Math.max(1,unit-1)
  if(t<.68){
   for(let j=0;j<12;j++)dot(x,y+radius*((.68-t)*3+j*.046),n,'#ffd287',1-j/12)
   return
  }
  const u=(t-.68)/1.97
  glow(x,y,radius,Math.pow(1-u,7)*.4,color)
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   for(let j=0;j<6;j++){
    const v=Math.max(0,u-j*.018)
    const r=radius*(1-(1-v)**3)*(.64+.36*Math.cos(i*4.6)**2)
    const alpha=Math.min(1,1.35*(1-u)**1.1)*(1-j/6)
    dot(x+Math.sin(a)*r,y+Math.cos(a)*r+radius*.52*v*v,n+1,j===0?'#ffe9ad':color,alpha)
   }
  }
 }
 function frame(now){
  if(start===null)start=now
  if(!reduce)requestAnimationFrame(frame)
  if(now-last<32&&!reduce&&winterWind.lift===0)return
  last=now
  const t=(now-start)/1000,opened=document.body.classList.contains('opened')
  w=innerWidth;h=innerHeight;H=w<=h?w*992/1586:h;bottom=h-H
  unit=Math.max(2,Math.round(w/580))
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  lights(t,winterWind.lift)
  glow(.907*w,bottom+.754*H,.082*w,.22+.06*Math.sin(t*12)+.03*Math.cos(t*31))
  for(const [x,y] of lamps){
   const b=.5+.5*Math.sin(t*2.7+x*38+y*4)
   glow(x*w,(y>.3?bottom:0)+y*H,w*(.018+b*.018),.11+.28*b)
  }
  for(let i=0;i<25;i++){
   const intensity=Math.max(0,Math.cos(i*11+t*1.4))**6
   if(intensity>.03)star((.15+(i*31%71)*.01)*w,(.08+(i*47%37)*.01)*h,unit,intensity*.86)
  }
  meteor(t)
  if(opened||document.body.classList.contains('ready')){
   if(openedAt===null)openedAt=t
   const u=t-openedAt
   const r=Math.min(w*.12,h*.18)
   const portrait=w<h
   firework(w*.18,h*(portrait?.15:.26),u%5.4,r,'#ff649b')
   firework(w*.82,h*(portrait?.2:.34),(u+4.62)%5.4,r*.9,'#ffc251')
   firework(w*.76,h*(portrait?.11:.18),(u+2.35)%5.4,r*.75,'#bf84ff')
   firework(w*.24,h*(portrait?.22:.38),(u+1.85)%5.4,r*.7,'#ffbe64')
  }else openedAt=null
  ctx.globalCompositeOperation='source-over'
  smoke(.116,.342,t);smoke(.906,.363,t+1.5)
  cats(t)
  for(const [x,y,r] of flakes){
   const size=r>.94?unit+1:r>.62?unit:1
   let xx=w*x+Math.sin(t*.6+r*20)*12+Math.sin(t*1.3+x*5)*r*7
   let yy=h*((y+t*.048*(r+.3))%1)
   const dx=xx-winterWind.px,dy=yy-winterWind.py
   const force=Math.max(0,1-Math.hypot(dx,dy)/128)**2
   const gust=winterWind.lift*r
   xx+=dx*force*2+Math.sin(yy*.009+t*1.6)*gust*48
   yy+=dy*force*2-gust*h*.18
   dot(xx,yy,size,force>.1||gust>.42?'#ffe5ac':'#dee7ff',.23+.46*r+.14*Math.sin(t*2+x*15))
  }
  ctx.globalAlpha=1
 }
 requestAnimationFrame(frame)
 if(reduce)window.addEventListener('resize',()=>frame(performance.now()))
}
winterNight()
