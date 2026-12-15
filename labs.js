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
  for(let x=Math.ceil(xmin);x<=xmax;x++)if(x&&x%2===0)g+=`<text x="${X(x)}" y="${Y(0)+17}" fill="#8fbfe6" font-size="12" text-anchor="middle" font-family="Inter">${NUM(x)}</text>`;
  for(let y=Math.ceil(ymin);y<=ymax;y++)if(y&&y%2===0)g+=`<text x="${X(0)-6}" y="${Y(y)+4}" fill="#8fbfe6" font-size="12" text-anchor="end" font-family="Inter">${NUM(y)}</text>`;
  g+=`<text x="${W-12}" y="${Y(0)-8}" ${FT} font-size="18" fill="#cfe6fb">x</text><text x="${X(0)+8}" y="16" ${FT} font-size="18" fill="#cfe6fb">y</text>`;
  const path=(f,dx=(xmax-xmin)/600)=>{let d='',pen=false;for(let x=xmin;x<=xmax+1e-9;x+=dx){const y=f(x);
      if(!isFinite(y)||y>ymax+8||y<ymin-8){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}return d};
  return {X,Y,g,path}}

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
    h+=`<text x="620" y="448" fill="#9fc7e8" font-size="14" text-anchor="end" font-family="Inter,IBM Plex Sans Arabic" direction="rtl">إشارة ${a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)} على مستقيم الأعداد</text>`;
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
  draw()}}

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
  const nC=D.c.length;
  /* value of curve k (or segs) at x */
  const val=(k,x)=>{if(k<0){for(const g of D.s){const a=Math.min(g[0],g[2]),b=Math.max(g[0],g[2]);if(g[1]===g[3]&&x>=a-1e-9&&x<b-1e-9)return g[1]}return null}
    const i=Math.round((x-X0)/D.dx);const y=D.c[k].y[i];return y==null?null:y};
  const curves=D.c.map((c,k)=>({k,c:c.c,l:c.l||(c.d?'الدالة الأم':(nC>1&&D.c.filter(z=>!z.d).length>1?'الدالة '+(k+1):'f(x)')),d:c.d}));
  if(D.s.length)curves.push({k:-1,c:D.s[0][4],l:'f(x)',d:0});
  /* panel */
  const c1=card('حرّكي النقطة');
  const sl=slider(c1,'x',X0,X1,D.dx,+xc.toFixed(3),'',v=>{xc=v;draw()});
  btns(c1,[['−',()=>step(-1)],['+',()=>step(1)]]);
  function step(d){const st=D.dx<0.1?0.1:D.dx;xc=Math.min(X1,Math.max(X0,Math.round((xc+d*st)/st)*st));sl.set(+xc.toFixed(3))}
  const o=ro(card('القراءات'),[['x','x']].concat(curves.map((c,i)=>['c'+i,`<span style="display:inline-block;width:18px;height:4px;border-radius:2px;background:${c.c};vertical-align:middle;margin-left:6px;${c.d?'opacity:.6':''}"></span>`+c.l])));
  const c3=card('التكبير');
  btns(c3,[['🔍 تكبير',()=>zoom(0.6)],['تصغير',()=>zoom(1/0.6)],['الأصل',()=>{vx=[X0,X1];vy=[Y0,Y1];draw()}]]);
  if(curves.length>1){const c4=card('إظهار / إخفاء');btns(c4,curves.map((c,i)=>[c.l,b=>{if(c.k>=0){show[c.k]=!show[c.k];b.classList.toggle('on',show[c.k]);draw()}},'on']))}
  const kp=D.p.filter(p=>p[3]);if(kp.length){const c5=card('نقاط مهمة');const kb=btns(c5,kp.slice(0,8).map(p=>['('+NUM(p[0])+' , '+NUM(p[1])+')',()=>{xc=p[0];sl.set(p[0])}]));[...kb.children].forEach(b=>{b.dir='ltr';b.style.unicodeBidi='isolate'})}
  sum('<p>اسحبي بإصبعك أو بالقلم على الرسم لتتحرك النقطة على المنحني، وتظهر قيمة <b>f(x)</b> مباشرة.</p><p>إذا ظهرت <b>غير معرّفة</b> فإن x خارج مجال الدالة.</p>');
  function zoom(f){const cx=xc,cy=(()=>{for(const c of curves){const y=val(c.k,xc);if(y!=null&&(c.k<0||show[c.k]))return y}return (vy[0]+vy[1])/2})();
    let wx=(vx[1]-vx[0])*f,wy=(vy[1]-vy[0])*f;if(wx>X1-X0){wx=X1-X0;wy=Y1-Y0}if(wx<(X1-X0)/8)return;
    vx=[cx-wx/2,cx+wx/2];vy=[cy-wy/2,cy+wy/2];
    if(vx[0]<X0)vx=[X0,X0+wx];if(vx[1]>X1)vx=[X1-wx,X1];if(vy[0]<Y0)vy=[Y0,Y0+wy];if(vy[1]>Y1)vy=[Y1-wy,Y1];draw()}
  function draw(){
    const [a,b]=vx,[c,d]=vy,PX=x=>(x-a)/(b-a)*W,PY=y=>H-(y-c)/(d-c)*H;
    const gx=nice((b-a)/16),gy=nice((d-c)/16*D.a),lx=(b-a)/gx>9?gx*2:gx,ly=(d-c)/gy>9?gy*2:gy;let h='';
    for(let x=Math.ceil(a/gx)*gx;x<=b+1e-9;x+=gx)h+=`<line x1="${PX(x)}" y1="0" x2="${PX(x)}" y2="${H}" stroke="#123a57"/>`;
    for(let y=Math.ceil(c/gy)*gy;y<=d+1e-9;y+=gy)h+=`<line x1="0" y1="${PY(y)}" x2="${W}" y2="${PY(y)}" stroke="#123a57"/>`;
    const ax=Math.min(H-2,Math.max(2,PY(0))),ay=Math.min(W-2,Math.max(2,PX(0)));
    h+=`<line x1="0" y1="${ax}" x2="${W}" y2="${ax}" stroke="#8fbfe6" stroke-width="2"/><line x1="${ay}" y1="0" x2="${ay}" y2="${H}" stroke="#8fbfe6" stroke-width="2"/>`;
    for(let x=Math.ceil(a/lx)*lx;x<=b+1e-9;x+=lx){const r=Math.round(x*100)/100;if(Math.abs(r)>1e-9&&PX(x)>10&&PX(x)<W-16)h+=`<text x="${PX(x)}" y="${Math.min(H-4,ax+17)}" fill="#8fbfe6" font-size="13" text-anchor="middle" font-family="Inter">${NUM(r)}</text>`}
    for(let y=Math.ceil(c/ly)*ly;y<=d+1e-9;y+=ly){const r=Math.round(y*100)/100;if(Math.abs(r)>1e-9&&PY(y)>14&&PY(y)<H-6)h+=`<text x="${Math.max(24,ay-6)}" y="${PY(y)+4}" fill="#8fbfe6" font-size="13" text-anchor="end" font-family="Inter">${NUM(r)}</text>`}
    h+=`<text x="${W-12}" y="${ax-8}" ${FT} font-size="18" fill="#cfe6fb">x</text><text x="${ay+8}" y="16" ${FT} font-size="18" fill="#cfe6fb">y</text>`;
    const col=c=>({'#c0392b':'#ff7a6b','#1d6fa5':'#5fb4f0','#082a4d':'#cfe6fb','#15803d':'#4ade80','#d9a94e':'#f1d48a'})[c]||c;
    D.c.forEach((cv,k)=>{if(!show[k])return;let p='',pen=false,py=null;const jump=(Y1-Y0)*0.45;
      cv.y.forEach((y,i)=>{const x=X0+i*D.dx;if(y==null){pen=false;return}
        if(pen&&(Math.abs(y-py)>jump||cv.b.some(q=>x-D.dx<q&&q<=x)))pen=false;
        p+=(pen?'L':'M')+PX(x).toFixed(1)+' '+PY(y).toFixed(1);pen=true;py=y});
      h+=`<path d="${p}" fill="none" stroke="${col(cv.c)}" stroke-width="${cv.d?2.5:3.6}" ${cv.d?'stroke-dasharray="8 7" opacity=".75"':''} stroke-linejoin="round"/>`});
    D.s.forEach(g=>{h+=`<line x1="${PX(g[0])}" y1="${PY(g[1])}" x2="${PX(g[2])}" y2="${PY(g[3])}" stroke="${col(g[4])}" stroke-width="3.6"/>`});
    D.p.forEach(p=>{h+=`<circle cx="${PX(p[0])}" cy="${PY(p[1])}" r="6" fill="${p[3]?col(p[2]):'#062236'}" stroke="${col(p[2])}" stroke-width="2.5"/>`});
    D.n.forEach(n=>{h+=`<text x="${PX(n[0])}" y="${PY(n[1])}" ${FT} font-size="17" fill="${col(n[3])}" text-anchor="${n[4]}" paint-order="stroke" stroke="#062236" stroke-width="5">${n[2]}</text>`});
    /* tracer */
    o.x.textContent=NUM(xc);
    h+=`<line x1="${PX(xc)}" y1="0" x2="${PX(xc)}" y2="${H}" stroke="#86efac" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>`;
    curves.forEach((cv,i)=>{const on=cv.k<0||show[cv.k];const y=on?val(cv.k,xc):null;
      o['c'+i].textContent=!on?'مخفي':y==null?'غير معرّفة':'f('+NUM(xc)+') = '+NUM(y);
      if(y!=null){h+=`<line x1="${ay}" y1="${PY(y)}" x2="${PX(xc)}" y2="${PY(y)}" stroke="#86efac" stroke-dasharray="5 5" opacity=".7"/><circle cx="${PX(xc)}" cy="${PY(y)}" r="8" fill="#86efac" stroke="#062236" stroke-width="2"/>`;
        const tx=PX(xc)>W-150?PX(xc)-12:PX(xc)+12,an=PX(xc)>W-150?'end':'start',ty=Math.max(20,Math.min(H-8,PY(y)-12));
        h+=`<text x="${tx}" y="${ty}" font-family="Inter" font-size="15" font-weight="700" fill="#eafff1" text-anchor="${an}" paint-order="stroke" stroke="#062236" stroke-width="5" direction="ltr">(${NUM(xc)} , ${NUM(y)})</text>`}});
    s.innerHTML=h}
  /* drag on graph */
  const toX=e=>{const r=s.getBoundingClientRect();return vx[0]+(e.clientX-r.left)/r.width*(vx[1]-vx[0])};
  let dn=false;const mv=e=>{let x=toX(e);x=Math.min(X1,Math.max(X0,x));const st=D.dx<0.1?0.1:D.dx;x=Math.round(x/st)*st;
    for(const p of D.p)if(Math.abs(p[0]-x)<(vx[1]-vx[0])/60)x=p[0];xc=x;sl.set(+x.toFixed(3))};
  s.addEventListener('pointerdown',e=>{dn=true;s.setPointerCapture(e.pointerId);mv(e)});
  s.addEventListener('pointermove',e=>{if(dn)mv(e)});
  s.addEventListener('pointerup',()=>dn=false);s.addEventListener('pointercancel',()=>dn=false);
  draw()}
document.addEventListener('click',e=>{const g=e.target.closest('svg.pl[data-fx]');if(g&&!g.closest('.th')&&!document.body.classList.contains('drawing'))openGraph(g)});

}
