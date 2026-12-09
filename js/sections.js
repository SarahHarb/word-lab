/* ================= فواصل المقاطع (مستمر) + أعمدة لكل مقطع =================
   الفاصل <div class="secbrk"> يحمل إعدادات المقطع الذي قبله (مثل Word).
   المقطع الأخير يأخذ إعدادات S.page.cols / S.page.colLine.
   عند وجود فواصل تُجمع كتل كل مقطع داخل <div class="wsec" data-cols="…">. */
(function(){
const isSec=n=>n&&n.nodeType===1&&n.classList.contains('wsec');
const isBrk=n=>n&&n.nodeType===1&&n.classList.contains('secbrk');
const bodies=()=>[...doc.querySelectorAll('.pg-body')];
const lastBody=()=>bodies().at(-1);
window.mkSecBrk=(cols,line)=>{const d=document.createElement('div');d.className='secbrk';d.contentEditable='false';d.dataset.cols=cols||'1';if(line)d.dataset.line='1';return d};
function want(body){/* إعدادات المقطع الأخير في هذا الجسم */
  if(body===lastBody())return{c:S.page.cols||'1',l:!!S.page.colLine};
  const nx=body.closest('.page')?.nextElementSibling?.querySelector('.pg-body');/* غير الأخير: نفس الأول في الصفحة التالية */
  const b=nx&&nx.querySelector(':scope > .secbrk');return b?{c:b.dataset.cols||'1',l:!!b.dataset.line}:{c:S.page.cols||'1',l:!!S.page.colLine}}
function valid(body){const ch=[...body.children];if(!ch.length||!isSec(ch[0])||!isSec(ch.at(-1)))return false;
  for(let i=0;i<ch.length;i++){if(i%2===0?!isSec(ch[i]):!isBrk(ch[i]))return false}
  return ![...body.childNodes].some(n=>n.nodeType===3&&n.data.trim())}
function saveSel(){const r=S.range;return r&&doc.contains(r.startContainer)?[r.startContainer,r.startOffset,r.endContainer,r.endOffset]:null}
function loadSel(x){if(!x)return;try{if(!doc.contains(x[0])||!doc.contains(x[2]))return;const r=document.createRange();r.setStart(x[0],x[1]);r.setEnd(x[2],x[3]);S.range=r.cloneRange();const s=getSelection();if(s.rangeCount&&doc.contains(s.anchorNode)){s.removeAllRanges();s.addRange(r)}}catch(e){}}
function attrs(body){const secs=[...body.querySelectorAll(':scope > .wsec')];
  secs.forEach((s,i)=>{const b=s.nextElementSibling;const w=isBrk(b)?{c:b.dataset.cols||'1',l:!!b.dataset.line}:want(body);
    if(s.dataset.cols!==w.c)s.dataset.cols=w.c;s.classList.toggle('cl',w.l&&w.c!=='1');
    if(!s.querySelector('p,h1,h2,h3,ul,ol,table,div.wquote,.obj'))s.innerHTML='<p><br></p>'})}
window.secNorm=function(force){for(const body of bodies()){
  const has=!!body.querySelector(':scope > .secbrk, :scope > .wsec > .secbrk');
  if(!has){if(body.querySelector(':scope > .wsec')){const x=saveSel();const flat=[];[...body.childNodes].forEach(n=>isSec(n)?flat.push(...n.childNodes):flat.push(n));body.replaceChildren(...flat);loadSel(x)}body.classList.remove('hassec');continue}
  body.classList.add('hassec');
  if(force||!valid(body)){const x=saveSel();const flat=[];[...body.childNodes].forEach(n=>isSec(n)?flat.push(...n.childNodes):flat.push(n));
    const out=[];let cur=[];const mk=()=>{const s=document.createElement('div');s.className='wsec';cur.forEach(n=>s.appendChild(n));out.push(s);cur=[]};
    for(const n of flat){if(isBrk(n)){mk();out.push(n)}else if(!(n.nodeType===3&&!n.data.trim()))cur.push(n)}mk();
    body.replaceChildren(...out);loadSel(x)}
  attrs(body)}};
/* الكتلة العليا: لا نتوقف عند غلاف المقطع */
topBlock=function(){const r=S.range;if(!r)return null;const host=editHost(r.startContainer);if(!host)return null;let n=r.startContainer;
  if(n===host||isSec(n)){return n.childNodes[Math.min(r.startOffset,n.childNodes.length-1)]||null}
  n=n.nodeType===1?n:n.parentElement;while(n&&n.parentElement!==host&&!isSec(n.parentElement))n=n.parentElement;return n};
const _ap=applyPage;applyPage=function(){_ap.apply(this,arguments);try{secNorm()}catch(e){}};
const secOfNode=n=>{n=n&&(n.nodeType===1?n:n.parentElement);return n?n.closest('.wsec'):null};
window.secOf=secOfNode;
window.secCols=el=>{const s=secOfNode(el);return s?s.dataset.cols:(S.page.cols||'1')};
window.secLine=el=>{const s=secOfNode(el);return s?s.classList.contains('cl'):!!S.page.colLine};
/* ضبط إعدادات المقطع الذي فيه العقدة */
function setSecOf(node,c,l){const s=secOfNode(node);const b=s&&s.nextElementSibling;
  if(isBrk(b)){b.dataset.cols=c;if(l!=null){if(l)b.dataset.line='1';else delete b.dataset.line}}
  else{S.page.cols=c;if(l!=null)S.page.colLine=!!l}}
function blkAt(container,offset){/* الكتلة العليا لعقدة */let n=container;if(n.nodeType===1&&(n.classList.contains('pg-body')||isSec(n)))return n.childNodes[Math.min(offset,n.childNodes.length-1)];
  n=n.nodeType===1?n:n.parentElement;while(n&&!n.parentElement?.classList.contains('pg-body')&&!isSec(n.parentElement))n=n.parentElement;return n}
function atStart(b,r){const t=document.createRange();t.selectNodeContents(b);t.setEnd(r.startContainer,r.startOffset);return !t.toString().trim()}
function atEnd(b,r){const t=document.createRange();t.selectNodeContents(b);t.setStart(r.endContainer,r.endOffset);return !t.toString().trim()}
/* تقسيم الكتلة عند المؤشر؛ يعيد الكتلة التي تبدأ بعد المؤشر */
function splitHere(){const r=S.range;const b=blkAt(r.startContainer,r.startOffset);if(!b)return null;
  if(atStart(b,r))return b;
  if(atEnd(b,r)){const p=document.createElement(/^H\d$/.test(b.tagName)?'p':b.tagName==='LI'?'p':b.tagName.toLowerCase());if(p.tagName==='DIV')return null;p.innerHTML='<br>';b.after(p);return p}
  const t=document.createRange();t.setStart(r.startContainer,r.startOffset);t.setEnd(b,b.childNodes.length);const frag=t.extractContents();
  const nb=b.cloneNode(false);nb.removeAttribute('id');nb.style.breakBefore='';nb.appendChild(frag);
  const first=nb.firstChild;if(first&&first.nodeType===3)first.data=first.data.replace(/^\s+/,'');
  b.after(nb);if(!b.textContent.trim()&&!b.querySelector('img,.obj,br'))b.innerHTML='<br>';return nb}
/* ---------- الأوامر ---------- */
const _sb=OPS.sectionBreak;
OPS.sectionBreak=function(a){if(a==='next'){return _sb.call(this,a)}
  if(!needSel())return;restoreSel();snap();const r=S.range;const cb=blkAt(r.startContainer,r.startOffset);const c=secCols(cb),l=secLine(cb);
  const nb=splitHere();if(!nb)return;const m=mkSecBrk(c,l);nb.before(m);secNorm(true);placeCaretIn(nb,true);
  logAct('sectionBreak:cont');simToast('فاصل مقطعي (مستمر): ما بعده مقطع جديد في نفس الصفحة، ويمكن أن يكون له عدد أعمدة مختلف')};
OPS.colBreak=function(){if(!needSel())return;restoreSel();snap();const nb=splitHere();if(!nb)return;
  if(nb.style)nb.style.breakBefore='column';placeCaretIn(nb,true);logAct('colBreak');simToast('فاصل أعمدة: ما بعده يبدأ في العمود التالي')};
/* تطبيق أعمدة: على النص المحدد (يُدرج فواصل مقاطع حوله) أو على المقطع الحالي */
function applyCols(c,l,scope){
  if(scope==='all'){doc.querySelectorAll('.secbrk').forEach(b=>{b.dataset.cols=c;if(l)b.dataset.line='1';else delete b.dataset.line});S.page.cols=c;S.page.colLine=!!l;applyPage();return}
  const r=S.range&&doc.contains(S.range.startContainer)?S.range:null;
  if(r&&!r.collapsed&&scope!=='section'){const a=blkAt(r.startContainer,r.startOffset),z=blkAt(r.endContainer,r.endOffset);
    if(a&&z){const sa=secOfNode(a)||a.parentElement,sz=secOfNode(z)||z.parentElement;
      const first=x=>{let p=x.previousElementSibling;return !p||isBrk(p)},last=x=>{let n=x.nextElementSibling;return !n||isBrk(n)};
      if(sa===sz){const oc=secCols(a),ol=secLine(a);
        if(!last(z)){z.after(mkSecBrk(c,l))}else{setSecOf(z,c,l)}
        if(!first(a)){a.before(mkSecBrk(oc,ol))}
        secNorm(true);applyPage();return}}}
  const node=r?r.startContainer:firstBody();setSecOf(node,c,l);applyPage()}
OPS.columns=function(c){if(!needDoc())return;snap();applyCols(c,null);logAct('columns:'+c)};
OPS.colMore=function(){if(!needDoc())return;const r=S.range&&doc.contains(S.range.startContainer)?S.range:null;const node=r?r.startContainer:firstBody();
  const c0=secCols(node),l0=secLine(node);const c=['1','2','3'].includes(c0)?c0:'1';const hasSec=!!doc.querySelector('.secbrk');const selTxt=r&&!r.collapsed&&!!r.toString().trim();
  dialog({title:'أعمدة',w:400,body:`<div class="row" style="gap:8px;margin-bottom:10px">${['1','2','3'].map(n=>`<button class="colpre${n===c?' on':''}" data-n="${n}" style="padding:6px 10px;border:1px solid #c8c6c4;background:${n===c?'#cce4f7':'#fff'};border-radius:3px;cursor:pointer">${n==='1'?'واحد':n==='2'?'اثنان':'ثلاثة'}</button>`).join('')}</div>
   <label class="row">عدد الأعمدة: <input type="number" id="colN" min="1" max="3" value="${c}" style="width:60px"></label>
   <label class="row"><input type="checkbox" id="colLn" ${l0?'checked':''}> خط فاصل بين الأعمدة</label>
   <label class="row">تطبيق على: <select id="colAp">${selTxt?'<option value="sel">النص المحدد</option>':''}${hasSec?'<option value="section">هذا المقطع</option>':''}<option value="all"${!selTxt&&!hasSec?' selected':''}>المستند بأكمله</option></select></label>`,
   onOpen:d=>d.querySelectorAll('.colpre').forEach(b=>b.onclick=()=>{d.querySelectorAll('.colpre').forEach(x=>{x.classList.remove('on');x.style.background='#fff'});b.classList.add('on');b.style.background='#cce4f7';$('#colN').value=b.dataset.n}),
   buttons:[{label:'موافق',pri:1,act:()=>{snap();const n=String(Math.max(1,Math.min(3,+$('#colN').value||1)));const ln=$('#colLn').checked;const ap=$('#colAp').value;
     if(r){S.range=r}applyCols(n,ln,ap==='sel'?null:ap);logAct('columns:'+n+(ln?':line':''))}},{label:'إلغاء'}]})};
/* حذف فاصل المقطع بـ Backspace / Delete عند حدّه */
document.addEventListener('keydown',e=>{if(!doc||!doc.contains(e.target))return;if(e.key!=='Backspace'&&e.key!=='Delete')return;const r=S.range;if(!r||!r.collapsed)return;
  const b=blkAt(r.startContainer,r.startOffset);const s=secOfNode(b);if(!s)return;
  if(e.key==='Backspace'&&b===s.firstElementChild&&atStart(b,r)&&isBrk(s.previousElementSibling)){e.preventDefault();e.stopImmediatePropagation();snap();s.previousElementSibling.remove();secNorm(true);placeCaretIn(b,true);return}
  if(e.key==='Delete'&&b===s.lastElementChild&&atEnd(b,r)&&isBrk(s.nextElementSibling)){e.preventDefault();e.stopImmediatePropagation();snap();s.nextElementSibling.remove();secNorm(true);placeCaretIn(b,false)}},true);
/* إصلاح البنية بعد التراجع أو تحميل مستند */
let T=0;const boot=()=>{if(typeof doc==='undefined'||!doc)return setTimeout(boot,150);new MutationObserver(()=>{clearTimeout(T);T=setTimeout(()=>{try{const need=bodies().some(b=>{const has=!!b.querySelector(':scope > .secbrk, :scope > .wsec > .secbrk');return has?!valid(b)||!b.classList.contains('hassec'):(!!b.querySelector(':scope > .wsec')||b.classList.contains('hassec'))});if(need)secNorm()}catch(e){}},60)}).observe(doc,{childList:true,subtree:true})};boot();
})();
