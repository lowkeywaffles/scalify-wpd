
// Motion: the choice made with the homepage's Animations button wins; otherwise follow the OS "reduce motion" setting.
let motion = null;
try { motion = localStorage.getItem('scalify-motion-v2'); } catch {}
document.documentElement.classList.add(motion === 'on' || (motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'mo' : 'rm');
