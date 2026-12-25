/* A lightweight original night garden, not an embedded video or third-party animation. */
(() => {
 'use strict';
 const canvas=document.getElementById('hero-world');
 if (!canvas) return;
 const hero=canvas.closest('.hero'),ctx=canvas.getContext('2d',{alpha:true});
 if (!hero||!ctx) return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let w=0,h=0,dpr=1,frame=0,visible=true,stars=[],leaves=[],last=0;
 let px=0,py=0,mx=0,my=0;
 const rand=(()=>{let s=90321;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)})();
 function resize(){
   const r=hero.getBoundingClientRect();
   w=Math.max(1,Math.round(r.width));h=Math.max(1,Math.round(r.height));
   dpr=Math.min(devicePixelRatio||1,1.5);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   const small=w<700, n=small?650:1600;
   stars=Array.from({length:small?54:115},()=>({x:rand(),y:rand()*.72,s:.3+rand()*1.05,phase:rand()*6.28,alpha:.15+rand()*.6}));
   leaves=Array.from({length:n},()=>{
     const d=Math.pow(rand(),2.9);
     return {x:rand()*1.12-.06,d,phase:rand()*6.28,size:.6+rand()*1.0,rot:rand()*6.28,color:rand(),alpha:.35+rand()*.58};
   }).sort((a,b)=>a.d-b.d);
   draw(0);
 }
 function draw(ms){
   const t=ms/1000;
   ctx.clearRect(0,0,w,h);
   mx+=(px-mx)*.06;my+=(py-my)*.06;
   for(const s of stars){
     ctx.globalAlpha=s.alpha*(.76+.24*Math.sin(t*.5+s.phase));
     ctx.fillStyle=s.alpha>.55?'#d4ecb8':'#71956f';
     ctx.beginPath();ctx.arc(s.x*w+mx*4,s.y*h+my*2,s.s,0,Math.PI*2);ctx.fill();
   }
   const origin=h*(w<700?.67:.57), span=h-origin;
   for(const p of leaves){
     const depth=.017+p.d*.983;
     const x=p.x*w+mx*(5+depth*17);
     const hill=Math.sin(p.x*Math.PI*3.15+1.1)*span*.11*(1-depth);
     const y=origin+depth*span+hill+my*depth*5;
     const size=(.75+depth*11.5)*p.size*(w<700?.79:1);
     const sway=reduce.matches?0:Math.sin(t*.62+p.phase)*(depth*size*.12);
     const color=p.color>.89?'#d5e9bd':p.color>.68?'#9dc980':p.color>.35?'#597d50':'#2a4d33';
     ctx.globalAlpha=p.alpha*(.38+depth*.5);
     ctx.fillStyle=color;
     if(size<2){ctx.fillRect(x,y,Math.max(.65,size),Math.max(.65,size));continue;}
     // Three little leaves, with perspective making the garden denser toward the horizon.
     ctx.save();ctx.translate(x+sway,y);ctx.rotate(p.rot*.28+.12*Math.sin(p.phase));
     ctx.beginPath();ctx.ellipse(-size*.28,-size*.19,size*.29,size*.58,-.78,0,Math.PI*2);
     ctx.ellipse(size*.29,-size*.17,size*.29,size*.58,.78,0,Math.PI*2);
     ctx.ellipse(0,-size*.47,size*.29,size*.49,0,0,Math.PI*2);ctx.fill();
     if(size>4){ctx.fillStyle='#426b42';ctx.fillRect(-.55,0,1.1,size*.52);}
     ctx.restore();
   }
   ctx.globalAlpha=1;
 }
 function tick(ms){
   frame=0;
   if(!visible||document.hidden||reduce.matches)return;
   if(ms-last>=38){last=ms;draw(ms);}
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   if(frame){cancelAnimationFrame(frame);frame=0}
   if(visible&&!document.hidden&&!reduce.matches) frame=requestAnimationFrame(tick);else if(reduce.matches)draw(0);
 }
 resize();
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(hero);else window.addEventListener('resize',resize,{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:0}).observe(hero);
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=hero.getBoundingClientRect();px=(e.clientX-r.left)/w-.5;py=(e.clientY-r.top)/h-.5}},{passive:true});
 hero.addEventListener('pointerleave',()=>{px=0;py=0;},{passive:true});
 document.addEventListener('visibilitychange',sync);
 if(reduce.addEventListener)reduce.addEventListener('change',sync);
 sync();
})();
