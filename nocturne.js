/* Nocturne — an original, layered meadow. Each botanical cutting has a spring and a root.
   The photographic cutouts are local; no 3D library, trackers, GPU extension or video is needed. */
(() => {
  'use strict';
  const hero = document.getElementById('profile');
  const stage = document.getElementById('night-world');
  const back = document.getElementById('night-landscape');
  const front = document.getElementById('night-flowers');
  if (!stage || !hero || !back || !front) return;
  const bg = back.getContext('2d', {alpha:false});
  const ctx = front.getContext('2d', {alpha:true});
  if (!bg || !ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let touchTail=0;
  let W=0,H=0,D=1,portrait=false,flower=[],sheets=[],texture,ready=false,frame=0,previous=0,seen=true,resizeRAF=0;
  const pointer={x:0,y:0,active:false,id:null,kind:'mouse'};
  const TAU=Math.PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const rand=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  const rgba=(rgb,a)=>'rgba('+rgb+','+a+')';
  function make(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
  const horizon=()=>H*(portrait?.40:.405);
  const ridge=x=>{const t=x/W; return H*(.103*Math.exp(-Math.pow((t-1.03)/.245,2))+.045*Math.exp(-Math.pow((t+.02)/.16,2))+.028*Math.sin(t*6.2+1.3));};
  function landAt(x,z){
    const t=x/W, h=horizon();
    return h+(H-h+H*.15)*z-ridge(x)*(1-z)+H*(.014*Math.sin(t*7.1+.5)+.009*Math.sin(t*12.1+1.3))*(1-z);
  }
  function sky(){
    const r=rand(70314);
    const horizonY=horizon();
    const g=bg.createLinearGradient(0,0,0,H);g.addColorStop(0,'#03070e');g.addColorStop(.29,'#091622');g.addColorStop(.51,'#102528');g.addColorStop(.66,'#10211f');g.addColorStop(1,'#06110e');
    bg.fillStyle=g;bg.fillRect(0,0,W,H);
    const halo=(cx,cy,rx,ry,rgb,alpha)=>{
      bg.save();bg.translate(cx,cy);bg.scale(rx,ry);const grad=bg.createRadialGradient(0,0,.01,0,0,1);
      grad.addColorStop(0,rgba(rgb,alpha));grad.addColorStop(.45,rgba(rgb,alpha*.48));grad.addColorStop(1,rgba(rgb,0));bg.fillStyle=grad;bg.fillRect(-1,-1,2,2);bg.restore()
    };
    halo(W*.28,H*.34,W*.57,H*.30,'35,75,86',.34);
    halo(W*.79,H*.29,W*.36,H*.21,'62,78,113',.13);
    // Broken banks of atmospheric light; gradients never cover the interface itself.
    for(let i=0;i<20;i++){const u=r();halo(W*(u*.98),H*(.385-.28*u+(r()-.5)*.095),W*(.04+.08*r()),H*(.022+.027*r()),'120,151,166',.011+.011*r());}
    const count=Math.min(850,Math.round(W*H*.00040));
    for(let i=0;i<count;i++){
      const x=r()*W,y=r()*horizonY,br=r(),s=(.26+Math.pow(r(),3)*.86)*Math.min(1.3,W/850+.55),a=.18+br*.56;
      const t=r();bg.fillStyle=rgba(t<.16?'246,212,164':t<.48?'180,208,226':'226,236,224',a);bg.beginPath();bg.arc(x,y,s,0,TAU);bg.fill();
      if(br>.987&&s>.63){halo(x,y,6,6,'185,222,218',.15);bg.fillStyle='rgba(230,239,225,.26)';bg.fillRect(x-.28,y-2.3,.56,4.6);bg.fillRect(x-2,y-.23,4,.46);}
    }
    const mx=W*(portrait?.804:.785),my=H*(portrait?.165:.206),mr=clamp(W*.0105,6.4,17);
    halo(mx,my,mr*5,mr*5,'178,207,188',.12);
    // A shallow, physically shaped crescent, not a glowing interface disc.
    bg.save();bg.translate(mx,my);bg.rotate(-.45);
    bg.beginPath();bg.arc(0,0,mr,-Math.PI*.53,Math.PI*.62);bg.bezierCurveTo(mr*.34,mr*.62,mr*.50,-mr*.57,-mr*.095,-mr*.995);bg.closePath();
    bg.fillStyle='#deebd8';bg.fill();bg.restore();
    // Distant tree line in three mist-softened silhouettes and a near-green meadow.
    [[-.026,'#122b2c',.013],[.002,'#0c2523',.009],[.023,'#10251f',.006]].forEach(([offset,col,a],layer)=>{
      bg.beginPath();bg.moveTo(0,H); for(let x=-5;x<=W+9;x+=3){
        const t=x/W;const n=horizonY-ridge(x)+H*(offset+Math.sin(t*(5.5+layer)+layer)*a+Math.cos(t*14+layer*2)*a*.54)+H*(r()-.5)*.0025;
        bg.lineTo(x,n);
      }bg.lineTo(W,H);bg.closePath();bg.fillStyle=col;bg.fill();
    });
    const ground=bg.createLinearGradient(0,horizonY*.996,0,H);ground.addColorStop(0,'rgba(30,56,43,0)');ground.addColorStop(.10,'#183226');ground.addColorStop(.47,'#142b1f');ground.addColorStop(1,'#09160f');bg.fillStyle=ground;bg.fillRect(0,horizonY,W,H-horizonY);
    const haze=bg.createLinearGradient(0,horizonY-H*.028,0,horizonY+H*.07);haze.addColorStop(0,'rgba(109,154,137,0)');haze.addColorStop(.38,'rgba(109,154,137,.14)');haze.addColorStop(1,'rgba(109,154,137,0)');bg.fillStyle=haze;bg.fillRect(0,horizonY-H*.032,W,H*.11);
    // Depth-dependent foliage: fine distant brushwork grows into individual blades.
    const n=Math.round(Math.min(11000,Math.max(2750,W*6.9))), rows=10, batches=Array.from({length:rows},()=>[]);
    for(let i=0;i<n;i++){const z=Math.pow(r(),1.12),x=(r()*1.05-.025)*W,y=landAt(x,z);batches[Math.min(rows-1,Math.floor(z*rows))].push([x,y,z]);}
    const greens=['#284335','#1d3a2c','#324837','#3c5440','#182e23','#213b2c','#3e5945','#2c4432','#13281d'];
    for(let k=0;k<rows;k++){
      const batch=batches[k];for(const [x,y,z] of batch){
        const h=1.6+(3+r()*21)*z*z*Math.min(1.35,H/780),dx=(r()-.48)*h*1.45,w=.35+z*z*2.15*r();
        bg.fillStyle=greens[Math.floor(r()*greens.length)];bg.beginPath();bg.moveTo(x,y);bg.quadraticCurveTo(x+dx*.3-w,y-h*.45,x+dx,y-h);bg.quadraticCurveTo(x+dx*.29+w*.8,y-h*.45,x+w,y);bg.fill();
      }
    }
    // Tiny distant blooms have their own point scale; nearby specimens are not painted into this plate.
    const accents=['174,188,153','147,170,153','139,142,172','180,164,125','126,152,176'];
    for(let i=0;i<Math.min(6400,W*3.9);i++){
      const z=Math.pow(r(),2)*.69+.013,x=r()*W,y=landAt(x,z)-(2.8+7*z)*r(),s=.24+z*(r()+.6)*.95;
      bg.beginPath();bg.ellipse(x,y,s*(1.1+r()*.8),s*.68,0,0,TAU);bg.fillStyle=rgba(accents[Math.floor(r()*accents.length)],.16+r()*.42);bg.fill();
    }
    // Very fine dithering in the gradient avoids visible banding on OLED/dark displays.
    const tile=make(128,128),tc=tile.getContext('2d'),noise=tc.createImageData(128,128);
    for(let j=0;j<noise.data.length;j+=4){let v=r()>.5?255:0;noise.data[j]=noise.data[j+1]=noise.data[j+2]=v;noise.data[j+3]=(r()*5)|0;}
    tc.putImageData(noise,0,0);bg.fillStyle=bg.createPattern(tile,'repeat');bg.fillRect(0,0,W,H);
  }
  function mips(){
    sheets=[];
    for (const side of [32,80,176,Math.min(512,Math.round(texture.naturalWidth/3))]){
      const variants=[];
      for (const tint of [0,.19,.32,.39,.51]){
        const c=make(side*3,side*2),p=c.getContext('2d');p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';p.drawImage(texture,0,0,c.width,c.height);
        if(tint){p.globalCompositeOperation='source-atop';p.fillStyle=rgba('9,31,27',tint);p.fillRect(0,0,c.width,c.height)}variants.push(c);
      }sheets.push({side,variants});
    }
  }
  const weights=[0,0,0,0,0,1,1,1,2,2,2,3,3,4,4,5,5,5,5,5];
  function build(){
    const r=rand(125707);flower=[];
    // The far hillside is its own continuous carpet, not the leftover spaces
    // between near flowers. Stratification evens the coverage across the view;
    // varied families, spacing and scale keep it from looking like tiled confetti.
    const horizonRows=portrait?36:42, distanceR=rand(294087);
    // Smaller, more desaturated flowerheads occupy the crest itself.
    // The strip of hills above the main carpet is therefore flowering too.
    for(let row=0;row<(portrait?7:8);row++){
      const pitch=6.0+row*.32, across=Math.ceil(W/pitch)+2;
      for(let col=-1;col<across;col++){
        const x=(col+distanceR()*.88+(row%2)*.43)*pitch,t=x/W;
        const crest=horizon()-ridge(x)+H*(-.026+Math.sin(t*5.5)*.013+Math.cos(t*14)*.013*.54);
        const base=landAt(x,.012),blend=(row+.75)/(portrait?7:8);
        const y=crest+(base-crest)*blend+4+distanceR()*2.7;
        const size=(6.8+blend*2.9+distanceR()*2.8)*clamp(H/850,.75,1.25);
        flower.push({x,y,size,type:[0,1,2,3][(distanceR()*4)|0],layer:4,flip:distanceR()<.5?1:-1,bend:(distanceR()-.5)*.52,z:.006,phase:distanceR()*TAU,dx:0,dy:0,vx:0,vy:0,plate:true});
      }
    }
    for(let row=0;row<horizonRows;row++){
      const baseZ=.009+.46*Math.pow((row+.5)/horizonRows,1.30);
      const pitch=6.7+30*baseZ;
      const across=Math.ceil(W/pitch)+3;
      for(let col=-1;col<across-1;col++){
        const x=(col+distanceR()*.89+(row%2)*.45)*pitch;
        const z=clamp(baseZ+(distanceR()-.5)*.014,.006,.48);
        const drift=.5+.5*Math.sin(x/W*18.3+z*19.8)*Math.cos(x/W*8.7-z*12);
        const mix=distanceR();
        const type=mix<.37?(drift>.46?0:1):mix<.68?2:mix<.93?3:4;
        const scale=clamp(H/850,.74,1.34);
        const size=(7.8+Math.pow(z/.48,1.12)*(33+11*distanceR()))*scale*(.83+.31*distanceR());
        const y=landAt(x,z)+(distanceR()-.5)*(4+z*5);
        const forceLive=row>=8&&row<34&&distanceR()<.11;
        flower.push({x,y,size,type,layer:z<.13?3:2,flip:distanceR()<.5?1:-1,bend:(distanceR()-.5)*.60,z,phase:distanceR()*TAU,dx:0,dy:0,vx:0,vy:0,plate:!forceLive,forceLive});
      }
    }
    const amount=Math.round(clamp(W*(portrait?.76:.71),240,1320));const hs=clamp(H/820,.68,1.47);
    for(let i=0;i<amount;i++){
      const z=Math.pow((i+.5)/amount,.91);
      const x=(r()*1.095-.045)*W;
      const y=landAt(x,z)+(r()-.5)*(2+z*8);
      const flank=Math.pow(Math.abs(x/W-.5)*2,1.5);
      let size=(5.8+Math.pow(z,1.42)*(88+96*r()+flank*61))*hs;
      const type=weights[Math.floor(r()*weights.length)];if(type===5)size*=1.34;if(type===4)size*=1.18;
      let bend=(r()-.5)*(.48+z*.29)+(x/W-.5)*.035;
      const flip=r()>.50?-1:1;
      const layer=z<.19?3:z<.40?2:z<.67?1:(r()<.15?1:0);
      flower.push({x,y,size,type,layer,flip,bend,z,phase:r()*TAU,dx:0,dy:0,vx:0,vy:0});
    }
    // Natural plants rarely grow at even intervals: a pale ribbon of flowers follows
    // the contour, then breaks into little drifts through the middle distance.
    const clusters=Math.round(clamp(W*.14,39,213));
    for(let k=0;k<clusters;k++){
      const nx=r()*1.08-.04,nz=.05+r()*.78+.092*Math.sin(nx*8+1.8),family=[0,1,2,3,4][Math.floor(r()*5)];
      const copies=4+Math.floor(r()*5);
      for(let j=0;j<copies;j++){
        const z=clamp(nz+(r()-.5)*.079,.04,.90),x=(nx+(r()-.5)*.047)*W;
        const size=(5.4+z*z*(82+r()*111))*hs*(family===4?1.20:1);
        const y=landAt(x,z)+(r()-.5)*4;
        flower.push({x,y,size,type:j===0?5:family,layer:z<.33?2:1,flip:r()<.5?1:-1,bend:(r()-.5)*.63,z,phase:r()*TAU,dx:0,dy:0,vx:0,vy:0});
      }
    }
    // A few recognisable specimens guide the eye through the perspective, beyond the random scatter.
    const anchors=portrait?[[.10,.91,0,1.03], [.89,.82,4,1.02],[.22,.77,2,.57],[.11,.67,1,.47],[.85,.62,3,.54],[.71,.95,0,.88]]:
      [[.08,.88,0,1.22],[.195,.78,2,.78],[.29,.91,1,.94],[.70,.82,3,.68],[.935,.86,4,1.03],[.24,.655,1,.43],[.61,.96,0,1.05],[.855,.705,2,.65]];
    for(const [nx,ny,type,s] of anchors){
      const size=s*Hs(),x=nx*W,y=ny*H+size*.78;
      flower.push({x,y,size,type,layer:ny<.70?1:0,flip:r()<.5?1:-1,bend:(r()-.46)*.26,z:clamp((y-horizon())/(H-horizon()),0,1),phase:r()*TAU,dx:0,dy:0,vx:0,vy:0})
    }
    function Hs(){return clamp(H*(portrait?.118:.135),66,145)}
    for (let i=0;i<Math.round(Math.min(3000,W*1.45));i++) {
      const x=(r()*1.025-.013)*W, z=.023+(.2+.81*Math.pow(.5+.5*Math.sin(x/W*10.4+.9),1.6))*.70*Math.pow(r(),.85);
      const y=landAt(x,z)+(r()-.5)*5, size=(3.8+z*z*(59+72*r()))*hs;
      flower.push({x,y,size,type:[0,0,1,2,3,4][(r()*6)|0],layer:z<.19?3:2,flip:r()<.5?-1:1,bend:(r()-.5)*.65,z,phase:r()*TAU,dx:0,dy:0,vx:0,vy:0,plate:true});
    }
    flower.sort((a,b)=>a.y-b.y);
    for(const p of flower){
      const cand=sheets.find(s=>s.side>=p.size*D*.81)||sheets.at(-1);p.sheet=cand.variants[p.layer];p.cell=cand.side;
      p.headY=p.y-p.size*.79*Math.cos(p.bend);p.headX=p.x+p.size*.79*Math.sin(p.bend);
    }
    const still=[],live=[];
    for(const f of flower) ((!f.forceLive && (f.plate || f.size<(portrait?16:22) || (f.size < (portrait?33:46) && live.length%4!==0)))?still:live).push(f);
    for(const f of still)renderPlant(bg,f,0);
    bg.setTransform(D,0,0,D,0,0);flower=live;
  }
  let breeze=0,lastPaint=0;
  function renderPlant(canvasCtx,p,wind){
      const size=p.size,angle=p.bend+wind+Math.atan2(p.dx,size*.80)*.97,co=Math.cos(angle),si=Math.sin(angle);
      const sx=p.flip*size/p.cell,sy=clamp(1-p.dy/(size*.85),.56,1.28)*size/p.cell,ox=p.x+p.dx*.24,oy=p.y+p.dy*.15;
      canvasCtx.setTransform(D*co*sx,D*si*sx,-D*si*sy,D*co*sy,D*ox,D*oy);
      canvasCtx.drawImage(p.sheet,(p.type%3)*p.cell,Math.floor(p.type/3)*p.cell,p.cell,p.cell,-p.cell*.5,-p.cell*.983,p.cell,p.cell);
  }
  function paint(canvasCtx=ctx){
    canvasCtx.setTransform(1,0,0,1,0,0);canvasCtx.clearRect(0,0,front.width,front.height);canvasCtx.imageSmoothingEnabled=true;canvasCtx.imageSmoothingQuality='medium';
    for(const p of flower){
      // Long travelling gusts cross the field; neighbours share a wave but not the same phase.
      const local=p.x/W, breath=reduce.matches?0:((.049*Math.sin(breeze*1.26-local*7.2+p.z*.8)+.029*Math.sin(breeze*.74+local*10.1-p.z*3)+.018*Math.sin(breeze*1.7+p.phase))*(.50+p.z*.65));
      renderPlant(canvasCtx,p,breath);
    }
    canvasCtx.setTransform(1,0,0,1,0,0);
  }
  function draw(t){
    frame=0;if(!ready||document.hidden) return;
    const step=pointer.active&&pointer.kind!=='touch'?24:(portrait?48:39);
    if(!reduce.matches && lastPaint && t-lastPaint<step-1){frame=requestAnimationFrame(draw);return;}
    lastPaint=t; const dt=previous?clamp((t-previous)/1000,.002,.055):1/30;previous=t;
    if(!reduce.matches)breeze+=dt;let motion=false;
    const radius=clamp(W*(portrait?.24:.128),84,199);
    for(const p of flower){
      let tx=0,ty=0;
      if(pointer.active&&!reduce.matches){
        const vx=p.headX-pointer.x,vy=(p.headY-pointer.y)*1.04,dist=Math.hypot(vx,vy);
        if(dist<radius){
          const weight=(1-dist/radius)**1.2, max=clamp(p.size*.60,5,radius*.52),m=Math.max(dist,1.3);
          const sign=Math.abs(vx)<.7?Math.cos(p.phase):vx/m;
          tx=sign*max*weight;ty=vy/m*max*.45*weight;
        }
      }
      // Damped spring, integrated using real elapsed time. It also works on 90/120 Hz displays.
      const k=185,c=20;
      p.vx+=(k*(tx-p.dx)-c*p.vx)*dt;p.vy+=(k*(ty-p.dy)-c*p.vy)*dt;
      p.dx+=p.vx*dt;p.dy+=p.vy*dt;
      const changing=Math.abs(p.vx)+Math.abs(p.vy)>.18||Math.abs(tx-p.dx)+Math.abs(ty-p.dy)>.06;
      if(changing)motion=true;else{p.dx=tx;p.dy=ty;p.vx=p.vy=0;}
    }
    paint();if(!reduce.matches)frame=requestAnimationFrame(draw);else previous=lastPaint=0;
  }
  function queue(){if(!frame&&ready&&!document.hidden){previous=0;lastPaint=0;frame=requestAnimationFrame(draw)}}
  function move(e){
    if(reduce.matches||!ready)return;
    if(e.pointerType==='touch'&&e.type==='pointermove'&&pointer.id!==e.pointerId)return;
    clearTimeout(touchTail);const r=stage.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;
    pointer.active=true;pointer.kind=e.pointerType;
    if(e.type==='pointerdown')pointer.id=e.pointerId;queue()
  }
  function leave(){clearTimeout(touchTail);pointer.active=false;pointer.id=null;queue()}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;previous=0}
  function rest(){pointer.active=false;pointer.id=null;for(const p of flower)p.dx=p.dy=p.vx=p.vy=0;stop();if(ready)paint()}
  function layout(){
    resizeRAF=0;const b=stage.getBoundingClientRect(),w=Math.max(1,Math.round(b.width)),h=Math.max(1,Math.round(b.height));
    const d=Math.min(window.devicePixelRatio||1,2,Math.max(1,Math.sqrt(5000000/(w*h))));
    if(W===w&&H===h&&Math.abs(D-d)<.01&&ready)return;
    W=w;H=h;D=d;portrait=W/H<.9;
    for (const can of [back,front]){can.width=Math.round(W*D);can.height=Math.round(H*D)}
    bg.setTransform(D,0,0,D,0,0);sky();if(texture){build();paint();ready=true;stage.dataset.ready='true';queue()}
  }
  function changeSize(){if(!resizeRAF)resizeRAF=requestAnimationFrame(layout)}
  window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',move,{passive:true});document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'||pointer.id!==null)leave()},{passive:true});window.addEventListener('pointercancel',leave,{passive:true});window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&pointer.active){pointer.id=null;clearTimeout(touchTail);touchTail=setTimeout(leave,340)}},{passive:true});
  window.addEventListener('blur',leave);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else {rest();queue()}});
  let scrollQueued=false;
  function shade(){scrollQueued=false;const span=Math.max(260,Math.min(innerHeight,hero.offsetHeight)*.85);const t=clamp(scrollY/span,0,1);stage.style.setProperty('--reading',(t*t*(3-2*t)).toFixed(4));}
  window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(shade)}},{passive:true});shade();
  if('ResizeObserver' in window)new ResizeObserver(changeSize).observe(stage);window.addEventListener('resize',changeSize,{passive:true});
  function changeMotion(){rest();breeze=0;queue();}
  if(reduce.addEventListener)reduce.addEventListener('change',changeMotion);else if(reduce.addListener)reduce.addListener(changeMotion);
  // Poster stays visible until both canvases have successfully drawn. No-JS / image-blocked fallback is deliberate.
  const asset=new Image();asset.decoding='async';
  asset.onload=()=>{texture=asset;mips();layout()};asset.onerror=()=>{stage.dataset.ready='fallback'};
  asset.src='assets/nocturne/specimens-'+(window.innerWidth<=600?'960':'1536')+'.webp';
})();
