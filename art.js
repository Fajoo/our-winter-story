const $=s=>document.querySelector(s)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function paint(el,w,h){
 el.width=w;el.height=h
 const c=el.getContext('2d')
 return (x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height)}
}
function drawMail(){
 const back=paint($('#back'),80,50),front=paint($('#pocket'),80,50),lid=paint($('#lid'),80,50),seal=paint($('#seal'),80,50)
 const lining=paint($('#lining'),80,50)
 const ink='#39152a',edge='#8f4435',gold='#de9152'
 back(0,2,80,46,ink);back(2,0,76,50,ink)
 back(2,2,76,45,'#802340')
 back(2,2,76,1,'#ffb658')
 for(let x=2;x<78;x++){
   const d=Math.min(x,79-x),y=2+Math.floor(d*.67)
   front(x,y,1,48-y,'#c77345')
   front(x,y,1,45-y,'#ffd392')
   front(x,y,1,40-y,'#ffe9b8')
   const fold=47-Math.floor(d*.63)
   front(x,fold-3,1,3,'#da8855')
   front(x,fold-1,1,1,'#fff5cf')
   front(x,fold,1,46-fold,'#ffdea2')
   lid(x,2,1,y+3,edge);lid(x,2,1,y+1,gold)
   lid(x,2,1,y,'#fff5c8');lid(x,3,1,y-2,'#ffe4ab')
   lining(x,2,1,y+3,ink);lining(x,2,1,y+1,'#ffc471')
   lining(x,2,1,y,'#a33140');lining(x,2,1,y-2,'#761e3c')
   if(d>7)lining(x,y-2,1,1,'#e28c58')
   if(d>10)lining(x,3,1,y-6,'#922942')
   if(d>6)lid(x,y-3,1,1,'#eaa25a')
   if(d>10)lid(x,y-5,1,1,'#fff6d0')
 }
 lid(3,3,74,1,'#fff9d5')
 for(const [x,y] of [[17,6],[24,9],[32,6],[40,16],[47,9],[55,5],[62,7]]){
  lining(x-1,y,3,1,'#ffd174');lining(x,y-2,1,5,'#ffb65c')
  lining(x,y,1,1,'#fff2bb')
 }
 front(3,45,74,1,gold)
 for(const x of [6,72])for(const y of [20,32,38]){
   front(x,y,2,2,gold)
 }
 for(const [x,y] of [[24,9],[51,11],[61,7],[34,15],[15,39],[62,38],[27,35]]){
  const f=y>30?front:lid
  f(x,y-2,1,5,gold);f(x-2,y,5,1,gold);f(x,y,1,1,'#fffbd9')
 }
 const heart=['..###..###..','.#####.####.','############','############','############','.##########.','..########..','...######...','....####....','.....##.....']
 for(const k of [2,0])heart.forEach((s,y)=>[...s].forEach((v,x)=>{
   if(v==='#')seal(28+x*2-k,18+y*2-k,2+k*2,2+k*2,k?ink:y>6?'#a31942':y>4||x>9?'#d52442':'#fa4950')
 }))
 seal(32,22,6,2,'#fff2c0');seal(32,24,2,2,'#fff2c0');seal(44,20,4,2,'#ff9880')
 const gift=document.createElement('canvas'),box=paint(gift,18,18)
 $('#present').append(gift)
 box(2,7,14,10,'#9d1c40');box(2,8,12,7,'#eb3856');box(1,5,16,3,'#ff6471')
 for(let x of [4,10]){box(x,1,4,5,'#ffb74c');box(x+1,2,2,2,'#652341')}
 box(7,4,4,13,'#ffb441');box(7,4,2,11,'#ffed97')
 const flying=document.createElement('canvas')
 flying.width=flying.height=18;flying.style.width='54px'
 flying.getContext('2d').drawImage(gift,0,0)
 $('#gift').append(flying)
}
drawMail()
function postcard(){
 const alphabet={
  'С':[14,17,16,16,16,16,16,17,14],
  'Н':[17,17,17,17,31,17,17,17,17],
  'Г':[31,16,16,16,16,16,16,16,16],
  'о':[14,17,17,17,17,14],
  'в':[30,17,30,17,17,30],
  'ы':[17,17,29,21,21,29],
  'м':[17,27,21,21,17,17],
  'д':[14,10,10,10,10,31,17],
  '!':[4,4,4,4,4,4,0,4,4],
  ' ':[]
 }
 const node=$('#greeting'),text=node.textContent,title=document.createElement('canvas')
 const dot=paint(title,text.length*6-7,10)
 let offset=0
 for(let i=0;i<text.length;i++){
  const c=text[i]
  alphabet[c].forEach((bits,y)=>{
   const row=c===c.toUpperCase()?y:y+3
   for(let x=0;x<5;x++)if(bits&(16>>x))dot(offset+x,row,1,1,row<4?'#fff0b6':'#ffce79')
  })
  offset+=c===' '?4:6
 }
 node.setAttribute('aria-label',text)
 node.replaceChildren(title)
 const draw=paint($('#forest'),180,88)
 for(let i=0;i<58;i++){
  const x=i*67%180,y=i*i*41%84
  if((x>10&&x<170&&y>9&&y<33)||(x>37&&x<143&&y>9))continue
  draw(x,y,1,1,i%3?'#dda1ff77':'#fff0c8')
 }
 for(const x of [18,31,149,162]){
  const y=x===18||x===162?35:43
  draw(x-2,y,5,1,'#ffbd6d');draw(x,y-2,1,5,'#ffbd6d');draw(x,y,1,1,'#fff')
 }
 function pine(x,y,height,color,snow){
  draw(x-1,y,2,height,color)
  for(let k=0;k<4;k++){
   const start=y+Math.floor(height*k*.19)
   for(let j=0;j<height*.36;j++){
    const r=Math.floor(j*(.44+k*.1))
    draw(x-r,start+j,r*2+1,1,color)
    if(j%2===1&&j<height*.29)draw(x-r,start+j,2,1,snow)
   }
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
   const height=34-i*2+(i*17%9)
   pine(90+side*(89-i*6),88-height,height,'#41265e','#9663a3')
  }
  for(const [d,h] of [[85,48],[71,33],[62,21],[50,15],[38,12]]){
   pine(90+side*d,89-h,h,'#201535','#644886')
  }
 }
 for(let x=0;x<180;x++){
  const y=Math.floor(84-6*Math.abs(Math.cos(x*.018)))
  draw(x,y,1,10,'#271739');draw(x,y,1,1,'#745190')
 }
}
postcard()

