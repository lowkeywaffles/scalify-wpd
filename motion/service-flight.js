
/* 3D scroll motion: one rAF loop, transforms only, smoothed scroll. Off for reduced motion. */
(function(){
var d=document,r=d.documentElement;
if(!r.classList.contains('mo')||!('requestAnimationFrame' in window))return;
r.classList.add('m3d');
var hero=d.querySelector('.hero'),hw=d.querySelector('.hero .wrap'),ho=d.querySelector('.hero-orbit .hero-mark');
var orbit=d.querySelector('.orbit'),ring=d.querySelector('.ring'),panels=[].slice.call(d.querySelectorAll('.panel')),meta=d.querySelector('.orbit-meta'),on=meta&&meta.querySelector('.on');
var cubes=[].slice.call(d.querySelectorAll('.cube'));
var tilts=[].slice.call(d.querySelectorAll('#services .card,.steps .card,.product,.cd-win,#legal details'+(window.__ccScroll?'':',.cc-win')));
tilts.forEach(function(e){e.removeAttribute('data-reveal');e.classList.add('tilt');e.parentElement.style.perspective='1200px'});
// 3D icons: the flat icon becomes the front face of an extruded glossy tile
var icos=[].slice.call(d.querySelectorAll('#services .ico'));
icos.forEach(function(ic){var face=d.createElement('span');face.className='face';face.appendChild(ic.querySelector('svg'));
  for(var k=8;k>0;k--){var l=d.createElement('i');l.style.setProperty('--k',k);ic.appendChild(l)}ic.appendChild(face);ic.classList.add('ico3d');ic.hx=ic.hy=0;
  if(matchMedia('(pointer:fine)').matches){var card=ic.closest('.card');
    card.addEventListener('pointermove',function(e){var b=card.getBoundingClientRect();ic.hx=((e.clientX-b.left)/b.width-.5)*50;ic.hy=-((e.clientY-b.top)/b.height-.5)*40;kick()});
    card.addEventListener('pointerleave',function(){ic.hx=ic.hy=0;kick()})}});
var N=panels.length,cur=scrollY,tgt=scrollY,vh=innerHeight,vw=innerWidth,raf=0,last=-1;
function size(){vh=innerHeight;vw=innerWidth;var pw=Math.min(300,vw*.62),ph=pw*.7;r.style.setProperty('--pw',pw+'px');r.style.setProperty('--ph',ph+'px')}
size();addEventListener('resize',function(){size();kick()},{passive:true});
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function frame(){
  raf=0;tgt=scrollY;cur+=(tgt-cur)*.14;if(Math.abs(tgt-cur)<.4)cur=tgt;var y=cur;
  // hero: content recedes into the screen, mark spins in 3D
  if(hero){var hp=clamp(y/(hero.offsetHeight||1),0,1);hw.style.transform='perspective(1100px) translate3d(0,'+(hp*60)+'px,'+(-hp*260)+'px) rotateX('+(hp*16)+'deg)';hw.style.opacity=1-hp*1.1;
    if(ho)ho.parentElement.style.transform='rotateY('+(y*.25)+'deg) rotateX('+(hp*30)+'deg)';}
  // fly-through: the six panels wait in a zig-zag line deep in the scene; scrolling moves you forward past each one
  if(orbit){var top=orbit.getBoundingClientRect().top+scrollY,h=orbit.offsetHeight-vh,op=clamp((y-top)/(h||1),0,1),D=900,X=Math.min(320,vw*.24),cam=op*(N-1)*D,front=Math.min(N-1,Math.floor(op*(N-1)+.4));
    ring.style.transform='rotateX('+(-6+Math.sin(op*Math.PI*2)*3).toFixed(2)+'deg)';
    panels.forEach(function(pn,i){var z=cam-i*D,side=i%2?1:-1,k=z<0?Math.min(-z/D,1.6):Math.max(0,z-D*.2)/150,
      o=z<0?clamp(1+z/(2.6*D),0,1):clamp(1-(z-D*.3)/200,0,1);
      pn.style.transform='translate3d('+(side*X*k).toFixed(1)+'px,'+(z<0?-z*.05:0).toFixed(1)+'px,'+z.toFixed(1)+'px) rotateY('+(side*-26*Math.min(k,1)).toFixed(2)+'deg) rotateZ('+(side*z/D*4).toFixed(2)+'deg)';
      pn.style.opacity=o.toFixed(3);pn.style.visibility=o<.01?'hidden':'visible';
      pn.style.filter=i===front?'none':'brightness('+(.55+.4*clamp(1+z/(2*D),0,1)).toFixed(2)+') blur('+Math.min(4,Math.abs(z)/D*2.2).toFixed(1)+'px)'});
    meta.style.setProperty('--op',op);if(on&&front!==last){on.textContent=('0'+(front+1)).slice(-2);last=front}}
  // floating wireframe cubes
  cubes.forEach(function(c,i){var sp=[.12,.2,.08][i],x=[.06,.9,.82][i],y0=[.3,.62,.16][i];
    c.style.transform='translate3d('+(x*vw-40)+'px,'+(y0*vh+Math.sin(y*sp*.01+i*2)*vh*.18)+'px,0) rotateX('+(y*.18+i*40)+'deg) rotateY('+(y*.24+i*70)+'deg)';});
  // cards tip up from the floor as they enter the viewport
  tilts.forEach(function(e){var b=e.getBoundingClientRect();if(b.bottom<-50||b.top>vh+50)return;var v=clamp((vh-b.top)/(vh*.55),0,1);
    e.style.rotate='x '+((1-v)*28).toFixed(2)+'deg';e.style.translate='0 '+((1-v)*40).toFixed(1)+'px';e.style.opacity=(.25+v*.75).toFixed(3)});
  // 3D icons rise out of the card and turn to face you as they scroll in, then lean with the pointer
  icos.forEach(function(ic,i){var b=ic.getBoundingClientRect();if(b.bottom<-80||b.top>vh+80)return;var e=1-clamp((vh-b.top)/(vh*.6),0,1),sw=b.top/vh-.5;
    ic.style.transform='perspective(520px) translateZ('+((1-e)*14).toFixed(1)+'px) rotateX('+(16+e*64+sw*14+ic.hy).toFixed(2)+'deg) rotateY('+(-24-e*70-sw*10+ic.hx+(i%3-1)*8).toFixed(2)+'deg) rotateZ('+(e*-18).toFixed(2)+'deg)'});
  if(cur!==tgt)kick();
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('scroll',kick,{passive:true});kick();
// pointer tilt on the product card (desktop only)
var pr=d.querySelector('.product');
if(pr&&matchMedia('(pointer:fine)').matches){pr.addEventListener('pointermove',function(e){var b=pr.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;pr.style.transform='perspective(900px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg)'});pr.addEventListener('pointerleave',function(){pr.style.transform=''})}
})();
