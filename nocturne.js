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

  // Every bloom is a separate plant in the live pass. The base plate contains only
  // the sky, soil, grass and distant topography, never a photograph of flowers.
  function build(){
    flower=[];
    const r=rand(160739),hs=clamp(H/850,.68,1.35);
    // Distances are specified in screen space so visible flower heads stay apart,
    // even where the hillside turns sharply or two depth strata meet on a phone.
    const grid=new Map(),unit=48;
    function admit(x,y,radius){
      const gx=Math.floor(x/unit),gy=Math.floor(y/unit);
      for(let xx=gx-2;xx<=gx+2;xx++)for(let yy=gy-2;yy<=gy+2;yy++){
        const arr=grid.get(xx+','+yy);if(!arr)continue;
        for(const b of arr){const dx=x-b.x,dy=y-b.y,limit=radius+b.r;if(dx*dx+dy*dy<limit*limit)return false;}
      }
      const key=gx+','+gy;if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push({x,y,r:radius});return true;
    }
    function add(x,y,z,size,type,tint,bend,space,group){
      const f={x,y,z,size,type,layer:tint,bend,flip:r()<.5?-1:1,
               phase:r()*TAU,dx:0,dy:0,vx:0,vy:0,group};
      f.headY=y-size*.79*Math.cos(bend);f.headX=x+size*.79*Math.sin(bend);
      if(f.headX< -size*.52||f.headX>W+size*.52||f.headY>H+size*.32)return;
      if(space&&!admit(f.headX,f.headY,space))return;
      const s=sheets.find(q=>q.side>=size*D*.86)||sheets[sheets.length-1];
      f.sheet=s.variants[tint];f.cell=s.side;flower.push(f);
    }
    // Related species form drifts, with other species scattered within each drift.
    function variety(x,z){
      const patch=.49+.25*Math.sin(x/W*8.7-z*14.5)+.18*Math.sin(x/W*20+z*13.7)+.11*Math.cos(x/W*3.3+z*30);
      const u=r();if(u<.35)return patch>.7?3:patch<.32?2:0;
      if(u<.64)return patch>.55?0:2;
      return [0,1,2,3,4][Math.floor(r()*5)];
    }
    const sz=v=>v*hs;
    // Place the sparse near-field first; changing the horizon density cannot
    // accidentally eliminate the hero specimens or stack heads in front of them.
    const nearRows=10;
    for(let row=nearRows-1;row>=0;row--){
      const stride=.55/nearRows;
      const z0=.50+(row+.5)*stride;
      const pitch=sz(34+75*Math.pow(z0,1.7));
      const across=Math.ceil((W+pitch)/pitch),shift=r();
      for(let col=-1;col<across;col++){
        const x=(col+.5+(r()-.5)*.92+shift)*pitch;
        const z=clamp(z0+(r()-.5)*stride*1.12,.48,1.065);
        const y=landAt(x,z),type=r()<.11?5:variety(x,z);
        const size=sz((26+76*z*z)*(.78+.43*r()))*(type===4?1.15:1);
        const bend=(r()-.49)*.44;
        // Round heads need more breathing room than narrow grasses or spikes.
        const gap=size*(type<4?.35:type===4?.235:.26);
        add(x,y,z,size,type,z<.67?2:1,bend,gap,'near');
      }
    }
    // Far meadow: thousands of individually rooted, moving blossoms. The ridge
    // gets its own sparse silhouettes; the heavy thicket of foreground is gone.
    const crestRows=5;
    for(let k=0;k<crestRows;k++){
      const pitch=sz(9.8+k*.7);const n=Math.ceil(W/pitch)+2,shift=r();
      for(let j=-1;j<n;j++){
        const x=(j+.2+r()*.85+shift)*pitch,tx=x/W;
        const crest=horizon()-ridge(x)+H*(-.026+Math.sin(tx*5.5)*.013+Math.cos(tx*14)*.007);
        const first=landAt(x,.003),kz=(k+.35+r()*.50)/crestRows;
        const y=crest+(first-crest)*kz+sz(4+r()*2),size=sz(7.8+r()*4.2+k*.7);
        add(x,y,.003+k*.001,size,variety(x,.003),3,(r()-.5)*.42,0,'distant');
      }
    }
    // Continuous near-to-far perspective. There is no stationary "far texture":
    // use jittered strata and a wind phase for every object, including the ridge.
    const rows=33;
    for(let row=0;row<rows;row++){
      const a=row/rows,b=(row+1)/rows;
      const za=.003+.54*Math.pow(a,1.38),zb=.003+.54*Math.pow(b,1.38);
      const u=(za+zb)*.5, pitch=sz(9.7+45*Math.pow(u,1.10));
      const count=Math.ceil(W/pitch)+3,phase=r();
      for(let col=-1;col<count;col++){
        const z=clamp(za+(zb-za)*(.05+.9*r()),.002,.545);
        const x=(col+phase+(r()-.5)*.91)*pitch;
        const size=sz((11.5+61*Math.pow(z,1.30))*(.80+.48*r()));
        const type=variety(x,z);
        add(x,landAt(x,z)+(r()-.5)*sz(3),z,size,type,z<.065?3:z<.25?2:1,
          (r()-.5)*.56,z>.33?size*(type<4?.23:.14):0,z<.24?'distant':'middle');
      }
    }
    flower.sort((a,b)=>a.y-b.y);
  }

  let meteor=null,nextMeteor=0;
  const between=(lo,hi)=>lo+(hi-lo)*Math.random();
  function resetMeteor(){meteor=null;nextMeteor=0;}
  function paintMeteor(canvasCtx,t){
    if(!t||reduce.matches||document.hidden)return;
    if(!nextMeteor)nextMeteor=t+between(4000,8000);
    if(!meteor&&t>=nextMeteor){
      const toRight=Math.random()<.72,dir=toRight?1:-1;
      const travel=clamp(W*between(.17,.30),76,290);
      const x=toRight?between(W*.055,Math.max(W*.06,W*.93-travel)):between(Math.min(W*.94,W*.075+travel),W*.945);
      const y=H*between(.085,.158),drop=Math.min(H*.089,travel*between(.23,.36));
      meteor={t,x,y,dir,travel,drop,ms:between(820,1180),tail:between(.16,.28)};
      nextMeteor=Infinity;
    }
    if(!meteor)return;
    const m=meteor,u=(t-m.t)/m.ms;
    if(u>=1){meteor=null;nextMeteor=t+between(12000,26000);return;}
    const q=.89*u+.11*u*u,headX=m.x+m.dir*m.travel*q,headY=m.y+m.drop*q;
    const tail=Math.min(q,m.tail)*(1-Math.pow(u,6)*.75);
    if(tail<.002)return;
    const x0=headX-m.dir*m.travel*tail,y0=headY-m.drop*tail;
    const lum=Math.min(u*6.5,1)*Math.min((1-u)*3.3,1);
    canvasCtx.save();canvasCtx.setTransform(D,0,0,D,0,0);
    const fade=canvasCtx.createLinearGradient(x0,y0,headX,headY);
    fade.addColorStop(0,'rgba(138,176,199,0)');fade.addColorStop(.72,'rgba(194,216,223,.36)');fade.addColorStop(1,'rgba(247,240,216,.9)');
    canvasCtx.globalAlpha=lum;canvasCtx.strokeStyle=fade;canvasCtx.lineWidth=portrait?1.15:1.35;canvasCtx.lineCap='round';
    canvasCtx.beginPath();canvasCtx.moveTo(x0,y0);canvasCtx.lineTo(headX,headY);canvasCtx.stroke();
    canvasCtx.fillStyle='rgba(246,242,215,.93)';canvasCtx.beginPath();canvasCtx.arc(headX,headY,portrait?1.05:1.28,0,TAU);canvasCtx.fill();canvasCtx.restore();
  }

  let breeze=0,lastPaint=0;
  function renderPlant(canvasCtx,p,wind){
      const size=p.size,angle=p.bend+wind+Math.atan2(p.dx,size*.80)*.97,co=Math.cos(angle),si=Math.sin(angle);
      const sx=p.flip*size/p.cell,sy=clamp(1-p.dy/(size*.85),.56,1.28)*size/p.cell,ox=p.x+p.dx*.24,oy=p.y+p.dy*.15;
      canvasCtx.setTransform(D*co*sx,D*si*sx,-D*si*sy,D*co*sy,D*ox,D*oy);
      canvasCtx.drawImage(p.sheet,(p.type%3)*p.cell,Math.floor(p.type/3)*p.cell,p.cell,p.cell,-p.cell*.5,-p.cell*.983,p.cell,p.cell);
  }
  function paint(t=0,canvasCtx=ctx){
    canvasCtx.setTransform(1,0,0,1,0,0);canvasCtx.clearRect(0,0,front.width,front.height);canvasCtx.imageSmoothingEnabled=true;canvasCtx.imageSmoothingQuality='medium';paintMeteor(canvasCtx,t);
    for(const p of flower){
      // Long travelling gusts cross the field; neighbours share a wave but not the same phase.
      const local=p.x/W, breath=reduce.matches?0:((.049*Math.sin(breeze*1.26-local*7.2+p.z*.8)+.029*Math.sin(breeze*.74+local*10.1-p.z*3)+.018*Math.sin(breeze*1.7+p.phase))*(.95+p.z*.20));
      renderPlant(canvasCtx,p,breath);
    }
    canvasCtx.setTransform(1,0,0,1,0,0);
  }
  function draw(t){
    frame=0;if(!ready||document.hidden)return;
    // Some browser engines apply the media query before dispatching its change event.
    // Never paint even one moving flower or meteor on a reduced-motion frame.
    if(reduce.matches){
      breeze=0;previous=lastPaint=0;resetMeteor();pointer.active=false;pointer.id=null;
      for(const p of flower)p.dx=p.dy=p.vx=p.vy=0;
      paint();return;
    }
    const step=pointer.active&&pointer.kind!=='touch'?24:(portrait?48:39);
    if(!reduce.matches && lastPaint && t-lastPaint<step-1){frame=requestAnimationFrame(draw);return;}
    lastPaint=t; const dt=previous?clamp((t-previous)/1000,.002,.055):1/30;previous=t;
    if(!reduce.matches)breeze+=dt;let motion=false;
    const radius=clamp(W*(portrait?.24:.128),84,199);
    for(const p of flower){
      if(!pointer.active && !p.dx && !p.dy && !p.vx && !p.vy)continue;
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
    paint(t);if(!reduce.matches)frame=requestAnimationFrame(draw);else previous=lastPaint=0;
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
  function rest(){resetMeteor();pointer.active=false;pointer.id=null;for(const p of flower)p.dx=p.dy=p.vx=p.vy=0;stop();if(ready)paint()}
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

