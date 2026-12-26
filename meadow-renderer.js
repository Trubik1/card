/* GPU sprite batch and a world-projected meadow surface. No external runtime. */
(() => {
  'use strict';
  const quad=new Float32Array([0,0, 1,0, 0,1, 0,1, 1,0, 1,1]);
  const groundVertex=`
    attribute vec2 aCorner;
    varying vec2 vScreen;
    void main(){vScreen=aCorner;gl_Position=vec4(aCorner.x*2.0-1.0,1.0-aCorner.y*2.0,0.0,1.0);}
  `;
  const groundFragment=`
    precision highp float;
    varying vec2 vScreen;
    uniform vec2 uSize;
    uniform float uHorizon,uCamera,uSway;
    uniform sampler2D uSoil,uRelief;
    void main(){
      float t=vScreen.x;
      float H=uSize.y;
      // The precomputed cross-section is a fractional height; interpolate
      // in x rather than running expensive exponential functions per pixel.
      vec2 r=texture2D(uRelief,vec2(t,.5)).rg;float relief=((r.r*255.0+r.g*255.0/256.0)/255.996-.5)*.40*H;
      float z=(vScreen.y*H-uHorizon-relief)/(H-uHorizon+H*.15-relief);
      if(z<=.003)discard;
      float reciprocal=1.0/max(z,.019);
      vec2 world=vec2((t-.5)*uSize.x/(H*.91)*reciprocal+uSway,uCamera+reciprocal);
      vec3 soil=texture2D(uSoil,world*1.65).rgb;
      float proximity=smoothstep(.025,.14,z);
      vec3 base=mix(vec3(.099,.170,.139),vec3(.052,.107,.060),smoothstep(.1,1.16,z));
      // Every grain and grass tuft shares the inverse projection of flower roots.
      // The mist fades to the stationary distant ridge, rather than making a hard seam.
      vec3 colour=base*(.53+soil*.93)+vec3(.012,.019,.008)*(soil.g-.5)*proximity;
      colour=mix(base,colour,proximity);
      float opacity=smoothstep(.012,.052,z);
      gl_FragColor=vec4(colour*opacity,opacity);
    }
  `;
  const plantVertex=`
    attribute vec2 aCorner;
    attribute vec4 aRoot;   // x, y, size, angle
    attribute vec4 aStyle;  // flip, squash, species, tint
    attribute vec2 aLight;  // alpha, depth
    uniform vec2 uSize;
    uniform float uShadow;
    varying vec2 vUv,vLocal;
    varying vec3 vStyle;
    void main(){
      float s=aRoot.z;
      vec2 pos;
      if(uShadow>.5){
        vec2 local=aCorner-vec2(.5,.48);
        // Contact patch stays at the world-space root, independent of wind and touch.
        pos=aRoot.xy+vec2(local.x*s*.58,local.y*s*.14);
      } else {
        vec2 p=vec2((aCorner.x-.5)*aStyle.x,(aCorner.y-.984)*aStyle.y)*s;
        float c=cos(aRoot.w),sn=sin(aRoot.w);
        pos=aRoot.xy+vec2(c*p.x-sn*p.y,sn*p.x+c*p.y);
      }
      vLocal=aCorner;
      vec2 cell=vec2(mod(aStyle.z,4.0),floor(aStyle.z/4.0));
      // Species are laid out in a POT atlas with four cells on each row.
      vUv=(cell+aCorner)/vec2(4.0,2.0);
      vStyle=vec3(aStyle.w,aLight.x,aLight.y);
      gl_Position=uShadow>.5&&aLight.y<.14?vec4(3.0,3.0,0.0,1.0):vec4(pos.x/uSize.x*2.0-1.0,1.0-pos.y/uSize.y*2.0,0.0,1.0);
    }
  `;
  const plantFragment=`
    precision highp float;
    uniform sampler2D uPlants;
    uniform float uShadow;
    varying vec2 vUv,vLocal;
    varying vec3 vStyle;
    void main(){
      if(uShadow>.5){
        vec2 p=(vLocal-vec2(.5,.48))*2.0;
        float core=1.0-smoothstep(.04,1.0,dot(p,p));
        float a=core*min(.69,vStyle.z*1.50)*vStyle.y;
        // A soft pooled shadow sinks into the soil instead of floating with the head.
        gl_FragColor=vec4(vec3(.009,.021,.012)*a,a);
      }else{
        vec4 colour=texture2D(uPlants,vUv);
        if(colour.a<.014)discard;
        colour.rgb=mix(colour.rgb,vec3(.035,.122,.106)*colour.a,vStyle.x);
        gl_FragColor=colour*vStyle.y;
      }
    }
  `;
  function warmPoppy(g,x,y,side){
    const img=g.getImageData(x,y,side,side),a=img.data;
    for(let i=0;i<a.length;i+=4){
      if(a[i+3]<8)continue;
      const r=a[i],gr=a[i+1],b=a[i+2],mx=Math.max(r,gr,b);
      // Leave the golden stamens and green stem alone; affect only the nearly
      // neutral, light petals. A muted salmon rose reads naturally in moonlight.
      const neutral=Math.max(0,Math.min(1,(b/Math.max(mx,1)-.43)/.40));
      const green=Math.max(0,Math.min(1,(gr-r+8)/40));
      const strength=neutral*(1-green)*Math.max(0,Math.min(1,(mx-55)/75))*.93;
      a[i]=Math.round(r+(Math.min(255,r*.99+15)-r)*strength);
      a[i+1]=Math.round(gr+(gr*.53+14-gr)*strength);
      a[i+2]=Math.round(b+(b*.58+17-b)*strength);
    }
    g.putImageData(img,x,y);
  }
  window.paintMeadowWarmPoppy=warmPoppy;
  function atlas(texture,cell){
    const c=document.createElement('canvas');c.width=cell*4;c.height=cell*2;
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const s=texture.naturalWidth/3;
    for(let i=0;i<6;i++)g.drawImage(texture,(i%3)*s,Math.floor(i/3)*s,s,s,(i%4)*cell,Math.floor(i/4)*cell,cell,cell);
    g.drawImage(texture,s,0,s,s,cell*3,cell,cell,cell);warmPoppy(g,cell*3,cell,cell);
    g.save();g.translate(cell*2.5,cell*1.985);
    const blades=[[-.31,.65,-.19,.30],[-.22,.88,-.12,.43],[-.10,.66,-.13,.31],[.02,.96,-.02,.45],[.18,.80,.10,.35],[.30,.57,.15,.31],[.05,.59,.11,.24],[-.35,.43,-.17,.21]];
    for(let i=0;i<blades.length;i++){
      const [x,y,mid,cy]=blades[i],w=.027*cell;
      const grad=g.createLinearGradient(0,0,x*cell,-y*cell);grad.addColorStop(0,'#294d2c');grad.addColorStop(1,i%3===0?'#799866':'#527744');g.fillStyle=grad;
      g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(mid*cell-w,-cy*cell,x*cell,-y*cell);g.quadraticCurveTo(mid*cell+w,-cy*cell,w,0);g.closePath();g.fill();
    }g.restore();
    return c;
  }
  function soilTile(){
    const c=document.createElement('canvas'),N=256;c.width=c.height=N;
    const g=c.getContext('2d'),data=g.createImageData(N,N);
    // Seamless multi-scale noise with no visible square edges under forward travel.
    const hash=(x,y,s)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1446647);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
    const wrap=(x,m)=>(x%m+m)%m;
    function noise(x,y,n,s){
      const u=x*n/N,v=y*n/N,ix=Math.floor(u),iy=Math.floor(v);
      let fx=u-ix,fy=v-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
      const a=hash(wrap(ix,n),wrap(iy,n),s),b=hash(wrap(ix+1,n),wrap(iy,n),s);
      const cc=hash(wrap(ix,n),wrap(iy+1,n),s),d=hash(wrap(ix+1,n),wrap(iy+1,n),s);
      return (a+(b-a)*fx)*(1-fy)+(cc+(d-cc)*fx)*fy;
    }
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const a=noise(x,y,5,2),b=noise(x,y,17,7),d=noise(x,y,57,4);
      const leaf=noise(x,y,89,5),v=Math.min(1,.15+.37*a+.26*b+.18*d+.10*leaf);
      const i=(y*N+x)*4;
      data.data[i]=v*213;data.data[i+1]=Math.min(255,v*236+8);data.data[i+2]=v*200;data.data[i+3]=255;
    }
    g.putImageData(data,0,0);
    // Minute soft root hummocks; density/size are in ground-space, not screen-space.
    for(let j=0;j<450;j++){
      const x=hash(j,1,33)*N,y=hash(j,3,63)*N,r=1+hash(j,5,11)*3;
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        const cx=x+dx*N,cy=y+dy*N;
        if(cx<-r||cx>N+r||cy<-r||cy>N+r)continue;
        const grad=g.createRadialGradient(cx,cy,0,cx,cy,r);grad.addColorStop(0,'rgba(157,174,125,.25)');grad.addColorStop(1,'rgba(82,103,65,0)');
        g.fillStyle=grad;g.fillRect(cx-r,cy-r,r*2,r*2);
      }
    }
    for(let j=0;j<1300;j++){
      const x=hash(j,4,illSeed)*N,y=hash(j,8,91)*N,len=1.3+hash(j,9,21)*4;
      const shade=hash(j,10,9);
      g.strokeStyle=shade>.5?'rgba(147,169,117,.24)':'rgba(49,74,42,.26)';g.lineWidth=.55;
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        const cx=x+dx*N,cy=y+dy*N;
        if(cx<-len||cx>N+len||cy<-len||cy>N+len)continue;
        g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+(shade-.5)*len*.8,cy-len*.6,cx+(shade-.5)*len,cy-len);g.stroke();
      }
    }
    return c;
  }
  const illSeed=123;
  window.createMeadowSoilTile=soilTile;
  window.createMeadowRenderer=function(canvas,texture){
    let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'default'});}catch(_){return null}
    const inst=gl&&gl.getExtension('ANGLE_instanced_arrays');if(!gl||!inst)return null;
    const info=gl.getExtension('WEBGL_debug_renderer_info');
    const driver=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
    if(/swiftshader|llvmpipe|software|softpipe/i.test(driver)){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}

    function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error('Meadow shader failed')}return s}
    function program(v,f,names){
      const p=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,v),fs=shader(gl.FRAGMENT_SHADER,f);
      gl.attachShader(p,vs);gl.attachShader(p,fs);names.forEach((name,i)=>gl.bindAttribLocation(p,i,name));
      gl.linkProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);throw Error('Meadow link failed')}return p;
    }
    function imageTexture(c,repeat,unit){
      const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);return tx
    }
    let gp,pp,plants,soil,relief,quadBuffer,instanceBuffer,packed=new Float32Array(16384*10),capacity=packed.byteLength;
    try{
      gp=program(groundVertex,groundFragment,['aCorner']);
      pp=program(plantVertex,plantFragment,['aCorner','aRoot','aStyle','aLight']);
      plants=imageTexture(atlas(texture,texture.naturalWidth>1000?512:256),false,0);
      soil=imageTexture(soilTile(),true,1);
      const profile=document.createElement('canvas');profile.width=1024;profile.height=1;
      const pc=profile.getContext('2d'),pix=pc.createImageData(1024,1);
      for(let i=0;i<1024;i++){
        const t=(i+.5)/1024,r1=(t-1.03)/.245,r2=(t+.02)/.16;
        const y=-(.103*Math.exp(-r1*r1)+.045*Math.exp(-r2*r2)+.028*Math.sin(t*6.2+1.3))+.014*Math.sin(t*7.1+.5)+.009*Math.sin(t*12.1+1.3);
        const v=Math.round(Math.min(1,Math.max(0,y/.4+.5))*65535);
        pix.data[i*4]=v>>>8;pix.data[i*4+1]=v&255;pix.data[i*4+2]=0;pix.data[i*4+3]=255;
      }pc.putImageData(pix,0,0);relief=imageTexture(profile,false,2);
      quadBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);gl.bufferData(gl.ARRAY_BUFFER,quad,gl.STATIC_DRAW);
      instanceBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);gl.bufferData(gl.ARRAY_BUFFER,capacity,gl.DYNAMIC_DRAW);
    }catch(_){return null}
    const U=(p,n)=>gl.getUniformLocation(p,n),gu={size:U(gp,'uSize'),horizon:U(gp,'uHorizon'),camera:U(gp,'uCamera'),sway:U(gp,'uSway'),soil:U(gp,'uSoil'),relief:U(gp,'uRelief')};
    const pu={size:U(pp,'uSize'),shadow:U(pp,'uShadow'),plants:U(pp,'uPlants')};
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
    let W=1,H=1;
    function resize(w,h,d){
      W=w;H=h;const scale=Math.min(d,1.55,Math.max(1,Math.sqrt(2800000/w/h)));
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);gl.viewport(0,0,canvas.width,canvas.height);
    }
    function pack(list,wind,still){
      if(list.length*20>packed.length){packed=new Float32Array(Math.ceil(list.length*2.1)*10);capacity=0}
      let o=0;
      for(const p of list){
        const s=p.size,a=p.bend+wind(p)+Math.atan2(p.dx,s*.80)*.97;
        if(p.z>.23&&p.type!==5){
          packed[o++]=p.x+p.flip*s*.035;packed[o++]=p.y+s*.014;packed[o++]=s*.28;packed[o++]=0;
          packed[o++]=p.flip;packed[o++]=1;packed[o++]=6;packed[o++]=.23;
          packed[o++]=(p.alpha??1)*.9;packed[o++]=p.z;
        }
        packed[o++]=p.x;packed[o++]=p.y;packed[o++]=s;packed[o++]=a;
        packed[o++]=p.flip;packed[o++]=Math.max(.56,Math.min(1.28,1-p.dy/(s*.85)));
        packed[o++]=p.type;packed[o++]=p.z<.055?.39:p.z<.23?.32:.19;
        packed[o++]=p.alpha??1;packed[o++]=p.z;
      }return o
    }
    function draw(list,camera,sway,horizon,wind){
      if(gl.isContextLost())return false;
      const n=pack(list,wind);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(gp);gl.uniform2f(gu.size,W,H);gl.uniform1f(gu.camera,camera);gl.uniform1f(gu.sway,sway);gl.uniform1f(gu.horizon,horizon);gl.uniform1i(gu.soil,1);gl.uniform1i(gu.relief,2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,relief);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,soil);
      gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);inst.vertexAttribDivisorANGLE(0,0);
      // Ground and all flowers share the very same camera position, no delayed layer.
      for(let i=1;i<=3;i++){gl.disableVertexAttribArray(i);inst.vertexAttribDivisorANGLE(i,0)}
      gl.drawArrays(gl.TRIANGLES,0,6);
      if(!n)return true;
      gl.useProgram(pp);gl.uniform2f(pu.size,W,H);gl.uniform1i(pu.plants,0);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,plants);
      gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);
      if(capacity<packed.byteLength){capacity=packed.byteLength;gl.bufferData(gl.ARRAY_BUFFER,capacity,gl.DYNAMIC_DRAW)}
      gl.bufferSubData(gl.ARRAY_BUFFER,0,packed.subarray(0,n));
      for(let i=1;i<=3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?2:4,gl.FLOAT,false,40,(i-1)*16);inst.vertexAttribDivisorANGLE(i,1)}
      gl.uniform1f(pu.shadow,1);inst.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,n/10);
      gl.uniform1f(pu.shadow,0);inst.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,n/10);
      return true
    }
    return {resize,draw}
  }
})();
