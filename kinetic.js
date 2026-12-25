(() => {
  const root=document.documentElement
  if(!root.matches('.mo,.rm')){
    let choice
    try{choice=localStorage.getItem('scalify-motion-v2')}catch{}
    root.classList.add(choice==='on'||(choice!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)?'mo':'rm')
  }
  const active=root.classList.contains('mo')
  const tau=2*Math.PI
  const scenes=[]
  let px=0,py=0,clock=0,raf=0,prev=0
  const clamp=n=>Math.max(0,Math.min(1,n))
  for(const el of document.querySelectorAll('.showcase,.stage,.intro,main>h1')){
    const stage=el.matches('.stage')
    const host=el.matches('h1')?el.parentElement:el
    host.classList.add('mesh-host')
    const canvas=document.createElement('canvas')
    canvas.className='mesh-art'
    canvas.setAttribute('aria-hidden','true')
    host.prepend(canvas)
    const ctx=canvas.getContext('2d')
    if(!ctx)continue
    let size=0
    function draw(){
      const box=canvas.getBoundingClientRect()
      if(!box.width||box.bottom<0||box.top>innerHeight)return
      const n=Math.min(1350,Math.round(box.width*Math.min(devicePixelRatio,1.6)))
      if(n!==size){canvas.width=canvas.height=size=n}
      ctx.setTransform(size/2,0,0,size/2,size/2,size/2)
      ctx.clearRect(-1,-1,2,2)
      const page=stage?host.closest('.orbit'):host
      const b=page.getBoundingClientRect()
      const progress=active?(stage?clamp(-b.top/Math.max(1,b.height-innerHeight)):clamp((innerHeight-b.top)/(innerHeight+b.height))):0
      const a=clock*.00028+progress*(stage?tau:3)+px*.24
      const tilt=.72+.38*Math.sin(a)+py*.22
      const ct=Math.cos(tilt),st=Math.sin(tilt)
      const bands=innerWidth<680?42:76
      ctx.lineWidth=2.4/size
      for(let i=0;i<bands;i++){
        const u=i*tau/bands, v=u*3+a*2
        const r=.64+.07*Math.cos(v), z0=.19*Math.sin(v)
        const cu=Math.cos(u+a*.46),su=Math.sin(u+a*.46)
        const light=(1+Math.cos(u*2-a*3))/2
        ctx.strokeStyle=i%9===0?'rgba(244,243,238,.75)':'rgba(198,255,61,'+(.14+.76*light)+')'
        ctx.beginPath()
        for(let j=0;j<=36;j++){
          const w=j*tau/36
          const radius=r+.19*Math.cos(w)
          const x=radius*cu,y=radius*su,z=z0+.23*Math.sin(w)
          const k=3.8/(4-y*st-z*ct)
          ctx.lineTo(k*x,k*(y*ct-z*st))
        }
        ctx.closePath();ctx.stroke()
        if(i%9===0){ctx.fillStyle='#c6ff3d';ctx.beginPath();ctx.arc(r*cu,(r*su*ct-z0*st),.009,0,tau);ctx.fill()}
      }
    }
    scenes.push({canvas,draw,visible:true})
  }
  function tick(t){
    raf=0
    if(document.hidden||!active||!scenes.some(s=>s.visible))return
    if(t-prev>=32){clock+=Math.min(50,t-prev);prev=t;for(const s of scenes)if(s.visible)s.draw()}
    raf=requestAnimationFrame(tick)
  }
  function start(){if(!raf&&active&&!document.hidden)raf=requestAnimationFrame(tick)}
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        const s=scenes.find(s=>s.canvas===e.target)
        s.visible=e.isIntersecting
        if(s.visible)s.draw()
      }
      start()
    })
    scenes.forEach(s=>observer.observe(s.canvas))
  }
  scenes.forEach(s=>s.draw())
  addEventListener('resize',()=>scenes.forEach(s=>s.draw()),{passive:true})
  if(!active)return
  addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true})
  document.addEventListener('visibilitychange',start)
  start()
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(!e.isIntersecting)return
      io.unobserve(e.target)
      e.target.animate?.([{transform:'perspective(960px) translateY(42px) rotateX(-16deg)',opacity:.18},{transform:'perspective(960px) translateY(0) rotateX(0)',opacity:1}],{duration:780,easing:'cubic-bezier(.2,.75,.2,1)'})
    }))
    document.querySelectorAll('main>section:not([id]):not(.intro),.service-links a,.pcard img,main>img').forEach(el=>io.observe(el))
  }
})()