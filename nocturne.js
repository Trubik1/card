/* Nocturne — an original, layered meadow. Each botanical cutting has a spring and a root.
   The photographic cutouts are local; no external 3D library, tracker or video is needed. */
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
  let W=0,H=0,D=1,P=1,portrait=false,flower=[],sheets=[],texture,ready=false,frame=0,previous=0,seen=true,resizeRAF=0;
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
    // Very fine dithering in the gradient avoids visible banding on OLED/dark displays.
    const tile=make(128,128),tc=tile.getContext('2d'),noise=tc.createImageData(128,128);
    for(let j=0;j<noise.data.length;j+=4){let v=r()>.5?255:0;noise.data[j]=noise.data[j+1]=noise.data[j+2]=v;noise.data[j+3]=(r()*5)|0;}
    tc.putImageData(noise,0,0);bg.fillStyle=bg.createPattern(tile,'repeat');bg.fillRect(0,0,W,H);
  }
  function mips(){
    sheets=[];
    for (const side of [32,80,176,Math.min(512,Math.round(texture.naturalWidth/3))]){
      // The same species slots are shared by both renderers. Slot 7 is the
      // warm poppy palette variant; the flower silhouettes and roots are unchanged.
      const base=make(side*4,side*2),p=base.getContext('2d');
      p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';
      const grass=rootTuft(),source=texture.naturalWidth/3;
      for(const i of [0,1,2,3,4,5,7]){
        const x=(i%4)*side,y=Math.floor(i/4)*side,r=side*.29;
        if(i!==5){
          p.globalAlpha=.87;p.drawImage(grass,x+side*.5-r*.8,y+side*.99-r,r,r);
          p.globalAlpha=.66;p.drawImage(grass,x+side*.5-r*.2,y+side*.986-r*.74,r*.74,r*.74);
          p.globalAlpha=1;
        }
        const k=i===7?1:i;
        p.drawImage(texture,(k%3)*source,Math.floor(k/3)*source,source,source,x,y,side,side);
        if(i===7&&typeof window.paintMeadowWarmPoppy==='function')window.paintMeadowWarmPoppy(p,x,y,side);
      }
      const variants=[];
      for (const tint of [0,.19,.32,.39,.51]){
        const c=make(side*4,side*2),g=c.getContext('2d');g.drawImage(base,0,0);
        if(tint){g.globalCompositeOperation='source-atop';g.fillStyle=rgba('9,31,27',tint);g.fillRect(0,0,c.width,c.height)}variants.push(c);
      }sheets.push({side,variants});
    }
  }

  // A continuously unfolding world, sampled in metres (camera-space units).
  // Instead of zooming the entire picture, the moving eye changes each plant's
  // own reciprocal depth. Distant roots barely move; close ones pass beneath us.
  // A nested, smoothly faded sampling lattice prevents far-distance aliasing.
  const ROW=.142,COL=.082,FAR=34,NEAR=.72;
  let camera=0,worldCache=new Map(),crestPlants=[],cycle=0,populationPass=0,terrain=[];
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  function hash(i,j,k){
    let n=Math.imul(i,1597334677)^Math.imul(j,3812015801)^Math.imul(k,1993909199);
    n=Math.imul(n^(n>>>16),2246822519);n=Math.imul(n^(n>>>13),3266489917);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  function levelOf(required){const pow=clamp(Math.log2(Math.max(1,required)),0,8);const low=1<<Math.floor(pow);return [low,smooth(pow-Math.floor(pow))]}
  function lodAlpha(i,level){return i%(level[0]*2)===0?1:1-level[1]}
  function weightedSpecies(u){
    if(u<.22)return 0;       // daisies
    if(u<.32)return 1;       // white poppies
    if(u<.54)return 2;       // cornflowers
    if(u<.70)return 3;       // lilac meadow flowers
    if(u<.82)return 4;       // flowering spikes
    if(u<.93)return 7;       // muted warm poppies
    return 5;                // grasses
  }
  function patch(i,j){
    // Irregular botanical patches in world space: seeds are jittered inside
    // differently sized cells. A patch stays put as the camera moves across it.
    const x=j*COL/.74,z=i*ROW/.91,ix=Math.floor(x),iz=Math.floor(z);
    let best=Infinity,ax=ix,az=iz;
    for(let y=iz-1;y<=iz+1;y++)for(let k=ix-1;k<=ix+1;k++){
      const dx=x-(k+.18+hash(k,y,31)*.64),dz=z-(y+.17+hash(k,y,32)*.66);
      const d=dx*dx+dz*dz;
      if(d<best){best=d;ax=k;az=y}
    }
    return {type:weightedSpecies(hash(ax,az,33)),density:hash(ax,az,34)}
  }
  function species(i,j,crest=false){
    const p=patch(i,j),u=hash(i,j,4);
    // Pockets of open meadow are spatially coherent, rather than equally spaced
    // holes. The crest retains enough small flowers to reach the horizon.
    const full=p.density>.78,open=p.density<.22;
    const cover=crest?.86:open?.49:full?.88:.72;
    if(hash(i,j,15)>cover)return -1;
    // Flowers of the same species drift together, while other species grow
    // through the edges. Grasses are more common in the less crowded pockets.
    if(u<(open?.26:.10))return 5;
    return u<.70?p.type:weightedSpecies(hash(i,j,5));
  }
  function specimenScale(i,j,type){
    const r=hash(i,j,3);
    if(type===5)return .67+.28*r;
    if(type===4)return .83+.36*r;
    if(type===2)return .72+.31*r;
    if(type===7||type===1)return .78+.38*r;
    return .78+.38*r;
  }
  function plantSprite(p,tint){
    const needed=p.size*D*.86;
    const level=needed<=32?0:needed<=80?1:needed<=176?2:3;
    if(p.spriteLevel===level&&p.spriteTint===tint)return;
    const s=sheets[level];p.sheet=s.variants[tint];p.cell=s.side;p.spriteLevel=level;p.spriteTint=tint;
  }
  function groundAt(x,z){
    const u=(x+256)*.25,i=Math.floor(u),t=u-i;
    if(i<0||i+1>=terrain.length)return landAt(x,z);
    return horizon()+(H-horizon()+H*.15)*z+(terrain[i]*(1-t)+terrain[i+1]*t)*(1-z);
  }
  function build(){
    rowsCache.clear();pending.clear();lastPopulate=-10;flower=[];worldCache=new Map();crestPlants=[];terrain=Array.from({length:Math.ceil((W+512)/4)+1},(_,i)=>landAt(i*4-256,0)-horizon());
    const r=rand(81937),hs=clamp(H/850,.47,1.35);
    // A few near-infinite flowers continue above the silhouette of the hill.
    // They're living wind-reactive sprites, not baked into the terrain.
    for(let k=0;k<5;k++){
      const pitch=hs*(10.1+k*.7),n=Math.ceil(W/pitch)+2,shift=r();
      for(let j=-1;j<n;j++){
        const x=(j+.2+r()*.85+shift)*pitch,tx=x/W,z=.004+k*.0016;
        const crest=horizon()-ridge(x)+H*(-.026+Math.sin(tx*5.5)*.013+Math.cos(tx*14)*.007);
        const first=landAt(x,.026),kz=(k+.35+r()*.50)/5;
        const y=crest+(first-crest)*kz+hs*(4+r()*2),size=hs*(7+r()*3.9+k*.8);
        const type=species(k,j,true);if(type<0)continue;
        const p={x,y,z,size:size*(type===5?.83:1),type,bend:(r()-.5)*.43,flip:r()<.5?-1:1,phase:r()*TAU,dx:0,dy:0,vx:0,vy:0,group:'distant',alpha:1,id:'crest:'+k+':'+j,cacheKey:'c:'+k};
        p.headY=y-p.size*.79*Math.cos(p.bend);p.headX=x+p.size*.79*Math.sin(p.bend);plantSprite(p,3);crestPlants.push(p);
      }
    }
    crestPlants.sort((a,b)=>a.y-b.y);projectFlight();
  }
  function projectFlight(){
    lastPopulate=camera;cycle++;const hs=clamp(H/850,.47,1.35),focal=H*.91;
    const left=Math.ceil((camera+NEAR-.045)/ROW),right=Math.floor((camera+FAR+.045)/ROW);
    const result=crestPlants.slice();
    const sway=Math.sin(camera*.31)*.055;
    const minColumn=portrait?9.1:11.1,minRow=portrait?6.2:6.8;
    for(let i=right;i>=left;i--){
      const nominal=i*ROW-camera;
      if(nominal<NEAR-.044||nominal>FAR+.044)continue;
      const baseDepth=Math.max(NEAR,nominal);
      const rowLevel=levelOf(minRow*baseDepth*baseDepth/((H-horizon()+H*.15)*ROW));
      if(i%rowLevel[0])continue;
      const rowAlpha=lodAlpha(i,rowLevel);
      if(rowAlpha<.035)continue;
      const colLevel=levelOf(minColumn*baseDepth/(focal*COL)),stride=colLevel[0];
      const spread=(W*.5+125)*(baseDepth+.05)/focal;
      const low=Math.floor((sway-spread)/COL/stride)*stride,high=Math.ceil((sway+spread)/COL/stride)*stride;
      let row=worldCache.get(i);
      if(!row){row=new Map();worldCache.set(i,row)}
      for(let j=low;j<=high;j+=stride){
        const alpha=rowAlpha*lodAlpha(j,colLevel)*smooth((FAR-baseDepth)/5.4);
        if(alpha<.035)continue;
        let p=row.get(j);
        if(!p){
          const type=species(i,j),u=hash(i,j,1),v=hash(i,j,2);
          if(type<0){row.set(j,{omit:true,stamp:cycle});continue}
          p={worldX:(j+(u-.5)*.49)*COL,worldZ:i*ROW+(v-.5)*ROW*.48,
            type,scale:specimenScale(i,j,type),bend:(hash(i,j,6)-.5)*.47,
            flip:hash(i,j,7)<.5?-1:1,phase:hash(i,j,8)*TAU,dx:0,dy:0,vx:0,vy:0,id:i+':'+j,row:i,cacheKey:'r:'+i};
          row.set(j,p);
        }
        if(p.omit){p.stamp=cycle;continue}
        const distance=p.worldZ-camera;
        if(distance<NEAR||distance>FAR)continue;
        const z=1/distance,x=W*.5+(p.worldX-sway)*focal*z,y=groundAt(x,z);
        // Physical relative scale is linear in reciprocal distance, with a tiny
        // readability floor at the vanishing point and a broad natural mix.
        const size=hs*(5.2+91*z)*p.scale*(p.type===4?1.12:1);
        p.x=x;p.y=y;p.z=z;p.size=size;p.alpha=alpha*smooth((distance-NEAR)/.16);
        p.headY=y-size*.79*Math.cos(p.bend);p.headX=x+size*.79*Math.sin(p.bend);
        if(p.headX< -(z<.52?55:0)-size*.55||p.headX>W+(z<.52?55:0)+size*.55||p.headY>H+size*.25)continue;
        p.group=z<.24?'distant':z<.52?'middle':'near';
        p.stamp=cycle;plantSprite(p,z<.055?3:z<.23?2:1);
        result.push(p);
      }
    }
    // Each visible stem belongs to a world tile, reused until it moves out of sight.
    // The cache is bounded during an arbitrarily long visit.
    if(++populationPass%10===0)for(const [i,row] of worldCache){
      if(i<left-4||i>right+6){worldCache.delete(i);continue}
      for(const [j,p] of row)if((p.stamp||0)<cycle-120)row.delete(j);
      if(!row.size)worldCache.delete(i)
    }
    flower=result;
  }

  function reproject(){
    if(camera-lastPopulate>.032||!flower.length){projectFlight();return}
    cycle++;
    const hs=clamp(H/850,.47,1.35),focal=H*.91,sway=Math.sin(camera*.31)*.055;
    for(const p of flower){
      if(p.worldZ===undefined)continue;
      const d=Math.max(NEAR,p.worldZ-camera),z=1/d,x=W*.5+(p.worldX-sway)*focal*z;
      p.x=x;p.y=groundAt(x,z);p.z=z;p.size=hs*(5.2+91*z)*p.scale*(p.type===4?1.12:1);
      p.headY=p.y-p.size*.79*Math.cos(p.bend);p.headX=x+p.size*.79*Math.sin(p.bend);
      p.group=z<.24?'distant':z<.52?'middle':'near';
    }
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
    canvasCtx.save();canvasCtx.setTransform(P,0,0,P,0,0);
    const fade=canvasCtx.createLinearGradient(x0,y0,headX,headY);
    fade.addColorStop(0,'rgba(138,176,199,0)');fade.addColorStop(.72,'rgba(194,216,223,.36)');fade.addColorStop(1,'rgba(247,240,216,.9)');
    canvasCtx.globalAlpha=lum;canvasCtx.strokeStyle=fade;canvasCtx.lineWidth=portrait?1.15:1.35;canvasCtx.lineCap='round';
    canvasCtx.beginPath();canvasCtx.moveTo(x0,y0);canvasCtx.lineTo(headX,headY);canvasCtx.stroke();
    canvasCtx.fillStyle='rgba(246,242,215,.93)';canvasCtx.beginPath();canvasCtx.arc(headX,headY,portrait?1.05:1.28,0,TAU);canvasCtx.fill();canvasCtx.restore();
  }

  let breeze=0,lastPaint=0,meadowLayer=null,renderer=null,renderMode="canvas",gpuTried=false,perfFrames=0,perfSum=0,adaptations=0;
  let rowsCache=new Map(),pending=new Map(),tuft=null,groundTile=null,lastPopulate=-10;
  function renderPlant(canvasCtx,p,wind,scale=P,offsetX=0,offsetY=0){
      const size=p.size,angle=p.bend+wind+Math.atan2(p.dx,size*.80)*.97,co=Math.cos(angle),si=Math.sin(angle);
      const sx=p.flip*size/p.cell,sy=clamp(1-p.dy/(size*.85),.56,1.28)*size/p.cell,ox=p.x,oy=p.y;
      canvasCtx.globalAlpha=p.alpha ?? 1;canvasCtx.setTransform(scale*co*sx,scale*si*sx,-scale*si*sy,scale*co*sy,scale*(ox-offsetX),scale*(oy-offsetY));
      canvasCtx.drawImage(p.sheet,(p.type%4)*p.cell,Math.floor(p.type/4)*p.cell,p.cell,p.cell,-p.cell*.5,-p.cell*.983,p.cell,p.cell);
  }
  function windFor(p){
    const local=p.x/W;
    return reduce.matches?0:((.049*Math.sin(breeze*1.26-local*7.2+p.z*.8)+.029*Math.sin(breeze*.74+local*10.1-p.z*3)+.018*Math.sin(breeze*1.7+p.phase))*(.95+p.z*.20));
  }
  function initRenderer(){
    if(gpuTried)return;
    gpuTried=true;
    if(typeof window.createMeadowRenderer!=='function')return;
    meadowLayer=make(1,1);meadowLayer.id='night-meadow';
    try{renderer=window.createMeadowRenderer(meadowLayer,texture)}catch(_){renderer=null}
    if(renderer){
      stage.insertBefore(meadowLayer,front);renderMode='webgl';
      meadowLayer.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null;renderMode='canvas';meadowLayer.remove();stage.dataset.renderMode=renderMode;paint()});
    }else meadowLayer=null;
    stage.dataset.renderMode=renderMode;
  }
  function rootTuft(){
    if(tuft)return tuft;
    tuft=make(64,64);const g=tuft.getContext('2d');
    const blades=[[-.31,.65,-.19,.30],[-.22,.88,-.12,.43],[-.10,.66,-.13,.31],[.02,.96,-.02,.45],[.18,.80,.10,.35],[.30,.57,.15,.31],[.05,.59,.11,.24],[-.35,.43,-.17,.21]];
    g.translate(32,63);
    for(let i=0;i<blades.length;i++){
      const [x,y,mid,cy]=blades[i],w=1.6;
      const grad=g.createLinearGradient(0,0,x*64,-y*64);grad.addColorStop(0,'#29492a');grad.addColorStop(1,i%3===0?'#7b9863':'#507443');g.fillStyle=grad;
      g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(mid*64-w,-cy*64,x*64,-y*64);g.quadraticCurveTo(mid*64+w,-cy*64,w,0);g.closePath();g.fill();
    }return tuft
  }
  function shadowAt(g,p,scale=1,rank=1,offX=0,offY=0){
    if(p.z<.14)return;
    g.globalAlpha=(p.alpha??1)*.54;g.setTransform(scale,0,0,scale,-offX*scale,-offY*scale);
    g.fillStyle='#08140b';g.beginPath();g.ellipse(p.x,p.y,p.size*.31,p.size*.068,0,0,TAU);g.fill()
  }
  const BAND_ROWS=8;
  function bandKey(p){
    return p.row===undefined?'crest':'world:'+Math.floor(p.row/BAND_ROWS);
  }
  function liveWeight(key){
    if(key==='crest')return 0;
    const i=Number(key.slice(6))*BAND_ROWS+(BAND_ROWS-1)*.5;
    const d=i*ROW-camera;
    // A depth band stays in the same world block from far horizon to foreground.
    // It transitions smoothly into individual rendering rather than popping when
    // its last few rows cross a threshold.
    return 1-smooth((d-1.57)/.34)
  }
  function bandJob(key,group,t){
    // Immutable world-space snapshot: rasterising in increments never mixes
    // camera positions inside a cached depth band.
    const plants=group.map(p=>({...p,wind:windFor(p)}));
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const p of plants){left=Math.min(left,p.x-p.size*.8);top=Math.min(top,p.y-p.size*1.17);right=Math.max(right,p.x+p.size*.8);bottom=Math.max(bottom,p.y+p.size*.22)}
    left=Math.floor(left);top=Math.floor(top);right=Math.ceil(right);bottom=Math.ceil(bottom);
    const width=Math.max(1,right-left),height=Math.max(1,bottom-top),d=Math.min(P*1.10,1.15);
    const can=make(Math.round(width*d),Math.round(height*d)),g=can.getContext('2d');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
    const ref=plants[Math.floor(plants.length/2)];
    return {key,plants,g,canvas:can,left,top,width,height,d,rx:ref.x,ry:ref.y,rz:ref.z,worldX:ref.worldX,worldZ:ref.worldZ,phase:ref.phase,length:plants.length,time:t,camera,cursor:0,tick:cycle}
  }
  function paintJob(job,max){
    const end=Math.min(job.plants.length,job.cursor+max);
    for(let i=job.cursor;i<end;i++){
      const p=job.plants[i]; // each attached shadow and cutting is rasterized together
      if(p.z>.18)shadowAt(job.g,p,job.d,1,job.left,job.top);
      renderPlant(job.g,p,p.wind,job.d,job.left,job.top);
    }
    job.cursor=end;
    if(end===job.plants.length){
      job.plants=null;job.g=null;
      const old=rowsCache.get(job.key);
      if(old){old.previous=null;job.previous=old;job.swapTime=performance.now()}
      rowsCache.set(job.key,job);pending.delete(job.key);return true
    }return false
  }
  function bandPose(e){
    if(e.worldZ===undefined)return {x:e.rx,y:e.ry,z:e.rz};
    const z=1/Math.max(.7,e.worldZ-camera),x=W*.5+(e.worldX-Math.sin(camera*.31)*.055)*H*.91*z;
    return {x,y:groundAt(x,z),z}
  }
  function paintGround2d(g){
    if(!groundTile&&typeof window.createMeadowSoilTile==='function'){
      const source=window.createMeadowSoilTile(),side=96;
      groundTile=make(3072,768);const gc=groundTile.getContext('2d');
      gc.imageSmoothingEnabled=true;gc.imageSmoothingQuality='high';
      for(let y=0;y<groundTile.height;y+=side)for(let x=0;x<groundTile.width;x+=side)gc.drawImage(source,x,y,side,side);
    }
    if(!groundTile)return;
    const h=horizon(),A=H-h+H*.15,worldScale=96*1.65,sway=Math.sin(camera*.31)*.055;
    const mod=(x,n)=>((x%n)+n)%n;
    let y=h+H*.115;
    const step=Math.max(14,(H-y)/20);
    while(y<H){
      const end=Math.min(H,y+step),z0=(y-h)/A,z1=(end-h)/A,z=(z0+z1)*.5;
      const sw=W*worldScale/(H*.91*z),sh=Math.max(1,(1/z0-1/z1)*worldScale);
      const sx=mod((sway-W*.5/(H*.91*z))*worldScale,96),sy=mod((camera+1/z1)*worldScale,96);
      if(sx+sw<=groundTile.width&&sy+sh<=groundTile.height){
        // Exact integer-aligned scan boundaries avoid a bright/dark seam where
        // neighboring tissue strips meet on high-DPI displays.
        const py=Math.round(y*P),pe=Math.round(end*P);
        g.globalAlpha=.14*smooth((y-h-H*.105)/(.20*H));g.setTransform(1,0,0,-1,0,pe);
        g.drawImage(groundTile,sx,sy,sw,sh,0,0,front.width,Math.max(1,pe-py))
      }y=end;
    }
    g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
  }
  function drawBand(g,e,opacity){
    if(opacity<.009)return;
    const pose=bandPose(e),zoom=pose.z/e.rz,shear=reduce.matches?0:.009*Math.sin(breeze*1.08+e.phase);
    const tx=pose.x+(e.left-e.rx)*zoom-shear*(e.ry-e.top)*zoom,ty=pose.y+(e.top-e.ry)*zoom;
    g.globalAlpha=opacity;g.setTransform(P*zoom,0,P*shear*zoom,P*zoom,P*tx,P*ty);
    g.drawImage(e.canvas,0,0,e.width,e.height);
  }
  function paintField2d(g,t){
    // Each stable world block is projected every display frame. When its cached
    // texture is refreshed, the images cross-fade at the current eye position.
    paintGround2d(g);
    const groups=new Map(),close=[];
    for(const p of flower){
      const key=bandKey(p);let arr=groups.get(key);if(!arr){arr=[];groups.set(key,arr)}arr.push(p)
    }
    let budget=82,selected=null,priority=-1;
    for(const [key,list] of groups){
      const live=liveWeight(key),cached=1-live;
      if(live>.01)for(const p of list)close.push([p,live]);
      if(cached<.01)continue;
      let e=rowsCache.get(key);
      if(!e){
        if(!t){const job=bandJob(key,list,t);paintJob(job,list.length);e=rowsCache.get(key)}
        else if(!pending.has(key))pending.set(key,bandJob(key,list,t));
      }
      if(e){
        e.tick=cycle;const pose=bandPose(e),zoom=pose.z/e.rz;
        const blend=e.previous&&t?smooth((t-e.swapTime)/130):1;
        if(e.previous&&blend<1)drawBand(g,e.previous,cached*(1-blend));
        else e.previous=null;
        drawBand(g,e,cached*blend);
        const active=pointer.active&&list.some(p=>Math.abs(p.dx)+Math.abs(p.dy)>.15);
        const age=t-e.time,score=(active?3:0)+Math.abs(zoom-1)*32+Math.min(3,age/2100)+Math.abs(list.length-e.length)/Math.max(1,e.length);
        if(!pending.has(key)&&t&&(score>priority)&&(active||Math.abs(zoom-1)>.022||age>1850||Math.abs(list.length-e.length)>e.length*.12)){selected=[key,list];priority=score}
      }
    }
    if(selected&&pending.size<2)pending.set(selected[0],bandJob(selected[0],selected[1],t));
    for(const [key,job] of pending){
      if(!groups.has(key)||liveWeight(key)>.99){pending.delete(key);continue}
      const count=Math.min(budget,job.plants.length-job.cursor);
      if(count>0){paintJob(job,count);budget-=count}
      if(budget<=0)break
    }
    if(cycle%40===0)for(const [key,e] of rowsCache)if(e.tick<cycle-60)rowsCache.delete(key);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
    g.setTransform(P,0,0,P,0,0);g.fillStyle='rgba(3,12,6,.52)';g.globalAlpha=1;g.beginPath();
    for(const [p,opacity] of close)if(opacity>.55){g.moveTo(p.x+p.size*.32,p.y);g.ellipse(p.x,p.y,p.size*.32,p.size*.069,0,0,TAU)}
    g.fill();
    for(const [p,opacity] of close){
      const a=p.alpha;p.alpha=(a??1)*opacity;renderPlant(g,p,windFor(p));p.alpha=a
    }
    g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
  }
  function paint(t=0,canvasCtx=ctx){
    canvasCtx.globalAlpha=1;canvasCtx.setTransform(1,0,0,1,0,0);canvasCtx.clearRect(0,0,front.width,front.height);
    if(renderer){
      // One world camera, one timestamp and one draw for every plant at every depth.
      renderer.draw(flower,camera,Math.sin(camera*.31)*.055,horizon(),windFor);
    }else{
      paintField2d(canvasCtx,t)
    }
    paintMeteor(canvasCtx,t);
    canvasCtx.globalAlpha=1;canvasCtx.setTransform(1,0,0,1,0,0);
  }
  function checkFrameTime(elapsed){
    // No browser identification leaves this device. Use actual frame times to
    // balance fill-rate on unusual GPUs / battery-saving devices.
    if(elapsed>.15||elapsed<.003)return;
    perfFrames++;perfSum+=elapsed;
    if(perfFrames<(renderer?28:48))return;
    const mean=perfSum/perfFrames;perfFrames=0;perfSum=0;
    if(renderer&&mean>.068&&adaptations===0){
      renderer=null;meadowLayer?.remove();meadowLayer=null;renderMode='canvas';stage.dataset.renderMode=renderMode;
      P=Math.min(D,1.25,Math.max(.72,Math.sqrt(980000/(W*H))));
      front.width=Math.round(W*P);front.height=Math.round(H*P);
      rowsCache.clear();pending.clear();adaptations++;
      paint();return;
    }
    if(!renderer&&mean>.046&&P>.66&&adaptations<2){
      P=Math.max(.64,P*.86);front.width=Math.round(W*P);front.height=Math.round(H*P);
      // Existing depth textures can be resampled; no forced world reset or jump.
      adaptations++;
    }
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
    const step=0;
    if(!reduce.matches && lastPaint && t-lastPaint<step-1){frame=requestAnimationFrame(draw);return;}
    lastPaint=t; const elapsed=previous?clamp((t-previous)/1000,.002,.15):1/30,dt=Math.min(elapsed,.055);previous=t;
    if(!reduce.matches){checkFrameTime(elapsed);breeze+=elapsed;camera+=elapsed*(.107+.013*Math.sin(breeze*.21));reproject()}let motion=false;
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
  function queue(){if(!frame&&ready&&!document.hidden&&!reduce.matches){previous=0;lastPaint=0;frame=requestAnimationFrame(draw)}}
  function move(e){
    if(reduce.matches||!ready)return;
    if(e.pointerType==='touch'&&e.type==='pointermove'&&pointer.id!==e.pointerId)return;
    clearTimeout(touchTail);const r=stage.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;
    pointer.active=true;pointer.kind=e.pointerType;
    if(e.type==='pointerdown')pointer.id=e.pointerId;queue()
  }
  function leave(){clearTimeout(touchTail);pointer.active=false;pointer.id=null;queue()}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;previous=0}
  function rest(){resetMeteor();pointer.active=false;pointer.id=null;for(const p of flower)p.dx=p.dy=p.vx=p.vy=0;stop();if(ready){if(reduce.matches){rowsCache.clear();pending.clear()}paint()}}
  function layout(){
    resizeRAF=0;const b=stage.getBoundingClientRect(),w=Math.max(1,Math.round(b.width)),h=Math.max(1,Math.round(b.height));
    const d=Math.min(window.devicePixelRatio||1,2,Math.max(1,Math.sqrt(5000000/(w*h))));
    if(W===w&&H===h&&Math.abs(D-d)<.01&&ready)return;
    W=w;H=h;D=d;portrait=W/H<.9;perfFrames=perfSum=adaptations=0;
    back.width=Math.round(W*D);back.height=Math.round(H*D);
    bg.setTransform(D,0,0,D,0,0);sky();if(texture){
      initRenderer();
      P=renderer?Math.min(D,1.2):Math.min(D,1.25,Math.max(.72,Math.sqrt(980000/(W*H))));
      front.width=Math.round(W*P);front.height=Math.round(H*P);
      if(renderer)renderer.resize(W,H,D);build();paint();ready=true;stage.dataset.ready='true';queue()
    }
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

