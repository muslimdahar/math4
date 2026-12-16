{
const W=794,H=1123,KEY='masail-ink-'+(document.body.dataset.book||'main');
const sc=document.getElementById('scroller'),side=document.getElementById('side'),pct=document.getElementById('pct');
const pages=[...document.querySelectorAll('#pages>.page')];
let s=1,fit='width',mode='hand',color='#1d4ed8',sawPen=false;
let ink={};try{ink=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const undo=[],redo=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ink))}catch(e){}};

/* wrap pages, number them, add ink canvases */
const wraps=pages.map((p,i)=>{
  const w=document.createElement('div');w.className='pw';w.id='p'+(i+1);
  p.before(w);w.append(p);
  const f=p.querySelector('.pf span');if(f)f.textContent=i+1;
  return w});
/* ink canvases are created only for pages near the screen (one 2x A4 canvas is ~14 MB; all pages at once crash iPhone Safari) */
const cvs=pages.map(()=>null);

/* thumbnails: the page copy is made only when its thumbnail scrolls into view */
side.innerHTML='';
pages.forEach((p,i)=>{
  const b=document.createElement('button');b.className='th';b.type='button';
  const box=document.createElement('div');box.className='box';
  b.append(box);const n=document.createElement('b');n.textContent=i+1;b.append(n);
  b.onclick=()=>wraps[i].scrollIntoView({behavior:'smooth',block:'start'});side.append(b)});
const ths=[...side.children];
function fillTh(i){const box=ths[i].firstChild;if(box.firstChild)return;
  const cl=pages[i].cloneNode(true);cl.querySelectorAll('canvas').forEach(x=>x.remove());cl.removeAttribute('id');cl.style.transform='';
  cl.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));box.append(cl)}
const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)fillTh(ths.indexOf(e.target))}),{root:side,rootMargin:'300px 0px'});
ths.forEach(t=>tio.observe(t));

/* chapter + topic selects */
const chSel=document.getElementById('chSel'),tpSel=document.getElementById('tpSel');
const tops=[...document.querySelectorAll('[data-topic]')].filter(t=>!t.closest('.th'));
function fillTopics(){
  const cur=chSel.value;tpSel.innerHTML='<option value="">مواضيع الفصل…</option>';
  const seen=new Set();tops.filter(t=>t.closest('.page').dataset.ch===cur).forEach((t,k)=>{if(seen.has(t.dataset.topic))return;seen.add(t.dataset.topic);const o=document.createElement('option');o.value=tops.indexOf(t);o.textContent=t.dataset.topic;tpSel.append(o)});
  tpSel.disabled=tpSel.options.length<2}
let navLock=0;
chSel.onchange=()=>{navLock=Date.now()+1800;const p=pages.find(p=>p.dataset.ch===chSel.value);if(p)p.parentElement.scrollIntoView({behavior:'smooth'});fillTopics()};
tpSel.onchange=()=>{navLock=Date.now()+1800;const t=tops[+tpSel.value];if(t){const r=t.getBoundingClientRect(),R=sc.getBoundingClientRect();sc.scrollBy({top:r.top-R.top-20,behavior:'smooth'})}};
[...chSel.options].forEach(o=>{if(o.value&&!pages.some(p=>p.dataset.ch===o.value))o.disabled=true});
fillTopics();

/* layout & zoom */
function layout(){
  const aw=sc.clientWidth-24,ah=sc.clientHeight-(fit==='page'?110:40);
  if(fit==='width')s=Math.min(aw/W,1.8);else if(fit==='page')s=Math.min(ah/H,aw/W);
  s=Math.max(.25,Math.min(s,3));
  wraps.forEach((w,i)=>{w.style.width=W*s+'px';w.style.height=H*s+'px';pages[i].style.transform=`scale(${s})`});
  pct.textContent=Math.round(s*100)+'%'}
const zoom=(f)=>{const r=sc.scrollTop/sc.scrollHeight;fit='';s*=f;layout();sc.scrollTop=r*sc.scrollHeight};
new ResizeObserver(()=>{if(fit)layout()}).observe(sc);
layout();

/* active page */
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.35){const i=wraps.indexOf(e.target);ths.forEach((t,k)=>t.classList.toggle('on',k===i));if(!document.hidden&&ths[i])ths[i].scrollIntoView({block:'nearest'});const c=pages[i].dataset.ch;if(c&&chSel.value!==c&&Date.now()>navLock){chSel.value=c;fillTopics()}}})},{root:sc,threshold:[.35]});
wraps.forEach(w=>io.observe(w));

/* ink */
function draw(i){
  const c=cvs[i];if(!c)return;const x=c.getContext('2d');x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,W,H);
  (ink[i]||[]).forEach(st=>{x.globalAlpha=st.t==='hl'?.35:1;x.strokeStyle=st.c;x.lineWidth=st.w;x.lineCap='round';x.lineJoin='round';x.beginPath();st.p.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(st.p.length===1)x.lineTo(st.p[0][0]+.1,st.p[0][1]);x.stroke()});x.globalAlpha=1}
const pt=(e,c)=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
let cur=null,pan=null;
function mk(i){if(cvs[i])return;
  const c=document.createElement('canvas');c.className='ink';c.width=W*2;c.height=H*2;c.dataset.i=i;pages[i].append(c);cvs[i]=c;
  c.addEventListener('pointerdown',e=>{
    if(mode==='hand')return;
    if(e.pointerType==='pen')sawPen=true;
    if(e.pointerType==='touch'&&sawPen){pan=[e.clientX,e.clientY];return}
    c.setPointerCapture(e.pointerId);e.preventDefault();
    if(mode==='erase'){cur={i,erase:true};eraseAt(i,pt(e,c));return}
    cur={i,st:{t:mode==='hl'?'hl':'pen',c:mode==='hl'?'#facc15':color,w:mode==='hl'?16:2.4,p:[pt(e,c)]}};
    (ink[i]=ink[i]||[]).push(cur.st);draw(i)});
  c.addEventListener('pointermove',e=>{
    if(pan){sc.scrollBy(pan[0]-e.clientX,pan[1]-e.clientY);pan=[e.clientX,e.clientY];return}
    if(!cur||cur.i!==i)return;
    if(cur.erase){eraseAt(i,pt(e,c));return}
    cur.st.p.push(pt(e,c).map(v=>Math.round(v*10)/10));draw(i)});
  const end=()=>{pan=null;if(!cur)return;if(cur.st){undo.push({i:cur.i,add:cur.st});redo.length=0}cur=null;save()};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);draw(i)}
function rm(i){const c=cvs[i];if(!c||(cur&&cur.i===i))return;c.width=c.height=0;c.remove();cvs[i]=null}
const cio=new IntersectionObserver(es=>es.forEach(e=>{const i=wraps.indexOf(e.target);e.isIntersecting?mk(i):rm(i)}),{root:sc,rootMargin:'150% 0px'});
wraps.forEach(w=>cio.observe(w));
window.addEventListener('beforeprint',()=>pages.forEach((p,i)=>{if((ink[i]||[]).length)mk(i)}));
function eraseAt(i,[x,y]){
  const a=ink[i]||[];for(let k=a.length-1;k>=0;k--){if(a[k].p.some(q=>Math.hypot(q[0]-x,q[1]-y)<14)){undo.push({i,del:a[k],at:k});redo.length=0;a.splice(k,1)}}draw(i)}
function doUndo(from,to){const a=from.pop();if(!a)return;const L=ink[a.i]=ink[a.i]||[];
  if(a.clear){ink[a.i]=a.clear;to.push(a)}else if(a.add){const k=L.lastIndexOf(a.add);if(k>-1)L.splice(k,1);to.push(a)}else{L.splice(Math.min(a.at,L.length),0,a.del);to.push(a)}
  draw(a.i);save()}
function doRedo(){const a=redo.pop();if(!a)return;const L=ink[a.i]=ink[a.i]||[];
  if(a.clear)ink[a.i]=[];else if(a.add)L.push(a.add);else{const k=L.indexOf(a.del);if(k>-1)L.splice(k,1)}undo.push(a);draw(a.i);save()}

/* toolbar */
const setMode=m=>{mode=m;document.body.classList.toggle('drawing',m!=='hand');document.body.classList.toggle('pen',m==='pen');
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===m))};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
document.querySelectorAll('.sw i').forEach(d=>d.onclick=()=>{color=d.dataset.c;document.querySelectorAll('.sw i').forEach(x=>x.classList.toggle('on',x===d))});
const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f};
on('bUndo',()=>doUndo(undo,redo));on('bRedo',doRedo);
on('bIn',()=>zoom(1.15));on('bOut',()=>zoom(1/1.15));
on('bFitW',()=>{fit='width';layout()});on('bFitP',()=>{fit='page';layout()});
const stab=document.createElement('button');stab.className='stab';stab.type='button';stab.setAttribute('aria-label','إظهار/إخفاء شريط الصفحات');side.after(stab);
const syncTab=()=>{const o=side.classList.contains('off');stab.classList.toggle('off',o);stab.textContent=o?'‹':'›'};
const togSide=()=>{side.classList.toggle('off');syncTab();setTimeout(()=>fit&&layout(),280)};
stab.onclick=togSide;
on('bSide',togSide);
on('bFull',()=>{const d=document.documentElement;try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else(d.requestFullscreen||d.webkitRequestFullscreen).call(d)}catch(e){}});
on('bClear',()=>{const r=sc.getBoundingClientRect();const i=wraps.findIndex(w=>w.getBoundingClientRect().bottom>r.top+r.height/2);if(i<0||!(ink[i]||[]).length)return;
  undo.push({i,clear:ink[i]});redo.length=0;ink[i]=[];draw(i);save()});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo(undo,redo)}});
if(innerWidth<=820)side.classList.add('off');syncTab();
setMode('hand');
}

/* print + offline */
{const bp=document.getElementById('bPrint');if(bp)bp.onclick=()=>window.print();}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(location.hostname)){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
