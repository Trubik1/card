/* Kinetic lettering. Static words are real selectable text; assistive tech sees the original heading once. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const headings=[...document.querySelectorAll('.hero-copy h1,main h2,.foot-hero h2')];
  const active=new Map();
  let timer=0,last=0,pointer=null;
  if(!headings.length)return;
  function prepare(h){
    const label=h.textContent.trim();h.setAttribute('aria-label',label);
    const leaves=[];const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);while(walker.nextNode())leaves.push(walker.currentNode);
    const chars=[];
    for(const text of leaves){
      const frag=document.createDocumentFragment();
      for(const token of text.data.split(/(\s+)/)){
        if(!token)continue;if(/^\s+$/.test(token)){frag.append(document.createTextNode(token));continue}
        const word=document.createElement('span');word.className='letter-word';word.setAttribute('aria-hidden','true');
        for(const ch of Array.from(token)){
          const p=document.createElement('span'),ink=document.createElement('span');p.className='letter-box';ink.className='letter-ink';ink.textContent=ch;p.append(ink);word.append(p);
          chars.push({shell:p,ink,x:0,y:0,angle:0});
        }frag.append(word);
      }text.replaceWith(frag);
    }h.classList.add('splayed');return chars;
  }
  headings.forEach(h=>active.set(h,prepare(h)));
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function frame(t){
    timer=0;if(document.hidden)return;
    const dt=last?Math.min(42,t-last):17;last=t;
    const k=1-Math.exp(-dt/72);let changing=false;
    for(const [heading,chars] of active){
      const bounds=heading.getBoundingClientRect(),r=clamp(bounds.height*.92,40,157);
      const near=!reduced.matches&&pointer&&pointer.x>bounds.left-r&&pointer.x<bounds.right+r&&pointer.y>bounds.top-r&&pointer.y<bounds.bottom+r;
      for(let i=0;i<chars.length;i++){
        const c=chars[i];let tx=0,ty=0,a=0;
        if(near){
          const b=c.shell.getBoundingClientRect(),dx=b.x+b.width*.50-pointer.x,dy=b.y+b.height*.49-pointer.y;
          const d=Math.hypot(dx,dy*.84),fall=Math.max(0,1-d/r)**1.15;
          if(fall){const m=Math.max(5,d),strength=clamp(b.height*.18,11,38)*fall;
            tx=dx/m*strength;ty=(Math.abs(dy)<1.2 ? -.65:dy/m)*strength*.81;a=clamp(tx*.17+Math.sin(i*2.3)*fall*1.8,-6,6);}
        }
        const rate=reduced.matches?1:k;c.x+=(tx-c.x)*rate;c.y+=(ty-c.y)*rate;c.angle+=(a-c.angle)*rate;
        if(Math.abs(tx-c.x)+Math.abs(ty-c.y)+Math.abs(a-c.angle)>.05)changing=true;
        if(Math.abs(c.x)+Math.abs(c.y)+Math.abs(c.angle)<.07&&!tx&&!ty){c.x=c.y=c.angle=0;if(c.ink.style.transform)c.ink.style.removeProperty('transform')}
        else c.ink.style.transform='translate3d('+c.x.toFixed(2)+'px,'+c.y.toFixed(2)+'px,0) rotate('+c.angle.toFixed(2)+'deg)';
      }
    }
    if(changing)timer=requestAnimationFrame(frame);else last=0;
  }
  function queue(){if(!timer&&!document.hidden){last=0;timer=requestAnimationFrame(frame)}}
  function reset(){pointer=null;queue()}
  window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches)return;pointer={x:e.clientX,y:e.clientY};queue()},{passive:true});
  window.addEventListener('scroll',reset,{passive:true});window.addEventListener('blur',reset);document.documentElement.addEventListener('pointerleave',reset);
  document.addEventListener('visibilitychange',reset);reduced.addEventListener('change',reset);
})();
