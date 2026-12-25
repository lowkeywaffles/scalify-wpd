
(function(){
document.getElementById('yr').textContent = new Date().getFullYear();
var d = document;
if (!d.documentElement.classList.contains('mo') || !('IntersectionObserver' in window)) return;
d.documentElement.classList.add('js3d');
var grid = d.querySelector('.grid'), cards = [].slice.call(grid.querySelectorAll('.pcard')), big = matchMedia('(min-width:760px) and (min-height:500px)');
big.addEventListener('change', function(){ location.reload(); });
if (big.matches) {
  grid.classList.add('stack');
  cards.forEach(function(c, i){ c.classList.remove('reveal'); c.style.setProperty('--i', i); });
  var busy = false;
  var stack = function(){ busy = false;
    for (var i = 0; i < cards.length - 1; i++) {
      var top = parseFloat(getComputedStyle(cards[i]).top), p = Math.max(0, Math.min(1, 1 - (cards[i + 1].getBoundingClientRect().top - top) / (innerHeight * .75)));
      cards[i].style.scale = (1 - p * .08).toFixed(4); cards[i].style.filter = p > .001 ? 'brightness(' + (1 - p * .35).toFixed(3) + ')' : '';
    } };
  addEventListener('scroll', function(){ if (!busy) { busy = true; requestAnimationFrame(stack); } }, { passive: true }); stack();
}
var io = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .12 });
d.querySelectorAll('.reveal').forEach(function(e){ io.observe(e); });
// cards lean toward the pointer (mouse only)
if (matchMedia('(pointer:fine)').matches) d.querySelectorAll('.pcard').forEach(function(c){
  c.addEventListener('pointermove', function(e){ var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    c.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-6px)'; });
  c.addEventListener('pointerleave', function(){ c.style.transform = ''; });
});
})();
