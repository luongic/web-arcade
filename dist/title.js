// Motion for the Web Arcade logo: letters drop in, a wave of light passes now and then,
// and a letter hops and changes colour under the pointer.
(()=>{
  const title=$('h1'),logo=$('.logo'),still=matchMedia('(prefers-reduced-motion: reduce)');
  const WIDTH=255,EM=43;
  // Make each square of the font a whole number of screen pixels, starting on a whole pixel.
  function fit(){
    const room=title.clientWidth;
    if(!room)return;
    const dots=window.devicePixelRatio||1;
    let size=Math.max(1,Math.round(room*dots/WIDTH));
    while(size>1&&size*WIDTH/dots>innerWidth-8)size--;
    // On a narrow, coarser screen that would shrink the logo too much, so fill the width instead.
    if(size*WIDTH/dots<room*.85)size=room*dots/WIDTH;
    logo.style.fontSize=size*EM/dots+'px';logo.style.translate='none';
    const x=logo.getBoundingClientRect().left*dots;
    logo.style.translate=(Math.round(x)-x)/dots+'px'
  }
  new ResizeObserver(fit).observe(title);
  window.addEventListener('resize',fit);fit();
  let clear;
  function play(name,time){
    if(still.matches||document.hidden||!title.clientWidth)return;
    clearTimeout(clear);logo.classList.remove('enter','wave');void logo.offsetWidth;
    logo.classList.add(name);clear=setTimeout(()=>logo.classList.remove(name),time)
  }
  // Stay hidden until the font is ready, so the letters never flash before dropping in.
  logo.style.visibility='hidden';
  const show=()=>{logo.style.visibility='';play('enter',2100)};
  document.fonts.load('1em Arcade').then(show,show);
  // Each wave also gives recoloured letters their own colours back.
  setInterval(()=>{
    if(modal.open)return;
    logo.querySelectorAll('.mint,.pink').forEach(b=>b.classList.remove('mint','pink'));play('wave',1200)
  },8000);
  const colours=['mint','pink',''];
  logo.querySelectorAll('i').forEach(slot=>{
    const letter=slot.firstChild;let turn=0;
    // The slot keeps still while its letter moves, so the pointer never falls off it.
    const hop=()=>{
      letter.classList.remove('hop','mint','pink');void letter.offsetWidth;
      const colour=colours[turn++%colours.length];if(colour)letter.classList.add(colour);
      if(!still.matches)letter.classList.add('hop')
    };
    slot.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hop()});
    slot.addEventListener('pointerdown',hop);
    letter.addEventListener('animationend',e=>{if(e.animationName==='letter-hop')letter.classList.remove('hop')})
  })
})();
