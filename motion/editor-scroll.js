
/* Video editor, scroll-driven (GSAP ScrollTrigger). Each scroll step performs one edit and flips in its caption. */
(function(){
if(!window.__ccScroll)return;
gsap.registerPlugin(ScrollTrigger);
var d=document,demo=d.querySelector('.cc');
var q=function(s){return demo.querySelector(s)},qa=function(s){return [].slice.call(demo.querySelectorAll(s))};
var win=q('.cc-win'),cur=q('.cc-cursor'),ghost=q('.cc-ghost'),ring=q('.cc-ring'),lanes=q('.cc-lanes'),head=q('.cc-head'),screen=q('.cc-screen'),word=q('.cc-screen em'),title=q('.cc-title'),expT=q('.cc-exp-t'),expU=q('.cc-exp u'),exp=q('.cc-exp');
var vl=q('[data-lane=v]'),tl=q('[data-lane=t]'),clips=qa('[data-lane=v] .cc-clip'),txt=q('.cc-txt'),thumbs=qa('.cc-bin div'),aud=q('.cc-aud'),play=q('.cc-play');
var caps=qa('.cc-caps li'),dots=qa('.cc-dots i'),words=['WEB','DESIGN','MEDIA'];
[10,24,16,28,12,30,18,26,14,22,30,12,20,28,16,24,10,26,18,30,14,22,28,16,12,24,20,30].forEach(function(h,i){var s=d.createElement('s');s.style.setProperty('--h',(h/30).toFixed(2));s.style.setProperty('--i',i);aud.appendChild(s)});
demo.classList.add('ccs');
// layout position inside the window (unaffected by 3D transforms)
function at(el,fx,fy){var x=0,y=0,e=el;while(e&&e!==win){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x+el.offsetWidth*fx,y+el.offsetHeight*fy]}
function lane(l,pct){var p=at(l,0,.5);return[p[0]+l.offsetWidth*pct/100,p[1]]}
var SRC=[null,thumbs[0],thumbs[1],thumbs[2],null,thumbs[3],null,null];
function dest(k){return k===0?[win.clientWidth-40,win.clientHeight-20]:k<=3?lane(vl,[16,47,77][k-1]):k===4?lane(vl,84):k===5?lane(tl,40):k===6?at(play,.5,.5):at(exp,.5,.5)}
gsap.set(cur,{x:dest(0)[0],y:dest(0)[1],opacity:1});
var shown=0,step=-1,anim=null;
function click(){ring.classList.remove('go');void ring.offsetWidth;ring.classList.add('go')}
function discrete(k){ // everything that switches on at a step
  clips.forEach(function(c,i){c.classList.toggle('in',k>i)});
  clips[2].style.width=k>=4?'22%':'30%';
  txt.classList.toggle('in',k>=5);title.classList.toggle('on',k>=5);
}
function scrubbed(k,sub){ // things that move continuously with the scroll
  head.style.left=(k<6?0:k===6?84*sub:84)+'%';
  lanes.classList.toggle('play',k===6&&sub>0&&sub<1);
  if(k<6){screen.className='cc-screen';word.textContent='WEB'}else{var sc=k===6?Math.min(2,Math.floor(sub*3)):2;screen.className='cc-screen s'+(sc+1);word.textContent=words[sc]}
  expU.style.width=(k===7?Math.min(100,sub*115):0)+'%';expT.textContent=k===7&&sub>.88?'Done ✓':'Export';
}
function captions(k){
  caps.forEach(function(li,i){var dd=i-(k-1);li.classList.toggle('on',dd===0);
    var wide=innerWidth>=1000,v=k===0?{rotationX:-80,y:40,z:-60,opacity:0}:dd===0?{rotationX:0,y:0,z:0,opacity:1}:dd<0?(wide?{rotationX:58,y:-34*Math.min(-dd,3),z:-110*Math.min(-dd,3),opacity:Math.max(0,.42+.14*dd)}:{rotationX:70,y:-18,z:-90,opacity:0}):{rotationX:-80,y:46,z:-60,opacity:0};
    gsap.to(li,Object.assign({duration:.65,ease:'power3.out',overwrite:'auto'},v))});
  dots.forEach(function(dt,i){dt.classList.toggle('on',i<k)});
}
function go(k,sub){
  scrubbed(k,sub);
  if(k===step)return;
  var prev=step;step=k;captions(k);
  if(anim){anim.kill();anim=null;ghost.className='cc-ghost'}
  var p=dest(k);
  if(k===prev+1&&SRC[k]){ // forward drag: pick from the bin, carry, drop
    var s=at(SRC[k],.5,.5);discrete(k-1);
    anim=gsap.timeline({onComplete:function(){anim=null}})
      .to(cur,{x:s[0],y:s[1],duration:.32,ease:'power2.inOut'}).call(function(){click();ghost.className='cc-ghost on cc-t'+Math.min(k-1,2)})
      .to(cur,{x:p[0],y:p[1],duration:.42,ease:'power2.inOut'}).call(function(){ghost.className='cc-ghost';discrete(k)});
  }else{
    discrete(k);
    anim=gsap.timeline({onComplete:function(){anim=null}}).to(cur,{x:p[0],y:p[1],duration:.4,ease:'power2.inOut'}).call(function(){if(k>prev&&k>=4)click()});
  }
}
var N=8;
ScrollTrigger.create({trigger:demo,start:'top top+='+(d.querySelector('header').offsetHeight+8),end:function(){return '+='+Math.round(innerHeight*3.2)},pin:true,anticipatePin:1,
  onUpdate:function(st){var p=st.progress*N,k=Math.min(N-1,Math.floor(p));go(k,Math.min(1,p-k))}});
// the window itself swings in 3D across the pinned scroll
gsap.timeline({scrollTrigger:{trigger:demo,start:'top bottom',end:function(){return '+='+Math.round(innerHeight*4.2)},scrub:1}})
  .fromTo(win,{rotationX:24,rotationY:-16,z:-120,transformOrigin:'50% 100%'},{rotationX:0,rotationY:0,z:0,ease:'power2.out',duration:.3})
  .to(win,{rotationY:7,rotationX:-3,ease:'none',duration:.55})
  .to(win,{rotationY:0,rotationX:0,ease:'power1.inOut',duration:.15});
go(0,0);
addEventListener('load',function(){ScrollTrigger.refresh()});
})();
