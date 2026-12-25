
(function(){
var s=document.getElementById('instagram'),ul=s.querySelector('.ig-grid');
fetch('/api/instagram').then(function(r){return r.ok?r.json():null}).then(function(d){
if(!d||!d.posts||!d.posts.length)return;
d.posts.forEach(function(p){
var li=document.createElement('li'),a=document.createElement('a'),img=document.createElement('img'),t=new Date(p.time);
var when=isNaN(t)?'':t.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+', ';
a.href=p.permalink;a.rel='noopener noreferrer';
img.src=p.image;img.loading='lazy';img.decoding='async';img.width=300;img.height=400;
img.alt=(p.type==='video'?'Video: ':'')+(p.caption.split('\n')[0].trim().slice(0,120)||'Instagram post')+' ('+when+'opens on Instagram)';
img.onerror=function(){li.remove();if(!ul.children.length)s.hidden=true;};
a.appendChild(img);li.appendChild(a);ul.appendChild(li);
});
s.hidden=false;
}).catch(function(){});
})();
