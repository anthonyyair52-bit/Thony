(function(){
  var m=window.matchMedia;
  if(!m||!m('(hover: hover) and (pointer: fine)').matches||m('(prefers-reduced-motion: reduce)').matches) return;
  var MAX=10;
  [].forEach.call(document.querySelectorAll('[data-inclinar="si"]'),function(el){
    if(getComputedStyle(el).position==='static') el.style.position='relative';
    var brillo=document.createElement('span');
    brillo.className='brillo-3d'; brillo.setAttribute('aria-hidden','true');
    el.appendChild(brillo);
    var raf=0;
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        el.classList.add('inclinando');
        el.style.transform='perspective(900px) rotateX('+((0.5-y)*MAX).toFixed(2)+'deg) rotateY('+((x-0.5)*MAX).toFixed(2)+'deg) scale(1.02)';
        el.style.setProperty('--bx',(x*100).toFixed(1)+'%');
        el.style.setProperty('--by',(y*100).toFixed(1)+'%');
      });
    });
    el.addEventListener('pointerleave',function(){
      cancelAnimationFrame(raf);
      el.classList.remove('inclinando');
      el.style.transform='';
    });
  });
})();