
(function(){
var demo=document.querySelector(".cd");
var q=function(s,r){return(r||demo).querySelector(s)},qa=function(s,r){return Array.prototype.slice.call((r||demo).querySelectorAll(s))};
var win=q('.cd-win'),codeEl=q('.cd-code'),cur=q('.cd-cursor'),ring=q('.cd-ring'),runBtn=q('.cd-run'),btn=q('.cd-pause'),wait=q('.cd-wait'),terms=qa('.cd-term div');
var L=[["// scalify.config.js",0],["const studio = \"SCALIFY WPD\";","brand"],["",0],["const services = [",0],["  \"Web design\",",0],["  \"Web development\",",0],["  \"Social media\",",0],["  \"Media production\",",0],["];",0],["",0],["const site = build({ mobileFirst: true });",0],["",0],["site.hero(\"We design and build the web.\");","hero"],["site.cards(services);","cards"],["site.button(\"Start a project\");","btn"],["",0],["await site.deploy();  // live in seconds",0]];
var userPaused=false,visible=true,once=document.documentElement.classList.contains('rm');
function sleep(ms){return new Promise(function(r){var t=0,i=setInterval(function(){if(!userPaused&&visible){t+=20;if(t>=ms){clearInterval(i);r()}}},20)})}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function hl(line){return esc(line).replace(/(\/\/.*$)|("[^"]*"?)|\b(const|await|true|false)\b|\b([a-zA-Z_]\w*)(?=\()/g,function(m,c,s,k,f){return c?'<i class="c">'+m+'</i>':s?'<i class="s">'+m+'</i>':k?'<i class="k">'+m+'</i>':'<i class="f">'+m+'</i>'})}
function render(text,caret){var ls=text.split('\n');codeEl.innerHTML=ls.map(function(l,i){return'<span class="l">'+hl(l)+(caret&&i===ls.length-1?'<b class="cd-caret"></b>':'')+'</span>'}).join('')}
function show(s){qa('[data-s="'+s+'"]').forEach(function(e){e.classList.add('in')});wait.style.opacity=0}
function reset(){qa('.in',win).forEach(function(e){e.classList.remove('in')});wait.style.opacity=1;runBtn.className='cd-run';runBtn.textContent='▶ Run';cur.style.opacity=0;render('',true)}
function pt(el){var w=win.getBoundingClientRect(),r=el.getBoundingClientRect();return[r.left-w.left+r.width*.5,r.top-w.top+r.height*.5]}
function move(p,ms){cur.style.transition='transform '+ms+'ms cubic-bezier(.5,0,.2,1)';cur.style.transform='translate('+p[0]+'px,'+p[1]+'px)';return sleep(ms)}
function click(){ring.classList.remove('go');void ring.offsetWidth;ring.classList.add('go');return sleep(220)}
function finalState(){render(L.map(function(l){return l[0]}).join('\n'),false);['brand','hero','cards','btn','live'].forEach(show);terms.forEach(function(t){t.classList.add('in')})}
async function run(){
reset();await sleep(700);var out='';
for(var i=0;i<L.length;i++){var line=L[i][0];
for(var c=0;c<line.length;c++){out+=line[c];render(out,true);await sleep(24+Math.random()*30)}
if(i<L.length-1)out+='\n';render(out,true);if(L[i][1])show(L[i][1]);await sleep(line?260:120)}
await sleep(500);
cur.style.transition='none';cur.style.transform='translate('+(win.clientWidth*.6)+'px,'+(win.clientHeight*.55)+'px)';cur.style.opacity=1;
await move(pt(runBtn),800);await click();runBtn.className='cd-run busy';runBtn.textContent='Running…';
for(var t=0;t<terms.length;t++){terms[t].classList.add('in');await sleep(t===1?900:450)}
runBtn.className='cd-run';runBtn.textContent='✓ Done';show('live');cur.style.opacity=0;await sleep(3500)}
async function loop(){do{await run()}while(!once)}
btn.addEventListener('click',function(){userPaused=!userPaused;btn.setAttribute('aria-pressed',userPaused);btn.textContent=userPaused?'Play animation':'Pause animation'});
if('IntersectionObserver' in window){new IntersectionObserver(function(e){visible=e[0].isIntersecting},{threshold:.2}).observe(win)}
loop();
})();
