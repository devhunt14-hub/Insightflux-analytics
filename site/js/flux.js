'use strict';
/* InsightFlux multi-page site: 3D scroll scene, themes, forms, assistant and home stage.
   Interactive examples live in demos.js. */
const CONFIG={
  whatsapp:'918608672282',email:'insightfluxa@gmail.com',phone:'+91 86086 72282',
  root:document.documentElement.dataset.root||'',            /* path back to the folder that holds js/firebase-helper.js */
  firebase:['https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js']
};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wa=t=>`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE=matchMedia('(max-width:520px) and (orientation:portrait),(max-height:500px) and (orientation:landscape)');
const root=document.documentElement, stage=$('#stage'), hero=$('#hero'), toast=$('#toast');
let toastTimer;
function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1700)}

/* ───────────── Header and drawer ───────────── */
const burger=$('#burger'),drawer=$('#drawer');
function setMenu(open,back){
  root.classList.toggle('menu-open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Open menu');
  drawer.setAttribute('aria-hidden',!open);document.body.style.overflow=open?'hidden':'';
  if(open){drawer.getBoundingClientRect();$('a',drawer).focus({preventScroll:true})}else if(back)burger.focus({preventScroll:true});
}
burger.addEventListener('click',()=>setMenu(!root.classList.contains('menu-open')));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(root.classList.contains('menu-open'))setMenu(false,true);else if($('#bot').classList.contains('open'))setBot(false);else if(document.activeElement.closest?.('.dd'))document.activeElement.blur()});
addEventListener('resize',()=>{if(innerWidth>1180&&root.classList.contains('menu-open'))setMenu(false)},{passive:true});
drawer.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});

/* In-page links to a pinned 3D chapter land where its object has assembled */
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||a.hash.length<2)return;const t=document.getElementById(a.hash.slice(1));if(!t||!t.classList.contains('chapter'))return;
  e.preventDefault();scrollTo({top:t.getBoundingClientRect().top+scrollY+Math.max(0,t.offsetHeight-innerHeight)*.25,behavior:REDUCED?'auto':'smooth'});
});

/* ───────────── Reveal, counters ───────────── */
$$('.stag').forEach(g=>[...g.children].forEach((c,i)=>{c.classList.add('rv');c.style.setProperty('--i',i)}));
$$('.word span').forEach((s,i)=>s.style.setProperty('--i',i));
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;seen.unobserve(e.target);e.target.classList.add('in');
  const n=e.target.querySelector?.('[data-count]');if(n&&!REDUCED){const to=+n.dataset.count,suf=n.dataset.suffix||'',t0=performance.now();(function f(t){const k=clamp((t-t0)/1300),v=1-Math.pow(1-k,4);n.textContent=Math.round(to*v)+suf;if(k<1)requestAnimationFrame(f)})(t0)}
}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(e=>seen.observe(e));

/* ───────────── Home stage scaling ───────────── */
let stageScale=1;
function layout(){
  if(!stage)return;
  const phone=PHONE.matches;
  stage.classList.toggle('is-phone',phone);
  if(phone){
    stage.classList.remove('is-mobile');
    stage.removeAttribute('style');stageScale=1;
  }else{
    const w=document.documentElement.clientWidth,h=innerHeight,mobile=w/h<1.05;
    const bh=mobile?1366:1024,ideal=Math.round(bh*w/h);
    const bw=clamp(ideal,mobile?600:1400,mobile?1450:2600),s=Math.min(w/bw,h/bh);
    stage.classList.toggle('is-mobile',mobile);
    stage.style.width=bw+'px';stage.style.height=bh+'px';
    stage.style.transform=`translate(-50%,0) scale(${s})`;
    stageScale=s;
  }
}
layout();addEventListener('resize',layout,{passive:true});

let backArt=null;                                       /* image painted inside the spotlight */
const spot=stage&&(()=>{
  const SPOTLIGHT_R=185;
  const stack=$('.hero-stack'),canvas=$('.hero-mask-canvas'),ctx=canvas.getContext('2d'),hint=$('.tap-hint');
  const mouse={x:-9999,y:-9999},eased={x:-9999,y:-9999};
  let W=0,H=0,k=1,inside=false,preview=false,full=false,r=0,dirty=true;
  function resizeCanvas(){
    W=stack.offsetWidth;H=stack.offsetHeight;
    k=clamp((devicePixelRatio||1)*stageScale,1,2);       /* sharp on high-DPI, bounded memory */
    canvas.width=Math.round(W*k);canvas.height=Math.round(H*k);dirty=true;
  }
  new ResizeObserver(resizeCanvas).observe(stack);addEventListener('resize',resizeCanvas,{passive:true});resizeCanvas();
  function locate(e){                                    /* rendered px → the stack's own unscaled px */
    const b=stack.getBoundingClientRect();
    return [(e.clientX-b.left)*stack.offsetWidth/b.width,(e.clientY-b.top)*stack.offsetHeight/b.height];
  }
  stack.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    [mouse.x,mouse.y]=locate(e);
    if(!inside){inside=true;if(r<4){eased.x=mouse.x;eased.y=mouse.y}}
  });
  stack.addEventListener('pointerleave',()=>{inside=false;mouse.x=-9999;mouse.y=-9999});
  function toggleFull(x,y){
    full=!full;if(full){eased.x=x;eased.y=y}
    hint.setAttribute('aria-pressed',full);hint.textContent=full?'Tap to hide the AI layer':'Tap to reveal the AI layer';
  }
  stack.addEventListener('pointerup',e=>{if(e.pointerType==='touch')toggleFull(...locate(e))});
  hint.addEventListener('click',()=>toggleFull(W*.5,H*.4));
  function draw(){
    ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,W,H);
    if(r<1||!backArt)return;
    const {x,y}=eased,grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba(255,255,255,1)');
    grad.addColorStop(0.62,'rgba(255,255,255,1)');
    grad.addColorStop(0.8,'rgba(255,255,255,0.5)');
    grad.addColorStop(1,'rgba(255,255,255,0)');
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    const iw=backArt.naturalWidth||backArt.width,ih=backArt.naturalHeight||backArt.height,s=Math.min(W/iw,H/ih);
    ctx.globalCompositeOperation='source-in';ctx.drawImage(backArt,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s);
    ctx.globalCompositeOperation='source-over';
  }
  return{
    refresh(){dirty=true},
    setPreview(v){preview=v;if(v&&r<4){eased.x=W*.45;eased.y=H*.3}},
    tick(dt,time){
      let tx=eased.x,ty=eased.y,tr=0;
      if(full)tr=Math.hypot(W,H)*1.700;
      else if(inside){tx=mouse.x;ty=mouse.y;tr=SPOTLIGHT_R}
      else if(preview){tr=SPOTLIGHT_R;const t=REDUCED?.6:time;tx=W*(.5+.27*Math.sin(t*.8));ty=H*(.38+.2*Math.sin(t*1.300))}
      const f=REDUCED?1:1-Math.pow(.9,dt*60),fr=REDUCED?1:1-Math.pow(full?.95:.88,dt*60);
      const nx=mix(eased.x,tx,f),ny=mix(eased.y,ty,f),nr=Math.abs(tr-r)<.4?tr:mix(r,tr,fr);
      if(!dirty&&nr===r&&(r===0||Math.abs(nx-eased.x)+Math.abs(ny-eased.y)<.05))return; /* at rest: no work */
      eased.x=nx;eased.y=ny;r=nr;draw();dirty=!backArt&&r>0;
    }
  };
})();

/* ───────────── Home stage: hero art, spotlight, gallery, product card ───────────── */
if(stage){
  const front=$('[data-hero-front]'),back=$('[data-hero-back]');
  front.onerror=()=>front.style.visibility='hidden';front.onload=()=>front.style.visibility='';
  front.src='assets/art/hero-violet.webp';
  const im=new Image();im.onload=()=>{back.src=im.src;backArt=im;spot.refresh()};im.src='assets/art/reveal-violet.webp';
  const play=$('.play'),eye=$('.eye'),on=b=>b.getAttribute('aria-pressed')==='true';
  const awake=()=>hero.classList.toggle('awake',on(play)||on(eye));
  play.addEventListener('click',()=>{const v=!on(play);play.setAttribute('aria-pressed',v);play.classList.toggle('active',v);awake();say(v?'Intelligence activated':'Intelligence paused')});
  eye.addEventListener('click',()=>{const v=!on(eye);eye.setAttribute('aria-pressed',v);spot.setPreview(v);awake();say(v?'Previewing the AI layer':'Preview paused')});
  const av=$$('.avatar'),tone=[[0,1],[-14,1.15],[14,1.35],[0,.2],[-8,1.7]];let cur=0;
  const choose=i=>{cur=(i+av.length)%av.length;av.forEach((b,n)=>b.classList.toggle('active',n===cur));hero.style.setProperty('--hero-hue',tone[cur][0]+'deg');hero.style.setProperty('--hero-sat',tone[cur][1])};
  av.forEach((b,i)=>{b.addEventListener('pointerenter',()=>choose(i));b.addEventListener('focus',()=>choose(i))});choose(0);
  $('.shuffle').addEventListener('click',()=>{choose(cur+1);say($('.tag',av[cur]).textContent)});
  const prod=$$('.thumb svg'),tabs=$$('.indicators button'),name=$('[data-product-name]');let p=0;
  const show=i=>{p=(i+prod.length)%prod.length;prod.forEach((s,n)=>s.toggleAttribute('hidden',n!==p));name.textContent=tabs[p].dataset.name;name.href=tabs[p].dataset.href;tabs.forEach((b,n)=>{b.classList.toggle('active',n===p);b.setAttribute('aria-pressed',n===p)});
    if(!REDUCED)prod[p].animate([{opacity:0,transform:'translateY(16px) scale(.85)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.16,1,.3,1)'})};
  $('.next').addEventListener('click',()=>show(p+1));tabs.forEach((b,i)=>b.addEventListener('click',()=>show(i)));show(0);
}

/* ───────────── Forms: saved to the Firestore collections the admin portal reads ───────────── */
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
let dbReady;
function getDb(){
  return dbReady||(dbReady=(async()=>{
    for(const u of CONFIG.firebase)await loadScript(u);
    await loadScript(CONFIG.root+'js/firebase-helper.js');
    for(let i=0;i<60&&!window.db;i++)await new Promise(r=>setTimeout(r,100));
    if(!window.db)throw Error('no database');return window.db;
  })().catch(e=>{dbReady=null;throw e}));
}
async function save(collection,data){
  const db=await getDb(),stamp=window.firebase?.firestore?.FieldValue?.serverTimestamp?.();
  await Promise.race([db.collection(collection).add(stamp?{...data,createdAt:stamp}:data),new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),10000))]);
}
$$('form[data-collection]').forEach(form=>{
  const status=$('.status',form),btn=$('button[type=submit]',form),label=btn.innerHTML;
  form.noValidate=true;
  form.addEventListener('focusin',()=>getDb().catch(()=>{}),{once:true});
  const check=f=>{
    let m='';const v=f.value.trim();
    if(f.required&&!v)m='Please fill this in.';
    else if(v&&f.type==='email'&&!/^\S+@\S+\.\S{2,}$/.test(v))m='Check the email address, for example name@company.com.';
    else if(v&&f.type==='tel'&&v.replace(/\D/g,'').length<10)m='Enter a phone number with at least 10 digits.';
    else if(v&&f.type==='url'&&!/^https?:\/\/\S+\.\S+/.test(v))m='Start the link with https://';
    const e=f.closest('label').querySelector('.err');if(e)e.textContent=m;f.toggleAttribute('aria-invalid',!!m);if(m)f.setAttribute('aria-invalid','true');return !m;
  };
  const fields=$$('input,select,textarea',form).filter(f=>f.name&&f.name!=='website');
  fields.forEach(f=>f.addEventListener('blur',()=>{if(f.value||f.hasAttribute('aria-invalid'))check(f)}));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const bad=fields.filter(f=>!check(f));if(bad.length)return bad[0].focus();
    if(form.website?.value)return;                               /* filled only by bots */
    const data={id:Date.now()};fields.forEach(f=>data[f.name]=f.value.trim()||'N/A');
    if(form.dataset.source)data.source=form.dataset.source;
    data.date=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
    btn.disabled=true;btn.textContent='Sending…';status.hidden=true;
    const text=form.dataset.subject+'\n\n'+fields.filter(f=>f.value.trim()).map(f=>f.closest('label').firstChild.textContent.trim()+': '+f.value.trim()).join('\n');
    try{
      await save(form.dataset.collection,data);
      status.className='status';status.innerHTML=`Thank you, ${esc(data.name)}. ${form.dataset.done} <a href="${wa(text)}" target="_blank" rel="noopener">Send a copy on WhatsApp</a> if it is urgent.`;form.reset();
    }catch(err){
      status.className='status bad';status.innerHTML=`We could not send this just now, and your details are still in the form. Send them on <a href="${wa(text)}" target="_blank" rel="noopener">WhatsApp</a> or by <a href="mailto:${CONFIG.email}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(text)}">email</a>, or try again.`;
    }
    status.hidden=false;btn.disabled=false;btn.innerHTML=label;status.scrollIntoView({block:'nearest',behavior:REDUCED?'auto':'smooth'});
  });
});
{ /* arrive with context: ?service= ?plan= ?brief= ?role= */
  const q=new URLSearchParams(location.search),c=$('#contact-form');
  if(c){
    const o=[...c.service.options].find(o=>o.dataset.key===q.get('service'));if(o)c.service.value=o.value;
    const plan={starter:'Starter Dev','custom-app':'Custom App Dev',enterprise:'Enterprise Platform'}[q.get('plan')];
    let brief='';try{if(q.get('brief')==='saved')brief=sessionStorage.getItem('if_brief')||''}catch(e){}
    if(plan&&!brief)brief=`I am interested in the ${plan} package.\n`;
    if(brief)c.message.value=brief;
  }
  $$('[data-role]').forEach(b=>b.addEventListener('click',()=>{const f=$('#apply-form');f.role.value=b.dataset.role;f.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'});setTimeout(()=>f.name.focus?.({preventScroll:true}),REDUCED?0:700)}));
}
function sendBrief(text){try{sessionStorage.setItem('if_brief',text)}catch(e){}location.href='contact.html?brief=saved'}

/* ───────────── Insight AI: answers from the site's own FAQ ───────────── */
const FAQ=[
  ['What services do you offer?','We build custom software, websites and ecommerce stores, iOS and Android apps, AI automations, and Power BI and Tableau dashboards. <a href="services.html">See every service</a>.',/service|offer|do you do|provide|build|website|web|app|software|seo/],
  ['How much does a project cost?','Starter projects begin at ₹1,999 and custom apps at ₹9,999. Enterprise work is quoted. <a href="pricing.html">Compare packages</a> or use the planner there.',/cost|price|pricing|much|budget|rate|charge|₹|rupee/],
  ['How long will it take?','Business websites usually launch in 1–2 weeks. Custom MVPs and web apps take 3–6 weeks depending on scope. AI and analytics work ships in weekly sprints.',/long|time|week|deliver|deadline|fast|when/],
  ['What are your payment terms?','Standard projects are 50% in advance and 50% before final delivery. Large projects can use milestones. <a href="terms.html#s4">Read the payment terms</a>.',/pay|advance|milestone|refund|cancel|invoice term/],
  ['Which products do you have?','<a href="billing-software.html">Billing Software</a>, <a href="inventory-management.html">Inventory Management</a>, <a href="crm.html">CRM</a>, and customized <a href="custom-web-app.html">web</a> and <a href="mobile-app.html">mobile apps</a>. Each page has an example you can try.',/product|billing|inventory|stock|crm|gst/],
  ['How do AI automations work?','We connect AI agents to the tools you already use, so they can read, sort, draft and update records, with your team approving the important steps. <a href="ai-automation.html">Watch one run</a>.',/\bai\b|automat|agent|llm|chatbot|bot/],
  ['Do you offer training or workshops?','Yes: Data Analytics, Power BI, AI and LLM Engineering, and Full-Stack Development. <a href="careers.html#training">Apply here</a>.',/train|workshop|course|learn|intern|class/],
  ['Are you hiring?','We list open roles in Coimbatore and remote on the <a href="careers.html#roles">careers page</a>.',/job|hiring|career|vacanc|role|work with/],
  ['How can I reach your team?',`Call or WhatsApp <a href="tel:+918608672282">${CONFIG.phone}</a>, email <a href="mailto:${CONFIG.email}">${CONFIG.email}</a>, or use the <a href="contact.html">contact form</a>. Monday to Saturday, 9:00 AM to 7:00 PM IST.`,/contact|call|reach|phone|email|whatsapp|talk|address|where|location|office/]
];
const bot=$('#bot'),botLog=$('.bot-m',bot),botBtn=$('#bot-open');
function botSay(html,me){const p=document.createElement('p');if(me)p.className='me';p.innerHTML=html;botLog.append(p);botLog.scrollTop=botLog.scrollHeight}
function botChips(){$$('.chip',botLog).forEach(c=>c.remove());FAQ.slice(0,6).forEach(f=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=f[0];b.onclick=()=>ask(f[0]);botLog.append(b)})}
function ask(q){
  $$('.chip',botLog).forEach(c=>c.remove());botSay(esc(q),true);const s=q.toLowerCase(),order=[1,2,3,7,6,5,4,8,0];
  const hit=FAQ.find(f=>f[0]===q)||FAQ[order.find(i=>FAQ[i][2].test(s))];
  setTimeout(()=>botSay(hit?hit[1]:`I do not have an answer for that. Our team will: <a href="${wa(q)}" target="_blank" rel="noopener">ask it on WhatsApp</a> or use the <a href="contact.html">contact form</a>.`),REDUCED?0:380);
}
function setBot(open){bot.classList.toggle('open',open);bot.setAttribute('aria-hidden',!open);botBtn.setAttribute('aria-expanded',open);if(open){if(!botLog.children.length){botSay('Hello, I am Insight AI. I answer common questions about InsightFlux. What would you like to know?');botChips()}setTimeout(()=>$('input',bot).focus(),60)}else botBtn.focus()}
botBtn.addEventListener('click',()=>setBot(!bot.classList.contains('open')));$('.bot-h button',bot).addEventListener('click',()=>setBot(false));
$('form',bot).addEventListener('submit',e=>{e.preventDefault();const i=$('input',bot),v=i.value.trim();if(v){i.value='';ask(v)}});

/* legal pages: highlight the current section */
{const links=$$('.toc a');if(links.length){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-20% 0px -70% 0px'});$$('.legal-doc section').forEach(s=>io.observe(s))}}

/* ════════ 3D SCENE: real photographs with depth, one set per chapter. Pictures and cameras live in photo3d.js ════════ */
const scene=window.PHOTO3D?.create($('#scene'),{phone:PHONE,reduced:REDUCED});
if(!scene)$('#scene').style.display='none';

const flyers=$$('.fly').map(el=>({el,v:el.dataset.fly.split(',').map(Number)}));
let flown=-1;
function flyStage(q){
  if(!stage)return;                                    /* the hero composition opens up around the camera */
  if(Math.abs(q-flown)<.0005)return;flown=q;
  stage.classList.toggle('flown',q>=.995);
  for(const{el,v}of flyers){
    if(q<=0){el.style.translate=el.style.rotate=el.style.opacity='';continue}
    const e=q*q*(1.600-.6*q);
    el.style.translate=`${v[0]*e}px ${v[1]*e}px ${v[2]*e}px`;
    if(v[3])el.style.rotate=`y ${v[3]*e}deg`;
    el.style.opacity=1-smooth(el===hero?.45:.3,el===hero?.98:.8,q);
  }
}
/* ───────────── Scroll timeline: one rAF drives everything ───────────── */
const sections=$$('[data-form]').map((el,i)=>({el,form:el.dataset.form,sx:{l:-.42,r:.42}[el.dataset.side]||0,copy:$('.copy',el),start:0,end:0,o:-1,first:i===0}));
scene?.preload(sections.map(s=>s.form));
const sheets=$$('.sheet,.foot').map(el=>({el,a:0,b:0})),word=$('.word'),topBar=$('.top'),viewport=$('.viewport');
let vh=1,wordTop=0;
function measure(){
  vh=innerHeight;const at=el=>el.getBoundingClientRect().top+scrollY;
  for(const s of sections){s.start=at(s.el);s.end=s.start+Math.max(0,s.el.offsetHeight-vh)}
  for(const s of sheets){s.a=at(s.el);s.b=s.a+s.el.offsetHeight}
  wordTop=word?at(word):0;
}
measure();addEventListener('resize',measure,{passive:true});addEventListener('load',measure);new ResizeObserver(measure).observe(document.body);
let quiet=null;
let y=scrollY,last=performance.now(),px=0,py=0,mx=0,my=0,enter=stage||REDUCED||scrollY>50?1:0,stuck=null;
const START={form:'empty',sx:0};
addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
function frame(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;const time=now/1000;
  y=REDUCED||Math.abs(scrollY-y)<.3?scrollY:mix(y,scrollY,1-Math.exp(-dt*10));
  px=mix(px,mx,1-Math.exp(-dt*3));py=mix(py,my,1-Math.exp(-dt*3));
  const st=scrollY>24;if(st!==stuck){stuck=st;topBar.classList.toggle('stuck',st)}

  /* floating buttons step aside for the home composition and for text panels on small screens */
  const q=(stage&&y<vh*.6)||(innerWidth<=640&&sections.some(s=>s.copy&&(y<40||s.o>.05)&&y>s.start-vh*.6&&y<s.end+vh*.3));
  if(q!==quiet){quiet=q;root.classList.toggle('quiet',q&&!bot.classList.contains('open'))}
  if(stage){
    if(PHONE.matches||REDUCED){flyStage(0);if(!PHONE.matches)viewport.classList.toggle('away',y>vh*.8);else viewport.classList.remove('away')}
    else{viewport.classList.remove('away');flyStage(clamp(y/vh))}
    if(y<sections[0].end+vh)spot.tick(dt,time);
  }
  for(const c of sections){
    if(!c.copy)continue;
    const a=c.first?1:smooth(c.start-vh*.55,c.start-vh*.08,y),b=smooth(c.end+vh*.08,c.end+vh*.5,y),o=a*(1-b);
    if(o===c.o)continue;c.o=o;c.copy.style.opacity=o;
    if(!REDUCED)c.copy.style.transform=o===1?'none':`translateZ(${b*220-(1-a)*160}px) rotateX(${(1-a)*-16+b*12}deg)`;
  }
  if(word&&!REDUCED&&y>wordTop-vh)word.style.setProperty('--p',smooth(wordTop-vh,Math.min(wordTop-vh*.62,root.scrollHeight-vh-4),y).toFixed(3));

  if(scene&&sections.length&&!sheets.some(s=>y>=s.a+60&&y+vh<=s.b)){   /* nothing to draw behind a full-height sheet */
    let i=0;while(i<sections.length-1&&y>=sections[i+1].start)i++;
    const s=sections[i],nx=sections[i+1]||s,hold=s.end>s.start?clamp((y-s.start)/(s.end-s.start)):0;
    let t=nx!==s?clamp((y-Math.max(s.end,nx.start-vh))/Math.max(1,nx.start-Math.max(s.end,nx.start-vh))):0;
    if(REDUCED)t=Math.round(t);
    const live=REDUCED?0:time,ax=REDUCED?0:px,ay=REDUCED?0:py;
    if(enter<1){enter=t>0?1:scene.ready(s.form)?Math.min(1,enter+dt/1.4):0;scene(START,s,.3+.7*enter,hold,live,ax,ay,dt)}   /* photos fly in when a page opens, once they have loaded */
    else scene(s,nx,t,REDUCED?.6:hold,live,ax,ay,dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t?.classList.contains('chapter'))addEventListener('load',()=>scrollTo(0,t.getBoundingClientRect().top+scrollY+Math.max(0,t.offsetHeight-innerHeight)*.25))}

/* ───────────── Entrance (Web Animations API, runs once) ───────────── */
(()=>{
    if(!root.classList.contains('intro')||!Element.prototype.animate)return root.classList.remove('intro');
  if(!stage||scrollY>innerHeight*.5)return root.classList.remove('intro');   /* reloaded mid-page */
  const TYPE='cubic-bezier(.16,1,.3,1)',SOFT='cubic-bezier(.22,.61,.36,1)',near=innerWidth<640?.6:1,d=v=>(v*near).toFixed(2)+'px';
  let all=[];
  const run=(sel,frames,dur,at,stagger=0,easing=SOFT)=>$$(sel).forEach((el,i)=>{
    if(el.getClientRects().length)all.push(el.animate(frames,{duration:dur*1000,delay:(at+i*stagger)*1000,easing,fill:'both'}))});
  const fade=from=>[{opacity:0,transform:from},{opacity:1,transform:'none'}],plain=[{opacity:0},{opacity:1}];
  run('.headline-line',[{clipPath:'inset(0 -.12em 100% -.12em)'},{clipPath:'inset(-.34em -.12em -.34em -.12em)'}],.95,.22,.11,TYPE);
  run('.headline-line>span',[{transform:'translateY(.9em)'},{transform:'none'}],.95,.22,.11,TYPE);
  run('.lead',fade(`translateY(${d(14)})`),.7,.42,0,TYPE);run('.trust',plain,.6,.6);
  run('.hero',fade(`translateY(${d(26)}) scale(.985)`),1.050,.48,0,TYPE);
  run('.feature',fade(`translateX(${d(14)})`),.55,.56,.07);
  run('.ghost',plain,.9,.66,.09);
  run('.glass-card',fade(`translateY(${d(18)})`),.78,.74,0,TYPE);
  run('.products-card',plain,.72,.86);run('.pill',[{transform:`translateX(${d(18)})`},{transform:'none'}],.72,.86,0,TYPE);
  run('.avatar',fade('scale(.9)'),.55,.96,.06,TYPE);
  run('.social',fade(`translateY(${d(9)})`),.5,1.100,.05);run('.cue',plain,.5,1.250);
  const finish=()=>{root.classList.remove('intro');all.forEach(a=>a.cancel());all=[]};
  Promise.all(all.map(a=>a.finished)).then(finish,finish);
})();

/* Theme locked to primary palette */
