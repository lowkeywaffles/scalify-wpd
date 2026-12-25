
(function(){
var d=document,r=d.documentElement;
const mt = d.querySelector('.motion-toggle'), full = r.classList.contains('mo');
mt.setAttribute('aria-pressed', String(full)); mt.setAttribute('aria-label', full ? 'Animations: on. Turn off' : 'Animations: off. Turn on');
mt.addEventListener('click', () => { try { localStorage.setItem('scalify-motion-v2', full ? 'off' : 'on'); } catch {} location.reload(); });
mt.hidden = false;
const playOrbit = d.querySelector('#play-orbit');
if (!full && playOrbit) {
  playOrbit.hidden = false;
  playOrbit.addEventListener('click', () => mt.click());
}
if(!('IntersectionObserver' in window))return;
var els=d.querySelectorAll('.sub,h2,.card,details,.contact p,.note');
els.forEach(function(e){var i=Array.prototype.indexOf.call(e.parentElement.children,e);e.setAttribute('data-reveal','');e.style.setProperty('--d',Math.min(i,6)*90+'ms');});
r.classList.add('js');
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;var t=x.target;t.classList.add('in');io.unobserve(t);setTimeout(function(){t.removeAttribute('data-reveal');t.classList.remove('in');t.style.removeProperty('--d');},1600);});},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
els.forEach(function(e){io.observe(e);});
var bar=d.querySelector('.progress'),hd=d.querySelector('header'),busy=false;
function upd(){var h=r.scrollHeight-innerHeight;bar.style.setProperty('--p',h>0?Math.min(scrollY/h,1):0);hd.classList.toggle('scrolled',scrollY>10);busy=false;}
addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(upd);}},{passive:true});upd();
var hero=d.querySelector('.hero'),g=d.querySelector('.glow');
if(hero&&g&&matchMedia('(pointer:fine)').matches){hero.addEventListener('pointermove',function(e){var b=hero.getBoundingClientRect();g.style.setProperty('--mx',(e.clientX-b.left)+'px');g.style.setProperty('--my',(e.clientY-b.top)+'px');});}
})();
