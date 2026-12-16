/* المسائل الواضحات — مختبرات الرياضيات (full screen) */
{
const NS='http://www.w3.org/2000/svg';
const $=(t,a={},h='')=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);if(h)e.innerHTML=h;return e};
const S=(t,a={})=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const fx=(v,d=2)=>(+v).toFixed(d);
const FT='font-family="Crimson Text,serif" font-style="italic"';

/* modal shell */
const lab=$('div',{class:'lab',role:'dialog','aria-modal':'true'});
lab.innerHTML='<header><span class="ic">🔬</span><div><b></b><small></small></div><button class="x" aria-label="إغلاق">✕</button></header><div class="lb"><div class="stage"></div><div class="panel"></div></div>';
document.body.append(lab);
const stage=lab.querySelector('.stage'),panel=lab.querySelector('.panel');
let stop=null;
function close(){lab.classList.remove('open');if(stop)stop();stop=null;stage.innerHTML='';panel.innerHTML=''}
lab.querySelector('.x').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lab.classList.contains('open'))close()});
function open(key){const L=LABS[key];if(!L)return;
  lab.querySelector('header b').textContent=L.t;lab.querySelector('header small').textContent=L.s;
  stage.innerHTML='';panel.innerHTML='';lab.classList.add('open');stop=L.init()||null}
document.addEventListener('click',e=>{const b=e.target.closest('.labbtn');if(b&&!b.closest('.th'))open(b.dataset.lab)});

/* panel helpers */
const card=(title,html='',cls='')=>{const c=$('div',{class:'card '+cls},(title?'<h4>'+title+'</h4>':'')+html);panel.append(c);return c};
const slider=(c,label,min,max,step,val,unit,cb)=>{
  const l=$('label',{},label+' <span class="v"></span>');const r=$('input',{type:'range',min,max,step,value:val});l.append(r);c.append(l);
  const v=l.querySelector('.v');v.textContent=val+(unit?' '+unit:'');const f=()=>{v.textContent=r.value+(unit?' '+unit:'');cb(+r.value)};r.oninput=f;
  return{set:x=>{r.value=x;f()},get:()=>+r.value,el:r,fire:f}};
const btns=(c,list)=>{const w=$('div',{class:'btns'});list.forEach(([t,f,cls])=>{const b=$('button',{type:'button',class:cls||''},t);b.onclick=()=>f(b);w.append(b)});c.append(w);return w};
const ro=(c,items)=>{const w=$('div',{class:'ro'});const o={};items.forEach(([k,t])=>{const d=$('div',{},t+'<b>–</b>');w.append(d);o[k]=d.querySelector('b')});c.append(w);return o};
const sum=html=>card('الخلاصة',html,'sum');
const svg=(vb)=>{const s=S('svg',{viewBox:vb});stage.append(s);return s};

/* ---------- shared plotting helpers ---------- */
const NUM=v=>{const r=Math.round(v*100)/100;return (r<0?'−':'')+Math.abs(r)};
const FR=v=>{ // nice fraction text
  if(!isFinite(v))return v>0?'∞':'−∞';
  for(const d of [1,2,3,4,5,6,8]){const n=Math.round(v*d);if(Math.abs(n/d-v)<1e-9)return d===1?NUM(n):(n<0?'−':'')+Math.abs(n)+'/'+d}
  return NUM(v)};
/* number line: returns {X, draw(intervals, points)} */
function numberLine(s,y,lo,hi,x0=40,x1=600){
  const X=v=>x0+(v-lo)/(hi-lo)*(x1-x0);
  let h=`<line x1="${x0-20}" y1="${y}" x2="${x1+20}" y2="${y}" stroke="#7fb3dc" stroke-width="2"/>
  <path d="M${x1+20} ${y-6}L${x1+30} ${y}L${x1+20} ${y+6}M${x0-20} ${y-6}L${x0-30} ${y}L${x0-20} ${y+6}" stroke="#7fb3dc" stroke-width="2" fill="none"/>`;
  for(let v=Math.ceil(lo);v<=hi;v++){h+=`<line x1="${X(v)}" y1="${y-5}" x2="${X(v)}" y2="${y+5}" stroke="#7fb3dc"/><text x="${X(v)}" y="${y+24}" fill="#9fc7e8" font-size="13" text-anchor="middle" font-family="Inter">${NUM(v)}</text>`}
  return {X,h}}
/* an interval band on a number line. a/b may be ±Infinity; ca/cb closed? */
function band(X,y,a,b,ca,cb,col,lo,hi,x0=40,x1=600){
  const xa=a===-Infinity?x0-28:X(Math.max(a,lo)),xb=b===Infinity?x1+28:X(Math.min(b,hi));
  let h=`<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity=".9"/>`;
  if(a===-Infinity)h+=`<path d="M${xa+8} ${y-9}L${xa-4} ${y}L${xa+8} ${y+9}" stroke="${col}" stroke-width="3" fill="none"/>`;
  else h+=`<circle cx="${xa}" cy="${y}" r="7" fill="${ca?col:'#062236'}" stroke="${col}" stroke-width="3"/>`;
  if(b===Infinity)h+=`<path d="M${xb-8} ${y-9}L${xb+4} ${y}L${xb-8} ${y+9}" stroke="${col}" stroke-width="3" fill="none"/>`;
  else if(b!==a||true)h+=`<circle cx="${xb}" cy="${y}" r="7" fill="${cb?col:'#062236'}" stroke="${col}" stroke-width="3"/>`;
  return h}
const ivTxt=(a,b,ca,cb)=>(a===-Infinity||!ca?'(':'[')+FR(a)+' , '+FR(b)+(b===Infinity||!cb?')':']');
/* coordinate plane */
function plane(W,H,xmin,xmax,ymin,ymax){
  const X=x=>(x-xmin)/(xmax-xmin)*W,Y=y=>H-(y-ymin)/(ymax-ymin)*H;let g='';
  for(let x=Math.ceil(xmin);x<=xmax;x++)g+=`<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}" stroke="#123a57" stroke-width="${x%5?1:1.6}"/>`;
  for(let y=Math.ceil(ymin);y<=ymax;y++)g+=`<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}" stroke="#123a57" stroke-width="${y%5?1:1.6}"/>`;
  g+=`<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="#8fbfe6" stroke-width="2"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${H}" stroke="#8fbfe6" stroke-width="2"/>`;
  for(let x=Math.ceil(xmin);x<=xmax;x++)if(x&&x%2===0&&x>xmin&&x<xmax)g+=`<text x="${X(x)}" y="${Y(0)+17}" fill="#8fbfe6" font-size="12" text-anchor="middle" font-family="Inter">${NUM(x)}</text>`;
  for(let y=Math.ceil(ymin);y<=ymax;y++)if(y&&y%2===0&&y>ymin&&y<ymax)g+=`<text x="${X(0)-6}" y="${Y(y)+4}" fill="#8fbfe6" font-size="12" text-anchor="end" font-family="Inter">${NUM(y)}</text>`;
  g+=`<text x="${W-12}" y="${Y(0)-8}" ${FT} font-size="18" fill="#cfe6fb">x</text><text x="${X(0)+8}" y="19" ${FT} font-size="18" fill="#cfe6fb">y</text>`;
  const path=(f,dx=(xmax-xmin)/600)=>{let d='',pen=false;for(let x=xmin;x<=xmax+1e-9;x+=dx){const y=f(x);
      if(!isFinite(y)||y>ymax+8||y<ymin-8){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}return d};
  return {X,Y,g,path}}

/* matrix helpers (ch3) */
const sub=k=>'₀₁₂₃₄₅₆₇₈₉'[k]||k;
const bracket=(x,y,w,h,c)=>`<path d="M${x+10} ${y}H${x}V${y+h}H${x+10}M${x+w-10} ${y}H${x+w}V${y+h}H${x+w-10}" fill="none" stroke="${c}" stroke-width="3"/>`;
const mgrid=(c,M,cb)=>{const w=$('div',{class:'mg'});w.style.cssText=`display:grid;grid-template-columns:repeat(${M[0].length},1fr);gap:6px;direction:ltr;margin-top:4px`;
  M.forEach((r,i)=>r.forEach((v,j)=>{const inp=$('input',{type:'number',value:v,step:1,inputmode:'decimal'});inp.style.cssText='width:100%;box-sizing:border-box;min-height:42px;border-radius:10px;border:1px solid #0d3d5c;background:#031827;color:#fff;font:700 17px Inter,sans-serif;text-align:center';
    inp.oninput=()=>{const x=parseFloat(inp.value);M[i][j]=isNaN(x)?0:x;cb()};w.append(inp)}));c.append(w);return w};

/* ch4 lab helpers */
const arw=(x1,y1,x2,y2,c,w=4,dash='')=>{const L=Math.hypot(x2-x1,y2-y1);if(L<1)return '';const a=Math.atan2(y2-y1,x2-x1),hh=Math.min(16,L*.45),bx=x2-hh*Math.cos(a),by=y2-hh*Math.sin(a),k=hh*.5;
  return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''}/><path d="M${x2} ${y2}L${bx-k*Math.sin(a)} ${by+k*Math.cos(a)}L${bx+k*Math.sin(a)} ${by-k*Math.cos(a)}Z" fill="${c}"/>`};
const hnd=(x,y,k,c='#f1d48a')=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" fill-opacity=".9" stroke="#062236" stroke-width="2" data-v="${k}" style="cursor:grab"/>`;
const lbl=(x,y,t,c='#fff',sz=19,anc='start')=>`<text x="${x}" y="${y}" ${FT} font-size="${sz}" fill="${c}" text-anchor="${anc}" direction="ltr" paint-order="stroke" stroke="#062236" stroke-width="5">${t}</text>`;
const tag=(px,py,t,c='#fff',sz=19)=>{const w=t.length*sz*.52,r=px+14+w<478;return lbl(r?px+14:px-14,py>34?py-13:py+28,t,c,sz,r?'start':'end')};
const deg=t=>NUM(t*180/Math.PI)+'°';
const piT=t=>{if(Math.abs(t)<1e-9)return '0';for(const d of [1,2,3,4,6,12]){const n=Math.round(t/Math.PI*d);if(Math.abs(n*Math.PI/d-t)<1e-6){return (n===1?'':n)+'π'+(d===1?'':'/'+d)}}return NUM(t)+' rad'};
const quad=(x,y)=>x>0&&y>0?'الأول':x<0&&y>0?'الثاني':x<0&&y<0?'الثالث':x>0&&y<0?'الرابع':(x||y)?'على أحد المحورين':'—';
function dragger(s,VW,VH,ox,oy,W,H,xr,yr,cb){let d=null;s.style.touchAction='none';
  const toP=e=>{const R=s.getBoundingClientRect(),sc=Math.min(R.width/VW,R.height/VH),px=(R.width-VW*sc)/2,py=(R.height-VH*sc)/2,sx=(e.clientX-R.left-px)/sc-ox,sy=(e.clientY-R.top-py)/sc-oy;
    return [Math.max(xr[0],Math.min(xr[1],Math.round(xr[0]+sx/W*(xr[1]-xr[0])))),Math.max(yr[0],Math.min(yr[1],Math.round(yr[1]-sy/H*(yr[1]-yr[0]))))]};
  s.addEventListener('pointerdown',e=>{const v=e.target.closest('[data-v]');if(v){d=v.dataset.v;s.setPointerCapture(e.pointerId);e.preventDefault()}});
  s.addEventListener('pointermove',e=>{if(d===null)return;cb(d,toP(e))});
  const up=()=>{d=null};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up)}
const LABS={

/* ---------------- 1. intervals ---------------- */
intervals:{t:'مختبر الفترات والعمليات عليها',s:'حرّكي حدود الفترتين وشاهدي التقاطع والاتحاد والفرق والمتممة',init(){
  const s=svg('0 0 640 420');const lo=-6,hi=6;
  let A={a:-4,b:1,ca:true,cb:true},B={a:-1,b:4,ca:false,cb:false},op='and';
  const c1=card('الفترة A (باللون الذهبي)');
  slider(c1,'بداية A',-6,6,1,A.a,'',v=>{A.a=Math.min(v,A.b);draw()});slider(c1,'نهاية A',-6,6,1,A.b,'',v=>{A.b=Math.max(v,A.a);draw()});
  btns(c1,[['البداية مغلقة [',b=>{A.ca=!A.ca;b.classList.toggle('on',A.ca);draw()},'on'],['النهاية مغلقة ]',b=>{A.cb=!A.cb;b.classList.toggle('on',A.cb);draw()},'on']]);
  const c2=card('الفترة B (باللون الأزرق)');
  slider(c2,'بداية B',-6,6,1,B.a,'',v=>{B.a=Math.min(v,B.b);draw()});slider(c2,'نهاية B',-6,6,1,B.b,'',v=>{B.b=Math.max(v,B.a);draw()});
  btns(c2,[['البداية مغلقة [',b=>{B.ca=!B.ca;b.classList.toggle('on',B.ca);draw()},'alt'],['النهاية مغلقة ]',b=>{B.cb=!B.cb;b.classList.toggle('on',B.cb);draw()},'alt']]);
  const c3=card('العملية');const ob=btns(c3,[['A ∩ B',b=>setOp('and',b),'on'],['A ∪ B',b=>setOp('or',b)],['A − B',b=>setOp('diff',b)],['Aᶜ',b=>setOp('comp',b)]]);
  function setOp(o,b){op=o;[...ob.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  const o=ro(card('النتيجة'),[['a','A'],['b','B'],['r','الناتج']]);
  sum('<p><b>التقاطع ∩:</b> الأعداد الموجودة في الفترتين معاً (الجزء المشترك).</p><p><b>الاتحاد ∪:</b> كل الأعداد الموجودة في إحداهما أو كلتيهما.</p><p><b>الفرق A − B:</b> ما في A وليس في B. <b>المتممة Aᶜ = R − A:</b> كل ما ليس في A.</p>');
  // set algebra on sampled points (step 0.5 + endpoints)
  const inI=(I,x)=>(x>I.a||(I.ca&&x===I.a))&&(x<I.b||(I.cb&&x===I.b));
  function result(){const f={and:x=>inI(A,x)&&inI(B,x),or:x=>inI(A,x)||inI(B,x),diff:x=>inI(A,x)&&!inI(B,x),comp:x=>!inI(A,x)}[op];
    // build pieces by scanning fine grid with exact integer endpoints
    const pts=[];for(let x=lo-1;x<=hi+1;x+=0.25)pts.push(x);const pcs=[];let cur=null;
    for(const x of pts){const v=f(x);if(v&&!cur)cur={a:x,ca:true};if(!v&&cur){cur.b=pts[pts.indexOf(x)-1];cur.cb=true;pcs.push(cur);cur=null}}
    if(cur){cur.b=Infinity;cur.cb=false;pcs.push(cur)}
    pcs.forEach(p=>{if(p.a<=lo-1){p.a=-Infinity;p.ca=false}else if(!Number.isInteger(p.a)){p.a=Math.round(p.a);p.ca=false}
      if(p.b!==Infinity&&!Number.isInteger(p.b)){p.b=Math.round(p.b);p.cb=false}});
    return pcs}
  function draw(){const L1=numberLine(s,90,lo,hi),L2=numberLine(s,190,lo,hi),L3=numberLine(s,330,lo,hi);
    const pcs=result();
    let h=`<text x="620" y="50" fill="#f1d48a" font-size="16" text-anchor="end" font-family="Inter">A</text>${L1.h}${band(L1.X,90,A.a,A.b,A.ca,A.cb,'#f1d48a',lo,hi)}
    <text x="620" y="150" fill="#7fc4ff" font-size="16" text-anchor="end" font-family="Inter">B</text>${L2.h}${band(L2.X,190,B.a,B.b,B.ca,B.cb,'#7fc4ff',lo,hi)}
    <text x="620" y="290" fill="#86efac" font-size="16" text-anchor="end" font-family="Inter">${{and:'A ∩ B',or:'A ∪ B',diff:'A − B',comp:'Aᶜ'}[op]}</text>${L3.h}`;
    pcs.forEach(p=>h+=band(L3.X,330,p.a,p.b,p.ca,p.cb,'#86efac',lo,hi));
    if(!pcs.length)h+=`<text x="320" y="300" fill="#86efac" font-size="22" text-anchor="middle" font-family="Inter">∅</text>`;
    s.innerHTML=h;
    o.a.textContent=ivTxt(A.a,A.b,A.ca,A.cb);o.b.textContent=ivTxt(B.a,B.b,B.ca,B.cb);
    o.r.textContent=pcs.length?pcs.map(p=>ivTxt(p.a,p.b,p.ca,p.cb)).join(' ∪ '):'∅'}
  draw()}},

/* ---------------- 2. quadratic inequality by signs ---------------- */
signs:{t:'مختبر المتباينة التربيعية بالإشارات',s:'غيّري المعاملات ونوع العلاقة لتري كيف تتحدد فترة الحل',init(){
  const s=svg('0 0 640 470');let a=1,b=-1,c=-6,rel='<';
  const c1=card('المتباينة  ax² + bx + c ? 0');
  slider(c1,'a',-3,3,1,a,'',v=>{a=v||1;draw()});slider(c1,'b',-8,8,1,b,'',v=>{b=v;draw()});slider(c1,'c',-10,10,1,c,'',v=>{c=v;draw()});
  const rb=btns(c1,[['< 0',x=>setR('<',x),'on'],['≤ 0',x=>setR('≤',x)],['> 0',x=>setR('>',x)],['≥ 0',x=>setR('≥',x)]]);
  function setR(r,x){rel=r;[...rb.children].forEach(y=>y.classList.toggle('on',y===x));draw()}
  btns(c1,[['مثال الكتاب 4',()=>preset(1,-1,-6,'<')],['مثال الكتاب 6',()=>preset(3,-2,-8,'≥')]]);
  function preset(A,B,C,R){a=A;b=B;c=C;rel=R;[...rb.children].forEach(y=>y.classList.toggle('on',y.textContent.startsWith(R)));
    c1.querySelectorAll('input')[0].value=A;c1.querySelectorAll('input')[1].value=B;c1.querySelectorAll('input')[2].value=C;c1.querySelectorAll('label .v').forEach((v,i)=>v.textContent=[A,B,C][i]);draw()}
  const o=ro(card('الحل'),[['d','المميز b² − 4ac'],['r','الجذور'],['s','مجموعة الحل']]);
  sum('<p>1) نجد جذري المعادلة المرافقة. 2) نضعهما على مستقيم الأعداد فيُقسم إلى فترات. 3) نختار الفترات التي إشارتها توافق العلاقة: <b>سالبة</b> لـ ‎&lt;‎ و ≤، و<b>موجبة</b> لـ ‎&gt;‎ و ≥.</p><p>العلاقة ≤ أو ≥ تجعل الجذرين <b>داخل</b> الحل (دائرة مملوءة).</p>');
  function draw(){const f=x=>a*x*x+b*x+c,D=b*b-4*a*c;
    const P=plane(640,300,-8,8,-12,12);let h=`<g>${P.g}</g>`;
    const ok=x=>{const v=f(x);return rel==='<'?v<0:rel==='≤'?v<=0:rel==='>'?v>0:v>=0};
    // shade x-axis where ok
    for(let x=-8;x<8;x+=0.04){if(ok(x+0.02))h+=`<rect x="${P.X(x)}" y="${P.Y(0)-3}" width="${P.X(0.04)-P.X(0)+0.6}" height="6" fill="#86efac"/>`}
    h+=`<path d="${P.path(f)}" fill="none" stroke="#f1d48a" stroke-width="3.5"/>`;
    let roots=[];if(D>0)roots=[(-b-Math.sqrt(D))/(2*a),(-b+Math.sqrt(D))/(2*a)].sort((x,y)=>x-y);else if(D===0)roots=[-b/(2*a)];
    roots.forEach(r=>h+=`<circle cx="${P.X(r)}" cy="${P.Y(0)}" r="6" fill="${rel.length>1||'≤≥'.includes(rel)?'#86efac':'#062236'}" stroke="#86efac" stroke-width="3"/>`);
    // sign line
    const L=numberLine(s,400,-8,8);h+=L.h;const pts=[-Infinity,...roots,Infinity];
    for(let i=0;i<pts.length-1;i++){const m=(isFinite(pts[i])?pts[i]:pts[i+1]-3)/2+(isFinite(pts[i+1])?pts[i+1]:pts[i]+3)/2;const sg=f(isFinite(m)?m:0)>0?'+':'−';
      const xm=L.X(Math.max(-7.5,Math.min(7.5,isFinite(m)?m:0)));h+=`<text x="${xm}" y="378" fill="${sg==='+'?'#7fc4ff':'#fca5a5'}" font-size="26" text-anchor="middle" font-family="Inter">${sg} ${sg}</text>`}
    roots.forEach(r=>h+=`<line x1="${L.X(r)}" y1="350" x2="${L.X(r)}" y2="410" stroke="#f1d48a" stroke-dasharray="4 4"/>`);
    h+=`<text x="320" y="448" fill="#9fc7e8" font-size="14" text-anchor="middle" font-family="Inter,IBM Plex Sans Arabic" direction="rtl">إشارة ⁦${a===1?'':a===-1?'−':a}x² ${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)}⁩ على مستقيم الأعداد</text>`;
    s.innerHTML=h;
    o.d.textContent=NUM(D);o.r.textContent=roots.length?roots.map(r=>NUM(r)).join(' ، '):'لا توجد';
    // solution text
    const cl='≤≥'.includes(rel);let txt;
    const ins=a>0?(rel==='<'||rel==='≤'):(rel==='>'||rel==='≥');
    if(roots.length===2){const[r1,r2]=roots;txt=ins?(cl?'[':'(')+NUM(r1)+' , '+NUM(r2)+(cl?']':')'):'(−∞ , '+NUM(r1)+(cl?']':')')+' ∪ '+(cl?'[':'(')+NUM(r2)+' , ∞)'}
    else{const v=f(-b/(2*a)+1);txt=ok(1e3)&&ok(-1e3)?(roots.length&&!cl?'R − {'+NUM(roots[0])+'}':'R'):(roots.length&&cl?'{'+NUM(roots[0])+'}':'∅')}
    o.s.textContent=txt}
  draw()}},

/* ---------------- 3. absolute value inequality ---------------- */
absineq:{t:'مختبر متباينة القيمة المطلقة',s:'|x − c| تعني بُعد x عن المركز c — جرّبي < و >',init(){
  const s=svg('0 0 640 300');let cc=1,r=3,rel='<';
  const c1=card('المتباينة  |x − c| ? r');
  slider(c1,'المركز c',-5,5,0.5,cc,'',v=>{cc=v;draw()});slider(c1,'نصف القطر r',0,6,0.5,r,'',v=>{r=v;draw()});
  const rb=btns(c1,[['< r',x=>setR('<',x),'on'],['≤ r',x=>setR('≤',x)],['> r',x=>setR('>',x)],['≥ r',x=>setR('≥',x)]]);
  function setR(q,x){rel=q;[...rb.children].forEach(y=>y.classList.toggle('on',y===x));draw()}
  const o=ro(card('الحل'),[['i','المتباينة'],['e','تكافئ'],['s','مجموعة الحل'],['k','r = (b−a)/2 ، c = b − r']]);
  sum('<p><b>أصغر من:</b> الأعداد <b>القريبة</b> من المركز ← فترة واحدة متصلة <span class="f">c − r &lt; x &lt; c + r</span>.</p><p><b>أكبر من:</b> الأعداد <b>البعيدة</b> عن المركز ← فترتان منفصلتان <span class="f">x &lt; c − r</span> أو <span class="f">x &gt; c + r</span>.</p>');
  function draw(){const lo=-12,hi=12,L=numberLine(s,170,lo,hi,30,610);const a=cc-r,b=cc+r,cl='≤≥'.includes(rel);
    let h=L.h;
    if(rel==='<'||rel==='≤'){if(r>0||cl)h+=band(L.X,170,a,b,cl,cl,'#86efac',lo,hi,30,610)}
    else{h+=band(L.X,170,-Infinity,a,false,cl,'#86efac',lo,hi,30,610)+band(L.X,170,b,Infinity,cl,false,'#86efac',lo,hi,30,610)}
    h+=`<circle cx="${L.X(cc)}" cy="170" r="5" fill="#f1d48a"/><text x="${L.X(cc)}" y="140" fill="#f1d48a" font-size="16" text-anchor="middle" ${FT}>c = ${NUM(cc)}</text>`;
    h+=`<path d="M${L.X(cc)} 115 L${L.X(b)} 115" stroke="#f1d48a" stroke-width="2" marker-end="url(#ar)"/><path d="M${L.X(cc)} 115 L${L.X(a)} 115" stroke="#f1d48a" stroke-width="2" marker-end="url(#ar)"/>
    <text x="${(L.X(cc)+L.X(b))/2}" y="105" fill="#f1d48a" font-size="15" text-anchor="middle" ${FT}>r</text><text x="${(L.X(cc)+L.X(a))/2}" y="105" fill="#f1d48a" font-size="15" text-anchor="middle" ${FT}>r</text>
    <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f1d48a"/></marker></defs>`;
    s.innerHTML=h;
    const inner=(cc===0?'x':(cc>0?'x − '+NUM(cc):'x + '+NUM(-cc)));
    o.i.textContent='|'+inner+'| '+rel+' '+NUM(r);
    if(rel==='<'||rel==='≤'){o.e.textContent=NUM(a)+' '+rel+' x '+rel+' '+NUM(b);o.s.textContent=(r===0&&!cl)?'∅':(r===0?'{'+NUM(cc)+'}':(cl?'[':'(')+NUM(a)+' , '+NUM(b)+(cl?']':')'))}
    else{const g=rel==='>'?'<':'≤',G=rel;o.e.textContent='x '+g+' '+NUM(a)+'  أو  x '+G+' '+NUM(b);o.s.textContent='(−∞ , '+NUM(a)+(cl?']':')')+' ∪ '+(cl?'[':'(')+NUM(b)+' , ∞)'}
    o.k.textContent='r = '+NUM(r)+' ، c = '+NUM(cc)}
  draw()}},

/* ---------------- 4. parent functions ---------------- */
parents:{t:'مختبر الدوال الرئيسة (الأم)',s:'اختاري دالة وحرّكي النقطة لتقرئي f(x) والمجال والمدى',init(){
  const s=svg('0 0 600 600');let k='const',x0=1;
  const F={const:{n:'الدالة الثابتة',e:'f(x) = 3',f:x=>3,D:'R',R:'{3}'},
    id:{n:'الدالة المحايدة',e:'f(x) = x',f:x=>x,D:'R',R:'R'},
    sq:{n:'الدالة التربيعية',e:'f(x) = x²',f:x=>x*x,D:'R',R:'[0 , ∞)'},
    cu:{n:'الدالة التكعيبية',e:'f(x) = x³',f:x=>x*x*x,D:'R',R:'R'},
    rt:{n:'دالة الجذر التربيعي',e:'f(x) = √x',f:x=>x<0?NaN:Math.sqrt(x),D:'[0 , ∞)',R:'[0 , ∞)'},
    rc:{n:'دالة المقلوب (النسبية)',e:'f(x) = 1/x',f:x=>Math.abs(x)<1e-9?NaN:1/x,D:'R − {0}',R:'R − {0}'},
    st:{n:'الدالة الدرجية (السلمية)',e:'f(x) = [[x]]',f:x=>Math.floor(x),D:'R',R:'Z'},
    ab:{n:'دالة القيمة المطلقة',e:'f(x) = |x|',f:x=>Math.abs(x),D:'R',R:'[0 , ∞)'}};
  const c1=card('اختاري الدالة');const bb=btns(c1,Object.keys(F).map((key,i)=>[F[key].n,b=>{k=key;[...bb.children].forEach(y=>y.classList.toggle('on',y===b));draw()},i?'':'on']));
  const c2=card('النقطة على المنحني');slider(c2,'x',-6,6,0.1,x0,'',v=>{x0=v;draw()});
  const o=ro(card('القراءات'),[['e','القاعدة'],['v','f(x)'],['d','المجال'],['r','المدى']]);
  sum('<p><b>المجال:</b> كل قيم x التي تجعل الدالة معرّفة. ممنوعان: <b>القسمة على صفر</b> و<b>الجذر الزوجي لعدد سالب</b>.</p><p><b>المدى:</b> كل قيم y التي يصل إليها المنحني.</p>');
  function draw(){const P=plane(600,600,-6,6,-6,6),fn=F[k];let h=P.g;
    if(k==='st'){for(let n=-6;n<6;n++){h+=`<line x1="${P.X(n)}" y1="${P.Y(n)}" x2="${P.X(n+1)}" y2="${P.Y(n)}" stroke="#f1d48a" stroke-width="3.5"/><circle cx="${P.X(n)}" cy="${P.Y(n)}" r="5" fill="#f1d48a"/><circle cx="${P.X(n+1)}" cy="${P.Y(n)}" r="5" fill="#062236" stroke="#f1d48a" stroke-width="2.5"/>`}}
    else h+=`<path d="${P.path(fn.f,0.01)}" fill="none" stroke="#f1d48a" stroke-width="3.5"/>`;
    const y=fn.f(x0);if(isFinite(y)&&Math.abs(y)<=6.5)h+=`<line x1="${P.X(x0)}" y1="${P.Y(0)}" x2="${P.X(x0)}" y2="${P.Y(y)}" stroke="#86efac" stroke-dasharray="5 5"/><line x1="${P.X(0)}" y1="${P.Y(y)}" x2="${P.X(x0)}" y2="${P.Y(y)}" stroke="#86efac" stroke-dasharray="5 5"/><circle cx="${P.X(x0)}" cy="${P.Y(y)}" r="7" fill="#86efac"/>`;
    s.innerHTML=h;o.e.textContent=fn.e;o.v.textContent=isFinite(y)?'f('+NUM(x0)+') = '+NUM(y):'غير معرّفة';o.d.textContent=fn.D;o.r.textContent=fn.R}
  draw()}},

/* ---------------- 5. transformations ---------------- */
transform:{t:'مختبر التحويلات الهندسية',s:'انسحاب يمين/يسار وأعلى/أسفل وانعكاس حول محور x',init(){
  const s=svg('0 0 600 600');let p='sq',h0=0,k0=0,neg=false,A=1;
  const PF={sq:{e:'x²',f:x=>x*x,pt:'الرأس'},cu:{e:'x³',f:x=>x*x*x,pt:'نقطة الانقلاب'},ab:{e:'|x|',f:x=>Math.abs(x),pt:'الرأس'}};
  const c1=card('الدالة الأم (منقّطة)');const pb=btns(c1,[['y = x²',b=>setP('sq',b),'on'],['y = x³',b=>setP('cu',b)],['y = |x|',b=>setP('ab',b)]]);
  function setP(q,b){p=q;[...pb.children].forEach(y=>y.classList.toggle('on',y===b));draw()}
  const c2=card('التحويل');
  slider(c2,'انسحاب أفقي h (موجب = يمين)',-6,6,1,h0,'',v=>{h0=v;draw()});
  slider(c2,'انسحاب عمودي k (موجب = أعلى)',-6,6,1,k0,'',v=>{k0=v;draw()});
  slider(c2,'تمدد a (للقيمة المطلقة)',1,3,1,A,'',v=>{A=v;draw()});
  btns(c2,[['انعكاس حول محور x',b=>{neg=!neg;b.classList.toggle('on',neg);draw()},'alt']]);
  const o=ro(card('القراءات'),[['e','الدالة الجديدة'],['v','الرأس / الانقلاب'],['d','المجال'],['r','المدى']]);
  sum('<p><span class="f">(x − h)</span> داخل الدالة ← انسحاب <b>أفقي</b> عكس الإشارة: <span class="f">(x − 3)</span> يمين 3، <span class="f">(x + 3)</span> يسار 3.</p><p><span class="f">+ k</span> خارج الدالة ← انسحاب <b>عمودي</b> بنفس الإشارة.</p><p>الإشارة السالبة أمام الدالة ← <b>انعكاس حول محور x</b> (المنحني ينقلب).</p>');
  function draw(){const P=plane(600,600,-8,8,-8,8),pf=PF[p],a=(p==='ab'?A:1)*(neg?-1:1);
    const g=x=>a*pf.f(x-h0)+k0;let h=P.g+`<path d="${P.path(pf.f,0.01)}" fill="none" stroke="#7fc4ff" stroke-width="2.5" stroke-dasharray="7 6"/>`+
      `<path d="${P.path(g,0.01)}" fill="none" stroke="#f1d48a" stroke-width="3.8"/><circle cx="${P.X(h0)}" cy="${P.Y(k0)}" r="7" fill="#86efac"/>`;
    s.innerHTML=h;
    const inn=h0===0?'x':(h0>0?'(x − '+h0+')':'(x + '+(-h0)+')');let body=p==='sq'?(h0===0?'x²':inn+'²'):p==='cu'?(h0===0?'x³':inn+'³'):'|'+(h0===0?'x':(h0>0?'x − '+h0:'x + '+(-h0)))+'|';
    const coef=(p==='ab'&&A>1?A:'');o.e.textContent='y = '+(neg?'−':'')+coef+body+(k0?(k0>0?' + '+k0:' − '+(-k0)):'');
    o.v.textContent=pf.pt+' ('+NUM(h0)+' , '+NUM(k0)+')';o.d.textContent='R';
    o.r.textContent=p==='cu'?'R':(neg?'(−∞ , '+NUM(k0)+']':'['+NUM(k0)+' , ∞)')}
  draw()}},
/* ================= الفصل الثاني: المثلثات ================= */
/* ---------- radian ---------- */
radian:{t:'مختبر الزاوية نصف القطرية',s:'L = rθ ، وتحويل الدرجات إلى راديان',init(){
  const s=svg('0 0 600 600');let D=90,r=3;
  const c1=card('الزاوية ونصف القطر');
  slider(c1,'الزاوية D (بالدرجات)',0,360,1,D,'°',v=>{D=v;draw()});
  slider(c1,'نصف القطر r',1,5,0.5,r,'',v=>{r=v;draw()});
  btns(c1,[['1 راديان',()=>{D=+(180/Math.PI).toFixed(1);draw()}],['π/2',()=>{D=90;draw()}],['π',()=>{D=180;draw()}],['2π',()=>{D=360;draw()}]]);
  const o=ro(card('القراءات'),[['d','D'],['t','θ = D × π/180'],['l','L = r θ'],['n','L ÷ r']]);
  sum('<p>الزاوية نصف القطرية تقابل قوساً <b>طوله = r</b>. لذلك كل علامة ذهبية على القوس تمثل <b>1 راديان</b>، والدورة الكاملة فيها <b>2π ≈ 6.28</b> منها.</p>');
  function draw(){const cx=300,cy=300,R=r*50,a=D*Math.PI/180,ex=cx+R*Math.cos(a),ey=cy-R*Math.sin(a),big=D>180?1:0;let h='';
    h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2b5d82" stroke-width="2" stroke-dasharray="6 6"/>`;
    if(D>0&&D<360)h+=`<path d="M${cx} ${cy} L${cx+R} ${cy} A${R} ${R} 0 ${big} 0 ${ex} ${ey}Z" fill="#5fb4f0" fill-opacity=".18"/><path d="M${cx+R} ${cy} A${R} ${R} 0 ${big} 0 ${ex} ${ey}" fill="none" stroke="#f1d48a" stroke-width="6"/>`;
    if(D>=360)h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#5fb4f0" fill-opacity=".18" stroke="#f1d48a" stroke-width="6"/>`;
    h+=`<line x1="${cx}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="#cfe6fb" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#ff7a6b" stroke-width="3"/>`;
    for(let k=1;k<=a+1e-9;k++){const q=k,qx=cx+R*Math.cos(q),qy=cy-R*Math.sin(q);h+=`<circle cx="${qx}" cy="${qy}" r="7" fill="#f1d48a" stroke="#062236" stroke-width="2"/><text x="${cx+(R+24)*Math.cos(q)}" y="${cy-(R+24)*Math.sin(q)+5}" fill="#f1d48a" font-size="15" text-anchor="middle" font-family="Inter">${k}</text>`}
    h+=`<path d="M${cx+30} ${cy} A30 30 0 ${big} 0 ${cx+30*Math.cos(a)} ${cy-30*Math.sin(a)}" fill="none" stroke="#86efac" stroke-width="3"/>`;
    h+=`<text x="${cx+R/2}" y="${cy+24}" ${FT} font-size="20" fill="#cfe6fb" text-anchor="middle">r = ${NUM(r)}</text><circle cx="${cx}" cy="${cy}" r="5" fill="#cfe6fb"/>`;
    s.innerHTML=h;const t=a;o.d.textContent=NUM(D)+'°';o.t.textContent=FR(D/180)+'π ≈ '+t.toFixed(3);o.l.textContent=(r*t).toFixed(2);o.n.textContent=t.toFixed(3)+' راديان'}
  draw()}},

/* ---------- unit circle + waves ---------- */
unitcircle:{t:'مختبر دائرة الوحدة ومنحنيا sin و cos',s:'النقطة المثلثية (cos θ , sin θ) وكيف يُرسم المنحني',init(){
  const s=svg('0 0 960 420');let D=40,show='sin',play=null;
  const c1=card('الزاوية θ');const sl=slider(c1,'θ (بالدرجات)',0,360,1,D,'°',v=>{D=v;draw()});
  btns(c1,[['▶ تشغيل',b=>{if(play){clearInterval(play);play=null;b.textContent='▶ تشغيل';return}b.textContent='⏸ إيقاف';play=setInterval(()=>{sl.set((D+2)%362>360?0:(D+2)%362)},60)}]]);
  const c2=card('المنحني');const bb=btns(c2,[['sin θ',b=>{show='sin';tg(b)},'on'],['cos θ',b=>{show='cos';tg(b)}]]);
  function tg(b){[...bb.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  const o=ro(card('القراءات'),[['p','P'],['s','sin θ'],['c','cos θ'],['t','tan θ'],['q','الربع']]);
  sum('<p><b>cos θ</b> هو الإحداثي السيني (الخط الأزرق الأفقي) و<b>sin θ</b> هو الإحداثي الصادي (الخط الأخضر العمودي).</p><p>بعد دورة كاملة (360°) تعود القيم نفسها: لذلك الدالتان <b>دوريتان</b> دورتهما 2π.</p>');
  function draw(){const cx=200,cy=210,R=150,a=D*Math.PI/180,px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);let h='';
    h+=`<line x1="30" y1="${cy}" x2="370" y2="${cy}" stroke="#8fbfe6" stroke-width="1.5"/><line x1="${cx}" y1="40" x2="${cx}" y2="380" stroke="#8fbfe6" stroke-width="1.5"/>`;
    h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#5fb4f0" stroke-width="2.5"/>`;
    h+=`<path d="M${cx+28} ${cy} A28 28 0 ${D>180?1:0} 0 ${cx+28*Math.cos(a)} ${cy-28*Math.sin(a)}" fill="none" stroke="#f1d48a" stroke-width="3"/>`;
    h+=`<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#ff7a6b" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" stroke="#5fb4f0" stroke-width="5"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${py}" stroke="#86efac" stroke-width="5"/>`;
    h+=`<circle cx="${px}" cy="${py}" r="9" fill="#ff7a6b" stroke="#062236" stroke-width="2"/><text x="${px+(Math.cos(a)>=0?12:-12)}" y="${py-12}" ${FT} font-size="20" fill="#ffd2cc" text-anchor="${Math.cos(a)>=0?'start':'end'}">P</text>`;
    [['(1,0)',cx+R+6,cy-8,'start'],['(0,1)',cx+8,cy-R-8,'start'],['(−1,0)',cx-R-6,cy-8,'end'],['(0,−1)',cx+8,cy+R+20,'start']].forEach(([t,x,y,an])=>h+=`<text x="${x}" y="${y}" fill="#8fbfe6" font-size="13" font-family="Inter" text-anchor="${an}">${t}</text>`);
    /* wave */
    const X0=420,X1=930,Y=cy,K=120,WX=t=>X0+(t/360)*(X1-X0),f=show==='sin'?Math.sin:Math.cos,col=show==='sin'?'#86efac':'#5fb4f0';
    h+=`<line x1="${X0}" y1="${Y}" x2="${X1+10}" y2="${Y}" stroke="#8fbfe6" stroke-width="1.5"/><line x1="${X0}" y1="${Y-K-20}" x2="${X0}" y2="${Y+K+20}" stroke="#8fbfe6" stroke-width="1.5"/>`;
    [[90,'π/2'],[180,'π'],[270,'3π/2'],[360,'2π']].forEach(([t,l])=>h+=`<line x1="${WX(t)}" y1="${Y-K}" x2="${WX(t)}" y2="${Y+K}" stroke="#123a57"/><text x="${WX(t)}" y="${Y+K+20}" fill="#8fbfe6" font-size="13" text-anchor="middle" font-family="Inter">${l}</text>`);
    h+=`<text x="${X0-6}" y="${Y-K+5}" fill="#8fbfe6" font-size="13" text-anchor="end" font-family="Inter">1</text><text x="${X0-6}" y="${Y+K+5}" fill="#8fbfe6" font-size="13" text-anchor="end" font-family="Inter">−1</text>`;
    let pf='',pt='';for(let t=0;t<=360;t+=2){const y=Y-K*f(t*Math.PI/180);pf+=(t?'L':'M')+WX(t).toFixed(1)+' '+y.toFixed(1);if(t<=D)pt+=(t?'L':'M')+WX(t).toFixed(1)+' '+y.toFixed(1)}
    h+=`<path d="${pf}" fill="none" stroke="${col}" stroke-width="2" opacity=".25"/><path d="${pt}" fill="none" stroke="${col}" stroke-width="4"/>`;
    const vy=Y-K*f(a);h+=`<line x1="${show==='sin'?px:cx}" y1="${show==='sin'?py:cy-K*Math.cos(a)*0}" x2="${WX(D)}" y2="${vy}" stroke="${col}" stroke-dasharray="5 6" opacity=".6"/><circle cx="${WX(D)}" cy="${vy}" r="8" fill="${col}" stroke="#062236" stroke-width="2"/>`;
    h+=`<text x="${X1}" y="40" ${FT} font-size="22" fill="${col}" text-anchor="end">y = ${show} θ</text>`;
    s.innerHTML=h;const sv=Math.sin(a),cv=Math.cos(a);
    o.p.textContent='('+NUM(cv)+' , '+NUM(sv)+')';o.s.textContent=NUM(sv);o.c.textContent=NUM(cv);o.t.textContent=Math.abs(cv)<1e-9?'غير معرّفة':NUM(sv/cv);
    o.q.textContent=D%90===0?'على محور':D<90?'الأول (+ , +)':D<180?'الثاني (sin +)':D<270?'الثالث (tan +)':'الرابع (cos +)'}
  draw();return ()=>{if(play)clearInterval(play)}}},

/* ---------- right triangle ---------- */
righttri:{t:'مختبر حلّ المثلث القائم',s:'غيّري الزاوية والوتر واقرئي الأضلاع والنسب',init(){
  const s=svg('0 0 700 480');let A=35,h=8;
  const c1=card('المعطيات');slider(c1,'الزاوية A',5,85,1,A,'°',v=>{A=v;draw()});slider(c1,'الوتر AC',2,10,0.5,h,'',v=>{h=v;draw()});
  btns(c1,[['30°',()=>set(30)],['45°',()=>set(45)],['60°',()=>set(60)]]);
  let sA=null;function set(v){A=v;const r=c1.querySelector('input');r.value=v;r.dispatchEvent(new Event('input'))}
  const o=ro(card('الحل'),[['ab','AB (المجاور)'],['bc','BC (المقابل)'],['ac','AC (الوتر)'],['c','الزاوية C'],['s','sin A'],['co','cos A'],['t','tan A']]);
  sum('<p>المقابل = الوتر × sin A ، المجاور = الوتر × cos A ، والزاوية C = 90° − A.</p><p>لاحظي أن <b>sin A = cos C</b> دائماً لأن الزاويتين متتامتان.</p>');
  function draw(){const a=A*Math.PI/180,adj=h*Math.cos(a),opp=h*Math.sin(a),k=Math.min(560/adj,380/opp,60);
    const Ax=70,Ay=430,Bx=Ax+adj*k,By=Ay,Cx=Bx,Cy=Ay-opp*k;let g='';
    g+=`<path d="M${Ax} ${Ay} L${Bx} ${By} L${Cx} ${Cy}Z" fill="#5fb4f0" fill-opacity=".15" stroke="#cfe6fb" stroke-width="3"/>`;
    g+=`<path d="M${Bx-18} ${By} v-18 h18" fill="none" stroke="#cfe6fb" stroke-width="2"/>`;
    g+=`<path d="M${Ax+46} ${Ay} A46 46 0 0 0 ${Ax+46*Math.cos(a)} ${Ay-46*Math.sin(a)}" fill="none" stroke="#f1d48a" stroke-width="3"/><text x="${Ax+62*Math.cos(a/2)}" y="${Ay-62*Math.sin(a/2)+6}" ${FT} font-size="19" fill="#f1d48a">${A}°</text>`;
    g+=`<line x1="${Bx}" y1="${By}" x2="${Cx}" y2="${Cy}" stroke="#86efac" stroke-width="5"/><line x1="${Ax}" y1="${Ay}" x2="${Bx}" y2="${By}" stroke="#5fb4f0" stroke-width="5"/><line x1="${Ax}" y1="${Ay}" x2="${Cx}" y2="${Cy}" stroke="#ff7a6b" stroke-width="5"/>`;
    g+=`<text x="${Ax-18}" y="${Ay+8}" ${FT} font-size="22" fill="#cfe6fb">A</text><text x="${Bx+10}" y="${By+8}" ${FT} font-size="22" fill="#cfe6fb">B</text><text x="${Cx+10}" y="${Cy}" ${FT} font-size="22" fill="#cfe6fb">C</text>`;
    g+=`<text x="${(Ax+Bx)/2}" y="${Ay+28}" fill="#5fb4f0" font-size="16" text-anchor="middle" font-family="Inter">${adj.toFixed(2)}</text><text x="${Bx+12}" y="${(By+Cy)/2}" fill="#86efac" font-size="16" font-family="Inter">${opp.toFixed(2)}</text><text x="${(Ax+Cx)/2-14}" y="${(Ay+Cy)/2-10}" fill="#ff7a6b" font-size="16" text-anchor="end" font-family="Inter">${NUM(h)}</text>`;
    s.innerHTML=g;o.ab.textContent=adj.toFixed(2);o.bc.textContent=opp.toFixed(2);o.ac.textContent=NUM(h);o.c.textContent=(90-A)+'°';o.s.textContent=Math.sin(a).toFixed(3);o.co.textContent=Math.cos(a).toFixed(3);o.t.textContent=Math.tan(a).toFixed(3)}
  draw()}},

/* ---------- sector & segment ---------- */
sector:{t:'مختبر القطاع والقطعة الدائرية',s:'قارني مساحات القطاع والمثلث والقطعة',init(){
  const s=svg('0 0 600 600');let r=4,D=100;
  const c1=card('المعطيات');slider(c1,'نصف القطر r',1,5,0.5,r,'cm',v=>{r=v;draw()});slider(c1,'الزاوية المركزية',10,350,1,D,'°',v=>{D=v;draw()});
  const o=ro(card('الحسابات'),[['t','θ بالدائري'],['l','L = rθ'],['s','القطاع ½θr²'],['tr','المثلث ½r² sin θ'],['g','القطعة ½r²(θ − sin θ)'],['p','محيط القطاع 2r + L']]);
  sum('<p><span style="color:#86efac">الأخضر + الأصفر</span> = القطاع ، <span style="color:#5fb4f0">الأزرق</span> = المثلث OAB ، <span style="color:#f1d48a">الأصفر</span> = القطعة.</p><p>إذا زادت الزاوية عن 180° يصبح sin θ سالباً، فتصبح القطعة <b>أكبر</b> من القطاع ناقص المثلث (يُضاف المثلث).</p>');
  function draw(){const cx=300,cy=320,R=r*52,a=D*Math.PI/180,a0=Math.PI/2-a/2,a1=Math.PI/2+a/2,p0=[cx+R*Math.cos(a0),cy-R*Math.sin(a0)],p1=[cx+R*Math.cos(a1),cy-R*Math.sin(a1)],big=D>180?1:0;let h='';
    h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2b5d82" stroke-width="2" stroke-dasharray="6 6"/>`;
    h+=`<path d="M${cx} ${cy} L${p0[0]} ${p0[1]} A${R} ${R} 0 ${big} 0 ${p1[0]} ${p1[1]}Z" fill="#86efac" fill-opacity=".28" stroke="#86efac" stroke-width="2.5"/>`;
    h+=`<path d="M${p0[0]} ${p0[1]} A${R} ${R} 0 ${big} 0 ${p1[0]} ${p1[1]}Z" fill="#f1d48a" fill-opacity=".45"/>`;
    h+=`<path d="M${cx} ${cy} L${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}Z" fill="#5fb4f0" fill-opacity=".25" stroke="#5fb4f0" stroke-width="2.5"/>`;
    h+=`<path d="M${p0[0]} ${p0[1]} A${R} ${R} 0 ${big} 0 ${p1[0]} ${p1[1]}" fill="none" stroke="#ff7a6b" stroke-width="5"/>`;
    h+=`<circle cx="${cx}" cy="${cy}" r="5" fill="#cfe6fb"/><text x="${cx}" y="${cy+26}" ${FT} font-size="20" fill="#cfe6fb" text-anchor="middle">O</text><text x="${p0[0]+10}" y="${p0[1]}" ${FT} font-size="20" fill="#cfe6fb">A</text><text x="${p1[0]-10}" y="${p1[1]}" ${FT} font-size="20" fill="#cfe6fb" text-anchor="end">B</text>`;
    s.innerHTML=h;const sec=a*r*r/2,tr=r*r*Math.sin(a)/2;
    o.t.textContent=a.toFixed(3);o.l.textContent=(r*a).toFixed(2)+' cm';o.s.textContent=sec.toFixed(2)+' cm²';o.tr.textContent=tr.toFixed(2)+' cm²';o.g.textContent=(sec-tr).toFixed(2)+' cm²';o.p.textContent=(2*r+r*a).toFixed(2)+' cm'}
  draw()}},

/* ---------- associated angles ---------- */
assoc:{t:'مختبر الزوايا المنتسبة',s:'انعكاس النقطة المثلثية إلى 90° + θ و 180° − θ',init(){
  const s=svg('0 0 600 600');let D=35,m='90';
  const c1=card('الزاوية الحادة θ');slider(c1,'θ',0,90,1,D,'°',v=>{D=v;draw()});
  const c2=card('الزاوية المنتسبة');const bb=btns(c2,[['90° + θ',b=>{m='90';tg(b)},'on'],['180° − θ',b=>{m='180';tg(b)}]]);
  function tg(b){[...bb.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  const o=ro(card('المقارنة'),[['a','الزاوية'],['s','sin'],['c','cos'],['t','tan'],['r','القاعدة']]);
  sum('<p>مع <b>90° + θ</b>: النقطة (x , y) تصبح (−y , x) فتتبدل sin و cos.</p><p>مع <b>180° − θ</b>: انعكاس حول محور y ، فتصبح (−x , y) وتبقى sin كما هي.</p>');
  function draw(){const cx=300,cy=330,R=210,a=D*Math.PI/180,b=m==='90'?Math.PI/2+a:Math.PI-a,P=[cx+R*Math.cos(a),cy-R*Math.sin(a)],Q=[cx+R*Math.cos(b),cy-R*Math.sin(b)];let h='';
    h+=`<line x1="40" y1="${cy}" x2="560" y2="${cy}" stroke="#8fbfe6" stroke-width="1.5"/><line x1="${cx}" y1="60" x2="${cx}" y2="580" stroke="#8fbfe6" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2b5d82" stroke-width="2"/>`;
    h+=`<line x1="${cx}" y1="${cy}" x2="${P[0]}" y2="${P[1]}" stroke="#ff7a6b" stroke-width="3.5"/><line x1="${cx}" y1="${cy}" x2="${Q[0]}" y2="${Q[1]}" stroke="#5fb4f0" stroke-width="3.5"/>`;
    h+=`<line x1="${P[0]}" y1="${P[1]}" x2="${P[0]}" y2="${cy}" stroke="#ff7a6b" stroke-dasharray="5 5"/><line x1="${Q[0]}" y1="${Q[1]}" x2="${Q[0]}" y2="${cy}" stroke="#5fb4f0" stroke-dasharray="5 5"/>`;
    h+=`<path d="M${cx+40} ${cy} A40 40 0 0 0 ${cx+40*Math.cos(a)} ${cy-40*Math.sin(a)}" fill="none" stroke="#f1d48a" stroke-width="3"/><path d="M${cx+60} ${cy} A60 60 0 0 0 ${cx+60*Math.cos(b)} ${cy-60*Math.sin(b)}" fill="none" stroke="#5fb4f0" stroke-width="2" stroke-dasharray="4 4"/>`;
    h+=`<circle cx="${P[0]}" cy="${P[1]}" r="9" fill="#ff7a6b"/><circle cx="${Q[0]}" cy="${Q[1]}" r="9" fill="#5fb4f0"/>`;
    h+=`<text x="${P[0]+12}" y="${P[1]-10}" ${FT} font-size="19" fill="#ffd2cc">P (${NUM(Math.cos(a))} , ${NUM(Math.sin(a))})</text><text x="${Q[0]-12}" y="${Q[1]-10}" ${FT} font-size="19" fill="#cfe6fb" text-anchor="end">P′ (${NUM(Math.cos(b))} , ${NUM(Math.sin(b))})</text>`;
    s.innerHTML=h;const tn=x=>Math.abs(Math.cos(x))<1e-9?'غير معرّفة':NUM(Math.tan(x)),B=m==='90'?90+D:180-D;
    o.a.textContent=D+'°  ←→  '+B+'°';o.s.textContent=NUM(Math.sin(a))+'  ←→  '+NUM(Math.sin(b));o.c.textContent=NUM(Math.cos(a))+'  ←→  '+NUM(Math.cos(b));o.t.textContent=tn(a)+'  ←→  '+tn(b);
    o.r.textContent=m==='90'?'sin(90°+θ) = cos θ ، cos(90°+θ) = −sin θ':'sin(180°−θ) = sin θ ، cos(180°−θ) = −cos θ'}
  draw()}},

/* ---------- identities ---------- */
identity:{t:'مختبر المتطابقات المثلثية',s:'طرفا المتطابقة متساويان لكل قيمة θ',init(){
  const s=svg('0 0 640 440');let D=30;
  const c1=card('الزاوية θ');slider(c1,'θ',0,360,1,D,'°',v=>{D=v;draw()});
  const o=ro(card('تحقّقي'),[['a','sin²θ + cos²θ'],['b','tan²θ + 1  |  sec²θ'],['c','cot²θ + 1  |  csc²θ']]);
  sum('<p>مهما حرّكتِ θ يبقى مجموع <b>sin²θ</b> (الأخضر) و<b>cos²θ</b> (الأزرق) يملأ الشريط تماماً، أي يساوي <b>1</b>.</p><p>وعند θ التي تجعل cos θ = 0 أو sin θ = 0 تصبح بعض الدوال غير معرّفة.</p>');
  function draw(){const a=D*Math.PI/180,s2=Math.sin(a)**2,c2=Math.cos(a)**2;let h='';
    const X=60,W=520;h+=`<rect x="${X}" y="80" width="${W}" height="70" rx="10" fill="#0d3d5c"/><rect x="${X}" y="80" width="${W*s2}" height="70" rx="10" fill="#86efac"/><rect x="${X+W*s2}" y="80" width="${W*c2}" height="70" rx="10" fill="#5fb4f0"/>`;
    h+=`<text x="${X}" y="62" ${FT} font-size="22" fill="#86efac">sin²θ = ${s2.toFixed(3)}</text><text x="${X+W}" y="62" ${FT} font-size="22" fill="#5fb4f0" text-anchor="end">cos²θ = ${c2.toFixed(3)}</text>`;
    h+=`<text x="${X+W/2}" y="190" ${FT} font-size="26" fill="#f1d48a" text-anchor="middle">sin²θ + cos²θ = ${(s2+c2).toFixed(3)}</text>`;
    const cx=320,cy=320,R=95;h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2b5d82" stroke-width="2"/><line x1="${cx-R-20}" y1="${cy}" x2="${cx+R+20}" y2="${cy}" stroke="#8fbfe6"/><line x1="${cx}" y1="${cy-R-20}" x2="${cx}" y2="${cy+R+20}" stroke="#8fbfe6"/>`;
    const px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);h+=`<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#ff7a6b" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" stroke="#5fb4f0" stroke-width="4"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${py}" stroke="#86efac" stroke-width="4"/><circle cx="${px}" cy="${py}" r="7" fill="#ff7a6b"/>`;
    s.innerHTML=h;const c=Math.cos(a),sn=Math.sin(a),f=v=>isFinite(v)&&Math.abs(v)<1e6?v.toFixed(3):'غير معرّفة';
    o.a.textContent=(s2+c2).toFixed(3);o.b.textContent=Math.abs(c)<1e-9?'غير معرّفة':f(Math.tan(a)**2+1)+'  |  '+f(1/c**2);o.c.textContent=Math.abs(sn)<1e-9?'غير معرّفة':f(1/Math.tan(a)**2+1)+'  |  '+f(1/sn**2)}
  draw()}},


/* ---------- ch3: what is a matrix ---------- */
matrix:{t:'مختبر المصفوفة',s:'غيّري الرتبة والعناصر والمسي أي عنصر لتعرفي رمزه aᵢⱼ',init(){
  const s=svg('0 0 640 460');let m=3,n=3,M=[[2,-1,4],[0,5,3],[7,1,-2]],sel=[1,2];
  const c1=card('الرتبة m × n');
  slider(c1,'عدد الصفوف m',1,4,1,m,'',v=>{m=v;fit();draw()});slider(c1,'عدد الأعمدة n',1,4,1,n,'',v=>{n=v;fit();draw()});
  btns(c1,[['أعداد عشوائية',()=>{M=M.map(r=>r.map(()=>Math.round(Math.random()*18-9)));G();draw()}],['صفرية',()=>{M=M.map(r=>r.map(()=>0));G();draw()},'alt'],['وحدة',()=>{M=M.map((r,i)=>r.map((_,j)=>i===j?1:0));G();draw()},'alt']]);
  const c2=card('العناصر (اكتبي أي عدد)');const gw=$('div');c2.append(gw);
  const o=ro(card('القراءة'),[['o','الرتبة'],['c','عدد العناصر'],['e','العنصر المختار'],['t','نوع المصفوفة']]);
  sum('<p><b>aᵢⱼ</b>: العنصر في الصف <b>i</b> والعمود <b>j</b> (الصف أولاً). <b>الرتبة m × n</b>: عدد الصفوف × عدد الأعمدة.</p><p>المربعة m = n ، والقطرية مربعة عناصرها خارج القطر الرئيس أصفار ، والوحدة قطرية قطرها 1.</p>');
  function fit(){const N=[];for(let i=0;i<m;i++){N.push([]);for(let j=0;j<n;j++)N[i].push(M[i]&&M[i][j]!=null?M[i][j]:0)}M=N;if(sel[0]>=m)sel[0]=m-1;if(sel[1]>=n)sel[1]=n-1;G()}
  function G(){gw.innerHTML='';mgrid(gw,M,draw)}
  function type(){const z=M.every(r=>r.every(v=>v===0));if(z)return 'صفرية';if(m===1&&n===1)return 'مربعة 1×1';if(m===1)return 'مصفوفة صف';if(n===1)return 'مصفوفة عمود';
    if(m===n){const d=M.every((r,i)=>r.every((v,j)=>i===j||v===0));if(d&&M.every((r,i)=>r[i]===1))return 'وحدة (وقطرية)';if(d)return 'قطرية';return 'مربعة'}return 'مستطيلة'}
  function draw(){const cw=96,ch=72,W=n*cw,H=m*ch,x0=(640-W)/2+30,y0=(400-H)/2+40;let h='';
    h+=`<text x="${x0-34}" y="${y0+H/2+10}" ${FT} font-size="34" fill="#f1d48a" text-anchor="end">A =</text>`;
    h+=bracket(x0-14,y0-10,W+28,H+20,'#e8f6fa');
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){const on=sel[0]===i&&sel[1]===j,row=sel[0]===i,col=sel[1]===j,X=x0+j*cw,Y=y0+i*ch;
      if(row||col)h+=`<rect x="${X+4}" y="${Y+4}" width="${cw-8}" height="${ch-8}" rx="12" fill="${on?'#d6a956':row?'#123f2e':'#10345a'}" opacity="${on?1:.9}"/>`;
      if(i===j&&m===n)h+=`<circle cx="${X+cw-16}" cy="${Y+16}" r="4" fill="#86efac"/>`;
      h+=`<text x="${X+cw/2}" y="${Y+ch/2+11}" font-family="Inter" font-weight="700" font-size="30" fill="${on?'#031827':'#fff'}" text-anchor="middle" data-c="${i},${j}" style="cursor:pointer">${NUM(M[i][j])}</text>`;
      h+=`<rect x="${X}" y="${Y}" width="${cw}" height="${ch}" fill="transparent" data-c="${i},${j}" style="cursor:pointer"/>`}
    for(let i=0;i<m;i++)h+=`<text x="${x0+W+40}" y="${y0+i*ch+ch/2+6}" font-family="IBM Plex Sans Arabic" font-size="15" fill="#86efac">الصف ${i+1}</text>`;
    for(let j=0;j<n;j++)h+=`<text x="${x0+j*cw+cw/2}" y="${y0-26}" font-family="IBM Plex Sans Arabic" font-size="15" fill="#5fb4f0" text-anchor="middle">العمود ${j+1}</text>`;
    h+=`<text x="320" y="${y0+H+60}" ${FT} font-size="26" fill="#f1d48a" text-anchor="middle">a${sub(sel[0]+1)}${sub(sel[1]+1)} = ${NUM(M[sel[0]][sel[1]])}</text>`;
    s.innerHTML=h;o.o.textContent=m+' × '+n;o.c.textContent=m*n;o.e.textContent='a'+sub(sel[0]+1)+sub(sel[1]+1)+' = '+NUM(M[sel[0]][sel[1]]);o.t.textContent=type()}
  s.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(t){sel=t.dataset.c.split(',').map(Number);draw()}});
  G();draw()}},

/* ---------- ch3: add, subtract, scalar ---------- */
matops:{t:'مختبر جمع المصفوفات وضربها في عدد',s:'كل عنصر في الناتج يُحسب من العنصرين المتناظرين',init(){
  const s=svg('0 0 680 420');let A=[[4,-2],[-3,10]],B=[[4,-1],[3,2]],k=-3,op='+',sel=[0,0];
  const c0=card('العملية');const bb=btns(c0,[['A + B',b=>set('+',b),'on'],['A − B',b=>set('-',b)],['k · A',b=>set('k',b)]]);
  function set(x,b){op=x;[...bb.children].forEach(y=>y.classList.toggle('on',y===b));draw()}
  const ck=card('العدد الثابت k');slider(ck,'k',-5,5,1,k,'',v=>{k=v;draw()});
  const c1=card('المصفوفة A');mgrid(c1,A,draw);const c2=card('المصفوفة B');mgrid(c2,B,draw);
  const o=ro(card('العنصر المختار في الناتج'),[['p','موقعه'],['v','حسابه']]);
  sum('<p>الجمع والطرح: <b>العنصر مع نظيره</b> في الموقع نفسه، ويشترط أن تكون الرتبة نفسها.</p><p>الضرب في عدد k: نضرب <b>كل</b> عنصر في k.</p><p>المسي أي عنصر في الناتج لترَي حسابه.</p>');
  function R(i,j){return op==='+'?A[i][j]+B[i][j]:op==='-'?A[i][j]-B[i][j]:k*A[i][j]}
  function draw(){let h='';const cw=62,ch=56,y0=150;const sm=(x,M,lab,hl,col)=>{let g=`<text x="${x+cw}" y="${y0-24}" ${FT} font-size="24" fill="${col}" text-anchor="middle">${lab}</text>`+bracket(x-8,y0-8,2*cw+16,2*ch+16,'#e8f6fa');
      M.forEach((r,i)=>r.forEach((v,j)=>{const on=hl&&i===sel[0]&&j===sel[1];if(on)g+=`<rect x="${x+j*cw+4}" y="${y0+i*ch+4}" width="${cw-8}" height="${ch-8}" rx="10" fill="${col}"/>`;
        g+=`<text x="${x+j*cw+cw/2}" y="${y0+i*ch+ch/2+9}" font-family="Inter" font-weight="700" font-size="24" fill="${on?'#031827':'#fff'}" text-anchor="middle">${NUM(v)}</text>`}));return g};
    const Rm=[[R(0,0),R(0,1)],[R(1,0),R(1,1)]];
    if(op==='k'){h+=`<text x="90" y="${y0+ch+10}" font-family="Inter" font-weight="700" font-size="34" fill="#f1d48a" text-anchor="middle">${NUM(k)}</text><text x="130" y="${y0+ch+10}" font-size="30" fill="#fff" text-anchor="middle">·</text>`;
      h+=sm(160,A,'A',1,'#ff7a6b');h+=`<text x="${300+20}" y="${y0+ch+10}" font-size="34" fill="#fff" text-anchor="middle">=</text>`;h+=sm(370,Rm,'k A',1,'#86efac');}
    else{h+=sm(40,A,'A',1,'#ff7a6b');h+=`<text x="205" y="${y0+ch+10}" font-size="36" fill="#fff" text-anchor="middle">${op==='+'?'+':'−'}</text>`;h+=sm(250,B,'B',1,'#5fb4f0');
      h+=`<text x="415" y="${y0+ch+10}" font-size="36" fill="#fff" text-anchor="middle">=</text>`;h+=sm(460,Rm,op==='+'?'A + B':'A − B',1,'#86efac')}
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=(op==='k'?370:460)+j*cw;h+=`<rect x="${x}" y="${y0+i*ch}" width="${cw}" height="${ch}" fill="transparent" data-c="${i},${j}" style="cursor:pointer"/>`}
    const i=sel[0],j=sel[1],calc=op==='k'?`${NUM(k)} × (${NUM(A[i][j])}) = ${NUM(R(i,j))}`:`${NUM(A[i][j])} ${op==='+'?'+':'−'} (${NUM(B[i][j])}) = ${NUM(R(i,j))}`;
    h+=`<text x="340" y="360" ${FT} font-size="28" fill="#f1d48a" text-anchor="middle">${calc}</text>`;
    s.innerHTML=h;o.p.textContent='الصف '+(i+1)+' ، العمود '+(j+1);o.v.textContent=calc}
  s.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(t){sel=t.dataset.c.split(',').map(Number);draw()}});
  draw()}},

/* ---------- ch3: matrix multiplication ---------- */
matmul:{t:'مختبر ضرب المصفوفات',s:'صف من الأولى × عمود من الثانية = عنصر واحد في الناتج',init(){
  const s=svg('0 0 760 460');let m=2,n=2,t=2,A=[[6,-3],[-10,-2]],B=[[-5,-4],[3,3]],sel=[0,0],play=null;
  const c0=card('الرتب');slider(c0,'صفوف A',1,3,1,m,'',v=>{m=v;fit();draw()});slider(c0,'أعمدة A = صفوف B',1,3,1,n,'',v=>{n=v;fit();draw()});slider(c0,'أعمدة B',1,3,1,t,'',v=>{t=v;fit();draw()});
  btns(c0,[['▶ خطوة بخطوة',b=>{if(play){clearInterval(play);play=null;b.textContent='▶ خطوة بخطوة';return}b.textContent='⏸ إيقاف';play=setInterval(()=>{let k=sel[0]*t+sel[1]+1;if(k>=m*t)k=0;sel=[Math.floor(k/t),k%t];draw()},1400)}],['مثال الكتاب 2',()=>{m=2;n=2;t=2;A=[[6,-3],[-10,-2]];B=[[-5,-4],[3,3]];G();draw()},'alt']]);
  const c1=card('المصفوفة A');const g1=$('div');c1.append(g1);const c2=card('المصفوفة B');const g2=$('div');c2.append(g2);
  const o=ro(card('العنصر المختار'),[['p','الموقع'],['r','الرتبة'],['v','الحساب']]);
  sum('<p>نضرب عناصر <b>الصف i</b> من A في عناصر <b>العمود j</b> من B بالترتيب (الأول بالأول، الثاني بالثاني…) ثم نجمع، فنحصل على العنصر في الموقع (i , j).</p><p>الشرط: أعمدة A = صفوف B ، ورتبة الناتج = صفوف A × أعمدة B.</p>');
  function fit(){const f=(M,r,c)=>{const N=[];for(let i=0;i<r;i++){N.push([]);for(let j=0;j<c;j++)N[i].push(M[i]&&M[i][j]!=null?M[i][j]:Math.round(Math.random()*8-3))}return N};A=f(A,m,n);B=f(B,n,t);if(sel[0]>=m)sel[0]=0;if(sel[1]>=t)sel[1]=0;G()}
  function G(){g1.innerHTML='';g2.innerHTML='';mgrid(g1,A,draw);mgrid(g2,B,draw)}
  function draw(){const cw=58,ch=52;let h='';const C=A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));
    const y0=80+(3-Math.max(m,n))*ch/2,wA=n*cw,wB=t*cw,xA=40,xB=xA+wA+60,xC=xB+wB+70;
    const mat=(x,y,M,f,lab,col)=>{let g=`<text x="${x+M[0].length*cw/2}" y="${y-22}" ${FT} font-size="22" fill="${col}" text-anchor="middle">${lab}</text>`+bracket(x-8,y-8,M[0].length*cw+16,M.length*ch+16,'#e8f6fa');
      M.forEach((r,i)=>r.forEach((v,j)=>{const on=f(i,j);if(on)g+=`<rect x="${x+j*cw+3}" y="${y+i*ch+3}" width="${cw-6}" height="${ch-6}" rx="10" fill="${col}"/>`;
        g+=`<text x="${x+j*cw+cw/2}" y="${y+i*ch+ch/2+8}" font-family="Inter" font-weight="700" font-size="21" fill="${on?'#031827':'#fff'}" text-anchor="middle">${NUM(v)}</text>`}));return g};
    h+=mat(xA,y0,A,(i)=>i===sel[0],'A  ('+m+'×'+n+')','#ff7a6b');h+=`<text x="${xB-30}" y="${y0+Math.max(m,n)*ch/2}" font-size="30" fill="#fff" text-anchor="middle">·</text>`;
    h+=mat(xB,y0,B,(i,j)=>j===sel[1],'B  ('+n+'×'+t+')','#5fb4f0');h+=`<text x="${xC-35}" y="${y0+Math.max(m,n)*ch/2+8}" font-size="30" fill="#fff" text-anchor="middle">=</text>`;
    h+=mat(xC,y0,C,(i,j)=>i===sel[0]&&j===sel[1],'AB  ('+m+'×'+t+')','#86efac');
    for(let i=0;i<m;i++)for(let j=0;j<t;j++)h+=`<rect x="${xC+j*cw}" y="${y0+i*ch}" width="${cw}" height="${ch}" fill="transparent" data-c="${i},${j}" style="cursor:pointer"/>`;
    const [i,j]=sel,terms=A[i].map((v,k)=>`(${NUM(v)})(${NUM(B[k][j])})`).join(' + '),calc=terms+' = '+NUM(C[i][j]);
    h+=`<text x="380" y="410" ${FT} font-size="${calc.length>44?20:25}" fill="#f1d48a" text-anchor="middle">c${sub(i+1)}${sub(j+1)} = ${calc}</text>`;
    s.innerHTML=h;o.p.textContent='الصف '+(i+1)+' × العمود '+(j+1);o.r.textContent='('+m+'×'+n+')('+n+'×'+t+') → '+m+'×'+t;o.v.textContent=NUM(C[i][j])}
  s.addEventListener('click',e=>{const q=e.target.closest('[data-c]');if(q){sel=q.dataset.c.split(',').map(Number);draw()}});
  G();draw();return ()=>{if(play)clearInterval(play)}}},

/* ---------- ch3: determinants & triangle area ---------- */
det:{t:'مختبر المحددات ومساحة المثلث',s:'قاعدة الأقطار خطوة بخطوة، ومساحة المثلث من إحداثيات رؤوسه',init(){
  const s=svg('0 0 680 480');s.style.touchAction='none';let mode='3',M2=[[5,-4],[8,9]],M3=[[4,-8,3],[-3,2,6],[-4,5,9]],T=[[0,0],[4,12],[-2,8]],drag=-1;
  const c0=card('النوع');const bb=btns(c0,[['محدد 2×2',b=>set('2',b)],['محدد 3×3',b=>set('3',b),'on'],['مساحة مثلث',b=>set('t',b)]]);
  const cg=card('العناصر');const gw=$('div');cg.append(gw);
  const o=ro(card('النتيجة'),[['a','القطر الرئيس (+)'],['b','القطر الآخر (−)'],['d','قيمة المحدد'],['s','المساحة']]);
  sum('<p><b>2×2:</b> ad − cb. <b>3×3:</b> نكرر العمودين الأول والثاني، نجمع نواتج الأقطار الحمراء ونطرح نواتج الأقطار الزرقاء.</p><p><b>مساحة المثلث</b> = ½ |المحدد| بعد كتابة كل رأس صفاً (x , y , 1). اسحبي رؤوس المثلث!</p>');
  function set(x,b){mode=x;[...bb.children].forEach(y=>y.classList.toggle('on',y===b));G();draw()}
  function G(){gw.innerHTML='';if(mode==='2')mgrid(gw,M2,draw);else if(mode==='3')mgrid(gw,M3,draw);else{const Q=T.map(p=>[p[0],p[1]]);mgrid(gw,Q,()=>{Q.forEach((p,i)=>{T[i][0]=p[0];T[i][1]=p[1]});draw()})}}
  const d3=M=>{const p=[0,1,2].map(k=>M[0][k]*M[1][(k+1)%3]*M[2][(k+2)%3]),q=[0,1,2].map(k=>M[2][k]*M[1][(k+1)%3]*M[0][(k+2)%3]);return{p,q,d:p.reduce((a,b)=>a+b)-q.reduce((a,b)=>a+b)}};
  function draw(){let h='';
    if(mode==='2'){const [[a,b],[c,d]]=M2,x0=220,y0=120,cw=110,ch=90;h+=`<line x1="${x0-10}" y1="${y0-10}" x2="${x0-10}" y2="${y0+2*ch+10}" stroke="#fff" stroke-width="3"/><line x1="${x0+2*cw+10}" y1="${y0-10}" x2="${x0+2*cw+10}" y2="${y0+2*ch+10}" stroke="#fff" stroke-width="3"/>`;
      h+=`<line x1="${x0+20}" y1="${y0+15}" x2="${x0+2*cw-20}" y2="${y0+2*ch-15}" stroke="#ff7a6b" stroke-width="4" opacity=".8"/><line x1="${x0+2*cw-20}" y1="${y0+15}" x2="${x0+20}" y2="${y0+2*ch-15}" stroke="#5fb4f0" stroke-width="4" opacity=".8" stroke-dasharray="10 7"/>`;
      M2.forEach((r,i)=>r.forEach((v,j)=>h+=`<text x="${x0+j*cw+cw/2}" y="${y0+i*ch+ch/2+12}" font-family="Inter" font-weight="700" font-size="34" fill="#fff" text-anchor="middle" paint-order="stroke" stroke="#062236" stroke-width="6">${NUM(v)}</text>`));
      h+=`<text x="340" y="400" ${FT} font-size="28" fill="#f1d48a" text-anchor="middle">(${NUM(a)})(${NUM(d)}) − (${NUM(c)})(${NUM(b)}) = ${NUM(a*d-c*b)}</text>`;
      o.a.textContent=NUM(a*d);o.b.textContent=NUM(c*b);o.d.textContent=NUM(a*d-c*b);o.s.textContent='—'}
    else if(mode==='3'){const r=d3(M3),cw=84,ch=70,x0=130,y0=90,C=M3.map(r=>r.concat(r.slice(0,2)));
      h+=`<line x1="${x0-10}" y1="${y0-6}" x2="${x0-10}" y2="${y0+3*ch+6}" stroke="#fff" stroke-width="3"/><line x1="${x0+3*cw+4}" y1="${y0-6}" x2="${x0+3*cw+4}" y2="${y0+3*ch+6}" stroke="#fff" stroke-width="3"/>`;
      const cx=j=>x0+j*cw+cw/2,cy=i=>y0+i*ch+ch/2;
      for(let k=0;k<3;k++){h+=`<line x1="${cx(k)-25}" y1="${cy(0)-20}" x2="${cx(k+2)+25}" y2="${cy(2)+20}" stroke="#ff7a6b" stroke-width="3.5" opacity=".75"/>`;h+=`<line x1="${cx(k+2)+25}" y1="${cy(0)-20}" x2="${cx(k)-25}" y2="${cy(2)+20}" stroke="#5fb4f0" stroke-width="3.5" opacity=".75" stroke-dasharray="9 6"/>`}
      C.forEach((r,i)=>r.forEach((v,j)=>h+=`<text x="${cx(j)}" y="${cy(i)+10}" font-family="Inter" font-weight="700" font-size="28" fill="${j<3?'#fff':'#8fbfe6'}" text-anchor="middle" paint-order="stroke" stroke="#062236" stroke-width="6">${NUM(v)}</text>`));
      h+=`<text x="340" y="355" ${FT} font-size="22" fill="#ff9d91" text-anchor="middle">${r.p.map(NUM).join(' + ').replace(/\+ −/g,'− ')} = ${NUM(r.p.reduce((a,b)=>a+b))}</text>`;
      h+=`<text x="340" y="390" ${FT} font-size="22" fill="#9fd0f5" text-anchor="middle">${r.q.map(NUM).join(' + ').replace(/\+ −/g,'− ')} = ${NUM(r.q.reduce((a,b)=>a+b))}</text>`;
      h+=`<text x="340" y="435" ${FT} font-size="28" fill="#f1d48a" text-anchor="middle">|A| = ${NUM(r.p.reduce((a,b)=>a+b))} − (${NUM(r.q.reduce((a,b)=>a+b))}) = ${NUM(r.d)}</text>`;
      o.a.textContent=NUM(r.p.reduce((a,b)=>a+b));o.b.textContent=NUM(r.q.reduce((a,b)=>a+b));o.d.textContent=NUM(r.d);o.s.textContent='—'}
    else{const P=plane(480,480,-8,14,-4,18);h+=`<g transform="translate(10,0)">${P.g}`;const X=P.X,Y=P.Y;
      h+=`<polygon points="${T.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="#86efac" fill-opacity=".18" stroke="#86efac" stroke-width="3"/>`;
      T.forEach((p,i)=>h+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="11" fill="#f1d48a" stroke="#062236" stroke-width="2" data-v="${i}" style="cursor:grab"/><text x="${X(p[0])+14}" y="${Y(p[1])-12}" ${FT} font-size="19" fill="#fff" paint-order="stroke" stroke="#062236" stroke-width="5">(${NUM(p[0])} , ${NUM(p[1])})</text>`);
      h+='</g>';const r=d3(T.map(p=>[p[0],p[1],1]));
      h+=`<text x="600" y="200" ${FT} font-size="22" fill="#f1d48a" text-anchor="middle">½ |${NUM(r.d)}|</text><text x="600" y="240" ${FT} font-size="26" fill="#86efac" text-anchor="middle">= ${NUM(Math.abs(r.d)/2)}</text>`;
      o.a.textContent=NUM(r.p.reduce((a,b)=>a+b));o.b.textContent=NUM(r.q.reduce((a,b)=>a+b));o.d.textContent=NUM(r.d);o.s.textContent=NUM(Math.abs(r.d)/2)+' وحدة²'}
    s.innerHTML=h}
  const toP=e=>{const R=s.getBoundingClientRect(),sx=(e.clientX-R.left)/R.width*680-10,sy=(e.clientY-R.top)/R.height*480;return[Math.round(-8+sx/480*22),Math.round(18-sy/480*22)]};
  s.addEventListener('pointerdown',e=>{const v=e.target.closest('[data-v]');if(v&&mode==='t'){drag=+v.dataset.v;s.setPointerCapture(e.pointerId)}});
  s.addEventListener('pointermove',e=>{if(drag<0)return;const p=toP(e);p[0]=Math.max(-8,Math.min(14,p[0]));p[1]=Math.max(-4,Math.min(18,p[1]));T[drag]=p;draw()});
  const up=()=>{if(drag>=0){drag=-1;G()}};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);
  G();draw()}},

/* ---------- ch3: Cramer's rule ---------- */
cramer:{t:'مختبر قاعدة كرامر',s:'حل معادلتين بالمحددات = نقطة تقاطع المستقيمين',init(){
  const s=svg('0 0 640 520');let E=[[5,-6,15],[3,4,-29]];
  const c1=card('المعادلة الأولى  ax + by = m');const g1=$('div');c1.append(g1);
  const c2=card('المعادلة الثانية  fx + qy = n');const g2=$('div');c2.append(g2);
  btns(c2,[['مثال الكتاب 2',()=>{E=[[5,-6,15],[3,4,-29]];G();draw()}],['مثال الكتاب 3',()=>{E=[[3,2,0],[1,-1,-5]];G();draw()},'alt'],['متوازيان',()=>{E=[[1,2,4],[2,4,2]];G();draw()},'alt']]);
  const o=ro(card('المحددات والحل'),[['c','|C|'],['x','|Cx|'],['y','|Cy|'],['s','الحل']]);
  sum('<p><b>|C|</b> من المعاملات فقط. لإيجاد <b>x</b> نضع الثوابت مكان عمود x ، ولإيجاد <b>y</b> مكان عمود y ، ثم نقسم على |C|.</p><p>الحل هو <b>نقطة تقاطع</b> المستقيمين. إذا كان |C| = 0 فالمستقيمان متوازيان أو منطبقان ولا تصلح القاعدة.</p>');
  function G(){g1.innerHTML='';g2.innerHTML='';const r1=[E[0]],r2=[E[1]];mgrid(g1,r1,()=>{E[0]=r1[0];draw()});mgrid(g2,r2,()=>{E[1]=r2[0];draw()})}
  function draw(){const [[a,b,m],[f,q,n]]=E,C=a*q-f*b,Cx=m*q-n*b,Cy=a*n-f*m;const P=plane(460,460,-10,10,-10,10);let h=`<g transform="translate(10,10)">${P.g}`;const X=P.X,Y=P.Y;
    const line=(A,B,K,col)=>{let pts=[];if(Math.abs(B)>1e-9){pts=[[-10,(K-A*-10)/B],[10,(K-A*10)/B]]}else if(Math.abs(A)>1e-9){pts=[[K/A,-10],[K/A,10]]}else return '';return `<line x1="${X(pts[0][0])}" y1="${Y(pts[0][1])}" x2="${X(pts[1][0])}" y2="${Y(pts[1][1])}" stroke="${col}" stroke-width="3.5"/>`};
    h+=`<clipPath id="cpc"><rect x="0" y="0" width="460" height="460"/></clipPath><g clip-path="url(#cpc)">`+line(a,b,m,'#ff7a6b')+line(f,q,n,'#5fb4f0')+'</g>';
    if(C){const x=Cx/C,y=Cy/C;if(Math.abs(x)<=10&&Math.abs(y)<=10)h+=`<circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="#f1d48a" stroke="#062236" stroke-width="2"/><text x="${X(x)+14}" y="${Y(y)-12}" ${FT} font-size="20" fill="#fff" paint-order="stroke" stroke="#062236" stroke-width="5">(${FR(x)} , ${FR(y)})</text>`}
    h+='</g>';const eq=(A,B,K)=>`${NUM(A)}x ${B<0?'−':'+'} ${NUM(Math.abs(B))}y = ${NUM(K)}`;
    h+=`<text x="480" y="40" ${FT} font-size="19" fill="#ff9d91" direction="ltr">${eq(a,b,m)}</text><text x="480" y="70" ${FT} font-size="19" fill="#9fd0f5" direction="ltr">${eq(f,q,n)}</text>`;
    s.innerHTML=h;o.c.textContent=`(${NUM(a)})(${NUM(q)}) − (${NUM(f)})(${NUM(b)}) = ${NUM(C)}`;o.x.textContent=NUM(Cx);o.y.textContent=NUM(Cy);
    o.s.textContent=C?`x = ${FR(Cx/C)} ، y = ${FR(Cy/C)}`:'|C| = 0 : لا تصلح القاعدة'}
  G();draw()}},
/* ---------- ch4: vectors & coordinate geometry ---------- */
vector:{t:'مختبر المتجه: طوله واتجاهه',s:'اسحبي رأس المتجه، أو أدخلي الطول والاتجاه',init(){
  const s=svg('0 0 700 500');let A=[4,3];
  const c0=card('أمثلة الكتاب');btns(c0,[['(4 , 3)',()=>set([4,3])],['(−2 , 2)',()=>set([-2,2]),'alt'],['(−3 , −3)',()=>set([-3,-3]),'alt'],['(√3 , −1)',()=>set([Math.sqrt(3),-1]),'alt']]);
  const c1=card('من الطول والاتجاه إلى المتجه');const sr=slider(c1,'الطول ‖A‖',1,9,1,5,'',()=>fromPolar());const st=slider(c1,'الاتجاه θ (درجة)',0,345,15,30,'°',()=>fromPolar());
  const o=ro(card('القراءات'),[['v','المتجه'],['n','الطول'],['q','الربع'],['a','الزاوية الحادة α'],['t','الاتجاه θ']]);
  sum('<p>الطول = <b>√(x² + y²)</b>. الاتجاه θ يُقاس من محور السينات الموجب عكس عقارب الساعة: نجد α من <b>tan α = |y|/|x|</b> ثم نصحّح حسب الربع: الأول α ، الثاني π − α ، الثالث π + α ، الرابع 2π − α.</p>');
  function set(p){A=p;draw()}
  function fromPolar(){const r=sr.get(),t=st.get()*Math.PI/180;A=[r*Math.cos(t),r*Math.sin(t)].map(v=>Math.abs(v)<1e-9?0:v);draw()}
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}`;
    const [x,y]=A,r=Math.hypot(x,y),th=(Math.atan2(y,x)+2*Math.PI)%(2*Math.PI);
    if(r>0){const R=40;const large=th>Math.PI?1:0;h+=`<path d="M${X(0)+R} ${Y(0)} A${R} ${R} 0 ${large} 0 ${X(0)+R*Math.cos(th)} ${Y(0)-R*Math.sin(th)}" fill="none" stroke="#f1d48a" stroke-width="2.5"/>`;
      h+=`<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(y)}" stroke="#86efac" stroke-width="2" stroke-dasharray="6 5"/><line x1="${X(0)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y)}" stroke="#86efac" stroke-width="2" stroke-dasharray="6 5"/>`}
    h+=arw(X(0),Y(0),X(x),Y(y),'#ff7a6b',5)+hnd(X(x),Y(y),0)+tag(X(x),Y(y),`(${NUM(x)} , ${NUM(y)})`)+'</g>';
    h+=lbl(600,120,'‖A‖ = √(x² + y²)','#f1d48a',18,'middle')+lbl(600,155,`= ${NUM(r)}`,'#f1d48a',22,'middle')+lbl(600,230,'θ = '+deg(th),'#86efac',22,'middle')+lbl(600,265,'= '+piT(th),'#86efac',22,'middle');
    s.innerHTML=h;o.v.textContent=`(${NUM(x)} , ${NUM(y)})`;o.n.textContent=NUM(r);const q=quad(x,y);o.q.textContent=q;
    const al=Math.atan(Math.abs(y)/Math.abs(x||1e-12));o.a.textContent=x&&y?deg(al):'—';o.t.textContent=r?deg(th)+' = '+piT(th):'—'}
  dragger(s,700,500,10,10,480,480,[-10,10],[-10,10],(k,p)=>{A=p;draw()});draw()}},

vecadd:{t:'مختبر العمليات على المتجهات',s:'الجمع (المثلث ومتوازي الأضلاع) والطرح والضرب بعدد',init(){
  const s=svg('0 0 700 500');let A=[3,1],B=[1,4],mode='+',K=2;
  const c0=card('العملية');btns(c0,[['A + B',b=>md('+',b),'on'],['A − B',b=>md('-',b)],['K · A',b=>md('k',b)]]);
  const ck=card('العدد K');const sk=slider(ck,'K',-3,3,0.5,2,'',v=>{K=v;draw()});
  const c1=card('أمثلة الكتاب');btns(c1,[['(3,1) + (1,4)',()=>{A=[3,1];B=[1,4];draw()}],['(5,2) − (2,3)',()=>{A=[5,2];B=[2,3];mode='-';mark(1);draw()},'alt'],['(4,7) + (−5,3)',()=>{A=[4,7];B=[-5,3];mode='+';mark(0);draw()},'alt']]);
  const o=ro(card('النتيجة'),[['a','A'],['b','B'],['r','الناتج'],['n','طول الناتج'],['u','بدلالة u₁ , u₂']]);
  sum('<p><b>الجمع:</b> نجمع المركبات المتناظرة. هندسياً: رأس الأول ← ذيل الثاني (المثلث)، أو قطر متوازي الأضلاع.</p><p><b>الطرح:</b> A − B = A + (−B). <b>الضرب بعدد:</b> K(x , y) = (Kx , Ky)؛ K سالب يعكس الاتجاه.</p>');
  const bb=c0.querySelector('.btns');function mark(i){[...bb.children].forEach((x,j)=>x.classList.toggle('on',j===i))}
  function md(m,b){mode=m;[...bb.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}`;const O=[X(0),Y(0)];let R;
    if(mode==='k'){R=[K*A[0],K*A[1]];h+=arw(O[0],O[1],X(R[0]),Y(R[1]),'#f1d48a',7)+arw(O[0],O[1],X(A[0]),Y(A[1]),'#ff7a6b',4)+hnd(X(A[0]),Y(A[1]),'a')+tag(X(A[0]),Y(A[1]),'A','#ff9d91')+tag(X(R[0]),Y(R[1])+36,NUM(K)+'A','#f1d48a')}
    else{const Bs=mode==='+'?B:[-B[0],-B[1]];R=[A[0]+Bs[0],A[1]+Bs[1]];
      h+=`<line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(R[0])}" y2="${Y(R[1])}" stroke="#5fb4f0" stroke-width="2.5" stroke-dasharray="7 6"/><line x1="${X(Bs[0])}" y1="${Y(Bs[1])}" x2="${X(R[0])}" y2="${Y(R[1])}" stroke="#ff7a6b" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      if(mode==='-')h+=arw(O[0],O[1],X(Bs[0]),Y(Bs[1]),'#5fb4f0',3,'5 5')+lbl(X(Bs[0])+10,Y(Bs[1])+20,'−B','#9fd0f5');
      h+=arw(O[0],O[1],X(R[0]),Y(R[1]),'#f1d48a',6)+arw(O[0],O[1],X(A[0]),Y(A[1]),'#ff7a6b',4)+arw(O[0],O[1],X(B[0]),Y(B[1]),'#5fb4f0',4);
      h+=hnd(X(A[0]),Y(A[1]),'a')+hnd(X(B[0]),Y(B[1]),'b','#9fd0f5')+tag(X(A[0]),Y(A[1]),'A','#ff9d91')+tag(X(B[0]),Y(B[1]),'B','#9fd0f5')+tag(X(R[0]),Y(R[1])+36,mode==='+'?'A + B':'A − B','#f1d48a')}
    h+='</g>';const t=mode==='k'?`${NUM(K)}(${NUM(A[0])} , ${NUM(A[1])})`:`(${NUM(A[0])} , ${NUM(A[1])}) ${mode==='+'?'+':'−'} (${NUM(B[0])} , ${NUM(B[1])})`;
    h+=lbl(600,150,t,'#fff',17,'middle')+lbl(600,190,`= (${NUM(R[0])} , ${NUM(R[1])})`,'#f1d48a',22,'middle');s.innerHTML=h;
    ck.style.opacity=mode==='k'?1:.45;o.a.textContent=`(${NUM(A[0])} , ${NUM(A[1])})`;o.b.textContent=`(${NUM(B[0])} , ${NUM(B[1])})`;o.r.textContent=`(${NUM(R[0])} , ${NUM(R[1])})`;o.n.textContent=NUM(Math.hypot(...R));
    o.u.textContent=`${NUM(R[0])}u₁ ${R[1]<0?'−':'+'} ${NUM(Math.abs(R[1]))}u₂`}
  dragger(s,700,500,10,10,480,480,[-10,10],[-10,10],(k,p)=>{if(k==='a')A=p;else B=p;draw()});draw()}},

slope:{t:'مختبر الميل: التوازي والتعامد',s:'اسحبي نقاط المستقيمين وراقبي الميلين',init(){
  const s=svg('0 0 700 500');let Q=[[-6,-2],[2,2],[-2,6],[2,-2]];
  const c0=card('أمثلة');btns(c0,[['متوازيان',()=>set([[-6,-2],[2,2],[-4,3],[4,7]])],['متعامدان',()=>set([[-6,-2],[2,2],[-2,6],[2,-2]]),'alt'],['متقاطعان',()=>set([[-6,-4],[4,6],[-6,5],[6,2]]),'alt'],['عمودي وأفقي',()=>set([[3,-6],[3,6],[-6,1],[6,1]]),'alt']]);
  const o=ro(card('القراءات'),[['m1','ميل L₁'],['m2','ميل L₂'],['p','m₁ × m₂'],['r','العلاقة']]);
  sum('<p><b>الميل</b> m = (y₂ − y₁)/(x₂ − x₁) = التغير الرأسي ÷ التغير الأفقي.</p><p><b>متوازيان</b> ⟺ m₁ = m₂. <b>متعامدان</b> ⟺ m₁ × m₂ = −1 (أو أحدهما أفقي والآخر عمودي). المستقيم العمودي ميله غير معرّف.</p>');
  function set(q){Q=q;draw()}
  const sl=(p,q)=>q[0]===p[0]?Infinity:(q[1]-p[1])/(q[0]-p[0]);
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}<clipPath id="cps"><rect width="480" height="480"/></clipPath><g clip-path="url(#cps)">`;
    const full=(p,q,c)=>{if(p[0]===q[0]&&p[1]===q[1])return '';const dx=q[0]-p[0],dy=q[1]-p[1],L=40/Math.hypot(dx,dy);return `<line x1="${X(p[0]-dx*L)}" y1="${Y(p[1]-dy*L)}" x2="${X(p[0]+dx*L)}" y2="${Y(p[1]+dy*L)}" stroke="${c}" stroke-width="4"/>`};
    const rise=(p,q,c)=>q[0]===p[0]?'':`<path d="M${X(p[0])} ${Y(p[1])}H${X(q[0])}V${Y(q[1])}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 5" opacity=".8"/>`;
    h+=rise(Q[0],Q[1],'#ff9d91')+rise(Q[2],Q[3],'#9fd0f5')+full(Q[0],Q[1],'#ff7a6b')+full(Q[2],Q[3],'#5fb4f0')+'</g>';
    Q.forEach((p,i)=>h+=hnd(X(p[0]),Y(p[1]),i,i<2?'#ffb3a9':'#a9d6f7'));
    h+=tag(X(Q[1][0]),Y(Q[1][1]),'L₁','#ff9d91',20)+tag(X(Q[3][0]),Y(Q[3][1]),'L₂','#9fd0f5',20)+'</g>';
    const m1=sl(Q[0],Q[1]),m2=sl(Q[2],Q[3]),f=m=>isFinite(m)?FR(m):'غير معرّف';let r,p='—';
    if(isFinite(m1)&&isFinite(m2)){p=FR(m1*m2);r=Math.abs(m1-m2)<1e-9?'متوازيان ∥':Math.abs(m1*m2+1)<1e-9?'متعامدان ⟂':'متقاطعان'}
    else if(!isFinite(m1)&&!isFinite(m2))r='متوازيان ∥ (عموديان)';else r=(Math.abs(isFinite(m1)?m1:m2)<1e-9)?'متعامدان ⟂':'متقاطعان';
    h+=lbl(600,120,'m₁ = '+f(m1),'#ff9d91',21,'middle')+lbl(600,160,'m₂ = '+f(m2),'#9fd0f5',21,'middle')+lbl(600,215,'m₁ × m₂ = '+p,'#fff',19,'middle')+lbl(600,270,r,'#f1d48a',24,'middle');
    s.innerHTML=h;o.m1.textContent=f(m1);o.m2.textContent=f(m2);o.p.textContent=p;o.r.textContent=r}
  dragger(s,700,500,10,10,480,480,[-10,10],[-10,10],(k,p)=>{Q[+k]=p;draw()});draw()}},

line:{t:'مختبر معادلة المستقيم',s:'غيّري الميل والمقطع الصادي وشاهدي المستقيم وصيغ معادلته',init(){
  const s=svg('0 0 700 500');let m=0.5,k=-3.5;
  const c1=card('الميل والمقطع');const sm=slider(c1,'الميل m',-4,4,0.25,0.5,'',v=>{m=v;draw()});const sk=slider(c1,'المقطع الصادي k',-8,8,0.5,-3.5,'',v=>{k=v;draw()});
  const c0=card('أمثلة الكتاب');btns(c0,[['m = 1/2 , (7,0)',()=>{sm.set(0.5);sk.set(-3.5)}],['y = 3/2 x − 3',()=>{sm.set(1.5);sk.set(-3)},'alt'],['y = 4x − 17',()=>{sm.set(4);sk.set(-8)},'alt'],['y = −2x + 4',()=>{sm.set(-2);sk.set(4)},'alt']]);
  const o=ro(card('القراءات'),[['e','الميل والمقطع'],['g','الصيغة العامة'],['t','الزاوية θ'],['xi','المقطع السيني'],['yi','المقطع الصادي']]);
  sum('<p><b>y = mx + k</b> : m الميل و k المقطع الصادي (نقطة التقاطع مع محور الصادات (0 , k)).</p><p>m = tan θ ، فالزاوية حادة عندما m موجب ومنفرجة عندما m سالب. ومن الصيغة العامة ax + by + c = 0 يكون m = −a/b.</p>');
  function gen(){for(const d of [1,2,3,4]){const a=m*d,c=k*d;if(Math.abs(a-Math.round(a))<1e-9&&Math.abs(c-Math.round(c))<1e-9){let A=Math.round(a),B=-d,C=Math.round(c);if(A<0||(A===0&&B<0)){A=-A;B=-B;C=-C}
      return (A?(A===1?'':A===-1?'−':NUM(A))+'x ':'')+(B<0?'− ':A?'+ ':'')+(Math.abs(B)===1?'':NUM(Math.abs(B)))+'y '+(C<0?'− ':'+ ')+NUM(Math.abs(C))+' = 0'}}return ''}
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}<clipPath id="cpl"><rect width="480" height="480"/></clipPath><g clip-path="url(#cpl)">`;
    h+=`<line x1="${X(-12)}" y1="${Y(-12*m+k)}" x2="${X(12)}" y2="${Y(12*m+k)}" stroke="#ff7a6b" stroke-width="4"/>`;
    const th=Math.atan(m),tt=th<0?th+Math.PI:th,R=36;let xi=m?-k/m:null;
    if(m&&Math.abs(xi)<=10){h+=`<path d="M${X(xi)+R} ${Y(0)} A${R} ${R} 0 0 0 ${X(xi)+R*Math.cos(tt)} ${Y(0)-R*Math.sin(tt)}" fill="none" stroke="#f1d48a" stroke-width="2.5"/>`+`<circle cx="${X(xi)}" cy="${Y(0)}" r="7" fill="#86efac" stroke="#062236" stroke-width="2"/>`}
    h+=`<circle cx="${X(0)}" cy="${Y(k)}" r="7" fill="#f1d48a" stroke="#062236" stroke-width="2"/>`+lbl(X(0)+12,Y(k)+(m>0?22:-10),`(0 , ${FR(k)})`,'#f1d48a',18)+'</g></g>';
    const e=`y = ${m?(m===1?'':m===-1?'−':FR(m))+'x':''}${k?(m?(k<0?' − ':' + ')+FR(Math.abs(k)):FR(k)):(m?'':'0')}`;
    h+=lbl(600,120,e,'#ff9d91',22,'middle')+lbl(600,160,gen(),'#fff',17,'middle')+lbl(600,215,'θ = '+NUM(tt*180/Math.PI)+'°','#f1d48a',22,'middle')+lbl(600,250,'m = tan θ','#f1d48a',17,'middle');
    s.innerHTML=h;o.e.textContent=e;o.g.textContent=gen()||'—';o.t.textContent=NUM(tt*180/Math.PI)+'°';o.xi.textContent=m?`(${FR(xi)} , 0)`:(k?'لا يوجد (أفقي)':'كل محور السينات');o.yi.textContent=`(0 , ${FR(k)})`}
  draw()}},

divide:{t:'مختبر تقسيم قطعة المستقيم',s:'نقطة التقسيم من الداخل ومن الخارج بنسبة m : n',init(){
  const s=svg('0 0 700 500');let A=[-6,-4],B=[6,5],m=2,n=1,ext=false;
  const c0=card('نوع التقسيم');const bb=btns(c0,[['من الداخل',b=>md(false,b),'on'],['من الخارج',b=>md(true,b)]]);
  const c1=card('النسبة m : n');const sm=slider(c1,'m',1,6,1,2,'',v=>{m=v;draw()});const sn=slider(c1,'n',1,6,1,1,'',v=>{n=v;draw()});
  const c2=card('أمثلة الكتاب');btns(c2,[['A(−3,−7) B(4,0) 5:2',()=>{A=[-3,-7];B=[4,0];sm.set(5);sn.set(2);md(false,bb.children[0])}],['A(2,2) B(5,5) خارج 1:4',()=>{A=[2,2];B=[5,5];sm.set(1);sn.set(4);md(true,bb.children[1])},'alt'],['A(−2,3) B(2,1) خارج 3:1',()=>{A=[-2,3];B=[2,1];sm.set(3);sn.set(1);md(true,bb.children[1])},'alt']]);
  const o=ro(card('القراءات'),[['a','A'],['b','B'],['c','C'],['r','AC : CB']]);
  sum('<p><b>من الداخل:</b> C = ((mx₂ + nx₁)/(m + n) , (my₂ + ny₁)/(m + n)) والنقطة بين A و B.</p><p><b>من الخارج:</b> C = ((mx₂ − nx₁)/(m − n) , (my₂ − ny₁)/(m − n)) ؛ إذا m > n تقع C بعد B ، وإذا m < n تقع قبل A ، ولا يوجد تقسيم خارجي عندما m = n.</p>');
  function md(e,b){ext=e;[...bb.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}<clipPath id="cpd"><rect width="480" height="480"/></clipPath><g clip-path="url(#cpd)">`;let C=null;
    if(!ext)C=[(m*B[0]+n*A[0])/(m+n),(m*B[1]+n*A[1])/(m+n)];else if(m!==n)C=[(m*B[0]-n*A[0])/(m-n),(m*B[1]-n*A[1])/(m-n)];
    const dx=B[0]-A[0],dy=B[1]-A[1],L=40/Math.hypot(dx||1e-9,dy||1e-9);
    h+=`<line x1="${X(A[0]-dx*L)}" y1="${Y(A[1]-dy*L)}" x2="${X(A[0]+dx*L)}" y2="${Y(A[1]+dy*L)}" stroke="#8fbfe6" stroke-width="1.5" stroke-dasharray="6 6"/><line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" stroke="#fff" stroke-width="4"/>`;
    if(C){h+=`<line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(C[0])}" y2="${Y(C[1])}" stroke="#ff7a6b" stroke-width="3" transform="translate(0,-6)"/><line x1="${X(C[0])}" y1="${Y(C[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" stroke="#5fb4f0" stroke-width="3" transform="translate(0,6)"/>`;
      if(Math.abs(C[0])<=10&&Math.abs(C[1])<=10)h+=`<circle cx="${X(C[0])}" cy="${Y(C[1])}" r="9" fill="#86efac" stroke="#062236" stroke-width="2"/>`+tag(X(C[0]),Y(C[1])+38,`C(${FR(C[0])} , ${FR(C[1])})`,'#86efac',18)}
    h+='</g>'+hnd(X(A[0]),Y(A[1]),'a')+hnd(X(B[0]),Y(B[1]),'b','#9fd0f5')+tag(X(A[0]),Y(A[1]),'A','#f1d48a',20)+tag(X(B[0]),Y(B[1]),'B','#9fd0f5',20)+'</g>';
    const sg=ext?'−':'+';h+=lbl(600,110,`x = (${m}·${NUM(B[0])} ${sg} ${n}·${NUM(A[0])}) / (${m} ${sg} ${n})`,'#fff',15,'middle')+lbl(600,140,`y = (${m}·${NUM(B[1])} ${sg} ${n}·${NUM(A[1])}) / (${m} ${sg} ${n})`,'#fff',15,'middle')+lbl(600,190,C?`C(${FR(C[0])} , ${FR(C[1])})`:'m = n : لا يوجد','#86efac',22,'middle');
    s.innerHTML=h;o.a.textContent=`(${NUM(A[0])} , ${NUM(A[1])})`;o.b.textContent=`(${NUM(B[0])} , ${NUM(B[1])})`;o.c.textContent=C?`(${FR(C[0])} , ${FR(C[1])})`:'—';o.r.textContent=`${m} : ${n}`+(ext?' (خارجي)':' (داخلي)')}
  dragger(s,700,500,10,10,480,480,[-10,10],[-10,10],(k,p)=>{if(k==='a')A=p;else B=p;draw()});draw()}},

distance:{t:'مختبر المسافة وبُعد نقطة عن مستقيم',s:'قانون المسافة من فيثاغورس، والبُعد العمودي عن مستقيم',init(){
  const s=svg('0 0 700 500');let A=[-3,-2],B=[3,6],Pp=[4,-5],L=[3,-4,8],mode='d';
  const c0=card('الوضع');const bb=btns(c0,[['المسافة بين نقطتين',b=>md('d',b),'on'],['بُعد نقطة عن مستقيم',b=>md('l',b)]]);
  const cl=card('المستقيم ax + by + c = 0');const sa=slider(cl,'a',-6,6,1,3,'',v=>{L[0]=v;draw()}),sb=slider(cl,'b',-6,6,1,-4,'',v=>{L[1]=v;draw()}),sc=slider(cl,'c',-20,20,1,8,'',v=>{L[2]=v;draw()});
  const o=ro(card('القراءات'),[['p','النقاط'],['d','المسافة / البُعد']]);
  sum('<p><b>المسافة:</b> d = √((x₂ − x₁)² + (y₂ − y₁)²) وهي وتر مثلث قائم ضلعاه الفرقان بين السينات والصادات.</p><p><b>بُعد نقطة عن مستقيم:</b> D = |ax₁ + by₁ + c| / √(a² + b²) ، وهو طول العمود النازل من النقطة على المستقيم.</p>');
  function md(m,b){mode=m;[...bb.children].forEach(x=>x.classList.toggle('on',x===b));draw()}
  function draw(){const P=plane(480,480,-10,10,-10,10),X=P.X,Y=P.Y;let h=`<g transform="translate(10,10)">${P.g}<clipPath id="cpt"><rect width="480" height="480"/></clipPath><g clip-path="url(#cpt)">`;cl.style.opacity=mode==='l'?1:.45;
    if(mode==='d'){const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);
      h+=`<polygon points="${X(A[0])},${Y(A[1])} ${X(B[0])},${Y(A[1])} ${X(B[0])},${Y(B[1])}" fill="#86efac" fill-opacity=".12"/><line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(A[1])}" stroke="#5fb4f0" stroke-width="3"/><line x1="${X(B[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" stroke="#86efac" stroke-width="3"/><line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" stroke="#ff7a6b" stroke-width="4.5"/>`;
      h+=lbl((X(A[0])+X(B[0]))/2,Y(A[1])+(dy>=0?24:-12),'|Δx| = '+NUM(Math.abs(dx)),'#9fd0f5',17,'middle')+lbl(X(B[0])+(dx>=0?10:-10),(Y(A[1])+Y(B[1]))/2,'|Δy| = '+NUM(Math.abs(dy)),'#86efac',17,dx>=0?'start':'end')+'</g>';
      h+=hnd(X(A[0]),Y(A[1]),'a')+hnd(X(B[0]),Y(B[1]),'b','#9fd0f5')+tag(X(A[0]),Y(A[1]),`A(${NUM(A[0])} , ${NUM(A[1])})`,'#f1d48a',17)+tag(X(B[0]),Y(B[1]),`B(${NUM(B[0])} , ${NUM(B[1])})`,'#9fd0f5',17)+'</g>';
      h+=lbl(600,120,`d = √(${NUM(dx*dx)} + ${NUM(dy*dy)})`,'#fff',19,'middle')+lbl(600,160,`= √${NUM(dx*dx+dy*dy)} ≈ ${NUM(d)}`,'#ff9d91',22,'middle');
      o.p.textContent=`A(${NUM(A[0])} , ${NUM(A[1])}) ، B(${NUM(B[0])} , ${NUM(B[1])})`;o.d.textContent=NUM(d)}
    else{const [a,b,c]=L,N=Math.hypot(a,b);let D='—';
      if(N>0){const ln=b?`<line x1="${X(-12)}" y1="${Y((-c-a*-12)/b)}" x2="${X(12)}" y2="${Y((-c-a*12)/b)}" stroke="#5fb4f0" stroke-width="4"/>`:`<line x1="${X(-c/a)}" y1="0" x2="${X(-c/a)}" y2="480" stroke="#5fb4f0" stroke-width="4"/>`;
        const v=(a*Pp[0]+b*Pp[1]+c)/(N*N),F=[Pp[0]-a*v,Pp[1]-b*v];D=Math.abs(a*Pp[0]+b*Pp[1]+c)/N;
        h+=ln+`<line x1="${X(Pp[0])}" y1="${Y(Pp[1])}" x2="${X(F[0])}" y2="${Y(F[1])}" stroke="#ff7a6b" stroke-width="3.5" stroke-dasharray="7 5"/><circle cx="${X(F[0])}" cy="${Y(F[1])}" r="6" fill="#5fb4f0"/>`}
      h+='</g>'+hnd(X(Pp[0]),Y(Pp[1]),'p')+tag(X(Pp[0]),Y(Pp[1]),`P(${NUM(Pp[0])} , ${NUM(Pp[1])})`,'#f1d48a',18)+'</g>';
      const eq=`${NUM(a)}x ${b<0?'−':'+'} ${NUM(Math.abs(b))}y ${c<0?'−':'+'} ${NUM(Math.abs(c))} = 0`;
      h+=lbl(600,100,eq,'#9fd0f5',17,'middle')+lbl(600,145,`|${NUM(a)}(${NUM(Pp[0])}) + ${NUM(b)}(${NUM(Pp[1])}) + ${NUM(c)}|`,'#fff',16,'middle')+lbl(600,175,`÷ √(${NUM(a*a)} + ${NUM(b*b)})`,'#fff',16,'middle')+lbl(600,220,N?'D = '+NUM(D):'a = b = 0 !','#ff9d91',24,'middle');
      o.p.textContent=`P(${NUM(Pp[0])} , ${NUM(Pp[1])})`;o.d.textContent=N?NUM(D):'—'}
    s.innerHTML=h}
  dragger(s,700,500,10,10,480,480,[-10,10],[-10,10],(k,p)=>{if(k==='a')A=p;else if(k==='b')B=p;else Pp=p;draw()});draw()}},

};

/* ---------- interactive viewer for every function graph (svg.pl[data-fx]) ---------- */
const NICE=[0.1,0.2,0.25,0.5,1,2,5,10,20,25,50,100];
const nice=r=>NICE.find(c=>c>=r)||100;
function openGraph(el){
  let D;try{D=JSON.parse(el.dataset.fx)}catch(e){return}
  let ttl='';
  for(let a=el.parentNode;a&&a.classList&&!a.classList.contains('page');a=a.parentNode){
    const q=a.matches('figure')?a.querySelector('figcaption'):a.matches('tr')?null:a.querySelector('.qq,summary,figcaption');
    if(a.matches('tr')){ttl=[...a.cells].slice(0,2).map(c=>c.textContent.trim()).join(' : ');break}
    if(q){ttl=q.textContent.replace(/\s+/g,' ').trim();break}}
  lab.querySelector('header b').textContent='الرسم التفاعلي';
  lab.querySelector('header small').textContent=ttl.length>90?ttl.slice(0,90)+'…':(ttl||'حرّكي النقطة على المنحني واقرئي القيم');
  stage.innerHTML='';panel.innerHTML='';lab.classList.add('open');
  const [X0,X1]=D.x,[Y0,Y1]=D.y,W=640,H=Math.round(640*D.a);
  const s=svg(`0 0 ${W} ${H}`);s.style.touchAction='none';s.style.userSelect='none';s.style.webkitUserSelect='none';
  let vx=[X0,X1],vy=[Y0,Y1],xc=X0+(X1-X0)*0.6,show=D.c.map(()=>true);
  const nC=D.c.length,PI=D.u==='pi';
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const piTxt=x=>{const dg=Math.round(x*180/Math.PI);if(!dg)return '0';const g=gcd(dg,180),n=dg/g,m=180/g;return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(m===1?'':'/'+m)};
  const fmtX=x=>PI?Math.round(x*180/Math.PI)+'°':NUM(x);
  /* value of curve k (or segs) at x */
  const val=(k,x)=>{if(k<0){for(const g of D.s){const a=Math.min(g[0],g[2]),b=Math.max(g[0],g[2]);if(g[1]===g[3]&&x>=a-1e-9&&x<b-1e-9)return g[1]}return null}
    const i=Math.round((x-X0)/D.dx);const y=D.c[k].y[i];return y==null?null:y};
  const curves=D.c.map((c,k)=>({k,c:c.c,l:c.l||(c.d?'الدالة الأم':(nC>1&&D.c.filter(z=>!z.d).length>1?'الدالة '+(k+1):'f(x)')),d:c.d}));
  if(D.s.length)curves.push({k:-1,c:D.s[0][4],l:'f(x)',d:0});
  /* panel */
  const c1=card('حرّكي النقطة');
  const sl=slider(c1,'x',X0,X1,D.dx,+xc.toFixed(3),'',v=>{xc=v;draw()});
  btns(c1,[['−',()=>step(-1)],['+',()=>step(1)]]);
  function step(d){const st=PI?Math.PI/12:(D.dx<0.1?0.1:D.dx);xc=Math.min(X1,Math.max(X0,Math.round((xc+d*st)/st)*st));sl.set(+xc.toFixed(3))}
  const o=ro(card('القراءات'),[['x',PI?'θ':'x']].concat(curves.map((c,i)=>['c'+i,`<span style="display:inline-block;width:18px;height:4px;border-radius:2px;background:${c.c};vertical-align:middle;margin-left:6px;${c.d?'opacity:.6':''}"></span>`+c.l])));
  const c3=card('التكبير');
  btns(c3,[['🔍 تكبير',()=>zoom(0.6)],['تصغير',()=>zoom(1/0.6)],['الأصل',()=>{vx=[X0,X1];vy=[Y0,Y1];draw()}]]);
  if(curves.length>1){const c4=card('إظهار / إخفاء');btns(c4,curves.map((c,i)=>[c.l,b=>{if(c.k>=0){show[c.k]=!show[c.k];b.classList.toggle('on',show[c.k]);draw()}},'on']))}
  const kp=D.p.filter(p=>p[3]);if(kp.length){const c5=card('نقاط مهمة');const kb=btns(c5,kp.slice(0,8).map(p=>['('+fmtX(p[0])+' , '+NUM(p[1])+')',()=>{xc=p[0];sl.set(p[0])}]));[...kb.children].forEach(b=>{b.dir='ltr';b.style.unicodeBidi='isolate'})}
  sum('<p>اسحبي بإصبعك أو بالقلم على الرسم لتتحرك النقطة على المنحني، وتظهر قيمة <b>f(x)</b> مباشرة.</p><p>إذا ظهرت <b>غير معرّفة</b> فإن x خارج مجال الدالة.</p>');
  function zoom(f){const cx=xc,cy=(()=>{for(const c of curves){const y=val(c.k,xc);if(y!=null&&(c.k<0||show[c.k]))return y}return (vy[0]+vy[1])/2})();
    let wx=(vx[1]-vx[0])*f,wy=(vy[1]-vy[0])*f;if(wx>X1-X0){wx=X1-X0;wy=Y1-Y0}if(wx<(X1-X0)/8)return;
    vx=[cx-wx/2,cx+wx/2];vy=[cy-wy/2,cy+wy/2];
    if(vx[0]<X0)vx=[X0,X0+wx];if(vx[1]>X1)vx=[X1-wx,X1];if(vy[0]<Y0)vy=[Y0,Y0+wy];if(vy[1]>Y1)vy=[Y1-wy,Y1];draw()}
  function draw(){
    const [a,b]=vx,[c,d]=vy,PX=x=>(x-a)/(b-a)*W,PY=y=>H-(y-c)/(d-c)*H;
    let gx=nice((b-a)/16),gy=nice((d-c)*40/H),lx=(b-a)/gx>9?gx*2:gx,ly=(d-c)/gy>9?gy*2:gy;let h='',tl='';
    if(PI){gx=(b-a)>4.5*Math.PI?Math.PI/2:Math.PI/4;lx=(b-a)>4.5*Math.PI?Math.PI:Math.PI/2;if(b-a<Math.PI){gx=Math.PI/12;lx=Math.PI/6}}
    for(let x=Math.ceil(a/gx)*gx;x<=b+1e-9;x+=gx)h+=`<line x1="${PX(x)}" y1="0" x2="${PX(x)}" y2="${H}" stroke="#123a57"/>`;
    for(let y=Math.ceil(c/gy)*gy;y<=d+1e-9;y+=gy)h+=`<line x1="0" y1="${PY(y)}" x2="${W}" y2="${PY(y)}" stroke="#123a57"/>`;
    const ax=Math.min(H-2,Math.max(2,PY(0))),ay=Math.min(W-2,Math.max(2,PX(0)));
    h+=`<line x1="0" y1="${ax}" x2="${W}" y2="${ax}" stroke="#8fbfe6" stroke-width="2"/><line x1="${ay}" y1="0" x2="${ay}" y2="${H}" stroke="#8fbfe6" stroke-width="2"/>`;
    for(let x=Math.ceil(a/lx)*lx;x<=b+1e-9;x+=lx){const r=Math.round(x*100)/100;if(Math.abs(r)>1e-9&&PX(x)>10&&PX(x)<W-16)tl+=`<text x="${PX(x)}" y="${Math.min(H-4,ax+17)}" fill="#8fbfe6" font-size="13" paint-order="stroke" stroke="#062236" stroke-width="4" stroke-linejoin="round" text-anchor="middle" font-family="Inter">${PI?piTxt(x):NUM(r)}</text>`}
    for(let y=Math.ceil(c/ly)*ly;y<=d+1e-9;y+=ly){const r=Math.round(y*100)/100;if(Math.abs(r)>1e-9&&PY(y)>14&&PY(y)<H-6)tl+=`<text x="${Math.max(24,ay-6)}" y="${PY(y)+4}" fill="#8fbfe6" font-size="13" paint-order="stroke" stroke="#062236" stroke-width="4" stroke-linejoin="round" text-anchor="end" font-family="Inter">${NUM(r)}</text>`}
    h+=`<text x="${W-12}" y="${ax-8}" ${FT} font-size="18" fill="#cfe6fb">x</text><text x="${ay+8}" y="19" ${FT} font-size="18" fill="#cfe6fb">y</text>`;
    const col=c=>({'#c0392b':'#ff7a6b','#1d6fa5':'#5fb4f0','#082a4d':'#cfe6fb','#15803d':'#4ade80','#d9a94e':'#f1d48a'})[c]||c;
    D.c.forEach((cv,k)=>{if(!show[k])return;let p='',pen=false,py=null;const jump=(Y1-Y0)*0.45;
      cv.y.forEach((y,i)=>{const x=X0+i*D.dx;if(y==null){pen=false;return}
        if(pen&&(Math.abs(y-py)>jump||cv.b.some(q=>x-D.dx<q&&q<=x)))pen=false;
        p+=(pen?'L':'M')+PX(x).toFixed(1)+' '+PY(y).toFixed(1);pen=true;py=y});
      h+=`<path d="${p}" fill="none" stroke="${col(cv.c)}" stroke-width="${cv.d?2.5:3.6}" ${cv.d?'stroke-dasharray="8 7" opacity=".75"':''} stroke-linejoin="round"/>`});
    D.s.forEach(g=>{h+=`<line x1="${PX(g[0])}" y1="${PY(g[1])}" x2="${PX(g[2])}" y2="${PY(g[3])}" stroke="${col(g[4])}" stroke-width="3.6"/>`});
    h+=tl;
    D.p.forEach(p=>{h+=`<circle cx="${PX(p[0])}" cy="${PY(p[1])}" r="6" fill="${p[3]?col(p[2]):'#062236'}" stroke="${col(p[2])}" stroke-width="2.5"/>`});
    D.n.forEach(n=>{h+=`<text x="${PX(n[0])}" y="${PY(n[1])}" ${FT} font-size="17" fill="${col(n[3])}" text-anchor="${n[4]}" paint-order="stroke" stroke="#062236" stroke-width="5">${n[2]}</text>`});
    /* tracer */
    o.x.textContent=PI?fmtX(xc)+'  =  '+piTxt(xc):NUM(xc);sl.el.parentNode.querySelector('.v').textContent=fmtX(xc);
    h+=`<line x1="${PX(xc)}" y1="0" x2="${PX(xc)}" y2="${H}" stroke="#86efac" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>`;
    curves.forEach((cv,i)=>{const on=cv.k<0||show[cv.k];const y=on?val(cv.k,xc):null;
      o['c'+i].textContent=!on?'مخفي':y==null?'غير معرّفة':'f('+fmtX(xc)+') = '+NUM(y);
      if(y!=null){h+=`<line x1="${ay}" y1="${PY(y)}" x2="${PX(xc)}" y2="${PY(y)}" stroke="#86efac" stroke-dasharray="5 5" opacity=".7"/><circle cx="${PX(xc)}" cy="${PY(y)}" r="8" fill="#86efac" stroke="#062236" stroke-width="2"/>`;
        const tx=PX(xc)>W-150?PX(xc)-12:PX(xc)+12,an=PX(xc)>W-150?'end':'start',ty=Math.max(20,Math.min(H-8,PY(y)-12));
        h+=`<text x="${tx}" y="${ty}" font-family="Inter" font-size="15" font-weight="700" fill="#eafff1" text-anchor="${an}" paint-order="stroke" stroke="#062236" stroke-width="5" direction="ltr">(${fmtX(xc)} , ${NUM(y)})</text>`}});
    s.innerHTML=h}
  /* drag on graph */
  const toX=e=>{const r=s.getBoundingClientRect();return vx[0]+(e.clientX-r.left)/r.width*(vx[1]-vx[0])};
  let dn=false;const mv=e=>{let x=toX(e);x=Math.min(X1,Math.max(X0,x));const st=PI?Math.PI/36:(D.dx<0.1?0.1:D.dx);x=Math.round(x/st)*st;
    for(const p of D.p)if(Math.abs(p[0]-x)<(vx[1]-vx[0])/60)x=p[0];xc=x;sl.set(+x.toFixed(3))};
  s.addEventListener('pointerdown',e=>{dn=true;s.setPointerCapture(e.pointerId);mv(e)});
  s.addEventListener('pointermove',e=>{if(dn)mv(e)});
  s.addEventListener('pointerup',()=>dn=false);s.addEventListener('pointercancel',()=>dn=false);
  draw()}
document.addEventListener('click',e=>{const g=e.target.closest('svg.pl[data-fx]');if(g&&!g.closest('.th')&&!document.body.classList.contains('drawing'))openGraph(g)});


/* deep link: index.html#lab=KEY opens that lab directly (used by the QR codes in the printed copy) */
function hashLab(){const m=location.hash.match(/lab=([A-Za-z0-9_]+)/);if(!m||!LABS[m[1]])return;
  const b=document.querySelector('#pages [data-lab="'+m[1]+'"]');if(b){const w=b.closest('.pw')||b;w.scrollIntoView({block:'start'})}open(m[1])}
window.addEventListener('hashchange',hashLab);
if(document.readyState==='complete')setTimeout(hashLab,300);else window.addEventListener('load',()=>setTimeout(hashLab,300));
}
