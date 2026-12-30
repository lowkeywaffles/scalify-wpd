const stamp = document.querySelector('#stamp')
let full = false
stamp.onclick = () => {
  full = !full
  stamp.querySelector('img').src = full ? '/products/img/degmo-full.svg' : '/products/img/degmo.svg'
  stamp.querySelector('span').textContent = full ? 'Reset sample' : 'Add the last stamp +'
  document.querySelector('#status').textContent = full ? '8 of 8 · Free coffee unlocked in this demo!' : 'Sample card · 7 of 8 stamps'
}
