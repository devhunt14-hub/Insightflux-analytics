'use strict';
/* Interactive examples. All names and figures are sample data. Each runs on <div class="demo" data-demo="name">. */
(()=>{
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const head=(title,sub,extra='')=>`<div class="demo-h"><div><h3>${title}</h3><p>${sub}</p></div>${extra}</div>`;
const DEMOS={
  responsive(el){
    el.innerHTML=head('Drag to resize the page','One website, every screen size. Sample page.')+`<label class="sr" for="d-w">Preview width</label><input id="d-w" type="range" min="28" max="100" value="100"><div class="fluid" style="margin-top:16px"><div class="bar"><b>Your business</b><nav><span>Shop</span><span>About</span><span>Contact</span></nav><u></u></div><div class="hr"><div><strong>Fresh every morning, at your door by ten.</strong><p style="margin:12px 0 16px;color:var(--body);font-size:15px">Order before midnight.</p><span class="btn btn-p sm">Order now</span></div><div class="pic"></div></div><div class="it"><span>Fruit</span><span>Bread</span><span>Dairy</span><span>Coffee</span></div></div>`;
    const f=$('.fluid',el),r=$('input',el),set=()=>f.style.setProperty('--w',r.value+'%');r.addEventListener('input',set);
    if(!REDUCED){let go=true;r.addEventListener('pointerdown',()=>go=false);new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();[[500,40],[1700,100]].forEach(([t,v])=>setTimeout(()=>{if(go){r.value=v;set()}},t))},{threshold:.5}).observe(el)}
  },
  clean(el){
    const raw=[['chennai','12,400','3 Mar'],['Chennai ','12,400','03-03-2026'],['MADURAI','9800','4 Mar'],['Coimbatore','','5 Mar'],['madurai','7,150','6/3/26'],['CBE','15,300','7 Mar']],ok=[['Chennai','12,400','03 Mar 2026'],null,['Madurai','9,800','04 Mar 2026'],['Coimbatore','11,250','05 Mar 2026'],['Madurai','7,150','06 Mar 2026'],['Coimbatore','15,300','07 Mar 2026']],bad=[1,1,1,1,1,1];
    let clean=false;
    el.innerHTML=head('Six messy rows, one click','Mixed spellings, a duplicate, a missing value and four date formats. Sample data.','<button type="button" class="btn btn-p sm">Clean the data</button>')+`<div class="g2"><div class="card scroll-x"><table><thead><tr><th>Branch</th><th class="num">Sales (₹)</th><th>Date</th></tr></thead><tbody></tbody></table></div><div class="card"><div class="cbars"></div></div></div><p aria-live="polite" class="note" style="margin-top:14px;font-size:15px;color:var(--body)"></p>`;
    const draw=()=>{
      $('tbody',el).innerHTML=raw.map((r,i)=>{const d=clean&&ok[i]||r;return`<tr class="${clean?(ok[i]?'':'gone'):bad[i]?'bad':''}"><td>${d[0]}</td><td class="num">${d[1]||'missing'}</td><td>${d[2]}</td></tr>`}).join('');
      const sum={};(clean?ok:raw).filter(Boolean).forEach(r=>{const v=+r[1].replace(/,/g,'');sum[r[0].trim()]=(sum[r[0].trim()]||0)+v});const mx=Math.max(...Object.values(sum));
      $('.cbars',el).innerHTML=Object.entries(sum).map(([k,v])=>`<div><span>${v?v.toLocaleString('en-IN'):0}</span><i style="--h:${v/mx*74}"></i><span>${k}</span></div>`).join('');
      $('.note',el).textContent=clean?'Three branches, one duplicate removed, one gap filled by estimate and flagged for review.':'Before cleaning, the chart shows six “branches”, because each spelling counts separately.';
      $('button',el).textContent=clean?'Show the raw data':'Clean the data';
    };
    $('button',el).addEventListener('click',()=>{clean=!clean;draw()});draw();
  },
  workflow(el){
    const cases=[
      {t:'Hi, our AC stopped cooling. Can someone come tomorrow morning?',o:['Service request, tomorrow morning','Repair · urgent','“We can send a technician tomorrow between 9 and 11 AM. Does that suit you?”','Job card created for the service team','Technician lead notified on WhatsApp']},
      {t:'Please send a quote for 500 wedding invitations, matte finish.',o:['Quote request, 500 pieces, matte','Sales · normal','“Thank you. Here is an estimate for 500 matte invitations, with two paper options.”','Lead added to the CRM with the quantity','Sales owner asked to approve the quote']},
      {t:'I was charged twice for invoice 1042.',o:['Billing complaint, invoice 1042','Accounts · urgent','“Sorry about that. We are checking invoice 1042 and will confirm today.”','Payment record 1042 opened for review','Accounts manager asked to confirm the refund']}];
    const steps=['Read the message','Sort and prioritise','Draft a reply','Update the system','Ask a person to approve'];let c=0,run=0;
    el.innerHTML=head('Send a message, watch the workflow','A simulated run with sample messages.')+`<div class="g2"><div class="card"><p style="font-size:15px;color:var(--body);margin-bottom:12px">Choose an incoming message</p>${cases.map((x,i)=>`<button type="button" class="chip" aria-pressed="${i===0}" style="display:block;width:100%;text-align:left;margin-bottom:8px;border-radius:16px;line-height:1.4">${x.t}</button>`).join('')}<button type="button" class="btn btn-p sm go" style="margin-top:8px">Run the workflow</button></div><ol class="flow">${steps.map(s=>`<li><div><b>${s}</b><p></p></div></li>`).join('')}</ol></div>`;
    const li=$$('.flow li',el),ch=$$('.chip',el),reset=()=>{run++;li.forEach(l=>{l.className='';$('p',l).textContent=''})};
    ch.forEach((b,i)=>b.addEventListener('click',()=>{c=i;ch.forEach((x,n)=>x.setAttribute('aria-pressed',n===i));reset()}));
    $('.go',el).addEventListener('click',async()=>{reset();const me=run;for(let i=0;i<5;i++){li[i].className='run';await new Promise(r=>setTimeout(r,REDUCED?60:750));if(me!==run)return;li[i].className='ok';$('p',li[i]).textContent=cases[c].o[i]}});
  },
  dashboard(el){
    const mon=['Apr','May','Jun','Jul','Aug','Sep'],data={Chennai:[42,48,45,58,63,71],Coimbatore:[31,29,36,41,40,47],Madurai:[18,22,21,19,27,33]};let sel='All branches';
    el.innerHTML=head('Filter the dashboard','Every figure follows the branch you pick. Sample data, ₹ thousand.',`<div class="chips">${['All branches',...Object.keys(data)].map(k=>`<button type="button" class="chip" style="background:var(--panel)" aria-pressed="${k===sel}">${k}</button>`).join('')}</div>`)+`<div class="kpis">${['Sales, six months','Best month','Growth since April'].map(k=>`<div class="card"><span>${k}</span><b></b></div>`).join('')}</div><div class="card"><div class="cbars">${mon.map(m=>`<div><span></span><i></i><span>${m}</span></div>`).join('')}</div></div>`;
    const draw=()=>{
      const v=mon.map((_,i)=>sel==='All branches'?Object.values(data).reduce((a,d)=>a+d[i],0):data[sel][i]),mx=Math.max(...v),b=$$('.kpis b',el);
      b[0].textContent='₹'+v.reduce((a,c)=>a+c)+'K';b[1].textContent=mon[v.indexOf(mx)];b[2].textContent='+'+Math.round((v[5]/v[0]-1)*100)+'%';
      $$('.cbars div',el).forEach((d,i)=>{d.children[0].textContent=v[i];d.children[1].style.setProperty('--h',v[i]/mx*78)});
      $$('.chip',el).forEach(c=>{const on=c.textContent===sel;c.setAttribute('aria-pressed',on);c.style.background=on?'':'var(--panel)'});
    };
    $$('.chip',el).forEach(c=>c.addEventListener('click',()=>{sel=c.textContent;draw()}));draw();
  },
  goals(el){
    const g={'More enquiries':[['Business website','A fast site with clear ways to call, message or book.','web-development.html'],['SEO and digital growth','Be found for the searches your customers make.','contact.html?service=growth'],['Enquiry assistant','Answers common questions and passes on real leads.','ai-automation.html']],'Sell online':[['Ecommerce store','Catalogue, cart, payments and order updates.','web-development.html'],['Inventory Management','Stock that stays right across shop and website.','inventory-management.html'],['Sales dashboard','See which products earn and which only sell.','business-intelligence.html']],'Less manual work':[['Workflow automation','Let routine messages, entries and reports run themselves.','ai-automation.html'],['Billing Software','Invoices and payments in one place.','billing-software.html'],['Custom web app','One system shaped to your process.','custom-web-app.html']],'Keep customers longer':[['CRM','Every conversation and follow-up in one record.','crm.html'],['Mobile app','Repeat orders and updates in your customer’s pocket.','mobile-app.html'],['Customer analytics','Spot who is drifting away, early.','data-analytics.html']]};
    let k=Object.keys(g)[0];
    el.innerHTML=head('What do you want more of?','Pick a goal and see where we would start.')+`<div class="chips">${Object.keys(g).map(x=>`<button type="button" class="chip" aria-pressed="${x===k}">${x}</button>`).join('')}</div><ol class="card" style="margin-top:16px" aria-live="polite"></ol>`;
    const draw=()=>{$('ol',el).innerHTML=g[k].map((r,i)=>`<li style="display:grid;grid-template-columns:1fr auto;gap:4px 16px;padding:16px 4px;${i?'border-top:1px solid var(--line)':''}"><b style="font-weight:500;font-size:19px">${i+1}. ${r[0]}</b><a class="more" href="${r[2]}">Open</a><span style="color:var(--body);font-size:15.5px">${r[1]}</span></li>`).join('');$$('.chip',el).forEach(c=>{const on=c.textContent===k;c.setAttribute('aria-pressed',on);c.style.background=on?'':'var(--panel)'});if(!REDUCED)$$('li',el).forEach((l,i)=>l.animate([{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:450,delay:i*70,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))};
    $$('.chip',el).forEach(c=>c.addEventListener('click',()=>{k=c.textContent;draw()}));draw();
  },
  invoice(el){
    let items=[['Split AC service',2,850],['Gas refill',1,2400]],gst=18;
    el.innerHTML=head('Make an invoice','Change anything. Totals and GST follow. Sample entries.','<button type="button" class="btn btn-s sm add">Add a line</button>')+`<div class="g2"><div class="card scroll-x"><table style="min-width:440px"><thead><tr><th style="width:46%">Item</th><th>Qty</th><th>Rate (₹)</th><th class="num">Amount</th></tr></thead><tbody></tbody></table></div><div class="card"><label style="display:flex;justify-content:space-between;align-items:center;font-size:15.5px">GST rate<select>${[0,5,18,40].map(r=>`<option${r===18?' selected':''} value="${r}">${r}%</option>`).join('')}</select></label><div class="sum" aria-live="polite" style="margin-top:12px"></div></div></div>`;
    const sum=()=>{const s=items.reduce((a,i)=>a+i[1]*i[2],0),t=s*gst/100;$('.sum',el).innerHTML=[['Subtotal',s],[`CGST ${gst/2}%`,t/2],[`SGST ${gst/2}%`,t/2]].map(r=>`<div class="tot"><span>${r[0]}</span><span>${inr(r[1])}</span></div>`).join('')+`<div class="tot big"><span>Total</span><span>${inr(s+t)}</span></div>`;$$('tbody tr',el).forEach((r,i)=>$('.num',r).textContent=inr(items[i][1]*items[i][2]))};
    const draw=()=>{$('tbody',el).innerHTML=items.map((it,i)=>`<tr>${it.map((v,k)=>`<td><input aria-label="${['Item','Quantity','Rate'][k]}, line ${i+1}" ${k?'type="number" min="0"':''} value="${esc(v)}" data-i="${i}" data-k="${k}"></td>`).join('')}<td class="num"></td></tr>`).join('');sum()};
    el.addEventListener('input',e=>{const d=e.target.dataset;if(d.i){items[d.i][d.k]=+d.k?Math.max(0,+e.target.value||0):e.target.value;sum()}});
    $('select',el).addEventListener('change',e=>{gst=+e.target.value;sum()});
    $('.add',el).addEventListener('click',()=>{if(items.length<6){items.push(['New item',1,500]);draw()}else say('Six lines is the limit here')});draw();
  },
  stock(el){
    const it=[['Copper pipe, 10 m',46,20,80],['Compressor oil, 1 L',14,12,60],['Remote control',33,15,50]],on={};
    el.innerHTML=head('Sell and receive stock','When a bar drops below its mark, the item asks to be reordered. Sample data.','<p class="po" aria-live="polite" style="font-weight:500;color:var(--ink)"></p>')+'<div class="card">'+it.map((r,i)=>`<div class="stock" data-i="${i}"><div><b>${r[0]}</b><small></small></div><div class="meter"><i></i><u style="left:${r[2]/r[3]*100}%"></u></div><div class="pm"><button type="button" data-d="-5">Sell 5</button><button type="button" data-d="20">Receive 20</button></div></div>`).join('')+'</div>';
    const draw=()=>{let n=0;$$('.stock',el).forEach((s,i)=>{const[,q,m,mx]=it[i],low=q<=m;n+=low;s.classList.toggle('low',low);$('small',s).textContent=q===0?'Out of stock':low?`${q} left, reorder now`:`${q} in stock`;$('.meter i',s).style.width=q/mx*100+'%'});$('.po',el).textContent=n?`${n} item${n>1?'s':''} to reorder`:'Stock levels are healthy'};
    el.addEventListener('click',e=>{const d=+e.target.dataset.d;if(!d)return;const r=it[e.target.closest('.stock').dataset.i];r[1]=clamp(r[1]+d,0,r[3]);draw()});draw();
  },
  pipeline(el){
    const st=['New','Contacted','Quoted','Won'],deals=[['Riya Traders','Website',18000,0],['Meena Clinic','Appointments app',64000,1],['Arul Hardware','Inventory',32000,2],['Selvam & Sons','Billing',15000,0]];
    el.innerHTML=head('Move a deal forward','Drag a card, or use its arrows. Sample data.','<p class="won" aria-live="polite" style="font-weight:500;color:var(--ink)"></p>')+'<div class="scroll-x"><div class="kan"></div></div>';
    const move=(i,s)=>{deals[i][3]=clamp(s,0,3);draw();if(deals[i][3]===3)say(deals[i][0]+' won')};
    const draw=()=>{$('.kan',el).innerHTML=st.map((s,c)=>{const d=deals.map((x,i)=>[x,i]).filter(([x])=>x[3]===c);return`<section data-c="${c}"><h4>${s}<span>${inr(d.reduce((a,[x])=>a+x[2],0))}</span></h4>${d.map(([x,i])=>`<div class="deal" draggable="true" data-i="${i}"><b>${esc(x[0])}</b><small>${x[1]} · ${inr(x[2])}</small><div><button type="button" data-m="-1" aria-label="Move ${esc(x[0])} back" ${c===0?'disabled':''}>←</button><button type="button" data-m="1" aria-label="Move ${esc(x[0])} forward" ${c===3?'disabled':''}>→</button></div></div>`).join('')}</section>`}).join('');$('.won',el).textContent=inr(deals.filter(d=>d[3]===3).reduce((a,d)=>a+d[2],0))+' won'};
    let drag=null;
    el.addEventListener('click',e=>{const m=+e.target.dataset.m;if(!m)return;const i=+e.target.closest('.deal').dataset.i;move(i,deals[i][3]+m);$(`[data-i="${i}"] [data-m="${m}"]:not(:disabled)`,el)?.focus()});
    el.addEventListener('dragstart',e=>{drag=e.target.dataset.i;e.dataTransfer.setData('text','deal')});
    el.addEventListener('dragover',e=>{const s=e.target.closest('section');if(s&&drag!==null){e.preventDefault();$$('.over',el).forEach(x=>x.classList.remove('over'));s.classList.add('over')}});
    el.addEventListener('drop',e=>{const s=e.target.closest('section');if(s&&drag!==null){e.preventDefault();move(+drag,+s.dataset.c)}drag=null});draw();
  },
  builder(el){
    const mods=['Orders','Customers','Staff logins','Payments','Reports','Appointments','Stock','Approvals'],on=new Set(['Orders','Customers','Reports']);
    el.innerHTML=head('Sketch your web app','Turn modules on and off, then send us the list.')+`<div class="chips" style="margin-bottom:16px">${mods.map(m=>`<button type="button" class="chip" aria-pressed="${on.has(m)}">${m}</button>`).join('')}</div><div class="appshot"><nav aria-hidden="true"></nav><div class="panes" aria-hidden="true"></div></div><button type="button" class="btn btn-p sm go" style="margin-top:16px">Send this as my brief</button>`;
    const draw=()=>{const l=mods.filter(m=>on.has(m));$('.appshot nav',el).innerHTML=l.map(m=>`<span>${m}</span>`).join('');$('.panes',el).innerHTML=l.map(m=>`<div>${m}</div>`).join('');$$('.chip',el).forEach(c=>{const a=on.has(c.textContent);c.setAttribute('aria-pressed',a);c.style.background=a?'':'var(--panel)'})};
    $$('.chip',el).forEach(c=>c.addEventListener('click',()=>{const m=c.textContent;on.has(m)?on.size>1&&on.delete(m):on.add(m);draw()}));
    $('.go',el).addEventListener('click',()=>sendBrief(`I need a custom web app with these modules: ${mods.filter(m=>on.has(m)).join(', ')}.\n`));draw();
  },
  mobile(el){
    const scr={Home:['Good morning',[['Order 218 is on its way','Arrives by 11:30 AM'],['Reorder your usual','4 items, one tap'],['Points balance','340 points']]],Orders:['Your orders',[['Order 218','On its way'],['Order 204','Delivered'],['Order 197','Delivered']]],Profile:['Your account',[['Saved addresses','2 places'],['Notifications','On'],['Language','English, Tamil']]]};let os='iPhone';
    el.innerHTML=head('Tap through a sample app','One codebase, both platforms.','<div class="chips"><button type="button" class="chip" aria-pressed="true">iPhone</button><button type="button" class="chip" aria-pressed="false">Android</button></div>')+`<div class="phone"><div><header></header><div class="scr"></div><footer>${Object.keys(scr).map(k=>`<button type="button">${k}</button>`).join('')}</footer></div></div>`;
    const open=k=>{$('.phone header',el).textContent=scr[k][0];$('.scr',el).innerHTML=scr[k][1].map((r,i)=>`<div style="animation-delay:${i*60}ms">${r[0]}<small>${r[1]}</small></div>`).join('');$$('.phone footer button',el).forEach(b=>b.setAttribute('aria-pressed',b.textContent===k))};
    $$('.phone footer button',el).forEach(b=>b.addEventListener('click',()=>open(b.textContent)));
    const os_=()=>$$('.chip',el).forEach(c=>{const a=c.textContent===os;c.setAttribute('aria-pressed',a);c.style.background=a?'':'var(--panel)'});
    $$('.chip',el).forEach(c=>c.addEventListener('click',()=>{os=c.textContent;$('.phone',el).classList.toggle('android',os==='Android');os_()}));os_();open('Home');
  },
  planner(el){
    const what={'Website or landing page':[0,'1–2 weeks'],'Online store':[1,'3–6 weeks'],'Custom web app':[1,'3–6 weeks'],'Mobile app':[1,'3–6 weeks'],'Dashboard or analytics':[1,'Weekly sprints'],'AI automation':[1,'Weekly sprints'],'Billing, inventory or CRM':[1,'Agreed after a demo']},size=['Just my business','A growing team','Several branches or departments'],plans=[['Starter Dev','From ₹1,999 per project','starter'],['Custom App Dev','From ₹9,999 per project','custom-app'],['Enterprise Platform','Custom quote','enterprise']];
    let w=Object.keys(what)[0],s=0;const chips=(l,sel,g)=>`<div class="chips" data-g="${g}">${l.map((x,i)=>`<button type="button" class="chip" data-v="${i}" aria-pressed="${x===sel}">${x}</button>`).join('')}</div>`;
    el.innerHTML=head('Plan your project','Two choices, one starting point.')+`<div class="g2"><div class="card"><p style="margin-bottom:10px;font-weight:500">What do you need?</p>${chips(Object.keys(what),w,'w')}<p style="margin:22px 0 10px;font-weight:500">Who will use it?</p>${chips(size,size[0],'s')}</div><div class="card" style="background:var(--deep);color:#fff" aria-live="polite"><p style="color:var(--on-deep)">Suggested package</p><h3 class="pn" style="margin-top:6px;font-size:32px"></h3><p class="pc" style="margin-top:6px"></p><p style="margin-top:22px;color:var(--on-deep)">Typical timeline</p><p class="pt" style="margin-top:4px;font-size:19px"></p><button type="button" class="btn btn-a sm go" style="margin-top:26px">Start with this plan</button></div></div>`;
    const plan=()=>plans[s===2?2:Math.max(what[w][0],s===1&&what[w][0]?1:what[w][0])];
    const draw=()=>{const p=plan();$('.pn',el).textContent=p[0];$('.pc',el).textContent=p[1];$('.pt',el).textContent=s===2?'Agreed with your team':what[w][1];$$('[data-g=w] .chip',el).forEach(c=>c.setAttribute('aria-pressed',c.textContent===w));$$('[data-g=s] .chip',el).forEach(c=>c.setAttribute('aria-pressed',+c.dataset.v===s))};
    el.addEventListener('click',e=>{const c=e.target.closest('.chip');if(c){c.parentNode.dataset.g==='w'?w=c.textContent:s=+c.dataset.v;draw()}});
    $('.go',el).addEventListener('click',()=>sendBrief(`Project: ${w}\nUsers: ${size[s]}\nSuggested package: ${plan()[0]}\n\n`));draw();
  }
};
$$('[data-demo]').forEach(el=>DEMOS[el.dataset.demo]?.(el));
})();
