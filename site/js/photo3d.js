'use strict';
/* InsightFlux photo scenes: real photographs with real depth, moving in 3D with the scroll.
   Every photo has a depth map. The shader follows each view ray into that depth, so near things
   slide over far things as the camera moves. Shared by the pages in site/ and by insightflux-3d.html.

   Change a picture:  edit SCENES below (photo names are the files in assets/photos/).
   Add a picture:     python site-src/make-photo.py my-photo.jpg name   → writes assets/photos/name.js
   Photos are small scripts, not .webp files, because WebGL may not read image files on file:// pages. */
window.PHOTO3D=(()=>{
  const BASE=document.currentScript.src.replace(/js\/photo3d\.js.*$/,'')+'assets/photos/';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};

  /* ───────────── Scenes ─────────────
     yaw, pitch, dist: camera, scrubbed [from,to] while a chapter is pinned
     cards: [photo, x, y, z, width, turn]   the first card is the main picture
     Written for a picture on the right of the text; a chapter with its picture on the left is mirrored. */
  const S=(yaw,pitch,dist,cards,o={})=>({yaw,pitch,dist,sy:0,floor:1,cards,...o});
  const trio=(a,b,c)=>[[a,0,.2,0,6,0],[b,2.35,-1.95,1.6,2.5,-.16],[c,-2.1,2.15,-1.6,2.9,.14]];
  const HOME=['robot','dashboard','developer','warehouse','teamwork','payment','chip','charts','code','phone','handshake','office'];
  const SCENES={
    drift:S([-.05,.12],[.02,.05],[16,13],[['dashboard',3.3,2.5,-6,2.6,-.3],['warehouse',3.3,-1.7,-4,2.1,-.35],['code',-2.5,-1.1,-6,2.4,.35]],{floor:0,soft:.7}),
    empty:S([0,0],[0,0],[16,16],[],{floor:0}),
    vortex:S([-.12,.12],[.05,.12],[17,14.5],HOME.concat(HOME.slice(0,4)).map(p=>[p,0,0,0,2.15,0]),{move:'vortex',floor:.5}),
    field:S([-.05,.05],[.1,.06],[17,16],HOME.map(p=>[p,0,0,0,3.9,0]),{move:'arc',sy:-.7,floor:.4}),
    core:S([-.42,.26],[.06,.12],[17,15],trio('robot','chip','code'),{sy:.02}),
    bars:S([-.44,.2],[.08,.05],[17,15],trio('dashboard','charts','market')),
    window:S([-.42,.2],[.06,.1],[17,15],trio('developer','code','laptop')),
    invoice:S([-.42,.2],[.07,.04],[17,15],trio('payment','calculator','shop')),
    rack:S([-.42,.22],[.1,.05],[17,15],trio('warehouse','boxes','dashboard')),
    ribbon:S([-.42,.24],[.05,.12],[17,15],trio('city','earth','phone')),
    mark:S([-.4,.2],[.07,.04],[17,15],trio('office','teamwork','handshake')),
    phone:S([-.44,.2],[.07,.04],[17,15],trio('phone','apps','developer')),
    crm:S([-.42,.2],[.08,.05],[17,15],trio('handshake','meeting','phone')),
    envelope:S([-.42,.2],[.08,.04],[17,15],trio('writing','phone','handshake')),
    shield:S([-.4,.2],[.06,.04],[17,15],trio('lock','code','chip')),
    donut:S([-.42,.24],[.1,.05],[17,15],trio('charts','dashboard','market')),
    stairs:S([-.42,.2],[.08,.05],[17,15],trio('training','laptop','teamwork')),
    packs:S([-.4,.22],[.08,.05],[17,15],trio('coins','calculator','charts')),
    kit:S([-.42,.22],[.1,.05],[17,15],trio('desk','payment','warehouse')),
    team:S([-.4,.2],[.06,.04],[17,15],trio('teamwork','meeting','training'))
  };

  /* ───────────── Photo loading: one script per picture, nearest chapter first ───────────── */
  const shots={},waiting={};
  const picture=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=no;i.src=src});
  function load(name){
    return shots[name]||(shots[name]=new Promise((ok,no)=>{
      waiting[name]=(w,h,rgb,depth)=>Promise.all([picture(rgb),picture(depth)]).then(([a,b])=>ok({w,h,rgb:a,depth:b}),no);
      const s=document.createElement('script');s.src=BASE+name+'.js';s.async=true;s.onerror=()=>no(Error('photo '+name+' is missing'));document.head.append(s)}));
  }

  const HEAD='#version 300 es\nprecision highp float;\n';
  const VS=HEAD+`layout(location=0) in vec2 a; uniform mat4 uVP,uM; uniform vec2 uHalf; out vec2 vP;
  void main(){vP=a*uHalf;gl_Position=uVP*uM*vec4(vP,0.,1.);}`;
  const RBOX='float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}\n';
  const FS=HEAD+RBOX+`in vec2 vP; out vec4 o;
  uniform sampler2D uPhoto,uDepth; uniform vec2 uHalf; uniform vec3 uEye; uniform float uDeep,uRound,uAlpha,uSheen,uFar; uniform vec3 uFog;
  const float ZOOM=.84;                                   /* spare picture kept outside the frame for the camera to find */
  vec2 at(vec2 p){return clamp(p/(uHalf*2.)*ZOOM+.5,.002,.998)*vec2(1.,-1.)+vec2(0.,1.);}
  float dep(vec2 p){return textureLod(uDepth,at(p),0.).r;}
  void main(){
    float d=rbox(vP,uHalf,uRound),aa=fwidth(d),mask=1.-smoothstep(-aa,aa*.3,d); if(mask<=0.)discard;
    vec3 v=vec3(vP,0.)-uEye; vec2 run=v.xy/max(-v.z,.001); run*=min(1.,1.1/max(length(run),.001));   /* sideways travel per unit of depth */
    float front=.3*uDeep,back=-.7*uDeep; const int N=64;
    float h=front,step_=(front-back)/float(N),prev=h; vec2 q=vP-run*h; float gap=1.,last=1.;
    for(int i=0;i<=N;i++){q=vP-run*h;gap=h-mix(back,front,dep(q));if(gap<=0.)break;last=gap;prev=h;h-=step_;}
    float lo=h,hi=prev; for(int i=0;i<5;i++){float m=(lo+hi)*.5;if(m-mix(back,front,dep(vP-run*m))<=0.)lo=m;else hi=m;}
    q=vP-run*hi;
    vec2 g=at(vP); vec3 c=textureGrad(uPhoto,at(q),dFdx(g),dFdy(g)).rgb;
    vec3 V=normalize(v); float s=dot(vP/uHalf,vec2(.55,.35))+V.x*2.6-uSheen;            /* soft window light crossing the glass */
    c+=(.10*smoothstep(.34,0.,abs(s))+.05*smoothstep(.09,0.,abs(s-.52)))*(1.-c*.6);
    c+=smoothstep(-.055,-.005,d)*(.10+.22*smoothstep(-.4,1.,(vP.y/uHalf.y-vP.x/uHalf.x)*.5));  /* lit rim */
    c=mix(c,uFog,uFar); float al=mask*uAlpha; o=vec4(c*al,al);
  }`;
  const SS=HEAD+RBOX+`in vec2 vP; out vec4 o; uniform vec2 uHalf,uBox; uniform float uBlur,uAlpha;
  void main(){float d=rbox(vP,uBox,min(.3,min(uBox.x,uBox.y))),s=1.-smoothstep(-uBlur,uBlur,d);float a=s*s*uAlpha;o=vec4(vec3(.09,.04,.045)*a,a);}`;

  /* column-major matrices */
  const norm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const look=e=>{const z=norm(e),x=norm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
  const place=(x,y,z,ry,rx)=>{const c=Math.cos(ry),s=Math.sin(ry),C=Math.cos(rx),Q=Math.sin(rx);return[c,0,-s,0,s*Q,C,c*Q,0,s*C,-Q,c*C,0,x,y,z,1]};
  const FLOOR=-3.1;

  function create(cv,{phone,reduced,fog=[.96,.94,.9]}){
    const gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,powerPreference:'high-performance'});
    if(!gl)return null;                                   /* the page stays complete without 3D */
    const program=(v,f)=>{
      const p=gl.createProgram();
      for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
        if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
      gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
      return{p,u}};
    let photo,shadow;
    try{photo=program(VS,FS);shadow=program(VS,SS)}catch(e){console.warn('3D photos disabled:',e.message);return null}
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');

    /* textures arrive one per frame, so scrolling never stutters */
    const ready={},queue=[],asked=new Set(),failed=new Set();
    const texture=(im,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,mip?gl.RGBA8:gl.R8,mip?gl.RGBA:gl.RED,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip){gl.generateMipmap(gl.TEXTURE_2D);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}return t};
    const want=form=>SCENES[form].cards.forEach(([n])=>{if(asked.has(n))return;asked.add(n);load(n).then(s=>queue.push([n,s]),e=>{console.warn(e.message);failed.add(n)})});

    let ratio=Math.min(devicePixelRatio||1,1.75),W=0,H=0,slow=0,pace=.016,lost=false;
    cv.addEventListener('webglcontextlost',()=>{lost=true;cv.style.display='none'});
    const quad=(pr,vp,m,hx,hy)=>{gl.uniformMatrix4fv(pr.u.uVP,false,vp);gl.uniformMatrix4fv(pr.u.uM,false,m);gl.uniform2f(pr.u.uHalf,hx,hy)};

    /* where a card is right now. out: 0 in place → 1 gone past the camera; inn: 0 still far away → 1 in place */
    function pose(sc,c,i,n,time,hold,inn,out){
      let[name,x,y,z,w,ry]=c,rx=0,al=1,far=0;const f=time*.5+i*2.1;
      if(sc.move==='vortex'){
        const k=(i+.5)/n,a=k*Math.PI*2*2.35+time*.13+hold*1.5,R=mix(1.7+k*2.7,1.5+k*2.1,hold);
        x=Math.sin(a)*R;z=Math.cos(a)*R;y=(k-.5)*6.6;ry=clamp(x*.2,-.7,.7);far=ease(1,-4.5,z)*.5;w*=.8+k*.35;
      }else if(sc.move==='arc'){
        const a=((i/n+time*.006+hold*.07)%1-.5)*Math.PI*2,R=9.2;                       /* a slow wall of photos curving away from the camera */
        x=Math.sin(a)*R;z=Math.cos(a)*R-R;y=.5+Math.sin(a*2+time*.4)*.18;ry=a;al=ease(1.45,1.05,Math.abs(a));far=ease(.5,1.5,Math.abs(a))*.55;
      }else{y+=Math.sin(f)*.075;ry+=Math.sin(f*.8)*.035;rx=Math.cos(f*.7)*.02;if(sc.soft)al=sc.soft}
      if(inn<1){const d=(i%5)*.07,k=1-Math.pow(1-clamp((inn-d)/(1-.28)),3),r=1-k,side=i%2?1:-1;z-=r*7;y-=r*(1.6+i%3*.5);x+=r*side*1.6;ry+=r*side*1.25;rx-=r*.35;al*=ease(0,.55,k)}
      if(out>0){const d=((n-1-i)%5)*.05,k=clamp((out-d)/(1-.2)),r=k*k,side=i%2?1:-1;z+=r*4.5;y+=r*(3.2+i%3*.6);x+=r*side*1.1;ry-=r*side*.9;rx+=r*.4;al*=1-ease(.4,.95,k)}
      return{name,x,y,z,w,ry,rx,al,far,i};
    }

    function group(form,side,hold,time,px,py,inn,out){
      const sc=SCENES[form],aspect=W/H,tall=aspect<1.05,isPhone=phone.matches,home=form==='drift',flip=side<0?-1:1;
      if(home&&tall)return;                               /* a narrow hero has no free space behind its text */
      const sway=reduced?0:Math.sin(time*.45)*.05,lift=reduced?0:Math.cos(time*.37)*.022;
      const yaw=mix(sc.yaw[0],sc.yaw[1],hold)*flip+px*.2+sway,pitch=mix(sc.pitch[0],sc.pitch[1],hold)+py*.1+lift;
      const dist=mix(sc.dist[0],sc.dist[1],hold)*(tall?clamp(1.02/aspect,1,2.3):Math.max(isPhone?1.25:1,1.6/aspect));
      const sx=tall?0:side+(isPhone&&home?.75:0),sy=tall?(sc.move==='arc'?-.2:home?0:.42):sc.sy;
      const eye=[Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist];
      const f=1/Math.tan(.262),n=.5,F=90,VP=mul([f/aspect,0,0,0,0,f,0,0,-sx,-sy,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],look(eye));
      const list=sc.cards.map((c,i)=>pose(sc,flip<0&&!sc.move?[c[0],-c[1],c[2],c[3],c[4],-c[5]]:c,i,sc.cards.length,time,hold,inn,out)).filter(c=>ready[c.name]&&c.al>.004);
      for(const c of list){const t=ready[c.name];c.t=t;c.al*=t.on;c.hx=c.w/2;c.hy=c.hx*t.h/t.w;c.m=place(c.x,c.y,c.z,c.ry,c.rx);
        const d=[eye[0]-c.x,eye[1]-c.y,eye[2]-c.z];c.d=Math.hypot(...d);c.eye=[0,1,2].map(k=>dot(c.m.slice(k*4,k*4+3),d))}
      list.sort((a,b)=>b.d-a.d);
      gl.useProgram(shadow.p);
      if(sc.floor)for(const c of list){                    /* contact shadows on the ground */
        const hgt=Math.max(.2,c.y-c.hy-FLOOR),bl=.55+hgt*.3,p=bl*1.2,m=place(c.x+.25,FLOOR,c.z,0,-Math.PI/2),bx=c.hx*Math.cos(c.ry);
        quad(shadow,VP,m,bx+p,.35+p);gl.uniform2f(shadow.u.uBox,bx,.35);gl.uniform1f(shadow.u.uBlur,bl);gl.uniform1f(shadow.u.uAlpha,sc.floor*c.al*(1-c.far)*.42/(1+hgt*.4));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
      for(const c of list){
        const bl=.42+c.w*.05,p=bl*1.15,m=c.m.slice(),o=[.1,-.3,-.25];for(let k=0;k<3;k++)m[12+k]+=c.m[k]*o[0]+c.m[4+k]*o[1]+c.m[8+k]*o[2];
        gl.useProgram(shadow.p);quad(shadow,VP,m,c.hx+p,c.hy+p);gl.uniform2f(shadow.u.uBox,c.hx-.06,c.hy-.06);gl.uniform1f(shadow.u.uBlur,bl);gl.uniform1f(shadow.u.uAlpha,.36*c.al*(1-c.far));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        gl.useProgram(photo.p);const u=photo.u;quad(photo,VP,c.m,c.hx,c.hy);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,c.t.depth);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,c.t.rgb);gl.uniform1i(u.uPhoto,0);gl.uniform1i(u.uDepth,1);
        gl.uniform3fv(u.uEye,c.eye);gl.uniform3fv(u.uFog,fog);gl.uniform1f(u.uDeep,c.w*.19);gl.uniform1f(u.uRound,Math.min(.24,c.w*.055));gl.uniform1f(u.uAlpha,c.al);gl.uniform1f(u.uFar,c.far);
        gl.uniform1f(u.uSheen,reduced?.9:((time*.11+c.w*.31)%1)*5-2.5);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    }

    /* A and B are {form,sx}; t: how far the page has moved from A to B; hold: progress inside A's pinned chapter */
    const render=(A,B,t,hold,time,px,py,dt)=>{
      if(lost)return;
      want(A.form);if(B!==A&&!(A.form==='drift'&&time<1))want(B.form);
      if(queue.length){const[n,s]=queue.shift();ready[n]={w:s.w,h:s.h,rgb:texture(s.rgb,true),depth:texture(s.depth,false),on:0};slow=0}
      for(const n in ready){const r=ready[n];if(r.on<1)r.on=reduced?1:Math.min(1,r.on+dt*2)}
      if(dt<.1){pace=mix(pace,dt,.04);if(++slow>50&&pace>.0195&&ratio>.8){ratio=Math.max(.8,ratio*.86);slow=0}}     /* adaptive resolution */
      const w=Math.round(cv.clientWidth*ratio),h=Math.round(cv.clientHeight*ratio);if(w!==W||h!==H){W=cv.width=w;H=cv.height=h}
      gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      const out=clamp(t/.62),inn=clamp((t-.3)/.7);
      if(B!==A&&inn>0)group(B.form,B.sx,0,time,px,py,inn,0);
      if(out<1)group(A.form,A.sx,hold,time,px,py,1,out);
    };
    render.ready=form=>{const n=SCENES[form].cards[0][0];return n in ready||failed.has(n)};   /* main picture is on the graphics card */
    /* fetch the rest of the page's photos in the background, in reading order, unless the visitor saves data */
    render.preload=forms=>{if(navigator.connection?.saveData)return;const go=()=>{const f=forms.shift();if(!f)return;want(f);setTimeout(go,350)};setTimeout(go,900)};
    return render;
  }
  return{create,scenes:SCENES,put:(name,...a)=>waiting[name](...a)};
})();
