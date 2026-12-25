
(function(){
if(window.__ccScroll)return; /* the scroll-driven version below takes over */
var demo=document.querySelector(".cc");
var q=function(s,r){return(r||demo).querySelector(s)},qa=function(s,r){return Array.prototype.slice.call((r||demo).querySelectorAll(s))};
var win=q('.cc-win'),cur=q('.cc-cursor'),ghost=q('.cc-ghost'),ring=q('.cc-ring'),lanes=q('.cc-lanes'),head=q('.cc-head'),screen=q('.cc-screen'),word=q('.cc-screen em'),title=q('.cc-title'),btn=q('.cc-pause'),expT=q('.cc-exp-t'),expU=q('.cc-exp u');
var vl=q('[data-lane=v]'),tl=q('[data-lane=t]'),clips=qa('.cc-clip:not(.cc-txt):not(.cc-aud)',vl),txt=q('.cc-txt'),thumbs=qa('.cc-bin div'),aud=q('.cc-aud'),play=q('.cc-play');
var words=['WEB','DESIGN','MEDIA'],hs=[10,24,16,28,12,30,18,26,14,22,30,12,20,28,16,24,10,26,18,30,14,22,28,16,12,24,20,30];
hs.forEach(function(h,i){var s=document.createElement('s');s.style.setProperty('--h',(h/30).toFixed(2));s.style.setProperty('--i',i);aud.appendChild(s)});
var userPaused=false,visible=true,once=document.documentElement.classList.contains('rm');
function sleep(ms){return new Promise(function(r){var t=0,i=setInterval(function(){if(!userPaused&&visible){t+=40;if(t>=ms){clearInterval(i);r()}}},40)})}
function pt(el,fx,fy){var w=win.getBoundingClientRect(),r=el.getBoundingClientRect();return[r.left-w.left+r.width*fx,r.top-w.top+r.height*fy]}
function lanePt(l,p){return pt(l,p/100,.5)}
function move(p,ms){cur.style.transition='transform '+ms+'ms cubic-bezier(.5,0,.2,1)';cur.style.transform='translate('+p[0]+'px,'+p[1]+'px)';return sleep(ms)}
function click(){ring.classList.remove('go');void ring.offsetWidth;ring.classList.add('go');return sleep(220)}
function grab(i){ghost.className='cc-ghost on cc-t'+i}
function drop(){ghost.className='cc-ghost'}
function scene(i){screen.className='cc-screen s'+(i+1);word.textContent=words[i]}
function reset(){clips.forEach(function(c){c.classList.remove('in')});clips[2].style.width='30%';txt.classList.remove('in');title.classList.remove('on');head.style.transition='none';head.style.left='0';lanes.classList.remove('play');screen.className='cc-screen';word.textContent='WEB';expT.textContent='Export';expU.style.transition='none';expU.style.width='0';drop()}
function finalState(){clips.forEach(function(c){c.classList.add('in')});clips[2].style.width='22%';txt.classList.add('in');title.classList.add('on');head.style.left='45%';scene(1);cur.style.display='none'}
async function run(){
reset();cur.style.transition='none';cur.style.transform='translate('+(win.clientWidth-40)+'px,'+(win.clientHeight-20)+'px)';await sleep(500);
var dest=[16,47,77];
for(var i=0;i<3;i++){await move(pt(thumbs[i],.5,.5),700);await click();grab(i);await move(lanePt(vl,dest[i]),800);drop();clips[i].classList.add('in');await sleep(300)}
await move(lanePt(vl,92),600);await click();clips[2].style.width='22%';await move(lanePt(vl,84),500);await sleep(300);
await move(pt(thumbs[3],.5,.5),700);await click();await move(lanePt(tl,40),800);txt.classList.add('in');title.classList.add('on');await sleep(400);
await move(pt(play,.5,.5),600);await click();lanes.classList.add('play');
var stops=[32,62,84],from=0,w=lanes.clientWidth;
for(var k=0;k<3;k++){scene(k);var ms=1100;head.style.transition='left '+ms+'ms linear';head.style.left=stops[k]+'%';await sleep(ms);from=stops[k]}
lanes.classList.remove('play');await sleep(300);
await move(pt(q('.cc-exp'),.5,.5),800);await click();expU.style.transition='width 1.4s linear';expU.style.width='100%';await sleep(1500);expT.textContent='Done \u2713';await sleep(1600)}
async function loop(){do{await run()}while(!once)}
btn.addEventListener('click',function(){userPaused=!userPaused;btn.setAttribute('aria-pressed',userPaused);btn.textContent=userPaused?'Play animation':'Pause animation'});
if('IntersectionObserver' in window){new IntersectionObserver(function(e){visible=e[0].isIntersecting},{threshold:.2}).observe(win)}
loop();
})();
