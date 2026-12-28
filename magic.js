// The seal scatters gold dust. On release the same sparks bloom into a heart.
;(() => {
  const noop = () => {}
  if (reduce) {
    window.letterMagic = {trail: noop, reveal: noop, reset: noop}
    return
  }

  const layer = document.createElement('canvas')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:7;image-rendering:pixelated'
  const ctx = layer.getContext('2d')
  const card = document.querySelector('article')
  const dust = []
  let raf = 0, last = null, burst = null
  const clamp = t => Math.max(0, Math.min(1, t))
  const random = Math.random
  const gold = '#ffbf52', cream = '#fff8c6', rose = '#ff617d'

  // Cache the little pools of light instead of creating gradients per spark.
  function softLight(color) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 64
    const c = tile.getContext('2d')
    const g = c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0, color)
    g.addColorStop(.33, color + '64')
    g.addColorStop(1, color + '00')
    c.fillStyle = g
    c.fillRect(0,0,64,64)
    return tile
  }
  const amberGlow = softLight('#ff9c34'), pinkGlow = softLight('#ff345d')
  function glow(x,y,r,alpha,tile = amberGlow) {
    ctx.globalAlpha = clamp(alpha)
    ctx.drawImage(tile, x-r, y-r, 2*r, 2*r)
  }
  function spark(x,y,s,color,alpha,star) {
    if (alpha < .02) return
    s = Math.max(1,Math.round(s))
    if (star) glow(x,y,s*7,alpha*.67,color === rose ? pinkGlow : amberGlow)
    x = Math.round(x-s/2)
    y = Math.round(y-s/2)
    ctx.fillStyle = color
    ctx.globalAlpha = clamp(alpha)
    if (star) {
      ctx.fillRect(x-s,y,3*s,s)
      ctx.fillRect(x,y-2*s,s,5*s)
      ctx.fillStyle = cream
    }
    ctx.fillRect(x,y,s,s)
  }

  // A stair-stepped half silhouette mirrored about the vertical axis.
  const outline = []
  const corners = [[0,4],[1,4],[1,3],[2,3],[2,2],[3,2],[3,1],[5,1],[5,0],
    [10,0],[10,1],[12,1],[12,2],[13,2],[13,3],[14,3],[14,5],[15,5],[15,10],
    [14,10],[14,12],[13,12],[13,13],[12,13],[12,14],[11,14],[11,15],
    [10,15],[10,16],[9,16],[9,17],[8,17],[8,18],[7,18],[7,19],[6,19],
    [6,20],[5,20],[5,21],[4,21],[4,22],[3,22],[3,23],[2,23],[2,24],[1,24],[1,25],[0,25]]
  for (let i=1;i<corners.length;i++) {
    const [a,b] = corners[i-1], [c,d] = corners[i]
    const n = 2*Math.hypot(c-a,d-b)
    for (let j=0;j<n;j++) {
      outline.push({x:(a+(c-a)*j/n)/15, y:(b+(d-b)*j/n)/25, seed:random()})
    }
  }

  function drawHeart(t,w,h) {
    const ox = burst.x, oy = burst.y
    // On a phone the postcard spans nearly the full width. Let the heart
    // drift above it instead of hiding most of the outline behind the photo.
    const gap = (h-card.offsetHeight)/2
    const portrait = w<=h && gap>90
    const radius = portrait ? Math.min(gap*.42,w*.22) : Math.min(w*.46,h*.76,800)
    const height = portrait ? radius*1.6 : Math.min(h*.89,1240)
    const cy = portrait ? gap*.5 : h*.5
    const size = Math.max(2,Math.min(5,radius*.008))
    if (t < .45) {
      const fade = (1-t/.45)**2
      glow(ox,oy,radius*(.5+t),fade)
      glow(ox,oy,radius*.24,fade,softWhite)
      for (let j=0;j<40;j++) {
        const theta = j*Math.PI/20
        const r = radius*(1-(1-t/.45)**2)*.34
        spark(ox+r*Math.cos(theta),oy+r*Math.sin(theta),size,cream,fade,j%4===0)
      }
    }

    for (let i=0;i<outline.length;i++) {
      const {x,y,seed} = outline[i]
      const age = t-.065*seed
      if (age<0) continue
      const fall = Math.max(0, age-.72-seed*.44)
      const alpha = clamp(1-fall/(.64+seed*.91))
      if (alpha===0) continue
      const pulse = .5+.5*Math.sin(13*age+seed*37)
      const color = i%4===0 ? cream : i%2===0 ? gold : rose
      const dy = (y-.5)*height+cy-oy + height*.23*fall**2
      for (let j=age<.6 ? 4 : 0;j>=0;j--) {
        const u = 1-(1-clamp((age-j*.021)/.55))**3
        const px = ox+(w/2-ox)*u
        const dx = radius*(x*u + fall*(seed-.39)*.17)
        const py = oy+dy*u
        const a = alpha*(.66+.34*pulse)*(1-j*.21)
        const star = j===0 && i%5===0 && pulse>.43
        const s = j ? size*.46 : size*(.55+.6*pulse)*Math.sqrt(alpha)
        for (const sign of [-1,1]) {
          const sx = px+sign*dx
          if (!j && age<1.12 && i%3===0) glow(sx,py,size*8,.35*alpha,pinkGlow)
          spark(sx,py,s,j ? gold : color,a,star)
        }
      }
    }
  }
  const softWhite = softLight(cream)

  function frame(now) {
    const w=innerWidth, h=innerHeight
    if (w!==layer.width || h!==layer.height) {
      layer.width = w
      layer.height = h
    }
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    // Let the card emerge in front of both the dust and the shower.
    if (burst && now-burst.start>330 && card) {
      const box = card.getBoundingClientRect()
      ctx.beginPath()
      ctx.rect(0,0,w,h)
      ctx.rect(box.left-4,box.top-4,box.width+8,box.height+8)
      ctx.clip('evenodd')
    }
    for (let i=dust.length-1;i>=0;i--) {
      const p=dust[i], age=Math.max(0,now-p.start)/p.life
      if (age>=1) {dust.splice(i,1);continue}
      const x=p.x+p.vx*age, y=p.y+p.vy*age+65*age*age
      spark(x,y,p.size*(1-age*.5),p.color,(1-age)*(.8+.2*Math.cos(age*18)),p.star)
    }
    if (burst) {
      const age = Math.max(0,now-burst.start)/1000
      if (age<2.72) drawHeart(age,w,h)
      else burst=null
    }
    ctx.restore()
    if (burst || dust.length) raf=requestAnimationFrame(frame)
    else reset()
  }
  function run() {
    if (raf) return
    document.body.append(layer)
    raf=requestAnimationFrame(frame)
  }
  function reset() {
    cancelAnimationFrame(raf)
    raf=0
    last=burst=null
    dust.length=0
    layer.remove()
  }
  function trail(x,y,progress) {
    if (burst || progress<=.005) return
    const start=performance.now()
    const prev=last || {x,y,start:0}
    const dist=Math.hypot(x-prev.x,y-prev.y)
    if (dist<2 && start-prev.start<28) return
    const count=Math.min(12,1+Math.ceil(dist/5))
    const spread=36+clamp(progress)*68
    for (let i=0;i<count && dust.length<130;i++) {
      const u=i/count
      dust.push({
        x:x+(prev.x-x)*u, y:y+(prev.y-y)*u,
        vx:(random()-.5)*spread*2, vy:-random()*45,
        size:2+random()*2, start, life:420+random()*490,
        color:random()>.4 ? gold : cream, star:random()<.24
      })
    }
    last={x,y,start}
    run()
  }
  function reveal(x,y) {
    burst={x,y,start:performance.now()}
    run()
  }
  window.letterMagic={trail,reveal,reset}
})()
