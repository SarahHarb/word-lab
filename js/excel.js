/* ================= Excel simulation: workbook model, grid, ribbon, charts ================= */
(()=>{
const COLS=14,ROWS0=40;
const L=c=>String.fromCharCode(64+c),CN=s=>s.charCodeAt(0)-64;
const AD=(c,r)=>L(c)+r;
const PA=a=>{const m=/^([A-Z])(\d+)$/.exec(String(a).toUpperCase());return m?[CN(m[1]),+m[2]]:null};
const RG=s=>{const [x,y]=String(s).toUpperCase().split(':');const p=PA(x),q=PA(y||x);if(!p||!q)return null;return{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])}};
const RS=g=>AD(g.c1,g.r1)+(g.c1===g.c2&&g.r1===g.r2?'':':'+AD(g.c2,g.r2));
const inG=(g,c,r)=>g&&c>=g.c1&&c<=g.c2&&r>=g.r1&&r<=g.r2;
const each=(g,f)=>{for(let r=g.r1;r<=g.r2;r++)for(let c=g.c1;c<=g.c2;c++)f(c,r,AD(c,r))};
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const DAYS=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const PAL=['#ffffff','#000000','#e7e6e6','#44546a','#4472c4','#ed7d31','#a5a5a5','#ffc000','#5b9bd5','#70ad47','#c00000','#ff0000','#ffff00','#92d050','#00b050','#00b0f0','#0070c0','#7030a0','#ddebf7','#e2efda','#fff2cc','#fce4d6'];
const CF_FILL={g:['#c6efce','#006100'],r:['#ffc7ce','#9c0006'],y:['#ffeb9c','#9c5700']};

/* ---------- model ---------- */
const newSheet=name=>({name,color:'',cells:{},colW:{},rowH:{},hidC:{},hidR:{},merges:[],cf:[],dv:[],filter:null,fHid:{},charts:[],circles:false});
const XL=window.XL={wb:null,sel:null,act:[1,1],clip:null,painter:null,undo:[],file:{name:'مصنف1',where:null},ribbonOn:true,qat:{},chartSel:null,pointSel:null,edit:null,view:{grid:true,fbar:true,heads:true},zoom:100};
const SH=()=>XL.wb.sheets[XL.wb.cur];
function blank(){XL.wb={sheets:[newSheet('ورقة1')],cur:0}}
function cell(a,sh){return (sh||SH()).cells[a]}
function C(a,sh){const s=sh||SH();return s.cells[a]=s.cells[a]||{}}
function load(setup){blank();const su=setup||{};
  if(su.sheets)XL.wb.sheets=su.sheets.map(s=>{const sh=newSheet(s.name||'ورقة1');Object.assign(sh,JSON.parse(JSON.stringify({...s,cells:undefined,data:undefined})));
    (s.data||[]).forEach(([a0,rows,hdr])=>{const [c0,r0]=PA(a0);rows.forEach((row,ri)=>row.forEach((v,ci)=>{if(v==null||v==='')return;const a=AD(c0+ci,r0+ri);C(a,sh).v=v;if(hdr&&ri===0)C(a,sh).s={b:1,fill:'#2e75b6',col:'#ffffff',al:'c'}}))});
    Object.entries(s.cells||{}).forEach(([a,v])=>{sh.cells[a]=typeof v==='object'?JSON.parse(JSON.stringify(v)):{v}});return sh});
  XL.act=PA(su.act||'A1');XL.sel={c1:XL.act[0],r1:XL.act[1],c2:XL.act[0],r2:XL.act[1]};XL.undo=[];XL.clip=null;XL.painter=null;XL.chartSel=null;XL.pointSel=null;XL.edit=null;
  XL.file={name:su.file||'مصنف1',where:su.where||null};XL.ribbonOn=true;XL.qat={};XL.view={grid:true,fbar:true,heads:true};XL.tab=su.tab||'home';XL.app=su.xapp||'grid';XL.dirty=false;XL.bs=null;
}
const snap=()=>JSON.stringify({wb:XL.wb,act:XL.act,sel:XL.sel,file:XL.file,qat:XL.qat,ribbonOn:XL.ribbonOn,app:XL.app,view:XL.view});
function restoreSnap(j){const o=JSON.parse(j);Object.assign(XL,o);XL.edit=null;XL.chartSel=null;render()}
XL.snap=snap;XL.restore=restoreSnap;
function mut(f){XL.undo.push(snap());if(XL.undo.length>60)XL.undo.shift();f();XL.dirty=true;render();SIM.emit('change')}
const act=a=>{try{logAct('x:'+a)}catch(e){}};

/* ---------- formulas ---------- */
const num=v=>v==null||v===''?0:typeof v==='number'?v:typeof v==='boolean'?+v:isNaN(+v)?NaN:+v;
let EVAL_STACK=new Set();
function val(a,sh){const s=sh||SH();const c=s.cells[a];if(!c)return null;if(c.f){if(EVAL_STACK.has(a))return '#REF!';EVAL_STACK.add(a);try{return ev(c.f,s)}catch(e){return typeof e==='string'&&e[0]==='#'?e:'#NAME?'}finally{EVAL_STACK.delete(a)}}return c.v}
function tok(s){const t=[];let i=0;while(i<s.length){const ch=s[i];if(/\s/.test(ch)){i++;continue}
  if(ch==='"'){const j=s.indexOf('"',i+1);if(j<0)throw '#ERR';t.push({k:'s',v:s.slice(i+1,j)});i=j+1;continue}
  const rest=s.slice(i);let m=/^\$?[A-Za-z]\$?\d+(:\$?[A-Za-z]\$?\d+)?/.exec(rest);if(m&&!/^[A-Za-z]+\(/.test(rest)){t.push({k:'r',v:m[0].replace(/\$/g,'').toUpperCase()});i+=m[0].length;continue}
  m=/^[A-Za-z]+(?=\s*\()/.exec(rest);if(m){t.push({k:'f',v:m[0].toUpperCase()});i+=m[0].length;continue}
  m=/^(TRUE|FALSE)\b/i.exec(rest);if(m){t.push({k:'n',v:m[0].toUpperCase()==='TRUE'});i+=m[0].length;continue}
  m=/^\d+(\.\d+)?/.exec(rest);if(m){t.push({k:'n',v:+m[0]});i+=m[0].length;continue}
  m=/^(<=|>=|<>|[-+*/^&=<>(),;%])/.exec(rest);if(m){t.push({k:'o',v:m[0]===';'?',':m[0]});i+=m[0].length;continue}
  throw '#NAME?'}return t}
function crit(cv){const m=/^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(cv));const op=m[1]||'=',rv=m[2],n=rv!==''&&!isNaN(+rv);
  return v=>{if(v==null||v==='')return op==='<>'&&rv!=='';if(n&&typeof v!=='number'&&isNaN(+v))return op==='<>';const a=n?+v:String(v),b=n?+rv:rv;
    return op==='='?a==b:op==='<>'?a!=b:op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:a>=b}}
const nums=a=>a.flat(9).filter(v=>typeof v==='number');
const FN={SUM:a=>nums(a).reduce((s,x)=>s+x,0),AVERAGE:a=>{const n=nums(a);if(!n.length)throw '#DIV/0!';return n.reduce((s,x)=>s+x,0)/n.length},
  COUNT:a=>nums(a).length,COUNTA:a=>a.flat(9).filter(v=>v!=null&&v!=='').length,COUNTBLANK:a=>a.flat(9).filter(v=>v==null||v==='').length,
  MAX:a=>{const n=nums(a);return n.length?Math.max(...n):0},MIN:a=>{const n=nums(a);return n.length?Math.min(...n):0},
  ROUND:a=>{const p=10**num(a[1]);return Math.round(num(a[0])*p)/p},ABS:a=>Math.abs(num(a[0])),
  IF:a=>(a[0]&&a[0]!=='FALSE')?(a[1]??true):(a.length>2?a[2]:false),AND:a=>a.flat(9).every(Boolean),OR:a=>a.flat(9).some(Boolean),NOT:a=>!a[0],
  COUNTIF:a=>[a[0]].flat(9).filter(crit(a[1])).length,
  COUNTIFS:a=>{const n=[a[0]].flat(9).length;let k=0;for(let i=0;i<n;i++){let ok=true;for(let j=0;j<a.length;j+=2)if(!crit(a[j+1])([a[j]].flat(9)[i]))ok=false;if(ok)k++}return k},
  SUMIF:a=>{const f=crit(a[1]),r=[a[0]].flat(9),s=[a[2]||a[0]].flat(9);return r.reduce((t,v,i)=>t+(f(v)&&typeof s[i]==='number'?s[i]:0),0)},
  AVERAGEIF:a=>{const f=crit(a[1]),r=[a[0]].flat(9),s=[a[2]||a[0]].flat(9);const n=r.map((v,i)=>f(v)?s[i]:null).filter(v=>typeof v==='number');if(!n.length)throw '#DIV/0!';return n.reduce((x,y)=>x+y,0)/n.length},
  TODAY:()=>Math.floor(Date.now()/864e5)+25569};
function ev(src,sh){const t=tok(String(src).replace(/^=/,''));let p=0;const nx=()=>t[p++],is=v=>t[p]&&t[p].k==='o'&&t[p].v===v;
  const rv=a=>val(a,sh);const rng=s=>{const g=RG(s);const out=[];each(g,(c,r,a)=>out.push(rv(a)));return out};
  const cmp=()=>{let a=cat();while(t[p]&&t[p].k==='o'&&['=','<>','<','>','<=','>='].includes(t[p].v)){const o=nx().v,b=cat();const N=typeof a==='number'&&typeof b==='number';const x=N?a:String(a??''),y=N?b:String(b??'');
    a=o==='='?x==y:o==='<>'?x!=y:o==='<'?x<y:o==='>'?x>y:o==='<='?x<=y:x>=y}return a};
  const cat=()=>{let a=add();while(is('&')){nx();a=String(fmtGen(a))+String(fmtGen(add()))}return a};
  const add=()=>{let a=mul();while(is('+')||is('-')){const o=nx().v,b=mul();const x=num(a),y=num(b);if(isNaN(x)||isNaN(y))throw '#VALUE!';a=o==='+'?x+y:x-y}return a};
  const mul=()=>{let a=pw();while(is('*')||is('/')){const o=nx().v,b=pw();const x=num(a),y=num(b);if(isNaN(x)||isNaN(y))throw '#VALUE!';if(o==='/'&&y===0)throw '#DIV/0!';a=o==='*'?x*y:x/y}return a};
  const pw=()=>{let a=un();while(is('^')){nx();a=num(a)**num(un())}return a};
  const un=()=>{if(is('-')){nx();return -num(un())}if(is('+')){nx();return num(un())}let v=at();while(is('%')){nx();v=num(v)/100}return v};
  const at=()=>{const k=nx();if(!k)throw '#ERR';if(k.k==='n'||k.k==='s')return k.v;
    if(k.k==='r'){if(k.v.includes(':'))return rng(k.v);const v=rv(k.v);if(typeof v==='string'&&v[0]==='#')throw v;return v}
    if(k.k==='f'){if(!FN[k.v])throw '#NAME?';nx();const args=[];if(!is(')')){do{if(is(','))nx();args.push(cmp())}while(is(','))}if(!is(')'))throw '#ERR';nx();return FN[k.v](args)}
    if(k.v==='('){const v=cmp();if(!is(')'))throw '#ERR';nx();return v}throw '#ERR'};
  const v=cmp();if(p<t.length)throw '#ERR';return Array.isArray(v)?v[0]:v}
function shiftF(f,dr,dc){return f.replace(/("[^"]*")|(\$?)([A-Z])(\$?)(\d+)(?![\d(])/g,(m,q,d1,c,d2,r)=>q?q:(d1?'$'+c:L(Math.max(1,CN(c)+dc)))+(d2?'$'+r:Math.max(1,+r+dr)))}
XL.ev=(f)=>ev(f);XL.val=a=>val(a);

/* ---------- display formatting ---------- */
function fmtGen(v){if(typeof v==='number'){if(!isFinite(v))return '#NUM!';const r=Math.round(v*1e9)/1e9;return String(r)}if(v===true)return 'TRUE';if(v===false)return 'FALSE';return v??''}
function serialToDate(n){const d=new Date(Math.round((n-25569)*864e5));return d.getUTCFullYear()+'/'+String(d.getUTCMonth()+1).padStart(2,'0')+'/'+String(d.getUTCDate()).padStart(2,'0')}
function show(v,s={}){if(v==null||v==='')return '';if(typeof v!=='number')return fmtGen(v);const nf=s.nf||'gen',d=s.dec;
  const fx=(x,k)=>x.toLocaleString('en-US',{minimumFractionDigits:k,maximumFractionDigits:k});
  if(nf==='num')return fx(v,d??2);if(nf==='cur')return fx(v,d??2)+' ₪';if(nf==='usd')return (v<0?'-':'')+'$'+fx(Math.abs(v),d??2);if(nf==='pct')return fx(v*100,d??0)+'%';if(nf==='date')return serialToDate(v);if(nf==='comma')return fx(v,d??2);
  if(d!=null)return fx(v,d);return fmtGen(v)}
XL.text=a=>{const c=cell(a);return c?show(val(a),c.s):''};

/* ---------- conditional formatting / validation ---------- */
function cfStyle(a,c,r){const sh=SH();const out={};const v=val(a);sh.cf.forEach(rule=>{const g=RG(rule.rng);if(!inG(g,c,r))return;
  if(rule.type==='bar'||rule.type==='scale'||rule.type==='icons'||rule.type==='top'){const all=[];each(g,(cc,rr,aa)=>{const x=val(aa);if(typeof x==='number')all.push(x)});if(typeof v!=='number'||!all.length)return;const mn=Math.min(...all),mx=Math.max(...all),k=mx>mn?(v-mn)/(mx-mn):1;
    if(rule.type==='bar')out.bar=Math.max(.08,k);if(rule.type==='scale'){const h=Math.round(k*120);out.fill=`hsl(${h},70%,72%)`}
    if(rule.type==='icons')out.icon=k>=.67?'▲':k>=.33?'▬':'▼',out.iconC=k>=.67?'#00b050':k>=.33?'#e0a800':'#c00000';
    if(rule.type==='top'){const s=[...all].sort((x,y)=>y-x);if(v>=s[Math.min(s.length,rule.val||10)-1]){out.fill=rule.fill||'#ddebf7';out.col=rule.col}}return}
  let ok=false;const x=rule.val;if(rule.type==='gt')ok=typeof v==='number'&&v>+x;if(rule.type==='lt')ok=typeof v==='number'&&v<+x;if(rule.type==='eq')ok=String(v)===String(x)||(typeof v==='number'&&v===+x);if(rule.type==='bt')ok=typeof v==='number'&&v>=+x&&v<=+rule.val2;
  if(ok){if(rule.fill)out.fill=rule.fill;if(rule.col)out.col=rule.col}});return out}
function dvOf(a){const [c,r]=PA(a);return SH().dv.find(d=>inG(RG(d.rng),c,r))}
const DV_OPS=[['between','بين'],['notBetween','ليس بين'],['eq','يساوي'],['ne','لا يساوي'],['gt','أكبر من'],['lt','أقل من'],['ge','أكبر من أو يساوي'],['le','أقل من أو يساوي']];
function dvNum(t,x){if(x==null||x==='')return NaN;if(typeof x==='number')return x;const s=String(x).trim();if(t==='date'){const m=/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/.exec(s);if(m)return Math.round(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5)+25569}
  if(t==='time'){const m=/^(\d{1,2}):(\d{2})$/.exec(s);if(m)return (+m[1]*60+ +m[2])/1440}return +s}
function dvOk(d,v){if(!d)return true;if(v==null||v===''){return d.blank!==false}const t=d.type;if(t==='any')return true;
  if(t==='list')return d.list.map(String).includes(String(v));
  if(t==='custom'){try{return !!ev(d.formula)}catch(e){return false}}
  let x;if(t==='len')x=String(v).length;else{if(typeof v!=='number')return false;x=v;if(t==='whole'&&!Number.isInteger(v))return false}
  const a=dvNum(t,d.min),b=dvNum(t,d.max),op=d.op||'between';
  return op==='between'?x>=a&&x<=b:op==='notBetween'?x<a||x>b:op==='eq'?x===a:op==='ne'?x!==a:op==='gt'?x>a:op==='lt'?x<a:op==='ge'?x>=a:x<=a}
XL.dvOk=dvOk;XL.dvOf=dvOf;

/* ---------- UI build ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SV=(p,w=18)=>`<svg viewBox="0 0 32 32" width="${w}" height="${w}">${p}</svg>`;
const XI={sum:SV('<path d="M9 6h14v4M23 26H9l8-10-8-10" fill="none" stroke="#217346" stroke-width="2.6" stroke-linejoin="round"/>'),
 fx:SV('<text x="5" y="23" font-size="18" font-style="italic" font-family="serif" fill="#333">fx</text>'),
 filter:SV('<path d="M5 7h22l-8 10v8l-6 3V17z" fill="#fff" stroke="#444" stroke-width="1.6"/>'),
 merge:SV('<rect x="4" y="8" width="24" height="16" fill="#fff" stroke="#444"/><path d="M9 16h14M12 13l-3 3 3 3M20 13l3 3-3 3" stroke="#217346" stroke-width="1.8" fill="none"/>'),
 pct:SV('<text x="7" y="23" font-size="18" font-weight="700" fill="#333">%</text>'),
 comma:SV('<text x="10" y="23" font-size="20" font-weight="700" fill="#333">,</text>'),
 decI:SV('<text x="2" y="21" font-size="10" fill="#333">←.0</text><text x="4" y="30" font-size="9" fill="#333">.00</text>'),
 decD:SV('<text x="2" y="21" font-size="10" fill="#333">.00</text><text x="4" y="30" font-size="9" fill="#333">→.0</text>'),
 cond:SV('<rect x="5" y="5" width="22" height="22" fill="#fff" stroke="#888"/><rect x="7" y="8" width="12" height="4" fill="#c00000"/><rect x="7" y="14" width="18" height="4" fill="#00b050"/><rect x="7" y="20" width="8" height="4" fill="#4472c4"/>'),
 valid:SV('<rect x="4" y="6" width="24" height="20" fill="#fff" stroke="#888"/><path d="M9 16l4 4 9-9" stroke="#107c10" stroke-width="2.4" fill="none"/><path d="M20 22l6 6M26 22l-6 6" stroke="#c00000" stroke-width="2"/>'),
 insC:SV('<rect x="5" y="6" width="22" height="20" fill="#fff" stroke="#888"/><path d="M5 16h22M16 6v20" stroke="#ccc"/><path d="M16 10v12M10 16h12" stroke="#217346" stroke-width="2.6"/>'),
 delC:SV('<rect x="5" y="6" width="22" height="20" fill="#fff" stroke="#888"/><path d="M10 11l12 10M22 11L10 21" stroke="#c00000" stroke-width="2.6"/>'),
 fmt:SV('<rect x="5" y="6" width="22" height="20" fill="#fff" stroke="#888"/><path d="M5 13h22M5 19h22M13 6v20" stroke="#bbb"/><rect x="13" y="13" width="14" height="6" fill="#fde49a"/>'),
 colch:SV('<path d="M5 27h23" stroke="#444"/><rect x="7" y="15" width="4" height="12" fill="#4472c4"/><rect x="13" y="8" width="4" height="19" fill="#ed7d31"/><rect x="19" y="12" width="4" height="15" fill="#a5a5a5"/>',28),
 piech:SV('<circle cx="16" cy="16" r="11" fill="#4472c4"/><path d="M16 16V5a11 11 0 0 1 10 15z" fill="#ed7d31"/><path d="M16 16l10 4a11 11 0 0 1-7 6z" fill="#ffc000"/>',28),
 linech:SV('<path d="M5 27h23M5 5v22" stroke="#444"/><path d="M7 22l6-8 6 4 7-11" stroke="#4472c4" stroke-width="2.4" fill="none"/><circle cx="13" cy="14" r="2" fill="#4472c4"/><circle cx="19" cy="18" r="2" fill="#4472c4"/>',28),
 sortAZ:SV('<text x="3" y="14" font-size="11" fill="#c00000">أ</text><text x="3" y="28" font-size="11" fill="#333">ي</text><path d="M22 5v22M18 23l4 4 4-4" stroke="#333" stroke-width="2" fill="none"/>'),
 sortZA:SV('<text x="3" y="14" font-size="11" fill="#333">ي</text><text x="3" y="28" font-size="11" fill="#c00000">أ</text><path d="M22 5v22M18 23l4 4 4-4" stroke="#333" stroke-width="2" fill="none"/>'),
 sortC:SV('<rect x="4" y="6" width="16" height="20" fill="#fff" stroke="#888"/><path d="M7 11h10M7 16h10M7 21h10" stroke="#888"/><path d="M25 6v20M21 22l4 4 4-4" stroke="#217346" stroke-width="2" fill="none"/>',28),
 clearf:SV('<path d="M5 7h22l-8 10v8l-6 3V17z" fill="#fff" stroke="#444" stroke-width="1.6"/><path d="M20 20l8 8M28 20l-8 8" stroke="#c00000" stroke-width="2"/>'),
 wrapT:SV('<path d="M5 8h22M5 16h18a4 4 0 0 1 0 8h-6M19 21l-3 3 3 3M5 24h8" stroke="#333" stroke-width="1.8" fill="none"/>'),
 alC:SV('<path d="M5 8h22M9 14h14M5 20h22M9 26h14" stroke="#333" stroke-width="2"/>'),
 qprint:SV('<rect x="8" y="5" width="16" height="8" fill="#fff" stroke="#555"/><rect x="4" y="12" width="24" height="11" fill="#ccc" stroke="#555"/><rect x="8" y="19" width="16" height="9" fill="#fff" stroke="#555"/>',16)};
const ic=(n,w)=>XI[n]?XI[n].replace(/width="\d+" height="\d+"/,`width="${w||18}" height="${w||18}"`):(window.icon?icon(n,w||18):'');

function rb(id,label,iconName,big,extra=''){return `<button class="xb ${big?'big':'sm'}" data-xh="${id}" ${extra} title="${esc(label)}">${ic(iconName,big?30:16)}<span>${label}</span>${extra.includes('data-dd')?'<i class="car">▾</i>':''}</button>`}
const grp=(label,html,id)=>`<div class="xgp" ${id?`data-xh="g-${id}"`:''}><div class="xgi">${html}</div><div class="xgl">${label}</div></div>`;
const col=h=>`<div class="xcol">${h}</div>`;
function ribbonHTML(){return {
 home:grp('الحافظة',rb('paste','لصق','paste',1,'data-dd="paste"')+col(rb('cut','قص','cut')+rb('copy','نسخ','copy')+rb('painter','نسخ التنسيق','painter')),'clip')+
  grp('الخط',col(`<div class="xrow"><select class="xsel" data-xh="fsize" title="حجم الخط">${[9,10,11,12,14,16,18,20,24].map(n=>`<option ${n===11?'selected':''}>${n}</option>`).join('')}</select></div><div class="xrow">${rb('bold','غامق','bold')}${rb('italic','مائل','underline')}${rb('borders','حدود','borders',0,'data-dd="borders"')}</div><div class="xrow">${rb('fill','لون التعبئة','shading',0,'data-dd="fill"')}${rb('fcolor','لون الخط','fontcolor',0,'data-dd="fcolor"')}</div>`),'font')+
  grp('المحاذاة',col(`<div class="xrow">${rb('alR','محاذاة لليمين','alignR')}${rb('alC','توسيط','alC')}${rb('alL','محاذاة لليسار','alignL')}</div><div class="xrow">${rb('wrap','التفاف النص','wrapT')}</div><div class="xrow">${rb('merge','دمج وتوسيط','merge')}${rb('orient','اتجاه النص','textdir',0,'data-dd="orient"')}</div>`),'align')+
  grp('رقم',col(`<div class="xrow"><select class="xsel" data-xh="nf" title="تنسيق الأرقام"><option value="gen">عام</option><option value="num">رقم</option><option value="cur">عملة ₪</option><option value="usd">عملة $</option><option value="date">تاريخ قصير</option><option value="pct">نسبة مئوية</option><option value="text">نص</option></select></div><div class="xrow">${rb('pct','نسبة مئوية','pct')}${rb('comma','نمط الفاصلة','comma')}${rb('decI','زيادة المنازل العشرية','decI')}${rb('decD','إنقاص المنازل العشرية','decD')}</div>`),'num')+
  grp('الأنماط',rb('cond','تنسيق شرطي','cond',1,'data-dd="cond"'),'styles')+
  grp('الخلايا',rb('insert','إدراج','insC',1,'data-dd="insert"')+rb('delete','حذف','delC',1,'data-dd="delete"')+rb('format','تنسيق','fmt',1,'data-dd="format"'),'cells')+
  grp('التحرير',col(rb('autosum','جمع تلقائي','sum',0,'data-dd="autosum"')+rb('clear','مسح','clearfmt',0,'data-dd="clear"'))+rb('sortfilter','فرز وتصفية','sortC',1,'data-dd="sortfilter"'),'edit'),
 insert:grp('المخططات',rb('chCol','عمودي','colch',1)+rb('chLine','خطي','linech',1)+rb('chPie','دائري','piech',1),'charts'),
 formulas:grp('مكتبة الدالات',rb('insfx','إدراج دالة','fx',1)+rb('autosum2','جمع تلقائي','sum',1,'data-dd="autosum"')+rb('logical','منطقية','fx',1,'data-dd="logical"')+rb('math','رياضيات','fx',1,'data-dd="math"')+rb('stat','إحصائية','fx',1,'data-dd="stat"'),'lib'),
 data:grp('فرز وتصفية',rb('sortAsc','فرز تصاعدي','sortAZ',1)+rb('sortDesc','فرز تنازلي','sortZA',1)+rb('sortCustom','فرز','sortC',1)+rb('filter','تصفية','filter',1)+col(rb('fclear','مسح','clearf')),'sf')+
  grp('أدوات البيانات',rb('dv','التحقق من صحة البيانات','valid',1,'data-dd="dv"'),'tools'),
 view:grp('إظهار',col(`<label class="xck" data-xh="vgrid"><input type="checkbox" checked> خطوط الشبكة</label><label class="xck" data-xh="vfbar"><input type="checkbox" checked> شريط الصيغة</label><label class="xck" data-xh="vheads"><input type="checkbox" checked> العناوين</label>`),'show')+
  grp('تكبير/تصغير',rb('zoom100','100%','zoom100',1)+rb('zoomIn','تكبير','zoom',1),'zoom'),
 chart:grp('تخطيطات المخطط',rb('chElem','إضافة عنصر مخطط','chart',1,'data-dd="chElem"'),'clay')+grp('أنماط المخطط',col(rb('chStyle','نمط آخر','colors'))+rb('chColors','تغيير الألوان','colors',1,'data-dd="chColors"'),'cst')+
  grp('البيانات',rb('chSwap','تبديل الصف/العمود','sortC',1),'cdata')+grp('النوع',rb('chType','تغيير نوع المخطط','colch',1,'data-dd="chType"'),'ctype')+grp('الموقع',rb('chMove','نقل المخطط','forward',1),'cloc')}}
const MENUS={
 paste:[['p:paste','لصق'],['p:values','لصق القيم فقط'],['p:transpose','تبديل الصفوف والأعمدة'],'-',['p:special','لصق خاص…']],
 borders:[['b:all','كل الحدود'],['b:out','حدود خارجية'],['b:thick','حد خارجي سميك'],['b:bottom','حد سفلي'],['b:none','بلا حدود']],
 cond:[['c:gt','قواعد تمييز الخلايا ← أكبر من…'],['c:lt','قواعد تمييز الخلايا ← أصغر من…'],['c:bt','قواعد تمييز الخلايا ← بين…'],['c:eq','قواعد تمييز الخلايا ← يساوي…'],'-',['c:top','قواعد أعلى/أدنى ← أعلى 10 عناصر…'],'-',['c:bar','أشرطة البيانات'],['c:scale','تدرّجات الألوان'],['c:icons','مجموعات الأيقونات'],'-',['c:clear','مسح القواعد ← من الخلايا المحددة'],['c:clearAll','مسح القواعد ← من الورقة بأكملها']],
 insert:[['i:cells','إدراج خلايا…'],['i:row','إدراج صفوف ورقة'],['i:col','إدراج أعمدة ورقة'],['i:sheet','إدراج ورقة']],
 delete:[['d:cells','حذف خلايا…'],['d:row','حذف صفوف ورقة'],['d:col','حذف أعمدة ورقة'],['d:sheet','حذف ورقة']],
 format:[['f:rowH','ارتفاع الصف…'],['f:rowAuto','احتواء تلقائي لارتفاع الصف'],['f:colW','عرض العمود…'],['f:colAuto','احتواء تلقائي لعرض العمود'],'-',['f:hideR','إخفاء الصفوف'],['f:hideC','إخفاء الأعمدة'],['f:showR','إظهار الصفوف'],['f:showC','إظهار الأعمدة'],'-',['f:rename','إعادة تسمية الورقة'],['f:tabColor','لون علامة التبويب ▸'],['f:cells','تنسيق الخلايا…']],
 autosum:[['a:SUM','Σ مجموع'],['a:AVERAGE','المتوسط'],['a:COUNT','عدد الأرقام'],['a:MAX','الحد الأقصى'],['a:MIN','الحد الأدنى']],
 clear:[['k:all','مسح الكل'],['k:fmt','مسح التنسيقات'],['k:val','مسح المحتويات']],
 sortfilter:[['s:asc','فرز تصاعدي (من الأصغر إلى الأكبر)'],['s:desc','فرز تنازلي (من الأكبر إلى الأصغر)'],['s:custom','فرز مخصص…'],'-',['s:filter','تصفية'],['s:clear','مسح']],
 logical:[['fn:IF','IF'],['fn:AND','AND'],['fn:OR','OR']],math:[['fn:SUM','SUM'],['fn:SUMIF','SUMIF'],['fn:ROUND','ROUND'],['fn:ABS','ABS']],stat:[['fn:AVERAGE','AVERAGE'],['fn:AVERAGEIF','AVERAGEIF'],['fn:COUNT','COUNT'],['fn:COUNTA','COUNTA'],['fn:COUNTIF','COUNTIF'],['fn:MAX','MAX'],['fn:MIN','MIN']],
 orient:[['r:45','زاوية عكس عقارب الساعة'],['r:-45','زاوية مع عقارب الساعة'],['r:90','تدوير النص للأعلى'],['r:0','بلا تدوير']],
 dv:[['v:dlg','التحقق من صحة البيانات…'],['v:circle','وضع دائرة حول البيانات غير الصالحة'],['v:uncircle','مسح دوائر التحقق']],
 chElem:[['e:title','عنوان المخطط'],['e:axes','عناوين المحاور'],['e:labels','تسميات البيانات'],['e:pct','تسميات البيانات ← النسبة المئوية'],['e:legend','وسيلة الإيضاح'],['e:trend','خط الاتجاه']],
 chColors:[['o:0','ملوّن'],['o:1','أحادي اللون (أزرق)'],['o:2','أحادي اللون (أخضر)']],chType:[['t:col','عمودي متفاوت المسافات'],['t:line','خطي مع علامات'],['t:pie','دائري']]};
const COLOR_MENU=k=>`<div class="xpal">${PAL.map(c=>`<button class="xsw" data-xm="${k}:${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>${k==='fill'?`<button class="xmi" data-xm="fill:none">بلا تعبئة</button>`:''}<button class="xmi" data-xm="${k}:more">ألوان أخرى…</button>`;

function buildExcel(){const sim=$('#sim');if(!sim||$('#xwin'))return;
  const w=document.createElement('div');w.id='xwin';w.className='hide';
  w.innerHTML=`<div class="xtbar"><div class="xqat" data-xh="qat"><button data-xh="qsave" title="حفظ (Ctrl+S)">${window.icon?icon('save',16):'💾'}</button><button data-xh="qundo" title="تراجع (Ctrl+Z)">↶</button><span id="xqx"></span><button data-xh="qcust" title="تخصيص شريط أدوات الوصول السريع">▾</button></div>
   <div class="xfname"><b id="xfname">مصنف1 - Excel</b></div><div class="xwb"><button data-xh="wclose" title="إغلاق">✕</button><button title="تكبير">☐</button><button title="تصغير">—</button></div></div>
   <div class="xtabs" id="xtabs" data-xh="tabs"></div><div class="xrib" id="xrib" data-xh="ribbon"></div>
   <div class="xfx" id="xfx" data-xh="fbar"><input id="xnb" data-xh="namebox" title="مربع الاسم" value="A1" autocomplete="off"><span class="fxl">fx</span><input id="xfin" data-xh="formula" autocomplete="off" dir="auto"></div>
   <div class="xbody" id="xbody"><div class="xgw" id="xgw"></div></div>
   <div class="xsheets" id="xsheets" data-xh="sheets"></div>
   <div class="xstat" id="xstat" data-xh="status"><span id="xsmsg">جاهز</span><span class="sp"></span><span id="xsagg"></span><span class="zm">${XL.zoom}%</span></div>
   <div id="xbs" hidden></div><div id="xmenu" class="xmenu"></div><div id="xtip" class="xtip"></div>`;
  sim.appendChild(w);wire();blank();render()}

/* ---------- rendering ---------- */
let RMAX=ROWS0;
function colWpx(c){const sh=SH();if(sh.hidC[c])return 0;return sh.colW[c]||72}
function rowHpx(r){const sh=SH();if(sh.hidR[r]||sh.fHid[r])return 0;if(sh.rowH[r])return sh.rowH[r];let h=22;for(let c=1;c<=COLS;c++){const ce=sh.cells[AD(c,r)];if(ce&&ce.s&&ce.s.rot){const t=String(show(val(AD(c,r)),ce.s));h=Math.max(h,Math.min(130,Math.round(t.length*7.2*Math.abs(Math.sin(ce.s.rot*Math.PI/180))+18)))}}return h}
function mergeAt(c,r){return SH().merges.map(RG).find(g=>inG(g,c,r))}
function render(){const w=$('#xwin');if(!w||!XL.wb)return;const sh=SH();
  $('#xfname').textContent=XL.file.name+' - Excel';
  $('#xtabs').innerHTML=`<button class="xtab file" data-xt="file">ملف</button>`+[['home','الصفحة الرئيسية'],['insert','إدراج'],['formulas','الصيغ'],['data','البيانات'],['view','عرض']].map(([k,t])=>`<button class="xtab ${XL.tab===k?'on':''}" data-xt="${k}">${t}</button>`).join('')+(XL.chartSel?`<button class="xtab ctx ${XL.tab==='chart'?'on':''}" data-xt="chart">تصميم المخطط</button>`:'')+`<button class="xtab col" data-xh="ribToggle" title="طي الشريط (Ctrl+F1)">${XL.ribbonOn?'⌃':'⌄'}</button>`;
  const R=ribbonHTML();$('#xrib').innerHTML=Object.keys(R).map(k=>`<div class="xpn ${XL.tab===k?'on':''}" data-xp="${k}">${R[k]}</div>`).join('');$('#xrib').classList.toggle('off',!XL.ribbonOn);
  $('#xqx').innerHTML=XL.qat.qprint?`<button data-xh="qprint" title="طباعة سريعة">${ic('qprint',16)}</button>`:'';
  $('#xfx').classList.toggle('off',!XL.view.fbar);
  const a=AD(...XL.act);const ac=cell(a);if(document.activeElement!==$('#xnb'))$('#xnb').value=XL.sel&&(XL.sel.c1!==XL.sel.c2||XL.sel.r1!==XL.sel.r2)&&!XL.edit?AD(...XL.act):a;
  if(document.activeElement!==$('#xfin'))$('#xfin').value=ac?(ac.f||(ac.v==null?'':(typeof ac.v==='number'&&ac.s&&ac.s.nf==='date'?serialToDate(ac.v):ac.v))):'';
  // grid
  let used=0;Object.keys(sh.cells).forEach(k=>{used=Math.max(used,PA(k)[1])});RMAX=Math.max(ROWS0,used+8);
  const heads=XL.view.heads;let h=`<div id="xsw"><table class="xg ${XL.view.grid?'':'nogrid'}" id="xgrid"><colgroup>${heads?'<col style="width:40px">':''}`;for(let c=1;c<=COLS;c++)h+=`<col style="width:${colWpx(c)}px">`;h+='</colgroup>';
  if(heads){h+='<thead><tr><th class="corner" data-xh="corner"></th>';for(let c=1;c<=COLS;c++){const hid=!colWpx(c);const sel=XL.sel&&c>=XL.sel.c1&&c<=XL.sel.c2;h+=`<th class="ch ${sel?'hs':''} ${hid?'hid':''}" data-ch="${c}">${hid?'':L(c)}${(!hid&&sh.hidC[c-1])?'<i class="hidmark"></i>':''}<i class="rz" data-rzc="${c}"></i></th>`}h+='</tr></thead>'}
  h+='<tbody>';const fhead=sh.filter&&RG(sh.filter.rng);
  for(let r=1;r<=RMAX;r++){const rh=rowHpx(r);if(!rh){h+=`<tr class="hr" data-hr="${r}"></tr>`;continue}const rs=XL.sel&&r>=XL.sel.r1&&r<=XL.sel.r2;
    h+=`<tr style="height:${rh}px">`+(heads?`<th class="rh ${rs?'hs':''}" data-rh="${r}">${r}${sh.hidR[r-1]?'<i class="hidmarkr"></i>':''}<i class="rzr" data-rzr="${r}"></i></th>`:'');
    for(let c=1;c<=COLS;c++){if(!colWpx(c)){h+='<td class="hc"></td>';continue}const ad=AD(c,r);const m=mergeAt(c,r);let span='';
      if(m){if(m.c1!==c||m.r1!==r){continue}span=` colspan="${m.c2-m.c1+1}" rowspan="${m.r2-m.r1+1}"`}
      const ce=sh.cells[ad];const s=(ce&&ce.s)||{};const v=ce?val(ad):null;const cf=ce?cfStyle(ad,c,r):{};
      let st='';const fill=cf.fill||s.fill;if(fill)st+=`background:${fill};`;if(cf.col||s.col)st+=`color:${cf.col||s.col};`;if(s.b)st+='font-weight:700;';if(s.i)st+='font-style:italic;';if(s.fs)st+=`font-size:${s.fs}px;`;
      const isN=typeof v==='number';const al=s.al||(m?'c':isN?'l':'r');st+=`text-align:${al==='c'?'center':al==='l'?'left':'right'};`;if(s.wrap)st+='white-space:normal;';
      if(s.brd){const bw=s.brd==='thick'?'2px':'1px';const sides=s.brdS||'trbl';[['t','top'],['r','right'],['b','bottom'],['l','left']].forEach(([k,n])=>{if(sides.includes(k))st+=`border-${n}:${bw} solid #000;`})}
      const inv=sh.circles&&ce&&!dvOk(dvOf(ad),ce.v);
      let txt=ce?esc(show(v,s)):'';if(isN&&s.nf!=='text'&&!s.wrap){const px=colWpx(c)*(m?m.c2-m.c1+1:1);if(txt.length*7.2>px+4)txt='#'.repeat(Math.max(1,Math.floor(px/8)))}
      const fbtn=fhead&&r===fhead.r1&&c>=fhead.c1&&c<=fhead.c2?`<button class="fdd ${sh.filter.crit&&sh.filter.crit[c]?'on':''}" data-fdd="${c}" data-xh="fdd-${L(c)}">${sh.filter.crit&&sh.filter.crit[c]?'⏷':'▾'}</button>`:'';
      h+=`<td data-a="${ad}"${span} style="${st}" class="${inv?'inv':''}">${cf.bar!=null?`<i class="dbar" style="width:${Math.round(cf.bar*100)}%"></i>`:''}${cf.icon?`<b class="cfi" style="color:${cf.iconC}">${cf.icon}</b>`:''}<span class="ct${s.rot?' rot':''}"${s.rot?` style="transform:rotate(${-s.rot}deg)"`:''}>${txt}</span>${fbtn}</td>`}
    h+='</tr>'}
  h+='</tbody></table><div id="xselbox" data-xh="selbox"><i class="fh" data-xh="fillhandle"></i><i class="ed et"></i><i class="ed eb"></i><i class="ed el"></i><i class="ed er"></i></div><div id="xcopybox"></div><div id="xcharts"></div><div id="xdvbtn"></div></div>';
  const gw=$('#xgw');const sx=gw.scrollLeft,sy=gw.scrollTop;gw.innerHTML=h;gw.scrollLeft=sx;gw.scrollTop=sy;gw.style.zoom=XL.zoom/100;
  placeSel();renderCharts();
  $('#xsheets').innerHTML=`<button class="xadd" data-xh="addsheet" title="ورقة جديدة (Shift+F11)">⊕</button>`+XL.wb.sheets.map((s,i)=>`<button class="xst ${i===XL.wb.cur?'on':''}" data-si="${i}" data-xh="sheet-${esc(s.name)}" style="${s.color?`border-bottom:4px solid ${s.color};`:''}">${esc(s.name)}</button>`).join('');
  agg();editorPos();
  const nf=$('[data-xh="nf"]');if(nf)nf.value=(ac&&ac.s&&ac.s.nf)||'gen';
  ['bold','italic','wrap','merge','alR','alC','alL'].forEach(k=>{const b=$(`[data-xh="${k}"]`);if(!b)return;const s=(ac&&ac.s)||{};b.classList.toggle('on',k==='bold'?!!s.b:k==='italic'?!!s.i:k==='wrap'?!!s.wrap:k==='merge'?!!mergeAt(...XL.act):k==='alR'?s.al==='r':k==='alC'?s.al==='c':s.al==='l')});
  const vf=$('[data-xh="filter"]');if(vf)vf.classList.toggle('on',!!sh.filter);
  if(XL.bs)renderBS();
}
XL.render=render;
function rect(a){const td=$(`#xgw td[data-a="${a}"]`);return td}
function placeSel(){const box=$('#xselbox'),gw=$('#xgw');if(!box||!XL.sel)return;const g=XL.sel;
  let A=null,B=null;for(let r=g.r1;r<=g.r2&&!A;r++)for(let c=g.c1;c<=g.c2&&!A;c++){const t=rect(AD(c,r));if(t)A=t}
  for(let r=g.r2;r>=g.r1&&!B;r--)for(let c=g.c2;c>=g.c1&&!B;c--){const t=rect(AD(c,r))||(()=>{const m=mergeAt(c,r);return m&&rect(AD(m.c1,m.r1))})();if(t)B=t}
  if(!A||!B){box.style.display='none';return}const gr=($('#xsw')||gw).getBoundingClientRect(),z=(XL.zoom/100)*(window.SIMSCALE||1);const ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect();
  const x1=Math.min(ra.left,rb.left),x2=Math.max(ra.right,rb.right),y1=Math.min(ra.top,rb.top),y2=Math.max(ra.bottom,rb.bottom);
  Object.assign(box.style,{display:XL.chartSel?'none':'block',left:((x1-gr.left)/z)+'px',top:((y1-gr.top)/z)+'px',width:((x2-x1)/z)+'px',height:((y2-y1)/z)+'px'});
  $$('#xgw td.sel').forEach(t=>t.classList.remove('sel'));if(g.c1!==g.c2||g.r1!==g.r2)each(g,(c,r,a)=>{if(AD(c,r)!==AD(...XL.act)){const t=rect(a);if(t)t.classList.add('sel')}});
  const cb=$('#xcopybox');if(XL.clip&&XL.clip.show&&XL.clip.sheet===XL.wb.cur){const g2=XL.clip.g;const A2=rect(AD(g2.c1,g2.r1)),B2=rect(AD(g2.c2,g2.r2));if(A2&&B2){const r1=A2.getBoundingClientRect(),r2=B2.getBoundingClientRect();Object.assign(cb.style,{display:'block',left:((Math.min(r1.left,r2.left)-gr.left)/z)+'px',top:((r1.top-gr.top)/z)+'px',width:((Math.max(r1.right,r2.right)-Math.min(r1.left,r2.left))/z)+'px',height:((r2.bottom-r1.top)/z)+'px'})}}else cb.style.display='none';
  // dropdown arrow for list validation / input message
  const d=dvOf(AD(...XL.act)),db=$('#xdvbtn'),at=rect(AD(...XL.act));db.innerHTML='';if(d&&at&&!XL.chartSel){const r0=at.getBoundingClientRect();if(d.type==='list'&&d.inCell!==false)db.innerHTML=`<button class="dvb" data-xh="dvlist" style="left:${(r0.left-gr.left)/z-18}px;top:${(r0.top-gr.top)/z}px;height:${r0.height/z}px">▾</button>`;
    if(d.prompt&&d.showPrompt!==false)db.innerHTML+=`<div class="dvp" style="left:${(r0.left-gr.left)/z}px;top:${(r0.bottom-gr.top)/z+4}px"><b>${esc(d.pTitle||'')}</b>${esc(d.prompt)}</div>`}}
function agg(){const g=XL.sel;const el=$('#xsagg');if(!el||!g)return;if(g.c1===g.c2&&g.r1===g.r2){el.textContent='';return}let n=0,s=0,k=0;each(g,(c,r,a)=>{const v=val(a);if(v!=null&&v!==''){k++;if(typeof v==='number'){n++;s+=v}}});
  el.innerHTML=k>1?(n?`المتوسط: ${fmtGen(Math.round(s/n*100)/100)}&nbsp;&nbsp; `:'')+`العدد: ${k}`+(n?`&nbsp;&nbsp; المجموع: ${fmtGen(Math.round(s*100)/100)}`:''):''}
XL.agg=()=>{const g=XL.sel;let n=0,s=0,k=0;each(g,(c,r,a)=>{const v=val(a);if(v!=null&&v!==''){k++;if(typeof v==='number'){n++;s+=v}}});return{sum:s,avg:n?s/n:0,count:k,n}};

/* ---------- selection & editing ---------- */
function setSel(g,act){XL.sel={...g};XL.act=act||[g.c1,g.r1];XL.chartSel=null;XL.pointSel=null;const m=mergeAt(...XL.act);if(m&&g.c1===g.c2&&g.r1===g.r2)XL.sel={...m};
  if(XL.tab==='chart')XL.tab='home';render();SIM.emit('change')}
XL.select=(s)=>{const g=RG(s);if(g){setSel(g);if(XL.painter)applyPainter()}};
function selCells(){const out=[];each(XL.sel,(c,r,a)=>out.push(a));return out}
function setVal(a,raw){const c=C(a);delete c.f;delete c.v;if(raw==null||raw===''){if(!c.s)delete SH().cells[a];return}
  if(typeof raw==='number'){c.v=raw;return}const s=String(raw);
  if(s[0]==='='&&s.length>1&&!(c.s&&c.s.nf==='text')){c.f=keepStrings(s);return}
  if(c.s&&c.s.nf==='text'){c.v=s;return}
  const p=s.replace(/,/g,'');if(/^-?\d+(\.\d+)?%$/.test(p)){c.v=+p.slice(0,-1)/100;c.s={...(c.s||{}),nf:'pct'};return}
  if(/^-?\d+(\.\d+)?$/.test(p)&&!/^0\d/.test(s)){c.v=+p;return}
  const dm=/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/.exec(s);if(dm){c.v=Math.round(Date.UTC(+dm[1],+dm[2]-1,+dm[3])/864e5)+25569;c.s={...(c.s||{}),nf:'date'};return}
  c.v=s}
function keepStrings(s){let out='',q=false;for(const ch of s){if(ch==='"')q=!q;out+=q||ch==='"'?ch:ch.toUpperCase()}return out}
XL.setVal=(a,raw)=>mut(()=>setVal(a,raw));
function commit(raw,move){const a=AD(...XL.act);const d=dvOf(a);let parsed=raw;
  if(d){const tmp={};const save=SH().cells[a];SH().cells[a]=tmp;setVal(a,raw);const nv=SH().cells[a]&&SH().cells[a].v;SH().cells[a]=save;
    if(!dvOk(d,nv)&&!(raw===''&&d.blank!==false)&&d.showErr!==false){act('dvError');showDvError(d,()=>{mut(()=>{setVal(a,parsed)});act('edit:'+a);if(move)moveAct(...move)});return false}}
  mut(()=>{setVal(a,parsed)});act('edit:'+a);if(move)moveAct(...move);return true}
function showDvError(d,accept){const st=d.style||'stop';const msg=esc(d.err||'هذه القيمة لا تطابق قيود التحقق من صحة البيانات المعرّفة لهذه الخلية.');const ic=st==='stop'?'⛔':st==='warn'?'⚠️':'ℹ️';
  const btns=st==='stop'?[{label:'إعادة المحاولة',pri:1,act:()=>{startEdit('')}},{label:'إلغاء',act:()=>{XL.edit=null;render()}}]:st==='warn'?[{label:'نعم',pri:1,act:accept},{label:'لا',act:()=>{startEdit('')}},{label:'إلغاء',act:()=>{XL.edit=null;render()}}]:[{label:'موافق',pri:1,act:accept},{label:'إلغاء',act:()=>{XL.edit=null;render()}}];
  dialog({title:d.eTitle||'Microsoft Excel',w:400,body:`<div class="xerr"><span>${ic}</span><div>${msg}${st==='warn'?'<br>هل تريد المتابعة؟':''}</div></div>`,buttons:btns})}
function moveAct(dc,dr){let [c,r]=XL.act;c=Math.min(COLS,Math.max(1,c+dc));r=Math.max(1,r+dr);let guard=0;while((!colWpx(c)||!rowHpx(r))&&guard++<50){if(dc)c=Math.min(COLS,Math.max(1,c+Math.sign(dc)));if(dr)r=Math.max(1,r+Math.sign(dr));if(!dc&&!dr)break}setSel({c1:c,r1:r,c2:c,r2:r})}
function startEdit(init){const a=AD(...XL.act);const c=cell(a);const raw=()=>{if(!c)return '';if(c.f)return c.f;if(c.v==null)return '';if(typeof c.v==='number'&&c.s&&c.s.nf==='date')return serialToDate(c.v);if(typeof c.v==='number'&&c.s&&c.s.nf==='pct')return (Math.round(c.v*1e6)/1e4)+'%';return c.v};XL.edit={a,val:init!=null?init:raw()};
  let ed=$('#xedit');if(!ed){ed=document.createElement('input');ed.id='xedit';ed.autocomplete='off';ed.dir='auto';($('#xsw')||$('#xgw')).appendChild(ed)}
  ed.value=XL.edit.val;editorPos();ed.style.display='block';ed.focus();const n=ed.value.length;try{ed.setSelectionRange(n,n)}catch(e){}$('#xfin').value=ed.value;$('#xsmsg').textContent='تحرير'}
XL.startEdit=startEdit;
function editorPos(){const ed=$('#xedit');if(!ed)return;if(!XL.edit){ed.style.display='none';return}const t=rect(XL.edit.a);const gw=$('#xgw');if(!t)return;const gr=($('#xsw')||gw).getBoundingClientRect(),r=t.getBoundingClientRect(),z=(XL.zoom/100)*(window.SIMSCALE||1);
  Object.assign(ed.style,{display:'block',left:((r.left-gr.left)/z)+'px',top:((r.top-gr.top)/z)+'px',width:Math.max(r.width/z,90)+'px',height:(r.height/z)+'px'})}
function endEdit(ok,move){const ed=$('#xedit');if(!XL.edit)return;const v=ed?ed.value:XL.edit.val;XL.edit=null;if(ed)ed.style.display='none';$('#xsmsg').textContent='جاهز';if(ok){if(commit(v,move)===false)return}else render()}
XL.typeIn=(a,text)=>{const p=PA(a);setSel({c1:p[0],r1:p[1],c2:p[0],r2:p[1]});commit(String(text),null)};

/* ---------- operations ---------- */
const OP={};XL.op=OP;
const styleSel=f=>mut(()=>selCells().forEach(a=>{const c=C(a);c.s=c.s||{};f(c.s,a)}));
OP.bold=()=>{const on=!((cell(AD(...XL.act))||{}).s||{}).b;styleSel(s=>{s.b=on?1:0});act('bold')};
OP.italic=()=>{const on=!((cell(AD(...XL.act))||{}).s||{}).i;styleSel(s=>{s.i=on?1:0});act('italic')};
OP.fill=c=>{styleSel(s=>{if(c==='none')delete s.fill;else s.fill=c});act('fill:'+c)};
OP.fcolor=c=>{styleSel(s=>{s.col=c});act('fcolor:'+c)};
OP.fsize=n=>{styleSel(s=>{s.fs=+n+3});act('fsize:'+n)};
OP.align=k=>{styleSel(s=>{s.al=k});act('align:'+k)};
OP.rot=d=>{styleSel(s=>{if(d)s.rot=d;else delete s.rot});act('rot:'+d)};
OP.wrap=()=>{const on=!((cell(AD(...XL.act))||{}).s||{}).wrap;styleSel(s=>{s.wrap=on?1:0});act('wrap')};
OP.nf=k=>{styleSel((s,a)=>{s.nf=k;delete s.dec;if(k==='text'){const c=cell(a);if(c&&typeof c.v==='number')c.v=String(c.v)}});act('nf:'+k)};
OP.dec=d=>{styleSel((s,a)=>{const v=val(a);const cur=s.dec!=null?s.dec:(typeof v==='number'?((String(fmtGen(v)).split('.')[1]||'').length):0);s.dec=Math.max(0,cur+d);if(!s.nf||s.nf==='gen')s.nf='num'});act('dec:'+d)};
OP.borders=k=>{const g=XL.sel;mut(()=>each(g,(c,r,a)=>{const ce=C(a);ce.s=ce.s||{};if(k==='none'){delete ce.s.brd;delete ce.s.brdS;return}
  if(k==='all'){ce.s.brd=1;ce.s.brdS='trbl';return}const sides=(r===g.r1?'t':'')+(r===g.r2?'b':'')+(c===g.c1?'r':'')+(c===g.c2?'l':'');if(k==='bottom'){if(r===g.r2){ce.s.brd=ce.s.brd||1;ce.s.brdS=(ce.s.brdS||'')+'b'}return}
  if(sides){ce.s.brd=k==='thick'?'thick':(ce.s.brd||1);ce.s.brdS=[...new Set(((ce.s.brdS||'')+sides).split(''))].join('')}}));act('borders:'+k)};
OP.merge=()=>{const g=XL.sel;const sh=SH();const ex=sh.merges.findIndex(m=>{const x=RG(m);return x.c1===g.c1&&x.r1===g.r1&&x.c2===g.c2&&x.r2===g.r2});
  mut(()=>{if(ex>=0){sh.merges.splice(ex,1);return}if(g.c1===g.c2&&g.r1===g.r2)return;sh.merges=sh.merges.filter(m=>{const x=RG(m);return !(x.c1<=g.c2&&x.c2>=g.c1&&x.r1<=g.r2&&x.r2>=g.r1)});sh.merges.push(RS(g));const a0=AD(g.c1,g.r1);each(g,(c,r,a)=>{if(a!==a0&&sh.cells[a]){delete sh.cells[a].v;delete sh.cells[a].f}});C(a0).s={...(C(a0).s||{}),al:'c'}});act('merge')};
OP.copy=(cut)=>{const g={...XL.sel};const data={};each(g,(c,r,a)=>{if(SH().cells[a])data[(r-g.r1)+','+(c-g.c1)]=JSON.parse(JSON.stringify(SH().cells[a]))});XL.clip={g,data,cut:!!cut,sheet:XL.wb.cur,show:true};placeSel();act(cut?'cut':'copy')};
OP.paste=(mode)=>{const cl=XL.clip;if(!cl){simToast('لا يوجد شيء في الحافظة');return}const [c0,r0]=XL.act;const h=cl.g.r2-cl.g.r1+1,w=cl.g.c2-cl.g.c1+1;const src=XL.wb.sheets[cl.sheet];
  mut(()=>{const out=[];for(let i=0;i<h;i++)for(let j=0;j<w;j++){const d=cl.data[i+','+j];const [ti,tj]=mode==='transpose'?[j,i]:[i,j];const a=AD(c0+tj,r0+ti);let n=null;
      if(d){n=JSON.parse(JSON.stringify(d));if(d.f){if(mode==='values'){n.v=val(AD(cl.g.c1+j,cl.g.r1+i),src);delete n.f}else if(!cl.cut)n.f=shiftF(d.f,(r0+ti)-(cl.g.r1+i),(c0+tj)-(cl.g.c1+j))}if(mode==='values'&&cl.data)delete n.s}out.push([a,n])}
    if(cl.cut)each(cl.g,(c,r,a)=>{delete src.cells[a]});out.forEach(([a,n])=>{if(n)SH().cells[a]=n;else delete SH().cells[a]});
    XL.sel=mode==='transpose'?{c1:c0,r1:r0,c2:c0+h-1,r2:r0+w-1}:{c1:c0,r1:r0,c2:c0+w-1,r2:r0+h-1};if(cl.cut)XL.clip=null});act('paste:'+(mode||'normal'))};
OP.painter=()=>{const a=AD(...XL.act);XL.painter={s:JSON.parse(JSON.stringify((cell(a)||{}).s||{}))};$('#xwin').classList.add('painting');act('painter')};
function applyPainter(){if(!XL.painter)return;const p=XL.painter;XL.painter=null;$('#xwin').classList.remove('painting');styleSel(s=>{Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,JSON.parse(JSON.stringify(p.s)))});act('painted')}
OP.clear=k=>{mut(()=>selCells().forEach(a=>{const c=SH().cells[a];if(!c)return;if(k==='fmt'){delete c.s}else if(k==='val'){delete c.v;delete c.f}else delete SH().cells[a]}));act('clear:'+k)};
OP.autosum=fn=>{const g=XL.sel;let tgt,rng;const [c,r]=XL.act;
  if(g.r2>g.r1&&g.c1===g.c2){tgt=AD(c,g.r2+1);rng=RS(g)}else if(g.c2>g.c1&&g.r1===g.r2){tgt=AD(g.c1-1>0&&false?0:g.c2+1,r);rng=RS(g)}
  else{let r1=r-1;while(r1>=1&&typeof val(AD(c,r1))==='number')r1--;if(r1<r-1){rng=AD(c,r1+1)+':'+AD(c,r-1)}else{let c1=c-1;while(c1>=1&&typeof val(AD(c1,r))==='number')c1--;rng=c1<c-1?AD(c1+1,r)+':'+AD(c-1,r):''}tgt=AD(c,r)}
  const p=PA(tgt);setSel({c1:p[0],r1:p[1],c2:p[0],r2:p[1]});startEdit(`=${fn}(${rng})`);act('autosum:'+fn)};
OP.insFn=fn=>{const tpl={IF:'=IF(',SUMIF:'=SUMIF(',COUNTIF:'=COUNTIF(',AVERAGEIF:'=AVERAGEIF(',ROUND:'=ROUND('}[fn]||`=${fn}(`;startEdit(tpl);act('fn:'+fn)};
// rows / cols
function shiftAll(kind,at,n){const sh=SH();const out={};const mv=(a)=>{let [c,r]=PA(a);if(kind==='row'&&r>=at)r+=n;if(kind==='col'&&c>=at)c+=n;return(c<1||r<1)?null:AD(c,r)};
  Object.entries(sh.cells).forEach(([a,v])=>{const [c,r]=PA(a);if(n<0&&((kind==='row'&&r>=at&&r<at-n)||(kind==='col'&&c>=at&&c<at-n)))return;const na=mv(a);if(!na)return;
    if(v.f)v.f=v.f.replace(/("[^"]*")|([A-Z])(\d+)/g,(m,q,cc,rr)=>{if(q)return q;let C2=CN(cc),R2=+rr;if(kind==='row'&&R2>=at)R2+=n;if(kind==='col'&&C2>=at)C2+=n;return AD(Math.max(1,C2),Math.max(1,R2))});out[na]=v});sh.cells=out;
  const sm=o=>{const x={};Object.entries(o).forEach(([k,v])=>{k=+k;if(n<0&&k>=at&&k<at-n)return;x[k>=at?k+n:k]=v});return x};
  if(kind==='row'){sh.rowH=sm(sh.rowH);sh.hidR=sm(sh.hidR)}else{sh.colW=sm(sh.colW);sh.hidC=sm(sh.hidC)}
  const fixR=s=>{const g=RG(s);if(!g)return s;if(kind==='row'){if(g.r1>=at)g.r1+=n;if(g.r2>=at)g.r2+=n}else{if(g.c1>=at)g.c1+=n;if(g.c2>=at)g.c2+=n}g.r1=Math.max(1,g.r1);g.c1=Math.max(1,g.c1);return g.r2<g.r1||g.c2<g.c1?null:RS(g)};
  sh.merges=sh.merges.map(fixR).filter(Boolean);sh.cf.forEach(x=>x.rng=fixR(x.rng)||x.rng);sh.dv.forEach(x=>x.rng=fixR(x.rng)||x.rng);if(sh.filter)sh.filter.rng=fixR(sh.filter.rng)||sh.filter.rng;sh.charts.forEach(ch=>ch.rng=fixR(ch.rng)||ch.rng)}
OP.insRow=()=>{const g=XL.sel;mut(()=>shiftAll('row',g.r1,g.r2-g.r1+1));act('insRow:'+g.r1)};
OP.insCol=()=>{const g=XL.sel;mut(()=>shiftAll('col',g.c1,g.c2-g.c1+1));act('insCol:'+L(g.c1))};
OP.delRow=()=>{const g=XL.sel;mut(()=>shiftAll('row',g.r1,-(g.r2-g.r1+1)));act('delRow:'+g.r1)};
OP.delCol=()=>{const g=XL.sel;mut(()=>shiftAll('col',g.c1,-(g.c2-g.c1+1)));act('delCol:'+L(g.c1))};
OP.hideR=()=>{const g=XL.sel;mut(()=>{for(let r=g.r1;r<=g.r2;r++)SH().hidR[r]=1});act('hideR')};
OP.hideC=()=>{const g=XL.sel;mut(()=>{for(let c=g.c1;c<=g.c2;c++)SH().hidC[c]=1});act('hideC:'+L(g.c1))};
OP.showR=()=>{const g=XL.sel;mut(()=>{for(let r=Math.max(1,g.r1-1);r<=g.r2+1;r++)delete SH().hidR[r]});act('showR')};
OP.showC=()=>{const g=XL.sel;mut(()=>{for(let c=Math.max(1,g.c1-1);c<=g.c2+1;c++)delete SH().hidC[c]});act('showC')};
OP.colW=w=>{const g=XL.sel;mut(()=>{for(let c=g.c1;c<=g.c2;c++)SH().colW[c]=Math.round(+w*7.5+5)});act('colW:'+w)};
OP.rowH=h=>{const g=XL.sel;mut(()=>{for(let r=g.r1;r<=g.r2;r++)SH().rowH[r]=Math.round(+h*1.33)});act('rowH:'+h)};
function autoW(c){let mx=30;for(const [a,ce] of Object.entries(SH().cells)){const p=PA(a);if(p[0]!==c||mergeAt(...p))continue;const t=show(val(a),ce.s||{});mx=Math.max(mx,String(t).length*7.6+(ce.s&&ce.s.b?10:8))}return Math.min(400,Math.round(mx))}
OP.colAuto=(c)=>{const g=c?{c1:c,c2:c}:XL.sel;mut(()=>{for(let k=g.c1;k<=g.c2;k++)SH().colW[k]=autoW(k)});act('colAuto')};
OP.rowAuto=()=>{const g=XL.sel;mut(()=>{for(let r=g.r1;r<=g.r2;r++)delete SH().rowH[r]});act('rowAuto')};
// sheets
OP.addSheet=()=>{mut(()=>{let n=XL.wb.sheets.length+1;while(XL.wb.sheets.some(s=>s.name==='ورقة'+n))n++;XL.wb.sheets.splice(XL.wb.cur+1,0,newSheet('ورقة'+n));XL.wb.cur++;XL.sel={c1:1,r1:1,c2:1,r2:1};XL.act=[1,1]});act('addSheet')};
OP.delSheet=i=>{if(XL.wb.sheets.length<2){simToast('يجب أن يحتوي المصنف على ورقة واحدة على الأقل');return}const k=i??XL.wb.cur;const nm=XL.wb.sheets[k].name;mut(()=>{XL.wb.sheets.splice(k,1);XL.wb.cur=Math.max(0,Math.min(XL.wb.cur,XL.wb.sheets.length-1))});act('delSheet:'+nm)};
OP.renameSheet=(i,name)=>{const k=i??XL.wb.cur;if(!name||XL.wb.sheets.some((s,j)=>j!==k&&s.name===name)){simToast('الاسم غير صالح أو مستخدم');return}mut(()=>{XL.wb.sheets[k].name=name});act('rename:'+name)};
OP.tabColor=(c,i)=>{const k=i??XL.wb.cur;mut(()=>{XL.wb.sheets[k].color=c});act('tabColor:'+c)};
OP.copySheet=(i,to)=>{const k=i??XL.wb.cur;mut(()=>{const s=JSON.parse(JSON.stringify(XL.wb.sheets[k]));let base=s.name.replace(/ \(\d+\)$/,''),n=2;while(XL.wb.sheets.some(x=>x.name===`${base} (${n})`))n++;s.name=`${base} (${n})`;XL.wb.sheets.splice(to??k+1,0,s);XL.wb.cur=to??k+1});act('copySheet')};
OP.moveSheet=(i,to)=>{mut(()=>{const [s]=XL.wb.sheets.splice(i,1);XL.wb.sheets.splice(to,0,s);XL.wb.cur=to});act('moveSheet')};
OP.goSheet=i=>{XL.wb.cur=i;XL.sel={c1:1,r1:1,c2:1,r2:1};XL.act=[1,1];XL.chartSel=null;render();act('goSheet:'+XL.wb.sheets[i].name);SIM.emit('change')};
// cond fmt / validation
OP.cfAdd=rule=>{mut(()=>SH().cf.push({rng:RS(XL.sel),...rule}));act('cf:'+rule.type)};
OP.cfClear=()=>{const g=XL.sel;mut(()=>{SH().cf=SH().cf.filter(x=>{const r=RG(x.rng);return !(r.c1<=g.c2&&r.c2>=g.c1&&r.r1<=g.r2&&r.r2>=g.r1)})});act('cfClear')};
OP.dvSet=d=>{const g=RS(XL.sel);mut(()=>{SH().dv=SH().dv.filter(x=>x.rng!==g);if(d)SH().dv.push({rng:g,...d})});act('dv:'+(d?d.type:'none'))};
OP.circle=on=>{mut(()=>{SH().circles=on});act(on?'circle':'uncircle')};
// sort / filter
function region(){const sh=SH();const [c,r]=XL.act;const g=XL.sel;if(g.r2>g.r1||g.c2>g.c1)return{...g,hdr:hasHeader(g)};
  const filled=(c,r)=>{const x=sh.cells[AD(c,r)];return x&&(x.v!=null||x.f)};if(!filled(c,r))return null;
  let c1=c,c2=c,r1=r,r2=r,ch=true;while(ch){ch=false;if(r1>1&&rowFilled(r1-1,c1,c2)){r1--;ch=true}if(rowFilled(r2+1,c1,c2)){r2++;ch=true}if(c1>1&&colFilled(c1-1,r1,r2)){c1--;ch=true}if(c2<COLS&&colFilled(c2+1,r1,r2)){c2++;ch=true}}
  function rowFilled(rr,a,b){for(let k=a;k<=b;k++)if(filled(k,rr))return true;return false}function colFilled(cc,a,b){for(let k=a;k<=b;k++)if(filled(cc,k))return true;return false}
  const out={c1,r1,c2,r2};out.hdr=hasHeader(out);return out}
function hasHeader(g){for(let c=g.c1;c<=g.c2;c++){const v=val(AD(c,g.r1)),w=val(AD(c,g.r1+1));if(typeof v==='string'&&typeof w==='number')return true}const s=(cell(AD(g.c1,g.r1))||{}).s;return !!(s&&(s.b||s.fill))}
function sortBy(levels){const g=region();if(!g){simToast('حدّد خلية داخل الجدول أولًا');return false}const r1=g.hdr?g.r1+1:g.r1;const sh=SH();
  const rows=[];for(let r=r1;r<=g.r2;r++){const row={};for(let c=g.c1;c<=g.c2;c++){const a=AD(c,r);if(sh.cells[a])row[c]=sh.cells[a]}rows.push({row,r0:r,key:levels.map(l=>val(AD(l.c,r)))})}
  rows.sort((x,y)=>{for(let i=0;i<levels.length;i++){let a=x.key[i],b=y.key[i];const d=levels[i].desc?-1:1;if(a==null&&b==null)continue;if(a==null)return 1;if(b==null)return -1;if(typeof a==='number'&&typeof b==='number'){if(a!==b)return (a-b)*d}else{const k=String(a).localeCompare(String(b),'ar');if(k)return k*d}}return 0});
  mut(()=>{rows.forEach((o,i)=>{const r=r1+i;for(let c=g.c1;c<=g.c2;c++){const a=AD(c,r);if(o.row[c]){const n=o.row[c];if(n.f&&r!==o.r0)n.f=shiftF(n.f,r-o.r0,0);sh.cells[a]=n}else delete sh.cells[a]}})});return true}
OP.sort=(desc,col)=>{const c=col||XL.act[0];if(sortBy([{c,desc}]))act('sort:'+L(c)+(desc?':desc':':asc'))};
OP.sortLevels=lv=>{if(sortBy(lv))act('sortCustom:'+lv.map(l=>L(l.c)+(l.desc?'-':'+')).join(','))};
OP.filter=()=>{const sh=SH();if(sh.filter){mut(()=>{sh.filter=null;sh.fHid={}});act('filterOff');return}const g=region();if(!g){simToast('حدّد خلية داخل الجدول أولًا');return}mut(()=>{sh.filter={rng:RS({c1:g.c1,r1:g.r1,c2:g.c2,r2:g.r2}),crit:{}};sh.fHid={}});act('filterOn')};
function applyFilter(){const sh=SH();sh.fHid={};if(!sh.filter)return;const g=RG(sh.filter.rng);for(let r=g.r1+1;r<=g.r2;r++){let ok=true;Object.entries(sh.filter.crit||{}).forEach(([c,cr])=>{const v=val(AD(+c,r));
  if(cr.vals&&!cr.vals.map(String).includes(String(v??'')))ok=false;if(cr.op){if(cr.op==='top'){const all=[];for(let k=g.r1+1;k<=g.r2;k++){const x=val(AD(+c,k));if(typeof x==='number')all.push(x)}all.sort((a,b)=>b-a);if(!(typeof v==='number'&&v>=all[Math.min(all.length,cr.n)-1]))ok=false}else if(!crit(cr.op+cr.val)(v))ok=false}});if(!ok)sh.fHid[r]=1}}
OP.setCrit=(c,cr)=>{mut(()=>{const sh=SH();sh.filter.crit=sh.filter.crit||{};if(cr)sh.filter.crit[c]=cr;else delete sh.filter.crit[c];applyFilter()});act('crit:'+L(c)+':'+JSON.stringify(cr||null))};
OP.clearFilter=()=>{const sh=SH();if(!sh.filter)return;mut(()=>{sh.filter.crit={};sh.fHid={}});act('filterClear')};
// fill handle
const SERIES=[DAYS,MONTHS];
function fillTo(tg){const g=XL.sel;mut(()=>{const down=tg.r2>g.r2,up=tg.r1<g.r1,right=tg.c2>g.c2,left=tg.c1<g.c1;
  if(down||up){for(let c=g.c1;c<=g.c2;c++){const src=[];for(let r=g.r1;r<=g.r2;r++)src.push(SH().cells[AD(c,r)]);const vals=src.map(x=>x&&!x.f?x.v:null);const step=vals.length>1&&vals.every(v=>typeof v==='number')?vals[1]-vals[0]:(vals.length===1&&false?1:null);
      const rr=down?[g.r2+1,tg.r2]:[tg.r1,g.r1-1];for(let r=rr[0];r<=rr[1];r++){const k=down?r-g.r1:(g.r2-r);const i=((down?(r-g.r1):(r-g.r1))%src.length+src.length)%src.length;const s=src[i];const a=AD(c,r);
        if(!s){delete SH().cells[a];continue}const n=JSON.parse(JSON.stringify(s));if(s.f)n.f=shiftF(s.f,r-(g.r1+i),0);else if(step!=null&&typeof s.v==='number')n.v=vals[0]+step*(r-g.r1);else if(typeof s.v==='string'){const ser=SERIES.find(L2=>L2.includes(s.v));if(ser&&src.length===1)n.v=ser[(ser.indexOf(s.v)+(r-g.r1))%ser.length]}SH().cells[a]=n}}}
  else if(right||left){for(let r=g.r1;r<=g.r2;r++){const src=[];for(let c=g.c1;c<=g.c2;c++)src.push(SH().cells[AD(c,r)]);const vals=src.map(x=>x&&!x.f?x.v:null);const step=vals.length>1&&vals.every(v=>typeof v==='number')?vals[1]-vals[0]:null;
      const cr=right?[g.c2+1,tg.c2]:[tg.c1,g.c1-1];for(let c=cr[0];c<=cr[1];c++){const i=(((c-g.c1)%src.length)+src.length)%src.length;const s=src[i];const a=AD(c,r);if(!s){delete SH().cells[a];continue}const n=JSON.parse(JSON.stringify(s));if(s.f)n.f=shiftF(s.f,0,c-(g.c1+i));else if(step!=null)n.v=vals[0]+step*(c-g.c1);else if(typeof s.v==='string'){const ser=SERIES.find(L2=>L2.includes(s.v));if(ser&&src.length===1)n.v=ser[(ser.indexOf(s.v)+(c-g.c1))%ser.length]}SH().cells[a]=n}}}
  XL.sel={...tg}});act('fill:'+RS(tg))}
XL.fillTo=s=>fillTo(RG(s));
function moveRange(to,copy){const g=XL.sel;const w=g.c2-g.c1,h=g.r2-g.r1;const tg={c1:to[0],r1:to[1],c2:to[0]+w,r2:to[1]+h};if(tg.c2>COLS)return;
  mut(()=>{const data={};each(g,(c,r,a)=>{if(SH().cells[a])data[(r-g.r1)+','+(c-g.c1)]=JSON.parse(JSON.stringify(SH().cells[a]))});if(!copy)each(g,(c,r,a)=>delete SH().cells[a]);
    Object.entries(data).forEach(([k,v])=>{const [i,j]=k.split(',').map(Number);SH().cells[AD(tg.c1+j,tg.r1+i)]=v});XL.sel=tg;XL.act=[tg.c1,tg.r1]});act((copy?'dragCopy:':'dragMove:')+RS(tg))}
XL.moveRange=(s,copy)=>{const p=PA(s);moveRange(p,copy)};

/* ---------- charts ---------- */
const CHC=[['#4472c4','#ed7d31','#a5a5a5','#ffc000','#5b9bd5','#70ad47'],['#1f3864','#2f5597','#4472c4','#8faadc','#b4c7e7','#dae3f3'],['#375623','#548235','#70ad47','#a9d18e','#c5e0b4','#e2f0d9']];
OP.chart=type=>{const g=XL.sel.c1===XL.sel.c2&&XL.sel.r1===XL.sel.r2?region():XL.sel;if(!g){simToast('حدّد البيانات مع العناوين أولًا');return}
  const id='ch'+Date.now().toString(36);mut(()=>{const n=SH().charts.length;SH().charts.push({id,type,rng:RS(g),title:'عنوان المخطط',showTitle:true,labels:false,pct:false,legend:true,axes:false,trend:false,swap:false,style:0,colors:0,x:(g.c2+1)*74+10,y:(g.r1-1)*22+10+n*30,w:420,h:260,explode:-1});XL.chartSel=id;XL.tab='chart'});act('chart:'+type)};
const CH=()=>XL.chartSel&&SH().charts.find(c=>c.id===XL.chartSel);
OP.chSet=(k,v)=>{const ch=CH();if(!ch)return;mut(()=>{ch[k]=v===undefined?!ch[k]:v});act('ch:'+k+':'+(v===undefined?ch[k]:v))};
OP.chTitle=t=>{const ch=CH();if(!ch)return;mut(()=>{ch.title=t;ch.showTitle=true});act('chTitle:'+t)};
OP.chAxes=(x,y)=>{const ch=CH();if(!ch)return;mut(()=>{ch.axes=true;ch.ax=x;ch.ay=y});act('chAxes')};
OP.chMove=name=>{const ch=CH();if(!ch)return;mut(()=>{const i=SH().charts.indexOf(ch);const src=SH();src.charts.splice(i,1);const s=newSheet(name||'مخطط1');s.chartSheet=true;ch.x=20;ch.y=20;ch.w=560;ch.h=340;ch.src=src.name;s.charts.push(ch);XL.wb.sheets.splice(XL.wb.cur,0,s);XL.chartSel=ch.id});act('chMove:'+(name||'مخطط1'))};
function chData(ch){let sh=SH();if(ch.src){sh=XL.wb.sheets.find(s=>s.name===ch.src)||sh}const g=RG(ch.rng);const V=(c,r)=>val(AD(c,r),sh);
  let cats=[],series=[];for(let r=g.r1+1;r<=g.r2;r++)cats.push(String(fmtGen(V(g.c1,r))));for(let c=g.c1+1;c<=g.c2;c++){const s={name:String(fmtGen(V(c,g.r1))),v:[]};for(let r=g.r1+1;r<=g.r2;r++)s.v.push(num(V(c,r))||0);series.push(s)}
  if(ch.swap&&ch.type!=='pie'){const nc=series.map(s=>s.name);series=cats.map((cn,i)=>({name:cn,v:series.map(s=>s.v[i])}));cats=nc}return{cats,series}}
function chartSVG(ch){const {cats,series}=chData(ch);const W=ch.w,H=ch.h;const pal=CHC[ch.colors||0];const top=ch.showTitle?34:12,bot=(ch.legend?26:8)+(ch.axes?18:0)+18,lft=ch.axes?52:38,rgt=14;
  let s=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Segoe UI,Tahoma,sans-serif">`;s+=`<rect width="${W}" height="${H}" fill="${ch.style===1?'#f2f2f2':ch.style===2?'#1f2d3d':'#fff'}"/>`;const ink=ch.style===2?'#eee':'#404040';
  if(ch.showTitle)s+=`<text x="${W/2}" y="22" text-anchor="middle" font-size="15" fill="${ink}" data-xh="ch-title">${esc(ch.title)}</text>`;
  if(ch.type==='pie'){const ser=series[0]||{v:[]};const tot=ser.v.reduce((a,b)=>a+b,0)||1;const cx=W/2,cy=top+(H-top-bot)/2+6,R=Math.min(W/2-30,(H-top-bot)/2);let a0=-Math.PI/2;
    ser.v.forEach((v,i)=>{const a1=a0+v/tot*2*Math.PI;const mid=(a0+a1)/2;const ex=ch.explode===i?14:0;const ox=Math.cos(mid)*ex,oy=Math.sin(mid)*ex;const big=a1-a0>Math.PI?1:0;
      s+=`<path data-pt="${i}" d="M${cx+ox} ${cy+oy}L${cx+ox+R*Math.cos(a0)} ${cy+oy+R*Math.sin(a0)}A${R} ${R} 0 ${big} 1 ${cx+ox+R*Math.cos(a1)} ${cy+oy+R*Math.sin(a1)}Z" fill="${pal[i%pal.length]}" stroke="#fff" stroke-width="1.5" class="${XL.pointSel===i?'ptsel':''}"/>`;
      if(ch.labels||ch.pct){const lx=cx+ox+R*.62*Math.cos(mid),ly=cy+oy+R*.62*Math.sin(mid);s+=`<text x="${lx}" y="${ly+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${ch.pct?Math.round(v/tot*100)+'%':v}</text>`}a0=a1});
    if(ch.legend)s+=`<g font-size="11" fill="${ink}">${cats.map((c,i)=>`<rect x="${W-14-(i+1)*Math.min(90,(W-20)/cats.length)}" y="${H-18}" width="9" height="9" fill="${pal[i%pal.length]}"/><text x="${W-14-(i+1)*Math.min(90,(W-20)/cats.length)+12}" y="${H-10}">${esc(c)}</text>`).join('')}</g>`;return s+'</svg>'}
  const all=series.flatMap(x=>x.v);const mx=Math.max(1,...all)*1.12;const pw=W-lft-rgt,ph=H-top-bot;const Y=v=>top+ph-v/mx*ph;
  for(let k=0;k<=4;k++){const v=mx/4*k,y=Y(v);s+=`<line x1="${lft}" x2="${W-rgt}" y1="${y}" y2="${y}" stroke="${ch.style===2?'#3c4b5c':'#e5e5e5'}"/><text x="${lft-6}" y="${y+4}" text-anchor="end" font-size="10" fill="${ink}">${Math.round(v)}</text>`}
  const n=cats.length,bw=pw/n;cats.forEach((c,i)=>{s+=`<text x="${lft+bw*i+bw/2}" y="${top+ph+14}" text-anchor="middle" font-size="10.5" fill="${ink}">${esc(c)}</text>`});
  if(ch.type==='col'){const k=series.length,gw=bw*.72,w1=gw/k;series.forEach((se,j)=>se.v.forEach((v,i)=>{const x=lft+bw*i+(bw-gw)/2+w1*j;s+=`<rect x="${x}" y="${Y(v)}" width="${w1-2}" height="${top+ph-Y(v)}" fill="${pal[j%pal.length]}"/>`;if(ch.labels)s+=`<text x="${x+w1/2-1}" y="${Y(v)-4}" text-anchor="middle" font-size="10" fill="${ink}">${v}</text>`}))}
  if(ch.type==='line'){series.forEach((se,j)=>{const pts=se.v.map((v,i)=>[lft+bw*i+bw/2,Y(v)]);s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${pal[j%pal.length]}" stroke-width="2.5"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${pal[j%pal.length]}"/>`).join('');
    if(ch.labels)s+=se.v.map((v,i)=>`<text x="${pts[i][0]}" y="${pts[i][1]-8}" text-anchor="middle" font-size="10" fill="${ink}">${v}</text>`).join('');
    if(ch.trend&&se.v.length>1){const m=se.v.length,xs=se.v.map((_,i)=>i),mxx=(m-1)/2,my=se.v.reduce((a,b)=>a+b,0)/m;let sl=0,d=0;xs.forEach(i=>{sl+=(i-mxx)*(se.v[i]-my);d+=(i-mxx)**2});sl/=d;const b=my-sl*mxx;s+=`<line data-xh="ch-trend" x1="${pts[0][0]}" y1="${Y(b)}" x2="${pts[m-1][0]}" y2="${Y(b+sl*(m-1))}" stroke="${pal[j%pal.length]}" stroke-dasharray="5 4" stroke-width="1.6"/>`}})}
  if(ch.axes)s+=`<text x="${lft+pw/2}" y="${H-(ch.legend?28:6)}" text-anchor="middle" font-size="11" fill="${ink}">${esc(ch.ax||'عنوان المحور')}</text><text transform="translate(14 ${top+ph/2}) rotate(-90)" text-anchor="middle" font-size="11" fill="${ink}">${esc(ch.ay||'عنوان المحور')}</text>`;
  if(ch.legend)s+=`<g font-size="11" fill="${ink}">${series.map((se,j)=>`<rect x="${W/2+ (series.length/2-j-1)*100+ 40}" y="${H-17}" width="9" height="9" fill="${pal[j%pal.length]}"/><text x="${W/2+(series.length/2-j-1)*100+53}" y="${H-9}">${esc(se.name)}</text>`).join('')}</g>`;
  return s+'</svg>'}
function renderCharts(){const box=$('#xcharts');if(!box)return;box.innerHTML=SH().charts.map(ch=>`<div class="xch ${XL.chartSel===ch.id?'on':''}" data-ch="${ch.id}" data-xh="chart-${ch.type}" style="left:${ch.x}px;top:${ch.y}px;width:${ch.w}px;height:${ch.h}px">${chartSVG(ch)}${XL.chartSel===ch.id?`<button class="chplus" data-xh="chplus" title="عناصر المخطط">+</button><i class="chr" data-chr="se"></i><i class="chr nw" data-chr="nw"></i>`:''}</div>`).join('')}
XL.chart=()=>CH();XL.charts=()=>XL.wb.sheets.flatMap(s=>s.charts.map(c=>({...c,sheet:s.name})));

/* ---------- menus & dialogs ---------- */
function openMenu(key,anchor){const m=$('#xmenu');let h='';if(key==='fill'||key==='fcolor')h=COLOR_MENU(key);else if(key==='tabColor')h=COLOR_MENU('tab');
  else h=(MENUS[key]||[]).map(x=>x==='-'?'<hr>':`<button class="xmi" data-xm="${x[0]}" data-xh="m-${x[0]}">${esc(x[1])}</button>`).join('');
  m.innerHTML=h;m.dataset.k=key;m.classList.add('open');const r=anchor.getBoundingClientRect(),wr=$('#xwin').getBoundingClientRect(),z=window.SIMSCALE||1;
  m.style.left='0px';m.style.top=((r.bottom-wr.top)/z)+'px';const mw=m.offsetWidth;let x=(r.right-wr.left)/z-mw;if(x<4)x=4;m.style.left=x+'px';act('menu:'+key)}
XL.openMenu=(k)=>{const b=$(`#xwin [data-dd="${k}"]`);if(b)openMenu(k,b)};
function closeMenu(){const m=$('#xmenu');if(m){m.classList.remove('open');m.innerHTML=''}}
XL.closeMenu=closeMenu;
function promptDlg(title,label,def,cb,extra=''){dialog({title,w:360,body:`<label class="xrowd">${label} <input id="xpd" value="${esc(def??'')}" style="width:140px" autocomplete="off"></label>${extra}`,buttons:[{label:'موافق',pri:1,act:d=>cb(d.querySelector('#xpd').value,d)},{label:'إلغاء'}],onOpen:d=>{const i=d.querySelector('#xpd');i.focus();i.select();i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();d.querySelector('.df .pri').click()}}}})}
XL.dlg={};
function cfDlg(type){const t={gt:'أكبر من',lt:'أصغر من',eq:'يساوي',bt:'بين',top:'أعلى 10 عناصر'}[type];
  dialog({title:t,w:420,body:`<p style="margin:0 0 8px">تنسيق الخلايا التي ${type==='top'?'من بين الأعلى قيمة':t}:</p><div class="xrowd"><input id="xcv" style="width:90px" value="${type==='top'?10:''}" autocomplete="off">${type==='bt'?' و <input id="xcv2" style="width:90px" autocomplete="off">':''} ${type==='top'?'':''} مع <select id="xcs"><option value="g">تعبئة خضراء فاتحة مع نص أخضر داكن</option><option value="r">تعبئة حمراء فاتحة مع نص أحمر داكن</option><option value="y">تعبئة صفراء مع نص أصفر داكن</option><option value="rt">نص أحمر</option><option value="bt">نص أزرق</option><option value="rf">تعبئة حمراء</option><option value="b">تعبئة زرقاء</option></select></div>`,
   buttons:[{label:'موافق',pri:1,act:d=>{const v=d.querySelector('#xcv').value;if(v===''){return false}const k=d.querySelector('#xcs').value;const st=k==='rt'?{col:'#ff0000'}:k==='bt'?{col:'#0070c0'}:k==='rf'?{fill:'#ff7c80'}:k==='b'?{fill:'#9bc2e6'}:{fill:CF_FILL[k][0],col:CF_FILL[k][1]};
     OP.cfAdd({type,val:isNaN(+v)?v:+v,val2:d.querySelector('#xcv2')?+d.querySelector('#xcv2').value:undefined,...st,styleKey:k})}},{label:'إلغاء'}],onOpen:d=>d.querySelector('#xcv').focus()})}
XL.dlg.cf=cfDlg;
function dvDlg(){const d0=dvOf(AD(...XL.act))||{};const ops=DV_OPS.map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
  dialog({title:'التحقق من صحة البيانات',w:500,body:`<div class="xdtabs"><button class="on" data-dt="s">إعدادات</button><button data-dt="p">رسالة إدخال</button><button data-dt="e">تنبيه إلى الخطأ</button></div>
  <div data-dp="s"><fieldset class="xfs"><legend>معيار التحقق من الصحة</legend>
   <div class="xrowd"><label>السماح:<br><select id="dvt" style="width:170px"><option value="any">أية قيمة</option><option value="whole">عدد صحيح</option><option value="decimal">عدد عشري</option><option value="list">قائمة</option><option value="date">تاريخ</option><option value="time">وقت</option><option value="len">طول النص</option><option value="custom">مخصص</option></select></label>
    <label class="xck2"><input type="checkbox" id="dvblank" checked> تجاهل الفراغ</label></div>
   <div id="dvopw" class="xrowd"><label>البيانات:<br><select id="dvop" style="width:170px">${ops}</select></label><label class="xck2" id="dvinw"><input type="checkbox" id="dvin" checked> قائمة منسدلة داخل الخلية</label></div>
   <div id="dvmm"><label class="xrowd"><span id="dvminl">الحد الأدنى:</span> <input id="dvmin" style="width:150px" autocomplete="off"></label><label class="xrowd" id="dvmaxw">الحد الأقصى: <input id="dvmax" style="width:150px" autocomplete="off"></label></div>
   <label class="xrowd" id="dvls">المصدر: <input id="dvsrc" style="width:240px" placeholder="مثال: 38,53,60" autocomplete="off"></label>
   <label class="xrowd" id="dvfw">الصيغة: <input id="dvf" style="width:240px" dir="ltr" placeholder="=A1>0" autocomplete="off"></label></fieldset>
   <label class="xck2"><input type="checkbox" id="dvsim"> تطبيق هذه التغييرات على كافة الخلايا الأخرى ذات الإعدادات المشابهة</label></div>
  <div data-dp="p" hidden><label class="xck2"><input type="checkbox" id="dvsp" checked> إظهار رسالة الإدخال عند تحديد الخلية</label><p class="xsub2">عند تحديد الخلية، إظهار رسالة الإدخال هذه:</p><label class="xrowd">العنوان: <input id="dvpt" style="width:260px"></label><label class="xrowd">رسالة الإدخال: <textarea id="dvpm" style="width:300px;height:60px"></textarea></label></div>
  <div data-dp="e" hidden><label class="xck2"><input type="checkbox" id="dvse" checked> إظهار تنبيه الخطأ بعد إدخال بيانات غير صالحة</label><p class="xsub2">عند إدخال بيانات غير صالحة، إظهار تنبيه الخطأ هذا:</p>
   <label class="xrowd">النمط: <select id="dvst"><option value="stop">إيقاف ⛔</option><option value="warn">تحذير ⚠️</option><option value="info">معلومات ℹ️</option></select></label><label class="xrowd">العنوان: <input id="dvet" style="width:260px"></label><label class="xrowd">رسالة الخطأ: <textarea id="dvem" style="width:300px;height:60px"></textarea></label></div>`,
  buttons:[{label:'موافق',pri:1,act:d=>{const q=s=>d.querySelector(s);const t=q('#dvt').value;if(t==='any'&&!q('#dvpm').value){OP.dvSet(null);return}
    const o={type:t,blank:q('#dvblank').checked,op:q('#dvop').value,showPrompt:q('#dvsp').checked,pTitle:q('#dvpt').value,prompt:q('#dvpm').value,showErr:q('#dvse').checked,style:q('#dvst').value,eTitle:q('#dvet').value,err:q('#dvem').value};
    if(t==='list'){o.list=q('#dvsrc').value.split(/[,،;]/).map(x=>x.trim()).filter(Boolean).map(x=>isNaN(+x)?x:+x);if(!o.list.length){simToast('أدخل مصدر القائمة');return false}o.inCell=q('#dvin').checked}
    else if(t==='custom'){o.formula=q('#dvf').value;if(!o.formula)return false}
    else if(t!=='any'){const mn=q('#dvmin').value,mx=q('#dvmax').value;if(mn===''||(['between','notBetween'].includes(o.op)&&mx===''))
      {simToast('أدخل القيم المطلوبة');return false}o.min=['date','time'].includes(t)?mn:+mn;o.max=['date','time'].includes(t)?mx:+mx}
    OP.dvSet(o);if(q('#dvsim').checked&&d0.rng){mut(()=>{const x=SH().dv.find(z=>z.rng===d0.rng);if(x)Object.assign(x,o)})}}},{label:'إلغاء'},{label:'مسح الكل',act:()=>OP.dvSet(null)}],
  onOpen:d=>{const q=s=>d.querySelector(s);const t=q('#dvt'),op=q('#dvop');
    const up=()=>{const v=t.value,num=['whole','decimal','date','time','len'].includes(v);q('#dvopw').hidden=!(num||v==='list');op.style.display=num?'':'none';op.parentElement.style.display=num?'':'none';q('#dvinw').hidden=v!=='list';
      const two=['between','notBetween'].includes(op.value);q('#dvmm').hidden=!num;q('#dvmaxw').hidden=!two;q('#dvminl').textContent=two?'الحد الأدنى:':{eq:'القيمة:',ne:'القيمة:',gt:'الحد الأدنى:',ge:'الحد الأدنى:',lt:'الحد الأقصى:',le:'الحد الأقصى:'}[op.value];
      const ph=v==='date'?'2026/01/01':v==='time'?'08:00':'';q('#dvmin').placeholder=ph;q('#dvmax').placeholder=ph;q('#dvls').hidden=v!=='list';q('#dvfw').hidden=v!=='custom';q('#dvblank').disabled=v==='any'};
    t.onchange=up;op.onchange=up;
    if(d0.type){t.value=d0.type;op.value=d0.op||'between';if(d0.list)q('#dvsrc').value=d0.list.join(',');if(d0.min!=null){q('#dvmin').value=d0.min;q('#dvmax').value=d0.max??''}if(d0.formula)q('#dvf').value=d0.formula;q('#dvblank').checked=d0.blank!==false;q('#dvin').checked=d0.inCell!==false;
      q('#dvsp').checked=d0.showPrompt!==false;q('#dvpt').value=d0.pTitle||'';q('#dvpm').value=d0.prompt||'';q('#dvse').checked=d0.showErr!==false;q('#dvst').value=d0.style||'stop';q('#dvet').value=d0.eTitle||'';q('#dvem').value=d0.err||''}up();
    d.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{d.querySelectorAll('[data-dt]').forEach(x=>x.classList.toggle('on',x===b));d.querySelectorAll('[data-dp]').forEach(p=>p.hidden=p.dataset.dp!==b.dataset.dt)})}});act('dvDlg')}
XL.dlg.dv=dvDlg;
function sortDlg(){const g=region();if(!g){simToast('حدّد خلية داخل الجدول أولًا');return}const opts=[];for(let c=g.c1;c<=g.c2;c++)opts.push(`<option value="${c}">${esc(g.hdr?fmtGen(val(AD(c,g.r1))):'العمود '+L(c))}</option>`);
  const row=i=>`<div class="xrowd lvl">${i?'ثم حسب':'فرز حسب'} <select class="lc">${opts.join('')}</select> الترتيب <select class="lo"><option value="a">من الأصغر إلى الأكبر</option><option value="d">من الأكبر إلى الأصغر</option></select></div>`;
  dialog({title:'فرز',w:520,body:`<div class="ctl"><button id="xaddlv">+ إضافة مستوى</button></div><div id="xlvls">${row(0)}</div>`,buttons:[{label:'موافق',pri:1,act:d=>{const lv=[...d.querySelectorAll('.lvl')].map(x=>({c:+x.querySelector('.lc').value,desc:x.querySelector('.lo').value==='d'}));OP.sortLevels(lv)}},{label:'إلغاء'}],
   onOpen:d=>{d.querySelector('#xaddlv').onclick=()=>{d.querySelector('#xlvls').insertAdjacentHTML('beforeend',row(1));act('addLevel')}}});act('sortDlg')}
XL.dlg.sort=sortDlg;
function filterDlg(c,anchor){const sh=SH();const g=RG(sh.filter.rng);const vals=[...new Set(Array.from({length:g.r2-g.r1},(_,i)=>String(fmtGen(val(AD(c,g.r1+1+i)))??'')))].sort((a,b)=>isNaN(a)||isNaN(b)?a.localeCompare(b,'ar'):a-b);const cur=(sh.filter.crit||{})[c]||{};
  const m=$('#xmenu');m.innerHTML=`<div class="xfd" data-c="${c}"><button class="xmi" data-xm="fs:asc:${c}">فرز من الأصغر إلى الأكبر</button><button class="xmi" data-xm="fs:desc:${c}">فرز من الأكبر إلى الأصغر</button><hr>
   <button class="xmi xsub" data-xm="fn:${c}" data-xh="numfilters">عوامل تصفية الأرقام ▸</button><div class="xnf" hidden><button class="xmi" data-xm="fo:>:${c}">أكبر من…</button><button class="xmi" data-xm="fo:<:${c}">أصغر من…</button><button class="xmi" data-xm="fo:=:${c}">يساوي…</button><button class="xmi" data-xm="fo:top:${c}">أعلى 10…</button></div><hr>
   <label class="xfv"><input type="checkbox" data-all ${!cur.vals?'checked':''}> (تحديد الكل)</label><div class="xfl">${vals.map(v=>`<label class="xfv"><input type="checkbox" value="${esc(v)}" ${!cur.vals||cur.vals.map(String).includes(v)?'checked':''}> ${esc(v||'(فارغ)')}</label>`).join('')}</div>
   <div class="xfb"><button class="pri" data-xm="fok:${c}">موافق</button><button data-xm="fx">إلغاء</button></div></div>`;
  m.dataset.k='filter';m.classList.add('open');const r=anchor.getBoundingClientRect(),wr=$('#xwin').getBoundingClientRect(),z=window.SIMSCALE||1;m.style.top=((r.bottom-wr.top)/z)+'px';m.style.left=Math.max(4,(r.right-wr.left)/z-240)+'px';
  m.querySelector('[data-all]').onchange=e=>m.querySelectorAll('.xfl input').forEach(i=>i.checked=e.target.checked);act('filterMenu:'+L(c))}
XL.dlg.filter=(c)=>{const b=$(`#xgw [data-fdd="${c}"]`);if(b)filterDlg(c,b)};
function fmtDlg(){const a=AD(...XL.act);const s=(cell(a)||{}).s||{};act('fmtDlg');
  dialog({title:'تنسيق الخلايا',w:480,body:`<div class="xdtabs"><button class="on" data-dt="n">رقم</button><button data-dt="a">محاذاة</button><button data-dt="f">خط</button><button data-dt="b">حدود</button><button data-dt="i">تعبئة</button></div>
   <div data-dp="n"><div class="xrowd">الفئة: <select id="fnf" size="6" style="width:150px"><option value="gen">عام</option><option value="num">رقم</option><option value="cur">عملة ₪</option><option value="usd">عملة $</option><option value="date">تاريخ</option><option value="pct">نسبة مئوية</option><option value="text">نص</option></select></div><label class="xrowd">المنازل العشرية: <input id="fdec" type="number" min="0" max="6" style="width:60px" value="${s.dec??2}"></label><div class="xrowd" id="fsym">الرمز: <select><option>₪</option></select></div></div>
   <div data-dp="a" hidden><label class="xrowd">أفقي: <select id="fal"><option value="">عام</option><option value="r">يمين</option><option value="c">توسيط</option><option value="l">يسار</option></select></label><label class="xrowd"><input type="checkbox" id="fwrap" ${s.wrap?'checked':''}> التفاف النص</label><label class="xrowd"><input type="checkbox" id="fmerge"> دمج الخلايا</label></div>
   <div data-dp="f" hidden><label class="xrowd"><input type="checkbox" id="fb" ${s.b?'checked':''}> غامق</label><label class="xrowd">الحجم: <select id="ffs">${[9,10,11,12,14,16,18,20,24].map(n=>`<option ${(s.fs?s.fs-3:11)===n?'selected':''}>${n}</option>`).join('')}</select></label><label class="xrowd">اللون: <input type="color" id="fcol" value="${s.col||'#000000'}"></label></div>
   <div data-dp="b" hidden><div class="ctl"><button data-fbr="all">كل الحدود</button><button data-fbr="out">خارجي</button><button data-fbr="none">بلا</button></div></div>
   <div data-dp="i" hidden><div class="xpal">${PAL.map(c=>`<button class="xsw" data-fill="${c}" style="background:${c}"></button>`).join('')}</div></div>`,
   buttons:[{label:'موافق',pri:1,act:d=>{const q=x=>d.querySelector(x);const nf=q('#fnf').value||s.nf||'gen',dec=+q('#fdec').value,al=q('#fal').value,wr=q('#fwrap').checked,b=q('#fb').checked,fs=+q('#ffs').value,col=q('#fcol').value,fill=d.dataset.fill,br=d.dataset.br,mg=q('#fmerge').checked;
     styleSel(st=>{st.nf=nf;if(['num','cur','usd','pct'].includes(nf))st.dec=dec;if(al)st.al=al;st.wrap=wr?1:0;st.b=b?1:0;if(fs!==11)st.fs=fs+3;if(col!=='#000000')st.col=col;if(fill)st.fill=fill});if(br)OP.borders(br);if(mg)OP.merge();act('fmt:'+nf)}},{label:'إلغاء'}],
   onOpen:d=>{d.querySelector('#fnf').value=s.nf||'gen';d.querySelector('#fal').value=s.al||'';d.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{d.querySelectorAll('[data-dt]').forEach(x=>x.classList.toggle('on',x===b));d.querySelectorAll('[data-dp]').forEach(p=>p.hidden=p.dataset.dp!==b.dataset.dt)});
     d.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{d.dataset.fill=b.dataset.fill;d.querySelectorAll('[data-fill]').forEach(x=>x.classList.toggle('on',x===b))});d.querySelectorAll('[data-fbr]').forEach(b=>b.onclick=()=>{d.dataset.br=b.dataset.fbr;d.querySelectorAll('[data-fbr]').forEach(x=>x.classList.toggle('on',x===b))})}})}
XL.dlg.fmt=fmtDlg;
function pasteSpecial(){dialog({title:'لصق خاص',w:340,body:`<label class="xrowd"><input type="radio" name="ps" value="all" checked> الكل</label><label class="xrowd"><input type="radio" name="ps" value="values"> القيم</label><label class="xrowd"><input type="checkbox" id="pst"> تبديل الصفوف والأعمدة</label>`,
  buttons:[{label:'موافق',pri:1,act:d=>{const t=d.querySelector('#pst').checked,v=d.querySelector('[name=ps]:checked').value;OP.paste(t?'transpose':v==='values'?'values':undefined)}},{label:'إلغاء'}]});act('pasteSpecialDlg')}
XL.dlg.pasteSpecial=pasteSpecial;
function insFnDlg(){const fns=Object.keys(FN).filter(f=>f!=='TODAY');dialog({title:'إدراج دالة',w:420,body:`<label class="xrowd">تحديد دالة:</label><select id="xfnl" size="9" style="width:100%">${fns.map(f=>`<option ${f==='SUM'?'selected':''}>${f}</option>`).join('')}</select><p id="xfnd" class="muted" style="font-size:12px"></p>`,
  buttons:[{label:'موافق',pri:1,act:d=>OP.insFn(d.querySelector('#xfnl').value)},{label:'إلغاء'}],onOpen:d=>{const D={SUM:'جمع الأرقام',AVERAGE:'المتوسط الحسابي',COUNT:'عدد الخلايا التي فيها أرقام',COUNTA:'عدد الخلايا غير الفارغة',MAX:'أكبر قيمة',MIN:'أصغر قيمة',ROUND:'تقريب رقم',IF:'IF(الشرط, قيمة إذا تحقق, قيمة إذا لم يتحقق)',COUNTIF:'COUNTIF(النطاق, الشرط)',SUMIF:'SUMIF(نطاق الشرط, الشرط, نطاق الجمع)',AVERAGEIF:'AVERAGEIF(نطاق الشرط, الشرط, نطاق المتوسط)',COUNTIFS:'العدّ بأكثر من شرط'};const s=d.querySelector('#xfnl');const u=()=>d.querySelector('#xfnd').textContent=D[s.value]||'';s.onchange=u;u()}});act('insFnDlg')}
function saveDlg(asPdf){dialog({title:'حفظ باسم',w:440,body:`<label class="xrowd">اسم الملف: <input id="xsn" value="${esc(XL.file.name)}" style="width:220px" dir="auto"></label><label class="xrowd">حفظ بنوع: <select id="xst"><option value="xlsx">مصنف Excel (*.xlsx)</option><option value="pdf" ${asPdf?'selected':''}>PDF (*.pdf)</option></select></label><label class="xrowd">المكان: <select><option>المستندات</option><option>سطح المكتب</option></select></label>`,
  buttons:[{label:'حفظ',pri:1,act:d=>{const n=d.querySelector('#xsn').value.trim();const t=d.querySelector('#xst').value;if(!n)return false;if(t==='pdf'){act('savePdf:'+n);simToast('حُفظ '+n+'.pdf')}else{XL.file={name:n,where:'docs'};XL.dirty=false;act('save:'+n);simToast('تم الحفظ: '+n+'.xlsx')}closeBS();render()}},{label:'إلغاء'}],onOpen:d=>{const i=d.querySelector('#xsn');i.focus();i.select()}});act('saveAsDlg')}
XL.dlg.save=saveDlg;
function renderBS(){const b=$('#xbs');b.hidden=false;const p=XL.bs;b.innerHTML=`<div class="xbsn"><button data-bs="back">→</button>${[['new','جديد'],['open','فتح'],['save','حفظ'],['saveas','حفظ باسم'],['print','طباعة'],['close','إغلاق']].map(([k,t])=>`<button data-bs="${k}" data-xh="bs-${k}" class="${p===k?'on':''}">${t}</button>`).join('')}</div><div class="xbsc">${
  p==='new'?`<h2>جديد</h2><button class="xbig" data-xh="bs-blank" data-bs="blank"><span class="xthumb"></span>مصنف فارغ</button>`:p==='open'?`<h2>فتح</h2><div class="xfiles"><button data-bs="openf" data-f="0">📗 علامات الطلاب.xlsx</button><button data-bs="openf" data-f="1">📗 المبيعات.xlsx</button></div>`:p==='print'?`<h2>طباعة</h2><div class="xprev">${XL.wb.sheets[XL.wb.cur].name}</div><button class="xbig" data-bs="doprint" data-xh="bs-doprint">🖨 طباعة</button>`:`<h2>الصفحة الرئيسية</h2><p>مرحبًا</p>`}</div>`}
function openBS(p){XL.bs=p||'new';renderBS();act('backstage:'+XL.bs)}
function closeBS(){XL.bs=null;const b=$('#xbs');if(b){b.hidden=true;b.innerHTML=''}}
XL.openBS=openBS;XL.closeBS=closeBS;

/* ---------- context menus ---------- */
function ctx(e,items){e.preventDefault();const m=$('#xmenu');m.innerHTML=items.map(x=>x==='-'?'<hr>':`<button class="xmi" data-xm="${x[0]}" data-xh="ctx-${x[0]}">${esc(x[1])}</button>`).join('');m.dataset.k='ctx';m.classList.add('open');const wr=$('#xwin').getBoundingClientRect(),z=window.SIMSCALE||1;
  m.style.left=Math.max(4,(e.clientX-wr.left)/z-180)+'px';m.style.top=Math.min((e.clientY-wr.top)/z,(wr.height/z)-items.length*28-10)+'px';act('ctx')}
XL.ctxCol=(e)=>ctx(e,[['f:cut','قص'],['f:copy','نسخ'],['f:paste','لصق'],'-',['i:col','إدراج'],['d:col','حذف'],['k:val','مسح المحتويات'],'-',['f:colW','عرض العمود…'],['f:hideC','إخفاء'],['f:showC','إظهار']]);
XL.ctxRow=(e)=>ctx(e,[['f:cut','قص'],['f:copy','نسخ'],['f:paste','لصق'],'-',['i:row','إدراج'],['d:row','حذف'],['k:val','مسح المحتويات'],'-',['f:rowH','ارتفاع الصف…'],['f:hideR','إخفاء'],['f:showR','إظهار']]);
XL.ctxCell=(e)=>ctx(e,[['f:cut','قص'],['f:copy','نسخ'],['f:paste','لصق'],['p:special','لصق خاص…'],'-',['i:cells','إدراج…'],['d:cells','حذف…'],['k:val','مسح المحتويات'],'-',['s:asc','فرز ← تصاعدي'],['s:desc','فرز ← تنازلي'],'-',['f:cells','تنسيق الخلايا…']]);
XL.ctxTab=(e,i)=>{XL.ctxTabI=i;ctx(e,[['t:ins','إدراج…'],['t:del','حذف'],['t:ren','إعادة تسمية'],['t:mc','نقل أو نسخ…'],['t:color','لون علامة التبويب ▸']])};

function doCmd(k){closeMenu();const [a,b,c]=k.split(':');
  if(a==='p'){if(b==='special')pasteSpecial();else OP.paste(b==='paste'?undefined:b);return}
  if(a==='r'){OP.rot(+b);return}
  if(a==='b'){OP.borders(b);return}if(a==='fill'){if(b==='more')moreColor(c2=>OP.fill(c2));else OP.fill(k.slice(5));return}if(a==='fcolor'){if(b==='more')moreColor(c2=>OP.fcolor(c2));else OP.fcolor(k.slice(7));return}
  if(a==='tab'){OP.tabColor(k.slice(4),XL.ctxTabI);XL.ctxTabI=null;return}
  if(a==='c'){if(['gt','lt','eq','bt','top'].includes(b))cfDlg(b);else if(b==='clear')OP.cfClear();else if(b==='clearAll'){mut(()=>{SH().cf=[]});act('cfClearAll')}else OP.cfAdd({type:b});return}
  if(a==='i'){if(b==='row')OP.insRow();else if(b==='col')OP.insCol();else if(b==='sheet')OP.addSheet();else dialog({title:'إدراج',w:300,body:'<label class="xrowd"><input type="radio" name="ic" value="row" checked> صف بأكمله</label><label class="xrowd"><input type="radio" name="ic" value="col"> عمود بأكمله</label>',buttons:[{label:'موافق',pri:1,act:d=>{d.querySelector('[name=ic]:checked').value==='row'?OP.insRow():OP.insCol()}},{label:'إلغاء'}]});return}
  if(a==='d'){if(b==='row')OP.delRow();else if(b==='col')OP.delCol();else if(b==='sheet')OP.delSheet();else dialog({title:'حذف',w:300,body:'<label class="xrowd"><input type="radio" name="ic" value="row" checked> صف بأكمله</label><label class="xrowd"><input type="radio" name="ic" value="col"> عمود بأكمله</label>',buttons:[{label:'موافق',pri:1,act:d=>{d.querySelector('[name=ic]:checked').value==='row'?OP.delRow():OP.delCol()}},{label:'إلغاء'}]});return}
  if(a==='f'){const F={rowH:()=>promptDlg('ارتفاع الصف','ارتفاع الصف:',Math.round(rowHpx(XL.sel.r1)/1.33),v=>OP.rowH(+v)),colW:()=>promptDlg('عرض العمود','عرض العمود:',Math.round((colWpx(XL.sel.c1)-5)/7.5),v=>OP.colW(+v)),rowAuto:OP.rowAuto,colAuto:()=>OP.colAuto(),hideR:OP.hideR,hideC:OP.hideC,showR:OP.showR,showC:OP.showC,
    rename:()=>renameInline(XL.wb.cur),tabColor:()=>{const bb=$('[data-xh="format"]');openMenu('tabColor',bb)},cells:fmtDlg,cut:()=>OP.copy(true),copy:()=>OP.copy(),paste:()=>OP.paste()};(F[b]||(()=>{}))();return}
  if(a==='a'){OP.autosum(b);return}if(a==='k'){OP.clear(b);return}if(a==='fn'){OP.insFn(b);return}
  if(a==='s'){if(b==='asc')OP.sort(false);else if(b==='desc')OP.sort(true);else if(b==='custom')sortDlg();else if(b==='filter')OP.filter();else OP.clearFilter();return}
  if(a==='v'){if(b==='dlg')dvDlg();else OP.circle(b==='circle');return}
  if(a==='e'){if(b==='title')OP.chSet('showTitle',true);else if(b==='axes')OP.chSet('axes',true);else if(b==='labels')OP.chSet('labels',true);else if(b==='pct'){OP.chSet('labels',true);OP.chSet('pct',true)}else if(b==='legend')OP.chSet('legend');else if(b==='trend')OP.chSet('trend',true);return}
  if(a==='o'){OP.chSet('colors',+b);return}if(a==='t'){if(['col','line','pie'].includes(b)){OP.chSet('type',b);return}
    const i=XL.ctxTabI??XL.wb.cur;XL.ctxTabI=null;if(b==='ins')OP.addSheet();if(b==='del')OP.delSheet(i);if(b==='ren')renameInline(i);if(b==='color'){XL.ctxTabI=i;const t=$(`#xsheets [data-si="${i}"]`);openMenu('tabColor',t)}if(b==='mc')mcDlg(i);return}
  if(a==='fs'){OP.sort(b==='desc',+c);return}if(a==='fo'){const col=+c;if(b==='top')promptDlg('أعلى 10','إظهار الأعلى:',10,v=>OP.setCrit(col,{op:'top',n:+v}));else promptDlg('تصفية تلقائية مخصّصة',`إظهار الصفوف التي فيها القيمة ${b==='>'?'أكبر من':b==='<'?'أصغر من':'تساوي'}:`,'',v=>OP.setCrit(col,{op:b,val:v}));return}
  if(a==='fn'){return}if(a==='fx'){return}}
function mcDlg(i){dialog({title:'نقل أو نسخ',w:340,body:`<label class="xrowd">قبل الورقة:</label><select id="xmcs" size="5" style="width:100%">${XL.wb.sheets.map((s,j)=>`<option value="${j}">${esc(s.name)}</option>`).join('')}<option value="${XL.wb.sheets.length}">(نقل إلى النهاية)</option></select><label class="xrowd"><input type="checkbox" id="xmcc"> إنشاء نسخة</label>`,
  buttons:[{label:'موافق',pri:1,act:d=>{const to=+(d.querySelector('#xmcs').value||XL.wb.sheets.length);if(d.querySelector('#xmcc').checked)OP.copySheet(i,to);else OP.moveSheet(i,Math.min(to,XL.wb.sheets.length-1))}},{label:'إلغاء'}]});act('mcDlg')}
function moreColor(cb){dialog({title:'الألوان',w:320,body:`<label class="xrowd">لون مخصّص: <input type="color" id="xmc" value="#4472c4"></label>`,buttons:[{label:'موافق',pri:1,act:d=>cb(d.querySelector('#xmc').value)},{label:'إلغاء'}]})}
function renameInline(i){const t=$(`#xsheets [data-si="${i}"]`);if(!t)return;const inp=document.createElement('input');inp.className='xstin';inp.value=XL.wb.sheets[i].name;inp.dataset.xh='sheetname';t.replaceWith(inp);inp.focus();inp.select();act('renameStart');
  const done=ok=>{if(inp._d)return;inp._d=1;if(ok&&inp.value.trim()&&inp.value.trim()!==XL.wb.sheets[i].name)OP.renameSheet(i,inp.value.trim());else render()};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)};inp.onblur=()=>done(true)}
XL.renameInline=renameInline;

/* ---------- wiring ---------- */
function hitCell(e){const td=e.target.closest&&e.target.closest('#xgw td[data-a]');return td?PA(td.dataset.a):null}
function cellAtPoint(x,y){const el=document.elementFromPoint(x,y);const td=el&&el.closest&&el.closest('#xgw td[data-a]');return td?PA(td.dataset.a):null}
function wire(){const w=$('#xwin');
  w.addEventListener('mousedown',e=>{if(!e.target.closest('#xmenu')&&!e.target.closest('[data-dd]')&&!e.target.closest('.fdd'))closeMenu()},true);
  w.addEventListener('click',e=>{const t=e.target;
    const xm=t.closest('[data-xm]');if(xm){const k=xm.dataset.xm;if(k.startsWith('fn:')&&$('#xmenu').dataset.k==='filter'){const nf=$('#xmenu .xnf');if(nf)nf.hidden=!nf.hidden;return}
      if(k.startsWith('fok:')){const c=+k.split(':')[1];const m=$('#xmenu');const all=[...m.querySelectorAll('.xfl input')];const on=all.filter(i=>i.checked).map(i=>i.value);closeMenu();OP.setCrit(c,on.length===all.length?null:{vals:on});return}
      if(k==='fx'){closeMenu();return}doCmd(k);return}
    const dd=t.closest('[data-dd]');if(dd){const m=$('#xmenu');if(m.classList.contains('open')&&m.dataset.k===dd.dataset.dd){closeMenu();return}openMenu(dd.dataset.dd,dd);return}
    const tab=t.closest('[data-xt]');if(tab){const k=tab.dataset.xt;if(k==='file'){openBS('new');return}XL.tab=k;if(!XL.ribbonOn){XL.ribbonOn=true}render();act('tab:'+k);SIM.emit('change');return}
    const bs=t.closest('[data-bs]');if(bs){const k=bs.dataset.bs;if(k==='back'){closeBS();act('bsBack');return}if(['new','open','print','save','saveas','close'].includes(k)){if(k==='save'){if(XL.file.where){act('save:'+XL.file.name);simToast('تم الحفظ');closeBS();XL.dirty=false}else saveDlg();return}if(k==='saveas'){saveDlg();return}if(k==='close'){act('closeWb');closeBS();return}XL.bs=k;renderBS();act('backstage:'+k);return}
      if(k==='blank'){load({});closeBS();render();act('newwb');SIM.emit('change');return}if(k==='openf'){act('openFile:'+bs.dataset.f);closeBS();return}if(k==='doprint'){act('print');simToast('أُرسل إلى الطابعة');closeBS();return}return}
    const xh=t.closest('[data-xh]');if(!xh)return;const id=xh.dataset.xh;
    const H={cut:()=>OP.copy(true),copy:()=>OP.copy(),painter:OP.painter,bold:OP.bold,italic:OP.italic,alR:()=>OP.align('r'),alC:()=>OP.align('c'),alL:()=>OP.align('l'),wrap:OP.wrap,merge:OP.merge,pct:()=>OP.nf('pct'),comma:()=>{OP.nf('comma')},decI:()=>OP.dec(1),decD:()=>OP.dec(-1),
      chCol:()=>OP.chart('col'),chLine:()=>OP.chart('line'),chPie:()=>OP.chart('pie'),insfx:insFnDlg,sortAsc:()=>OP.sort(false),sortDesc:()=>OP.sort(true),sortCustom:sortDlg,filter:OP.filter,fclear:OP.clearFilter,
      chSwap:()=>OP.chSet('swap'),chStyle:()=>{const ch=CH();if(ch)OP.chSet('style',((ch.style||0)+1)%3)},chMove:()=>{promptDlg('نقل المخطط','ورقة جديدة:','مخطط1',v=>OP.chMove(v))},
      qsave:()=>{if(XL.file.where){act('save:'+XL.file.name);simToast('تم الحفظ')}else saveDlg()},qundo:undo,qprint:()=>{act('quickPrint');simToast('طباعة سريعة')},wclose:()=>{act('closeWb')},
      qcust:()=>{const m=$('#xmenu');m.innerHTML=`<button class="xmi" data-xh="qadd-print">${XL.qat.qprint?'✓ ':''}طباعة سريعة</button><button class="xmi" data-xh="qadd-x">إظهار أسفل الشريط</button>`;m.dataset.k='qat';m.classList.add('open');const r=xh.getBoundingClientRect(),wr=$('#xwin').getBoundingClientRect(),z=window.SIMSCALE||1;m.style.top=((r.bottom-wr.top)/z)+'px';m.style.left=Math.max(4,(r.right-wr.left)/z-200)+'px'},
      'qadd-print':()=>{closeMenu();XL.qat.qprint=!XL.qat.qprint;render();act('qat:quickPrint');SIM.emit('change')},addsheet:OP.addSheet,ribToggle:toggleRibbon,zoom100:()=>{XL.zoom=100;render()},zoomIn:()=>{XL.zoom=Math.min(160,XL.zoom+10);render()},
      dvlist:()=>{const d=dvOf(AD(...XL.act));const m=$('#xmenu');m.innerHTML=d.list.map(v=>`<button class="xmi" data-dvv="${esc(v)}" data-xh="dvv-${esc(v)}">${esc(v)}</button>`).join('');m.dataset.k='dvl';m.classList.add('open');const r=xh.getBoundingClientRect(),wr=$('#xwin').getBoundingClientRect(),z=window.SIMSCALE||1;m.style.top=((r.bottom-wr.top)/z)+'px';m.style.left=Math.max(4,(r.left-wr.left)/z-60)+'px'},
      chplus:()=>openMenu('chElem',xh)};
    if(H[id]){H[id]();return}});
  w.addEventListener('click',e=>{const v=e.target.closest('[data-dvv]');if(v){closeMenu();const raw=v.dataset.dvv;commit(raw,null);act('dvPick:'+raw)}});
  w.addEventListener('change',e=>{const t=e.target;const xh=t.closest('[data-xh]');if(!xh)return;const id=xh.dataset.xh;
    if(id==='fsize')OP.fsize(t.value);if(id==='nf')OP.nf(t.value);if(id==='vgrid'){XL.view.grid=t.checked;render();act('viewGrid:'+t.checked)}if(id==='vfbar'){XL.view.fbar=t.checked;render()}if(id==='vheads'){XL.view.heads=t.checked;render()}});
  // name box & formula bar
  const nb=$('#xnb');nb.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const g=RG(nb.value.trim());if(g){setSel(g,[g.c1,g.r1]);act('namebox:'+RS(g));$('#xgw').focus()}else simToast('مرجع غير صالح')}});
  nb.addEventListener('focus',()=>{nb.select();act('nameboxFocus')});
  const fi=$('#xfin');fi.addEventListener('focus',()=>{act('fbarFocus')});fi.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();commit(fi.value,[0,1]);fi.blur()}if(e.key==='Escape'){render();fi.blur()}});
  fi.addEventListener('input',()=>{const ed=$('#xedit');if(XL.edit&&ed)ed.value=fi.value});
  // grid mouse
  const gw=$('#xgw');gw.tabIndex=0;let drag=null;
  gw.addEventListener('mousedown',e=>{if(e.button!==0)return;const t=e.target;if(t.id==='xedit')return;
    const chEl=t.closest('.xch');if(chEl){const id=chEl.dataset.ch;const ch=SH().charts.find(c=>c.id===id);const pt=t.closest('[data-pt]');
      if(XL.chartSel===id&&pt&&ch.type==='pie'){if(XL.pointSel===+pt.dataset.pt){drag={k:'explode',ch,x:e.clientX,y:e.clientY}}else{XL.pointSel=+pt.dataset.pt;renderCharts();act('chPoint:'+pt.dataset.pt)}e.preventDefault();return}
      if(XL.chartSel!==id){XL.chartSel=id;XL.pointSel=null;XL.tab='chart';render();act('chSel');SIM.emit('change')}const rz=t.closest('[data-chr]');drag={k:rz?'chr':'chm',ch,x:e.clientX,y:e.clientY,o:{x:ch.x,y:ch.y,w:ch.w,h:ch.h},dir:rz&&rz.dataset.chr,snap:snap()};e.preventDefault();return}
    if(XL.chartSel){XL.chartSel=null;XL.pointSel=null;if(XL.tab==='chart')XL.tab='home';render()}
    if(t.closest('[data-xh="dvlist"]')||t.closest('.fdd'))return;
    if(XL.edit)endEdit(true);
    if(t.classList.contains('fh')){drag={k:'fill',start:{...XL.sel}};gw.classList.add('cx-fill');e.preventDefault();return}
    if(t.classList.contains('ed')){drag={k:'move',start:{...XL.sel},copy:e.ctrlKey};e.preventDefault();return}
    const rz=t.closest('[data-rzc]');if(rz){drag={k:'colw',c:+rz.dataset.rzc,x:e.clientX,w:colWpx(+rz.dataset.rzc)};e.preventDefault();return}
    const rzr=t.closest('[data-rzr]');if(rzr){drag={k:'rowh',r:+rzr.dataset.rzr,y:e.clientY,h:rowHpx(+rzr.dataset.rzr)};e.preventDefault();return}
    const hm=t.closest('.hidmark');if(hm){const c=+t.closest('[data-ch]').dataset.ch-1;drag={k:'unhide',c,x:e.clientX};e.preventDefault();return}
    const ch=t.closest('[data-ch]');if(ch){const c=+ch.dataset.ch;const g=e.shiftKey?{c1:Math.min(c,XL.sel.c1),c2:Math.max(c,XL.sel.c2),r1:1,r2:RMAX}:{c1:c,c2:c,r1:1,r2:RMAX};setSel(g,[c,1]);drag={k:'colsel',c0:c};act('selCol:'+L(c));e.preventDefault();return}
    const rh=t.closest('[data-rh]');if(rh){const r=+rh.dataset.rh;setSel({c1:1,c2:COLS,r1:r,r2:r},[1,r]);drag={k:'rowsel',r0:r};act('selRow:'+r);e.preventDefault();return}
    if(t.closest('[data-xh="corner"]')){setSel({c1:1,r1:1,c2:COLS,r2:RMAX});act('selAll');return}
    const p=hitCell(e);if(!p)return;e.preventDefault();gw.focus();
    const again=!e.shiftKey&&XL.act[0]===p[0]&&XL.act[1]===p[1]&&XL.sel.c1===XL.sel.c2&&XL.sel.r1===XL.sel.r2;if(again&&matchMedia('(pointer:coarse)').matches){e.preventDefault();startEdit();return}
    if(e.shiftKey){const a=XL.act;setSel({c1:Math.min(a[0],p[0]),r1:Math.min(a[1],p[1]),c2:Math.max(a[0],p[0]),r2:Math.max(a[1],p[1])},a)}else{setSel({c1:p[0],r1:p[1],c2:p[0],r2:p[1]})}
    drag={k:'sel',a:[...XL.act]}});
  document.addEventListener('mousemove',e=>{if(!drag)return;const z=(window.SIMSCALE||1)*(XL.zoom/100);
    if(drag.k==='sel'){const p=cellAtPoint(e.clientX,e.clientY);if(!p)return;const a=drag.a;const g={c1:Math.min(a[0],p[0]),r1:Math.min(a[1],p[1]),c2:Math.max(a[0],p[0]),r2:Math.max(a[1],p[1])};if(RS(g)!==RS(XL.sel)){XL.sel=g;XL.act=a;placeSel();agg();render()}return}
    if(drag.k==='colsel'){const th=document.elementFromPoint(e.clientX,e.clientY);const ch=th&&th.closest&&th.closest('[data-ch]');if(ch){const c=+ch.dataset.ch;XL.sel={c1:Math.min(c,drag.c0),c2:Math.max(c,drag.c0),r1:1,r2:RMAX};render()}return}
    if(drag.k==='rowsel'){const th=document.elementFromPoint(e.clientX,e.clientY);const rh=th&&th.closest&&th.closest('[data-rh]');if(rh){const r=+rh.dataset.rh;XL.sel={c1:1,c2:COLS,r1:Math.min(r,drag.r0),r2:Math.max(r,drag.r0)};render()}return}
    if(drag.k==='fill'||drag.k==='move'){const p=cellAtPoint(e.clientX,e.clientY);if(!p)return;drag.to=p;const s=drag.start;let g;
      if(drag.k==='fill'){const dr=p[1]>s.r2?p[1]-s.r2:p[1]<s.r1?p[1]-s.r1:0,dc=p[0]>s.c2?p[0]-s.c2:p[0]<s.c1?p[0]-s.c1:0;g=Math.abs(dr)>=Math.abs(dc)?{...s,r1:Math.min(s.r1,p[1]),r2:Math.max(s.r2,p[1])}:{...s,c1:Math.min(s.c1,p[0]),c2:Math.max(s.c2,p[0])}}
      else g={c1:p[0],r1:p[1],c2:p[0]+s.c2-s.c1,r2:p[1]+s.r2-s.r1};drag.g=g;ghost(g,drag.k==='move'&&e.ctrlKey);return}
    if(drag.k==='colw'){const dx=(drag.x-e.clientX)/z;SH().colW[drag.c]=Math.max(12,Math.round(drag.w+dx));drag.moved=true;render();return}
    if(drag.k==='rowh'){const dy=(e.clientY-drag.y)/z;SH().rowH[drag.r]=Math.max(8,Math.round(drag.h+dy));drag.moved=true;render();return}
    if(drag.k==='unhide'){if(Math.abs(e.clientX-drag.x)>6){drag.moved=true}return}
    if(drag.k==='chm'||drag.k==='chr'){const dx=(e.clientX-drag.x)/z,dy=(e.clientY-drag.y)/z;const ch=drag.ch;if(drag.k==='chm'){ch.x=Math.max(0,drag.o.x-dx*-1);ch.y=Math.max(0,drag.o.y+dy)}else{if(drag.dir==='se'){ch.w=Math.max(160,drag.o.w-dx);ch.h=Math.max(120,drag.o.h+dy);ch.x=drag.o.x+dx}else{ch.w=Math.max(160,drag.o.w+dx);ch.h=Math.max(120,drag.o.h-dy);ch.y=drag.o.y+dy}}drag.moved=true;renderCharts();return}
    if(drag.k==='explode'){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.ch.explode=XL.pointSel;drag.moved=true;renderCharts()}return}});
  document.addEventListener('mouseup',e=>{if(!drag)return;const d=drag;drag=null;$('#xgw').classList.remove('cx-fill');ghost(null);
    if(d.k==='sel'){if(XL.painter)applyPainter();act('sel:'+RS(XL.sel));SIM.emit('change');return}
    if(d.k==='colsel'||d.k==='rowsel'){act('selHdr:'+RS(XL.sel));SIM.emit('change');return}
    if(d.k==='fill'&&d.g&&RS(d.g)!==RS(d.start)){fillTo(d.g);return}
    if(d.k==='move'&&d.to&&(d.to[0]!==d.start.c1||d.to[1]!==d.start.r1)){moveRange(d.to,e.ctrlKey||d.copy);return}
    if((d.k==='colw'||d.k==='rowh')&&d.moved){const v=d.k==='colw'?SH().colW[d.c]:SH().rowH[d.r];XL.undo.push(snap());act((d.k==='colw'?'colDrag:'+L(d.c):'rowDrag:'+d.r)+':'+v);SIM.emit('change');return}
    if(d.k==='unhide'&&d.moved){mut(()=>{delete SH().hidC[d.c]});act('unhideDrag:'+L(d.c));return}
    if((d.k==='chm'||d.k==='chr')&&d.moved){act(d.k==='chm'?'chMoveDrag':'chResize');XL.undo.push(d.snap);SIM.emit('change');return}
    if(d.k==='explode'&&d.moved){act('chExplode:'+d.ch.explode);SIM.emit('change');return}});
  gw.addEventListener('dblclick',e=>{const t=e.target;const rz=t.closest('[data-rzc]');if(rz){OP.colAuto(+rz.dataset.rzc);return}const rzr=t.closest('[data-rzr]');if(rzr){OP.rowAuto();return}
    const chEl=t.closest('.xch');if(chEl){const tt=t.closest('[data-xh="ch-title"]');if(tt)promptDlg('عنوان المخطط','العنوان:',CH()&&CH().title,v=>OP.chTitle(v));return}
    const p=hitCell(e);if(p){startEdit()}});
  gw.addEventListener('contextmenu',e=>{if(e.target.closest('[data-ch]')){const c=+e.target.closest('[data-ch]').dataset.ch;if(!(c>=XL.sel.c1&&c<=XL.sel.c2&&XL.sel.r1===1))setSel({c1:c,c2:c,r1:1,r2:RMAX},[c,1]);XL.ctxCol(e);return}
    if(e.target.closest('[data-rh]')){const r=+e.target.closest('[data-rh]').dataset.rh;if(!(r>=XL.sel.r1&&r<=XL.sel.r2&&XL.sel.c1===1))setSel({c1:1,c2:COLS,r1:r,r2:r},[1,r]);XL.ctxRow(e);return}
    const p=hitCell(e);if(p){if(!inG(XL.sel,...p))setSel({c1:p[0],r1:p[1],c2:p[0],r2:p[1]});XL.ctxCell(e)}});
  gw.addEventListener('click',e=>{const f=e.target.closest('.fdd');if(f){e.stopPropagation();filterDlg(+f.dataset.fdd,f)}});
  gw.addEventListener('scroll',()=>{placeSel();editorPos()});
  gw.addEventListener('input',e=>{if(e.target.id==='xedit'){$('#xfin').value=e.target.value;if(XL.edit)XL.edit.val=e.target.value}});
  // sheet tabs
  const st=$('#xsheets');let tdrag=null;
  st.addEventListener('mousedown',e=>{const t=e.target.closest('[data-si]');if(!t||e.button!==0)return;tdrag={i:+t.dataset.si,x:e.clientX,ctrl:e.ctrlKey}});
  document.addEventListener('mousemove',e=>{if(tdrag&&Math.abs(e.clientX-tdrag.x)>12){tdrag.moved=true;$('#xsheets').classList.add(e.ctrlKey||tdrag.ctrl?'dragcopy':'dragmove')}});
  document.addEventListener('mouseup',e=>{if(!tdrag)return;const d=tdrag;tdrag=null;$('#xsheets').classList.remove('dragcopy','dragmove');
    if(!d.moved){if(d.i!==XL.wb.cur)OP.goSheet(d.i);return}const el=document.elementFromPoint(e.clientX,e.clientY);const to=el&&el.closest&&el.closest('[data-si]');const ti=to?+to.dataset.si:XL.wb.sheets.length-1;
    if(e.ctrlKey||d.ctrl)OP.copySheet(d.i,ti+1);else if(ti!==d.i)OP.moveSheet(d.i,ti)});
  st.addEventListener('dblclick',e=>{const t=e.target.closest('[data-si]');if(t)renameInline(+t.dataset.si)});
  st.addEventListener('contextmenu',e=>{const t=e.target.closest('[data-si]');if(t)XL.ctxTab(e,+t.dataset.si)});
  window.addEventListener('keydown',e=>{if(S.app!=='excel')return;const tg=e.target;if($('#dlgs').classList.contains('show')||(tg&&tg.closest&&tg.closest('#dlgs')))return;
    if(tg&&(tg.id==='xnb'||tg.id==='xfin'||(tg.classList&&tg.classList.contains('xstin'))))return;
    if(tg&&tg.id==='xedit'){if(e.key==='Enter'){e.preventDefault();endEdit(true,[0,e.shiftKey?-1:1])}else if(e.key==='Tab'){e.preventDefault();endEdit(true,[1,0])}else if(e.key==='Escape'){XL.edit=null;tg.style.display='none';render()}e.stopImmediatePropagation();return}
    if(tg&&tg.closest&&tg.closest('#side,#lhead,#simcard,.reqs,#refpanel,#goalPop'))return;if(tg&&tg.matches&&tg.matches('input,textarea,select')&&!tg.closest('#xwin'))return;
    keyNav(e);e.stopImmediatePropagation()},true);
}
function ghost(g,copy){let gh=$('#xghost');if(!g){if(gh)gh.style.display='none';return}if(!gh){gh=document.createElement('div');gh.id='xghost';($('#xsw')||$('#xgw')).appendChild(gh)}const gw=$('#xgw'),gr=($('#xsw')||gw).getBoundingClientRect(),z=(XL.zoom/100)*(window.SIMSCALE||1);const A=rect(AD(g.c1,g.r1)),B=rect(AD(Math.min(COLS,g.c2),g.r2));if(!A||!B)return;const a=A.getBoundingClientRect(),b=B.getBoundingClientRect();
  Object.assign(gh.style,{display:'block',left:((Math.min(a.left,b.left)-gr.left)/z)+'px',top:((a.top-gr.top)/z)+'px',width:((Math.max(a.right,b.right)-Math.min(a.left,b.left))/z)+'px',height:((b.bottom-a.top)/z)+'px'});gh.classList.toggle('copy',!!copy)}
function toggleRibbon(){XL.ribbonOn=!XL.ribbonOn;render();act('ribbon:'+(XL.ribbonOn?'on':'off'));SIM.emit('change')}
function undo(){const s=XL.undo.pop();if(!s){simToast('لا يوجد ما يمكن التراجع عنه');return}const o=JSON.parse(s);Object.assign(XL,o);XL.edit=null;render();act('undo');SIM.emit('change')}
function keyNav(e){if(S.app!=='excel'||XL.bs)return;const k=e.key,ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&e.key==='F1'){e.preventDefault();toggleRibbon();return}if(e.key==='F1'&&ctrl){return}
  if(e.key==='F12'){e.preventDefault();saveDlg();return}if(e.key==='F11'&&e.shiftKey){e.preventDefault();OP.addSheet();return}if(e.key==='F2'){e.preventDefault();startEdit();return}
  if(ctrl){const L2=k.toLowerCase();const M={c:()=>OP.copy(),x:()=>OP.copy(true),v:()=>OP.paste(),z:undo,b:OP.bold,i:OP.italic,s:()=>{if(XL.file.where){act('save:'+XL.file.name);simToast('تم الحفظ')}else saveDlg()},n:()=>{load({});render();act('newwb');SIM.emit('change')},o:()=>openBS('open'),p:()=>openBS('print'),'1':fmtDlg,a:()=>{setSel({c1:1,r1:1,c2:COLS,r2:RMAX});act('selAll')},w:()=>act('closeWb')};
    if(M[L2]){e.preventDefault();M[L2]();return}if(e.shiftKey&&(k==='%'||e.code==='Digit5')){e.preventDefault();OP.nf('pct');return}return}
  const mv={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0],Enter:[0,1],Tab:[1,0]}[k];
  if(mv){e.preventDefault();if(e.shiftKey&&k.startsWith('Arrow')){const a=XL.act;const g={...XL.sel};const far=[g.c1===a[0]?g.c2:g.c1,g.r1===a[1]?g.r2:g.r1];far[0]=Math.min(COLS,Math.max(1,far[0]+mv[0]));far[1]=Math.max(1,far[1]+mv[1]);setSel({c1:Math.min(a[0],far[0]),r1:Math.min(a[1],far[1]),c2:Math.max(a[0],far[0]),r2:Math.max(a[1],far[1])},a)}else moveAct(...mv);return}
  if(k==='Delete'||k==='Backspace'){e.preventDefault();if(XL.chartSel){const id=XL.chartSel;mut(()=>{SH().charts=SH().charts.filter(c=>c.id!==id);XL.chartSel=null});act('chDelete');return}OP.clear('val');return}
  if(k==='Escape'){if(XL.clip){XL.clip.show=false;placeSel()}if(XL.painter){XL.painter=null;$('#xwin').classList.remove('painting')}return}
  if(k.length===1&&!e.altKey){e.preventDefault();startEdit(k)}}

/* ---------- integration with the course ---------- */
XL.show=function(setup){buildExcel();const w=$('#xwin');w.classList.remove('hide');$('#wwin')&&$('#wwin').classList.add('hide');load(setup);closeBS();if(setup&&setup.bs)openBS(setup.bs);S.app='excel';render();setTimeout(()=>{SIM.log=[]},40)};
XL.hide=function(){const w=$('#xwin');if(w)w.classList.add('hide');closeMenu()};
XL.state=()=>({wb:XL.wb,act:XL.act,sel:XL.sel});
XL.cell=(a,sheet)=>{const sh=sheet!=null?(typeof sheet==='number'?XL.wb.sheets[sheet]:XL.wb.sheets.find(s=>s.name===sheet)):SH();return sh?sh.cells[a]:null};
XL.v=(a,sheet)=>{const sh=sheet!=null?(typeof sheet==='number'?XL.wb.sheets[sheet]:XL.wb.sheets.find(s=>s.name===sheet)):SH();return sh?val(a,sh):null};
XL.sh=SH;XL.RG=RG;XL.RS=RS;XL.PA=PA;XL.AD=AD;XL.each=each;XL.region=region;XL.mergeAt=mergeAt;XL.colW=colWpx;XL.rowH=rowHpx;XL.closeAll=()=>{closeMenu();closeBS()};
window.buildExcel=buildExcel;
})();
