/* ================= Excel: integration with the course + lessons ================= */
(()=>{
const $=s=>document.querySelector(s);
/* ---------- program switch (Word / Excel) ---------- */
let PROG='word';try{PROG=localStorage.getItem('wl-prog')||'word'}catch(e){}
window.CURPROG=()=>PROG;
const _allUnits=window.allUnits;window.allUnits=function(){return TOPICS.filter(t=>(t.prog||'word')===PROG)};
function setProg(p){PROG=p;try{localStorage.setItem('wl-prog',p)}catch(e){}brand()}
function brand(){const b=$('.sbrand');if(!b)return;const x=PROG==='excel';b.innerHTML=`<span class="logo" style="background:${x?'#217346':''}">${x?'X':'W'}</span><div><b>${x?'برنامج إكسل':'برنامج وورد'}</b><small>دليل التطبيق العملي · إعداد: سارة حرب</small></div>`}
const _nav=window.renderNav2;window.renderNav2=function(){_nav();const t=$('#topics');if(!t)return;const hasX=TOPICS.some(u=>u.prog==='excel');if(!hasX)return;
  t.insertAdjacentHTML('afterbegin',`<div class="progsw"><button class="w ${PROG==='word'?'on':''}" data-prog="word"><i>W</i>Word</button><button class="x ${PROG==='excel'?'on':''}" data-prog="excel"><i>X</i>Excel</button></div>`);
  t.querySelectorAll('[data-prog]').forEach(b=>b.onclick=()=>{if(b.dataset.prog===PROG)return;setProg(b.dataset.prog);const all=allUnits().filter(isUnlocked);
    let last=null;try{last=(localStorage.getItem(PKEY+'-last-'+PROG)||'').split(':')}catch(e){}const u=last&&all.find(v=>v.id===last[0]);
    if(u){const j=L(u).findIndex(z=>z.key===last[1]);openLesson(u,Math.max(0,j))}else if(all.length)openLesson(all[0],0);else openWorkspace();document.body.classList.remove('drawer')})};
window.openExcelApp=()=>{const b=document.querySelector('[data-prog="excel"]');if(b){b.click();return}setProg('excel');openWorkspace()};
const _open=window.openLesson;window.openLesson=function(u,i){if(u&&(u.prog||'word')!==PROG)setProg(u.prog||'word');_open(u,i);try{const l=L(u)[i];if(l)localStorage.setItem(PKEY+'-last-'+PROG,u.id+':'+l.key)}catch(e){}};
/* ---------- simulator hooks ---------- */
const _bs=window.buildSim;window.buildSim=function(){_bs();buildExcel();brand()};
const _ap=window.applySetup;window.applySetup=function(su={}){
  if(su.app==='excel'){(su._steps||[]).forEach(x=>x._ok=false);try{closeDialog();closeMenus();hideCtx()}catch(e){}$('#wwin').classList.add('hide');$('#startmenu').classList.remove('open');$('#splash').classList.remove('show');$('#tbword').hidden=true;XL.show(su);SIM.log=[];return}
  try{XL.hide()}catch(e){}return _ap(su)};
const _ws=window.openWorkspace;window.openWorkspace=function(){if(PROG!=='excel')return _ws();
  hideRef();CO.ws=true;CO.mode='free';CO.unit=null;CO.item=null;CO.exEl=null;hideCoach();clearHints();hideSimCard();cur().style.display='none';
  applySetup({app:'excel',file:'مساحتي'});try{const d=localStorage.getItem('wl-xws');if(d){XL.restore(d)}}catch(e){}try{localStorage.setItem(PKEY+'-last','ws')}catch(e){}renderNav2();renderHead()};
SIM.on('change',()=>{if(!CO.ws||S.app!=='excel')return;clearTimeout(window.__xwsT);window.__xwsT=setTimeout(()=>{try{localStorage.setItem('wl-xws',XL.snap())}catch(e){}},800)});
const _rh=window.renderHead;window.renderHead=function(){_rh();if(CO.ws&&PROG==='excel'){const h=$('#lhead');if(!h)return;const t=h.querySelector('h1');if(t)t.textContent='اعمل ما تريد على Excel';const dl=$('#wsDl');if(dl)dl.remove();const nw=$('#wsNew');if(nw){nw.textContent='📗 مصنف جديد';nw.onclick=()=>{localStorage.removeItem('wl-xws');openWorkspace()}}}};

/* ---------- step helpers ---------- */
const no=()=>false;
const vis=el=>!!(el&&el.getClientRects().length);
const q=s=>()=>{const e=document.querySelector(s);return vis(e)?e:null};
const TD=a=>()=>document.querySelector(`#xgw td[data-a="${a}"]`);
const XH=id=>q(`#xwin [data-xh="${id}"]`);
const ISO=t=>String(t||'').replace(/\u200e?=(?:"[^"]*"|[^\s،"<])+/g,m=>'\u2066'+m.replace(/^\u200e/,'')+'\u2069');
const S_=(el,say,done=no,act)=>({el:typeof el==='string'?q(el):el,say:ISO(say),done,act:act||(()=>{const e=(typeof el==='string'?q(el):el)();if(e)e.click()})});
const RS=()=>XL.RS(XL.sel);
const covers=r=>{const g=XL.RG(r),s=XL.sel;return !!s&&s.c1<=g.c1&&s.c2>=g.c2&&s.r1<=g.r1&&s.r2>=g.r2};
const SEL=(r,say)=>S_(TD(r.split(':')[0]),say||(r.includes(':')?`تحديد ${r} بالسحب`:`النقر على الخلية ${r}`),()=>covers(r),()=>XL.select(r));
const TAB=(k,say)=>S_(q(`#xtabs [data-xt="${k}"]`),say||`فتح تبويب «${{home:'الصفحة الرئيسية',insert:'إدراج',formulas:'الصيغ',data:'البيانات',view:'عرض',chart:'تصميم المخطط',file:'ملف'}[k]}»`,()=>k==='file'?!!XL.bs:XL.tab===k);
const BTN=(id,say,done=no,act)=>S_(XH(id),say,done,act);
const DD=(id,key,say)=>S_(XH(id),say,()=>{const m=$('#xmenu');return !!m&&m.classList.contains('open')&&m.dataset.k===key},()=>XL.openMenu(key));
const MI=(k,say,done=no)=>S_(q(`#xmenu [data-xm="${k}"]`),say,done);
const DLG=(sel,say,done=no,act)=>S_(q('#dlgs '+sel),say,done,act);
const OK=(say,done=no)=>DLG('.df .pri',say||'النقر على «موافق»',done);
const SETV=(sel,v,say)=>DLG(sel,say,()=>{const e=$('#dlgs '+sel);return !!e&&String(e.value)===String(v)},()=>{const e=$('#dlgs '+sel);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))});
const has=(a,t)=>{const c=XL.cell(a);if(!c)return false;const x=String(c.f||(c.v??''));return t instanceof RegExp?t.test(x):x.replace(/\s/g,'').toUpperCase()===String(t).replace(/\s/g,'').toUpperCase()};
const TYPE=(a,text,say,ok)=>S_(TD(a),say||`النقر على ${a} وكتابة ${text} ثم Enter`,ok||(()=>has(a,text)),()=>XL.typeIn(a,text));
const FILL=(to,say,ok)=>S_(q('#xselbox .fh'),say||`سحب مقبض التعبئة (+ أسود) حتى ${to.split(':')[1]||to}`,ok||(()=>logHas('x:fill:')),()=>XL.fillTo(to));
const lg=s=>logHas('x:'+s);
const v=(a,sh)=>XL.v(a,sh);const c_=(a,sh)=>XL.cell(a,sh)||{};const st=(a,sh)=>(XL.cell(a,sh)||{}).s||{};
const F=(a,re,val,sh)=>{const c=XL.cell(a,sh);if(!c||!c.f)return false;if(re&&!re.test(c.f.replace(/\s/g,'')))return false;if(val!=null){const x=XL.v(a,sh);return typeof val==='number'?Math.abs(x-val)<0.01:String(x)===String(val)}return true};
window.XLH={TD,XH,SEL,TAB,BTN,DD,MI,DLG,OK,SETV,TYPE,FILL,has,F,v};
/* demo ops from steps (for «شاهد» inside requirements) */
const OPS=steps=>steps.map(s=>({say:String(s.say||'').replace(/<[^>]+>/g,''),js:async()=>{let e=null;try{e=s.el()}catch(x){}if(e){await APL.showAt(e)}await s.act();await new Promise(r=>setTimeout(r,250))}}));
const RQ=(t,check,where,fix,steps)=>{const r=R(t,check,where,ISO(fix));if(steps)r.demo=OPS(steps);return r};
const SU=(data,o={})=>({app:'excel',file:o.file||'مصنف1',act:o.act||'A1',sheets:o.sheets||[{name:'ورقة1',data:data||[],...(o.sh||{})}],...o});
const LES=(t,setup,steps,check,hint,g)=>{steps.forEach(s=>{const d=s.done;s.done=()=>{if(s._ok)return true;let r=false;try{r=!!d()}catch(e){}if(r)s._ok=true;return r}});
  return {t,setup:{...setup,_steps:steps},steps,check:check||(()=>steps[steps.length-1].done()),hint,g}};

/* ---------- data (same as the exercises file) ---------- */
const D1=[['المادة','السعر','الكمية','الوحدة'],['دفتر',5,30,'قطعة'],['قلم',2,50,'قطعة'],['حقيبة',60,8,'قطعة'],['آلة حاسبة',45,12,'قطعة']];
const D2=[['الاسم','القسم','الراتب','العلاوة','تاريخ التعيين','الهاتف'],['أحمد','المحاسبة',2500,0.05,44422,'0599976084'],['ليان','المبيعات',3900,0.15,43419,'0599322527'],['محمد','المحاسبة',3000,0.2,43285,'0599512648'],['سارة','الإدارة',5400,0.2,43844,'0599381270'],['يوسف','المحاسبة',2100,0.15,43996,'0599433934'],['رهف','الحاسوب',4700,0.1,43605,'0599286055'],['خالد','المبيعات',3400,0.05,45177,'0599440937'],['نور','المبيعات',2800,0.15,43796,'0599807243'],['عمر','المبيعات',4800,0.2,43749,'0599899943'],['جنى','الإدارة',4200,0.15,44075,'0599269014']];
const D3=[['#','الاسم','الشعبة','الجنس','العلامة','المدينة'],...[['أحمد',38,'ذكر',59,'نابلس'],['ليان',60,'أنثى',65,'جنين'],['محمد',38,'ذكر',45,'نابلس'],['سارة',38,'أنثى',65,'رام الله'],['يوسف',38,'ذكر',54,'رام الله'],['رهف',53,'أنثى',89,'الخليل'],['خالد',38,'ذكر',56,'الخليل'],['نور',38,'أنثى',93,'رام الله'],['عمر',53,'ذكر',52,'الخليل'],['جنى',53,'أنثى',58,'رام الله'],['زيد',38,'ذكر',94,'رام الله'],['مريم',60,'أنثى',64,'الخليل'],['حسن',38,'ذكر',55,'جنين'],['دانة',53,'أنثى',45,'رام الله'],['علي',38,'ذكر',98,'رام الله'],['لمى',60,'أنثى',85,'رام الله'],['سامي',60,'ذكر',52,'جنين'],['هبة',53,'أنثى',78,'رام الله'],['فادي',53,'ذكر',68,'الخليل'],['ريم',38,'أنثى',59,'رام الله']].map((r,i)=>[i+1,...r])];
const D4=[['المادة','السعر','الكمية','الإجمالي','نسبة الخصم','قيمة الخصم','الصافي'],['شاشة',650,3,null,0.1],['طابعة',420,2,null,0.05],['لوحة مفاتيح',35,10,null,0],['فأرة',20,15,null,0.15],['سماعات',55,6,null,0.1]];
const D5=[['الطالب','رياضيات','علوم','عربي','المجموع','المعدّل'],['أحمد',74,84,68],['ليان',62,53,56],['محمد',100,88,45],['سارة',66,77,74],['يوسف',83,null,66],['رهف',80,84,89],['خالد',47,91,69],['نور',55,90,73],['عمر',91,72,55],['جنى',55,60,48]];
const D6=[['الفرع','الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع'],['نابلس',120,150,135,170],['الخليل',140,130,160,180],['رام الله',160,175,170,200],['جنين',90,110,105,130]];
const D6b=[['التقدير','عدد الطلاب'],['ممتاز',12],['جيد جدًّا',18],['جيد',9],['مقبول',5],['راسب',3]];
const D6c=[['الأسبوع','الزيارات'],...[30,45,42,60,75,70,88,95].map((x,i)=>['أسبوع '+(i+1),x])];
const D7=[['الطالب','الشعبة','الجنس','العلامة','النتيجة','التقدير'],['أحمد',38,'ذكر',97],['ليان',53,'أنثى',39],['محمد',38,'ذكر',53],['سارة',53,'أنثى',82],['يوسف',53,'ذكر',37],['رهف',53,'أنثى',97],['خالد',38,'ذكر',87],['نور',38,'أنثى',59],['عمر',53,'ذكر',46],['جنى',53,'أنثى',77],['زيد',38,'ذكر',81],['مريم',53,'أنثى',67]];
const fmtD2={colW:{1:80,2:80,3:72,4:60,5:96,6:96}};
const W2=()=>[['A1',D2,0]];

/* ================= x1: الواجهة والملفات والحافظة والماوس ================= */
const X1L=[
 LES('التعرّف على الخلية ومربع الاسم',SU([['A1',D1,1]]),[SEL('C3','النقر على الخلية C3 (العمود C، الصف 3)'),S_(XH('namebox'),'لاحظ «مربع الاسم»: يعرض عنوان الخلية C3. انقر عليه',()=>lg('nameboxFocus')),
   S_(XH('namebox'),'اكتب K20 في مربع الاسم ثم Enter للانتقال',()=>XL.RS(XL.sel)==='K20',()=>XL.select('K20'))],null,'عنوان الخلية = حرف العمود + رقم الصف، مثل C3.','الواجهة'),
 LES('الكتابة في خلية وشريط الصيغة',SU([['A1',D1,1]]),[TYPE('A7','مسطرة','النقر على A7 وكتابة «مسطرة» ثم Enter'),TYPE('B7','3','في B7 اكتب 3 ثم Enter'),SEL('B7','النقر على B7 مرة أخرى: محتواها يظهر في شريط الصيغة fx')],null,'الكتابة تظهر في الخلية وفي «شريط الصيغة» معًا.','الواجهة'),
 LES('مصنف جديد',SU([['A1',D1,1]],{file:'المشتريات'}),[TAB('file','النقر على «ملف»'),S_(XH('bs-new'),'«جديد»',()=>XL.bs==='new'),S_(XH('bs-blank'),'«مصنف فارغ» (أو Ctrl + N)',()=>lg('newwb'))],()=>lg('newwb'),'المصنف = ملف Excel، وفيه أوراق عمل.','الملفات'),
 LES('حفظ باسم',SU([['A1',D1,1]]),[TAB('file','«ملف»'),S_(XH('bs-saveas'),'«حفظ باسم» (أو F12)',()=>!!$('#dlgs #xsn')),SETV('#xsn','SaraHarb_246049','كتابة اسم الملف: اسمك_رقمك الجامعي'),DLG('.df .pri','«حفظ»',()=>lg('save:'))],()=>lg('save:'),'الامتداد ‎.xlsx يُضاف تلقائيًّا.','الملفات'),
 LES('حفظ نسخة PDF',SU([['A1',D1,1]]),[S_(XH('namebox'),'اضغط F12 (حفظ باسم)',()=>!!$('#dlgs #xst'),()=>XL.dlg.save()),SETV('#xst','pdf','«حفظ بنوع» ← PDF'),DLG('.df .pri','«حفظ»',()=>lg('savePdf'))],()=>lg('savePdf'),null,'الملفات'),
 LES('إخفاء الأشرطة وإظهارها',SU([['A1',D1,1]]),[BTN('ribToggle','طيّ الشريط (أو Ctrl + F1)',()=>lg('ribbon:off'),()=>{if(XL.ribbonOn)$('#xwin [data-xh="ribToggle"]').click()}),BTN('ribToggle','إظهاره مرة أخرى',()=>lg('ribbon:on')&&XL.ribbonOn,()=>{if(!XL.ribbonOn)$('#xwin [data-xh="ribToggle"]').click()})],null,null,'الواجهة'),
 LES('شريط أدوات الوصول السريع',SU([['A1',D1,1]]),[BTN('qcust','السهم ▾ في شريط الوصول السريع',()=>!!$('#xmenu [data-xh="qadd-print"]')),S_(XH('qadd-print'),'«طباعة سريعة»',()=>!!XL.qat.qprint)],()=>!!XL.qat.qprint,null,'الواجهة'),
 LES('نسخ ولصق',SU([['A1',D1,1]]),[SEL('A1:D5','تحديد الجدول A1:D5 بالسحب'),BTN('copy','«نسخ» (Ctrl + C) — يظهر إطار متحرّك',()=>lg('copy')),SEL('F1','النقر على F1'),BTN('paste','«لصق» (Ctrl + V)',()=>has('F1','المادة')&&has('I5','قطعة'),()=>XL.op.paste())],()=>has('I5','قطعة'),'الحافظة نفسها التي شُرحت في Word.','الحافظة'),
 LES('لصق خاص: تبديل الصفوف والأعمدة',SU([['A1',D1,1]]),[SEL('A1:D5','تحديد A1:D5'),BTN('copy','«نسخ»',()=>lg('copy')),SEL('F1','النقر على F1'),DD('paste','paste','سهم «لصق» ▾'),MI('p:transpose','«تبديل الصفوف والأعمدة»',()=>lg('paste:transpose'))],()=>has('F1','المادة')&&has('F4','الوحدة')&&has('J1','آلة حاسبة'),'العناوين تصبح عمودًا، والمواد تصبح أعمدة.','الحافظة'),
 LES('قص ونقل',SU([['A1',D1,1]]),[SEL('B1:B5','تحديد عمود «السعر» B1:B5'),BTN('cut','«قص» (Ctrl + X)',()=>lg('cut')),SEL('F1','النقر على F1'),BTN('paste','«لصق»',()=>has('F1','السعر'),()=>XL.op.paste())],()=>has('F1','السعر')&&!XL.cell('B1'),null,'الحافظة'),
 LES('نسخ التنسيق',SU([['A1',D1,1],['F1',[['اسم','عدد'],['أ',1]]]]),[SEL('A1','النقر على عنوان منسّق (A1)'),BTN('painter','الفرشاة «نسخ التنسيق»',()=>lg('painter')),SEL('F1:G1','السحب فوق F1:G1')],()=>lg('painted')&&!!st('F1').fill,null,'الحافظة'),
 LES('شريط الحالة: المجموع والمتوسط',SU([['A1',D1,1]]),[SEL('C2:C5','تحديد أرقام الكمية C2:C5'),S_(XH('status'),'انظر أسفل النافذة: المتوسط 25 · العدد 4 · المجموع 100',()=>covers('C2:C5'))],null,'لا حاجة لصيغة لمعرفة المجموع بسرعة.','الواجهة'),
 LES('مقبض التعبئة: سلسلة أرقام (+ أسود رفيع)',SU([]),[TYPE('A1','1','A1: اكتب 1'),TYPE('A2','2','A2: اكتب 2'),SEL('A1:A2','تحديد A1:A2'),FILL('A1:A11','الوقوف على المربع الصغير حتى يصبح المؤشر + أسود، ثم السحب حتى A11',()=>v('A11')===11)],null,'رقمان يحدّدان مقدار الزيادة.','أشكال المؤشر'),
 LES('مقبض التعبئة: الأيام والأشهر',SU([]),[TYPE('A1','السبت','A1: «السبت»'),SEL('A1','تحديد A1'),FILL('A1:A7','السحب بالمقبض حتى A7',()=>v('A7')==='الجمعة'),TYPE('B1','يناير','B1: «يناير»'),SEL('B1','تحديد B1'),FILL('B1:B12','السحب حتى B12',()=>v('B12')==='ديسمبر')],null,null,'أشكال المؤشر'),
 LES('النقل بالسهم الرباعي ✥',SU([['A1',[['دفتر'],['قلم'],['حقيبة']]]]),[SEL('A1:A3','تحديد A1:A3'),S_(q('#xselbox .ed.er'),'الوقوف على حدّ التحديد حتى يصبح ✥ ثم السحب إلى D1',()=>has('D1','دفتر'),()=>XL.moveRange('D1',false))],()=>has('D3','حقيبة')&&!XL.cell('A1'),'مع الضغط على Ctrl يصبح نسخًا (+ صغيرة).','أشكال المؤشر'),
 LES('عرض العمود ↔ والاحتواء التلقائي',SU([['A1',[['آلة حاسبة علمية متطورة'],['قلم']]]]),[S_(q('#xgw [data-rzc="1"]'),'نقر مزدوج على الحد بين A و B (المؤشر ↔) = احتواء تلقائي',()=>XL.colW(1)>120,()=>XL.op.colAuto(1))],null,'أو اسحب الحد لتغيير العرض يدويًّا.','أشكال المؤشر'),
 LES('تحديد عمود وصف بالسهم الأسود',SU([['A1',D1,1]]),[S_(q('#xgw [data-ch="2"]'),'النقر على حرف العمود B (سهم أسود ⬇)',()=>lg('selCol:B'),()=>q('#xgw [data-ch="2"]')().dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}))||document.dispatchEvent(new MouseEvent('mouseup'))),
   S_(q('#xgw [data-rh="3"]'),'النقر على رقم الصف 3 (سهم أسود ⬅)',()=>lg('selRow:3'),()=>{q('#xgw [data-rh="3"]')().dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}));document.dispatchEvent(new MouseEvent('mouseup'))})],null,null,'أشكال المؤشر')];
const X1T=[
 {t:'تطبيق: مصنف جديد ومربع الاسم والحفظ',kind:'do',setup:SU([],{file:'مصنف1'}),reqs:[
  RQ('اسمك في D4',()=>!!XL.cell('D4')&&String(v('D4')).length>1,TD('D4'),'مربع الاسم ← D4 ← Enter ← كتابة الاسم',[S_(XH('namebox'),'مربع الاسم ← D4',()=>covers('D4'),()=>XL.select('D4')),TYPE('D4','سارة حرب','كتابة الاسم')]),
  RQ('الرقم الجامعي في K20',()=>!!XL.cell('K20'),XH('namebox'),'مربع الاسم ← K20 ← Enter ← كتابة الرقم',[S_(XH('namebox'),'مربع الاسم ← K20',()=>covers('K20'),()=>XL.select('K20')),TYPE('K20','246049','كتابة الرقم')]),
  RQ('«طباعة سريعة» في شريط الوصول السريع',()=>!!XL.qat.qprint,XH('qcust'),'السهم ▾ في شريط الوصول السريع ← طباعة سريعة',[BTN('qcust','▾'),S_(XH('qadd-print'),'«طباعة سريعة»',no)]),
  RQ('حُفظ باسمك',()=>lg('save:')&&XL.file.where,q('#xtabs [data-xt="file"]'),'ملف ← حفظ باسم ← الاسم ← حفظ',[S_(XH('qsave'),'زر الحفظ',no,()=>XL.dlg.save()),SETV('#xsn','SaraHarb_246049','الاسم'),DLG('.df .pri','حفظ')]),
  RQ('نسخة PDF',()=>lg('savePdf'),q('#xtabs [data-xt="file"]'),'F12 ← حفظ بنوع: PDF ← حفظ',[S_(XH('namebox'),'F12',no,()=>XL.dlg.save()),SETV('#xst','pdf','PDF'),DLG('.df .pri','حفظ')])]},
 {t:'تطبيق: الحافظة',kind:'do',setup:SU([['A1',D1,1]]),reqs:[
  RQ('نسخة من الجدول في H1',()=>has('H1','المادة')&&has('K5','قطعة'),TD('H1'),'تحديد A1:D5 ← نسخ ← H1 ← لصق',[SEL('A1:D5'),BTN('copy','نسخ'),SEL('H1'),BTN('paste','لصق',no,()=>XL.op.paste())]),
  RQ('نسخة مبدّلة (صفوف ↔ أعمدة) في A8',()=>has('A8','المادة')&&has('A11','الوحدة')&&has('E8','آلة حاسبة'),TD('A8'),'نسخ الجدول ← A8 ← سهم لصق ← تبديل الصفوف والأعمدة',[SEL('A1:D5'),BTN('copy','نسخ'),SEL('A8'),DD('paste','paste','سهم لصق'),MI('p:transpose','تبديل')]),
  RQ('مجموع الكمية مكتوب في F2 (من شريط الحالة)',()=>v('F2')===100,TD('F2'),'تحديد C2:C5 ← قراءة المجموع أسفل النافذة ← كتابته في F2',[SEL('C2:C5','تحديد الكمية'),TYPE('F2','100','كتابة 100')])]},
 {t:'تطبيق: أشكال مؤشر الماوس',kind:'do',setup:SU([]),reqs:[
  RQ('الأرقام 1 إلى 10 في A1:A10',()=>[...Array(10)].every((_,i)=>v('A'+(i+1))===i+1),TD('A1'),'1 و 2 ← تحديدهما ← السحب بمقبض التعبئة',[TYPE('A1','1'),TYPE('A2','2'),SEL('A1:A2'),FILL('A1:A10')]),
  RQ('أيام الأسبوع في B1:B7',()=>v('B1')==='السبت'&&v('B7')==='الجمعة',TD('B1'),'«السبت» ← السحب بالمقبض',[TYPE('B1','السبت'),SEL('B1'),FILL('B1:B7')]),
  RQ('الأيام نُسخت إلى D1:D7 (سحب مع Ctrl)',()=>v('D1')==='السبت'&&v('D7')==='الجمعة'&&v('B1')==='السبت',TD('D1'),'تحديد B1:B7 ← سحب الحد ✥ مع Ctrl إلى D1',[SEL('B1:B7'),S_(q('#xselbox .ed.er'),'سحب مع Ctrl',no,()=>XL.moveRange('D1',true))]),
  RQ('العمود A مخفي',()=>!!XL.sh().hidC[1],q('#xgw [data-ch="1"]'),'زر يمين على حرف A ← إخفاء',[SEL('A1'),S_(q('#xgw [data-ch="1"]'),'زر يمين ← إخفاء',no,()=>{XL.select('A1:A40');XL.op.hideC()})])]}];

/* ================= x2: ورقة العمل ================= */
const SH2=()=>SU(W2(),{sh:fmtD2});
const X2L=[
 LES('إضافة ورقة وإعادة تسميتها',SH2(),[BTN('addsheet','زر ⊕ بجانب الأوراق (Shift + F11)',()=>XL.wb.sheets.length>1),S_(()=>document.querySelector('#xsheets .xst.on'),'نقر مزدوج على تبويب الورقة الجديدة',()=>!!$('#xsheets .xstin')||XL.wb.sheets.some(s=>s.name==='يناير'),()=>XL.renameInline(XL.wb.cur)),
   S_(q('#xsheets .xstin'),'كتابة «يناير» ثم Enter',()=>XL.wb.sheets.some(s=>s.name==='يناير'),()=>{const i=$('#xsheets .xstin');i.value='يناير';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})],()=>XL.wb.sheets.some(s=>s.name==='يناير'),null,'الأوراق'),
 LES('لون علامة التبويب',SH2(),[S_(()=>document.querySelector('#xsheets .xst.on'),'زر يمين على تبويب الورقة ← «لون علامة التبويب»',()=>{const m=$('#xmenu');return m.classList.contains('open')&&m.dataset.k==='tabColor'},()=>{XL.ctxTabI=XL.wb.cur;XL.openMenu('format');setTimeout(()=>{const b=$('#xmenu [data-xm="f:tabColor"]');b&&b.click()},50)}),
   S_(q('#xmenu [data-xm="tab:#00b050"]'),'اختيار الأخضر',()=>XL.sh().color==='#00b050')],()=>!!XL.sh().color,null,'الأوراق'),
 LES('حذف ورقة',SU(W2(),{sheets:[{name:'ورقة1',data:W2()},{name:'فارغة',data:[]}],act:'A1'}),[S_(q('#xsheets [data-si="1"]'),'زر يمين على تبويب «فارغة»',()=>$('#xmenu').classList.contains('open'),()=>{XL.ctxTabI=1;const t=q('#xsheets [data-si="1"]')();const r=t.getBoundingClientRect();t.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:r.left+5,clientY:r.top+5}))}),
   MI('t:del','«حذف»',()=>XL.wb.sheets.length===1)],()=>!XL.wb.sheets.some(s=>s.name==='فارغة'),null,'الأوراق'),
 LES('نسخ ورقة (سحب التبويب مع Ctrl)',SH2(),[S_(()=>document.querySelector('#xsheets .xst.on'),'سحب تبويب الورقة مع الضغط على Ctrl (يظهر + صغير)',()=>XL.wb.sheets.length>1,()=>XL.op.copySheet(0,1))],()=>XL.wb.sheets.some(s=>/\(2\)/.test(s.name)),'أو زر يمين ← نقل أو نسخ ← ✓ إنشاء نسخة.','الأوراق'),
 LES('إدراج عمود',SH2(),[S_(q('#xgw [data-ch="3"]'),'زر يمين على حرف C ← «إدراج»',()=>lg('insCol:C'),()=>{XL.select('C1:C40');XL.op.insCol()}),TYPE('C1','سنوات الخبرة','كتابة العنوان في C1')],()=>has('C1','سنوات الخبرة')&&has('D1','الراتب'),'يُدرج العمود الجديد قبل العمود المحدَّد.','الأعمدة والصفوف'),
 LES('إدراج صف وحذف صف',SH2(),[S_(q('#xgw [data-rh="5"]'),'زر يمين على رقم الصف 5 ← «إدراج»',()=>lg('insRow:5'),()=>{XL.select('A5:N5');XL.op.insRow()}),S_(q('#xgw [data-rh="11"]'),'زر يمين على رقم صف «عمر» (11 بعد الإدراج) ← «حذف»',()=>!Object.values(XL.sh().cells).some(c=>c.v==='عمر'),()=>{XL.select('A11:N11');XL.op.delRow()})],null,null,'الأعمدة والصفوف'),
 LES('إخفاء عمود وإظهاره',SH2(),[S_(q('#xgw [data-ch="6"]'),'زر يمين على حرف F (الهاتف) ← «إخفاء»',()=>!!XL.sh().hidC[6]||lg('showC'),()=>{XL.select('F1:F40');XL.op.hideC()}),S_(q('#xgw [data-ch="5"]'),'تحديد E و G معًا ← زر يمين ← «إظهار»',()=>lg('showC')||lg('unhideDrag'),()=>{XL.select('E1:G40');XL.op.showC()})],()=>!XL.sh().hidC[6]&&lg('hideC'),'أو اسحب على مكان العمود المخفي (⇹).','الأعمدة والصفوف'),
 LES('عرض العمود وارتفاع الصف',SH2(),[S_(q('#xgw [data-ch="1"]'),'زر يمين على حرف A ← «عرض العمود…»',()=>!!$('#dlgs #xpd'),()=>{XL.select('A1:A40');document.querySelector('#xwin [data-xh="format"]').click();setTimeout(()=>$('#xmenu [data-xm="f:colW"]').click(),30)}),SETV('#xpd','22','كتابة 22'),OK('موافق',()=>lg('colW:22')),
   S_(q('#xgw [data-rh="1"]'),'زر يمين على رقم 1 ← «ارتفاع الصف…» ← 28',()=>lg('rowH:28'),()=>{XL.select('A1:N1');XL.op.rowH(28)})],null,null,'الأعمدة والصفوف'),
 LES('دمج وتوسيط عنوان',SU([['A1',[['كشف رواتب الموظفين']]],['A2',D2,1]],{sh:fmtD2}),[SEL('A1:F1','تحديد A1:F1'),BTN('merge','«دمج وتوسيط»',()=>!!XL.mergeAt(1,1)),BTN('bold','«غامق»',()=>!!st('A1').b),S_(XH('fsize'),'حجم الخط 16',()=>st('A1').fs===19,()=>XL.op.fsize(16))],null,null,'تنسيق الخلايا'),
 LES('تنسيق الأرقام: عملة ونسبة وتاريخ ونص',SH2(),[SEL('C2:C11','تحديد الرواتب C2:C11'),S_(XH('nf'),'تنسيق الأرقام ← «عملة»',()=>st('C2').nf==='cur',()=>XL.op.nf('cur')),SEL('D2:D11','تحديد العلاوة D2:D11'),BTN('pct','زر «%»',()=>st('D2').nf==='pct'),SEL('E2:E11','تحديد التاريخ E2:E11'),S_(XH('nf'),'«تاريخ قصير»',()=>st('E2').nf==='date',()=>XL.op.nf('date'))],null,'التنسيق يغيّر شكل الرقم فقط، لا قيمته.','تنسيق الخلايا'),
 LES('الحدود والتعبئة ولون الخط',SH2(),[SEL('A1:F11','تحديد الجدول'),DD('borders','borders','سهم «حدود» ▾'),MI('b:all','«كل الحدود»',()=>!!st('C5').brd),SEL('A1:F1','تحديد صف العناوين'),DD('fill','fill','«لون التعبئة» ▾'),MI('fill:#0070c0','أزرق',()=>st('A1').fill==='#0070c0'),DD('fcolor','fcolor','«لون الخط» ▾'),MI('fcolor:#ffffff','أبيض',()=>st('A1').col==='#ffffff')],null,null,'تنسيق الخلايا'),
 LES('التنسيق الشرطي: أكبر من',SH2(),[SEL('C2:C11','تحديد الرواتب'),DD('cond','cond','«تنسيق شرطي» ▾'),MI('c:gt','قواعد تمييز الخلايا ← «أكبر من…»',()=>!!$('#dlgs #xcv')),SETV('#xcv','4000','كتابة 4000'),OK('مع تعبئة خضراء ← موافق',()=>XL.sh().cf.some(r=>r.type==='gt'&&+r.val===4000))],null,'غيّر راتبًا إلى 4500 وشاهد اللون يظهر وحده.','التنسيق الشرطي'),
 LES('أشرطة البيانات ومجموعات الأيقونات',SH2(),[SEL('D2:D11','تحديد العلاوة'),DD('cond','cond','«تنسيق شرطي» ▾'),MI('c:bar','«أشرطة البيانات»',()=>XL.sh().cf.some(r=>r.type==='bar')),SEL('C2:C11','تحديد الرواتب'),DD('cond','cond','«تنسيق شرطي» ▾'),MI('c:icons','«مجموعات الأيقونات»',()=>XL.sh().cf.some(r=>r.type==='icons'))],null,null,'التنسيق الشرطي')];
const X2T=[
 {t:'تطبيق: الأوراق والأعمدة والصفوف',kind:'do',setup:SH2(),reqs:[
  RQ('ورقة باسم «يناير» بتبويب أخضر',()=>XL.wb.sheets.some(s=>s.name==='يناير'&&s.color==='#00b050'),XH('addsheet'),'⊕ ← نقر مزدوج ← يناير ← زر يمين ← لون علامة التبويب ← أخضر',[BTN('addsheet','⊕',no),S_(()=>document.querySelector('#xsheets .xst.on'),'إعادة تسمية',no,()=>XL.op.renameSheet(XL.wb.cur,'يناير')),S_(()=>document.querySelector('#xsheets .xst.on'),'لون أخضر',no,()=>XL.op.tabColor('#00b050'))]),
  RQ('نسخة من ورقة الرواتب',()=>XL.wb.sheets.some(s=>/ورقة1 \(\d\)/.test(s.name)),q('#xsheets [data-si="0"]'),'سحب تبويب «ورقة1» مع Ctrl، أو زر يمين ← نقل أو نسخ ← ✓ إنشاء نسخة',[S_(q('#xsheets [data-si="0"]'),'سحب مع Ctrl',no,()=>XL.op.copySheet(0,1)),S_(q('#xsheets [data-si="0"]'),'العودة إلى ورقة1',no,()=>XL.op.goSheet(0))]),
  RQ('عمود «سنوات الخبرة» بين القسم والراتب',()=>XL.wb.sheets.some(s=>s.name==='ورقة1'&&XL.v('C1','ورقة1')==='سنوات الخبرة'&&XL.v('D1','ورقة1')==='الراتب'),q('#xgw [data-ch="3"]'),'زر يمين على C ← إدراج ← كتابة العنوان',[S_(q('#xgw [data-ch="3"]'),'إدراج',no,()=>{XL.op.goSheet(0);XL.select('C1:C40');XL.op.insCol()}),TYPE('C1','سنوات الخبرة')]),
  RQ('حُذف صف «عمر»',()=>{const s=XL.wb.sheets.find(x=>x.name==='ورقة1');return !!s&&!Object.values(s.cells).some(c=>c.v==='عمر')},q('#xgw [data-rh="10"]'),'زر يمين على رقم صف «عمر» ← حذف',[S_(q('#xgw [data-rh="10"]'),'حذف الصف',no,()=>{XL.op.goSheet(0);const s=XL.sh();const a=Object.keys(s.cells).find(k=>s.cells[k].v==='عمر');const r=XL.PA(a)[1];XL.select('A'+r+':N'+r);XL.op.delRow()})]),
  RQ('عرض العمود A = 22',()=>{const s=XL.wb.sheets.find(x=>x.name==='ورقة1');return !!s&&Math.abs((s.colW[1]||72)-(22*7.5+5))<3},q('#xgw [data-ch="1"]'),'زر يمين على A ← عرض العمود ← 22',[S_(q('#xgw [data-ch="1"]'),'عرض 22',no,()=>{XL.op.goSheet(0);XL.select('A1:A40');XL.op.colW(22)})])]},
 {t:'تطبيق: تنسيق كشف الرواتب',kind:'do',setup:SU([['A1',D2,0]],{sh:fmtD2}),reqs:[
  RQ('الراتب بتنسيق عملة',()=>st('C2').nf==='cur'&&st('C11').nf==='cur',TD('C2'),'تحديد C2:C11 ← تنسيق الأرقام ← عملة',[SEL('C2:C11'),S_(XH('nf'),'عملة',no,()=>XL.op.nf('cur'))]),
  RQ('العلاوة نسبة مئوية',()=>st('D2').nf==='pct'&&st('D11').nf==='pct',TD('D2'),'تحديد D2:D11 ← زر %',[SEL('D2:D11'),BTN('pct','%')]),
  RQ('التاريخ تاريخ قصير',()=>st('E2').nf==='date',TD('E2'),'تحديد E2:E11 ← تاريخ قصير',[SEL('E2:E11'),S_(XH('nf'),'تاريخ قصير',no,()=>XL.op.nf('date'))]),
  RQ('كل الحدود للجدول',()=>!!st('A1').brd&&!!st('F11').brd,TD('A1'),'تحديد A1:F11 ← حدود ← كل الحدود',[SEL('A1:F11'),DD('borders','borders','حدود'),MI('b:all','كل الحدود')]),
  RQ('العناوين: تعبئة ملوّنة وخط أبيض غامق',()=>!!st('A1').fill&&st('A1').fill!=='#ffffff'&&st('A1').col==='#ffffff'&&!!st('A1').b,TD('A1'),'تحديد A1:F1 ← لون التعبئة ← لون الخط أبيض ← غامق',[SEL('A1:F1'),DD('fill','fill','تعبئة'),MI('fill:#0070c0','أزرق'),DD('fcolor','fcolor','لون الخط'),MI('fcolor:#ffffff','أبيض'),BTN('bold','غامق')]),
  RQ('تنسيق شرطي: الراتب > 4000 أخضر',()=>XL.sh().cf.some(r=>r.type==='gt'&&+r.val===4000),TD('C2'),'تحديد الرواتب ← تنسيق شرطي ← أكبر من ← 4000',[SEL('C2:C11'),DD('cond','cond','تنسيق شرطي'),MI('c:gt','أكبر من'),SETV('#xcv','4000','4000'),OK()]),
  RQ('أشرطة بيانات على العلاوة',()=>XL.sh().cf.some(r=>r.type==='bar'),TD('D2'),'تحديد D2:D11 ← تنسيق شرطي ← أشرطة البيانات',[SEL('D2:D11'),DD('cond','cond','تنسيق شرطي'),MI('c:bar','أشرطة البيانات')])]}];

/* ================= x3: قائمة البيانات ================= */
const SH3=()=>SU([['A1',D3,1]],{sh:{colW:{1:34,2:72,3:60,4:60,5:60,6:80}}});
const dvdlg=()=>[TAB('data','تبويب «البيانات»'),DD('dv','dv','«التحقق من صحة البيانات» ▾'),MI('v:dlg','«التحقق من صحة البيانات…»',()=>!!$('#dlgs #dvt'))];
const X3L=[
 LES('قائمة منسدلة',SH3(),[SEL('C2:C21','تحديد عمود الشعبة C2:C21'),...dvdlg(),SETV('#dvt','list','السماح: «قائمة»'),SETV('#dvsrc','38,53,60','المصدر: 38,53,60'),OK('موافق',()=>XL.sh().dv.some(d=>d.type==='list')),SEL('C2','انقر C2: يظهر سهم القائمة ▾')],null,'تمنع كتابة شعبة غير موجودة.','التحقق من صحة البيانات'),
 LES('عدد صحيح من 0 إلى 100',SH3(),[SEL('E2:E21','تحديد العلامات E2:E21'),...dvdlg(),SETV('#dvt','whole','السماح: «عدد صحيح»'),SETV('#dvmin','0','الحد الأدنى 0'),SETV('#dvmax','100','الحد الأقصى 100'),OK('موافق',()=>XL.sh().dv.some(d=>d.type==='whole'))],null,'جرّب كتابة 120 بعد ذلك: تظهر رسالة خطأ.','التحقق من صحة البيانات'),
 LES('رسالة إدخال ورسالة خطأ',SH3(),[SEL('E2:E21','تحديد العلامات'),...dvdlg(),SETV('#dvt','whole','عدد صحيح'),SETV('#dvmin','0','0'),SETV('#dvmax','100','100'),S_(q('#dlgs [data-dt="p"]'),'تبويب «رسالة إدخال»',()=>!$('#dlgs [data-dp="p"]').hidden),SETV('#dvpm','العلامة من 0 إلى 100','الرسالة'),S_(q('#dlgs [data-dt="e"]'),'تبويب «تنبيه إلى الخطأ»',()=>!$('#dlgs [data-dp="e"]').hidden),SETV('#dvem','علامة غير صحيحة','رسالة الخطأ'),OK('موافق',()=>XL.sh().dv.some(d=>d.prompt))],null,null,'التحقق من صحة البيانات'),
 LES('وضع دائرة حول البيانات غير الصالحة',SU([['A1',D3.map((r,i)=>i===5?[r[0],r[1],r[2],r[3],120,r[5]]:r),1]],{sh:{dv:[{rng:'E2:E21',type:'whole',min:0,max:100}],colW:{1:34}}}),[TAB('data'),DD('dv','dv','سهم «التحقق من صحة البيانات»'),MI('v:circle','«وضع دائرة حول البيانات غير الصالحة»',()=>!!XL.sh().circles)],null,'تظهر دائرة حمراء حول 120.','التحقق من صحة البيانات'),
 LES('فرز تصاعدي وتنازلي',SH3(),[SEL('B2','النقر في عمود الاسم'),TAB('data'),BTN('sortAsc','«فرز تصاعدي» (أ ← ي)',()=>lg('sort:B:asc')),SEL('E2','النقر في عمود العلامة'),BTN('sortDesc','«فرز تنازلي» (الأكبر أولًا)',()=>lg('sort:E:desc'))],()=>v('E2')===98,'Excel يحدّد الجدول كله تلقائيًّا ويبقى العنوان مكانه.','الفرز'),
 LES('فرز مخصص بمستويين',SH3(),[SEL('B3','النقر داخل الجدول'),TAB('data'),BTN('sortCustom','«فرز»',()=>!!$('#dlgs #xlvls')),SETV('.lvl .lc','3','فرز حسب: الشعبة'),S_(q('#dlgs #xaddlv'),'«+ إضافة مستوى»',()=>$$('#dlgs .lvl').length>1),DLG('.lvl:nth-child(2) .lc','ثم حسب: العلامة',()=>$('#dlgs .lvl:nth-child(2) .lc')?.value==='5',()=>{const e=$('#dlgs .lvl:nth-child(2) .lc');e.value='5'}),DLG('.lvl:nth-child(2) .lo','الترتيب: من الأكبر إلى الأصغر',()=>$('#dlgs .lvl:nth-child(2) .lo')?.value==='d',()=>{$('#dlgs .lvl:nth-child(2) .lo').value='d'}),OK('موافق',()=>lg('sortCustom:C+,E-'))],()=>lg('sortCustom:C+,E-'),null,'الفرز'),
 LES('التصفية حسب قيمة',SH3(),[SEL('B2','النقر داخل الجدول'),TAB('data'),BTN('filter','«تصفية» — تظهر أسهم على العناوين',()=>!!XL.sh().filter),S_(XH('fdd-C'),'سهم «الشعبة»',()=>$('#xmenu').dataset.k==='filter',()=>XL.dlg.filter(3)),S_(q('#xmenu [data-all]'),'إلغاء «تحديد الكل»',()=>{const a=$('#xmenu [data-all]');return a&&!a.checked},()=>{const a=$('#xmenu [data-all]');a.checked=false;a.dispatchEvent(new Event('change'))}),
   S_(q('#xmenu .xfl input[value="53"]'),'✓ 53 فقط',()=>{const i=$('#xmenu .xfl input[value="53"]');return !!i&&i.checked},()=>{$('#xmenu .xfl input[value="53"]').checked=true}),S_(q('#xmenu [data-xm="fok:3"]'),'«موافق»',()=>lg('crit:C'))],()=>lg('crit:C')&&Object.keys(XL.sh().fHid).length>0,'الصفوف الأخرى مخفية فقط، لم تُحذف.','التصفية'),
 LES('عوامل تصفية الأرقام: أكبر من',SU([['A1',D3,1]],{sh:{filter:{rng:'A1:F21',crit:{}},colW:{1:34}}}),[S_(XH('fdd-E'),'سهم «العلامة»',()=>$('#xmenu').dataset.k==='filter',()=>XL.dlg.filter(5)),S_(q('#xmenu [data-xh="numfilters"]'),'«عوامل تصفية الأرقام ▸»',()=>{const n=$('#xmenu .xnf');return !!n&&!n.hidden}),S_(q('#xmenu [data-xm="fo:>:5"]'),'«أكبر من…»',()=>!!$('#dlgs #xpd')),SETV('#xpd','80','80'),OK('موافق',()=>lg('crit:E'))],null,null,'التصفية'),
 LES('أعلى 10 ومسح التصفية',SU([['A1',D3,1]],{sh:{filter:{rng:'A1:F21',crit:{}},colW:{1:34}}}),[S_(XH('fdd-E'),'سهم «العلامة»',()=>$('#xmenu').dataset.k==='filter',()=>XL.dlg.filter(5)),S_(q('#xmenu [data-xh="numfilters"]'),'«عوامل تصفية الأرقام ▸»',()=>{const n=$('#xmenu .xnf');return !!n&&!n.hidden}),S_(q('#xmenu [data-xm="fo:top:5"]'),'«أعلى 10…»',()=>!!$('#dlgs #xpd')),SETV('#xpd','5','تغيير 10 إلى 5'),OK('موافق',()=>lg('crit:E:{"op":"top"')),TAB('data'),BTN('fclear','«مسح»',()=>lg('filterClear'))],null,null,'التصفية')];
const X3T=[
 {t:'تطبيق: التحقق من صحة البيانات',kind:'do',setup:SH3(),reqs:[
  RQ('الشعبة: قائمة (38، 53، 60)',()=>XL.sh().dv.some(d=>d.type==='list'&&d.list.map(String).join()==='38,53,60'&&/^C2/.test(d.rng)),TD('C2'),'تحديد C2:C21 ← البيانات ← التحقق ← قائمة ← 38,53,60',[SEL('C2:C21'),...dvdlg(),SETV('#dvt','list','قائمة'),SETV('#dvsrc','38,53,60','المصدر'),OK()]),
  RQ('العلامة: عدد صحيح 0–100 مع رسالة إدخال',()=>XL.sh().dv.some(d=>d.type==='whole'&&+d.min===0&&+d.max===100&&d.prompt),TD('E2'),'تحديد E2:E21 ← عدد صحيح بين 0 و 100 ← رسالة إدخال',[SEL('E2:E21'),...dvdlg(),SETV('#dvt','whole','عدد صحيح'),SETV('#dvmin','0','0'),SETV('#dvmax','100','100'),S_(q('#dlgs [data-dt="p"]'),'رسالة إدخال',no),SETV('#dvpm','العلامة من 0 إلى 100','الرسالة'),OK()]),
  RQ('الجنس: قائمة (ذكر، أنثى)',()=>XL.sh().dv.some(d=>d.type==='list'&&d.list.includes('ذكر')&&d.list.includes('أنثى')),TD('D2'),'تحديد D2:D21 ← قائمة ← ذكر,أنثى',[SEL('D2:D21'),...dvdlg(),SETV('#dvt','list','قائمة'),SETV('#dvsrc','ذكر,أنثى','المصدر'),OK()]),
  RQ('ظهرت رسالة الخطأ عند كتابة 120',()=>lg('dvError'),TD('E2'),'كتابة 120 في أي علامة',[TYPE('E2','120','كتابة 120',()=>lg('dvError'))])]},
 {t:'تطبيق: الفرز والتصفية',kind:'do',setup:SH3(),reqs:[
  RQ('فرز مخصص: الشعبة ثم العلامة تنازليًّا',()=>lg('sortCustom:C+,E-'),XH('sortCustom'),'البيانات ← فرز ← الشعبة ← إضافة مستوى ← العلامة من الأكبر',[SEL('B3'),TAB('data'),BTN('sortCustom','فرز'),SETV('.lvl .lc','3','الشعبة'),S_(q('#dlgs #xaddlv'),'إضافة مستوى',no),S_(q('#dlgs .lvl:nth-child(2) .lc'),'العلامة تنازليًّا',no,()=>{$('#dlgs .lvl:nth-child(2) .lc').value='5';$('#dlgs .lvl:nth-child(2) .lo').value='d'}),OK()]),
  RQ('التصفية: الإناث فقط',()=>{const f=XL.sh().filter;return !!f&&f.crit&&f.crit[4]&&f.crit[4].vals&&f.crit[4].vals.join()==='أنثى'},XH('filter'),'البيانات ← تصفية ← سهم الجنس ← أنثى فقط',[SEL('B2'),TAB('data'),BTN('filter','تصفية',()=>!!XL.sh().filter,()=>{if(!XL.sh().filter)XL.op.filter()}),S_(XH('fdd-D'),'سهم الجنس',no,()=>XL.op.setCrit(4,{vals:['أنثى']}))]),
  RQ('…وعلاماتهن أكبر من 80',()=>{const f=XL.sh().filter;return !!f&&f.crit&&f.crit[5]&&f.crit[5].op==='>'&&+f.crit[5].val===80},XH('fdd-E'),'سهم العلامة ← عوامل تصفية الأرقام ← أكبر من ← 80',[S_(XH('fdd-E'),'أكبر من 80',no,()=>XL.op.setCrit(5,{op:'>',val:'80'}))])]}];

/* ================= x4: الصيغ ================= */
const SH4=()=>SU([['A1',D4,1]],{sh:{colW:{1:84,4:70,5:74,6:74,7:70}}});
const X4L=[
 LES('أول صيغة: الضرب',SH4(),[TYPE('D2','=B2*C2','النقر على D2 وكتابة ‎=B2*C2 ثم Enter',()=>F('D2',/B2\*C2/)),SEL('D2','النقر على D2: الصيغة في شريط الصيغة والناتج في الخلية')],()=>F('D2',/B2\*C2/,1950),'كل صيغة تبدأ بـ = ، ونستخدم عناوين الخلايا بدل الأرقام.','الصيغ'),
 LES('تعبئة الصيغة بالسحب',SU([['A1',D4,1]],{sh:{colW:{1:84}}}),[TYPE('D2','=B2*C2','D2: ‎=B2*C2',()=>F('D2')),SEL('D2','تحديد D2'),FILL('D2:D6','سحب مقبض التعبئة حتى D6',()=>F('D6',/B6\*C6/))],()=>F('D6',/B6\*C6/,330),'المراجع تتغيّر تلقائيًّا: في D6 تصبح ‎=B6*C6.','الصيغ'),
 LES('رموز العمليات',SU([['A1',[['القيمة 1','القيمة 2','+','−','×','÷','^'],[20,5]],1]]),[TYPE('C2','=A2+B2','C2: ‎=A2+B2',()=>F('C2',/A2\+B2/)),TYPE('D2','=A2-B2','D2: ‎=A2-B2',()=>F('D2',/A2-B2/)),TYPE('E2','=A2*B2','E2: ‎=A2*B2',()=>F('E2',/A2\*B2/)),TYPE('F2','=A2/B2','F2: ‎=A2/B2',()=>F('F2',/A2\/B2/)),TYPE('G2','=A2^B2','G2: ‎=A2^B2 (الأس)',()=>F('G2',/A2\^B2/))],null,'+ جمع · − طرح · * ضرب · / قسمة · ^ أس.','الصيغ'),
 LES('النسبة المئوية',SU([['A1',[['الشعبة','عدد الطلاب','عدد الناجحين','نسبة النجاح'],[38,30,26],[53,28,21],[60,32,30]],1]]),[TYPE('D2','=C2/B2','D2: ‎=C2/B2',()=>F('D2',/C2\/B2/)),SEL('D2','تحديد D2'),FILL('D2:D4','السحب حتى D4',()=>F('D4')),SEL('D2:D4','تحديد D2:D4'),BTN('pct','زر «%»',()=>st('D2').nf==='pct')],null,'0.87 تظهر 87%.','الصيغ'),
 LES('أولويات التنفيذ والأقواس',SU([['A1',[['الصيغة','الناتج'],['2+3*4'],['(2+3)*4']],1]],{sh:{colW:{1:90}}}),[TYPE('B2','=2+3*4','B2: ‎=2+3*4 — الضرب أولًا',()=>F('B2',null,14)),TYPE('B3','=(2+3)*4','B3: ‎=(2+3)*4 — الأقواس أولًا',()=>F('B3',null,20))],null,'الترتيب: ( ) ثم ^ ثم * و / ثم + و −.','الصيغ'),
 LES('دمج النصوص بـ &',SU([['A1',[['الاسم','العائلة','الاسم الكامل'],['سارة','حرب']],1]]),[TYPE('C2','=A2&" "&B2','C2: ‎=A2&" "&B2',()=>F('C2',null,'سارة حرب'))],null,'" " تضيف مسافة بين الكلمتين.','الصيغ')];
const X4T=[
 {t:'تطبيق: فاتورة مشتريات',kind:'do',setup:SH4(),reqs:[
  RQ('الإجمالي = السعر × الكمية (D2:D6)',()=>[2,3,4,5,6].every(r=>F('D'+r,new RegExp('B'+r+'\\*C'+r+'|C'+r+'\\*B'+r))),TD('D2'),'D2: ‎=B2*C2 ← السحب حتى D6',[TYPE('D2','=B2*C2'),SEL('D2'),FILL('D2:D6')]),
  RQ('قيمة الخصم = الإجمالي × النسبة (F2:F6)',()=>[2,3,4,5,6].every(r=>F('F'+r,/D\d\*E\d|E\d\*D\d/)),TD('F2'),'F2: ‎=D2*E2 ← السحب',[TYPE('F2','=D2*E2'),SEL('F2'),FILL('F2:F6')]),
  RQ('الصافي = الإجمالي − الخصم (G2:G6)',()=>[2,3,4,5,6].every(r=>F('G'+r,/D\d-F\d/)),TD('G2'),'G2: ‎=D2-F2 ← السحب',[TYPE('G2','=D2-F2'),SEL('G2'),FILL('G2:G6')]),
  RQ('مجموع الصافي في G7',()=>F('G7',/SUM\(G2:G6\)/),TD('G7'),'G7: ‎=SUM(G2:G6)',[TYPE('G7','=SUM(G2:G6)')]),
  RQ('الضريبة 16% في G8 والمبلغ النهائي في G9',()=>F('G8',/G7/)&&Math.abs(v('G8')-v('G7')*.16)<.01&&F('G9')&&Math.abs(v('G9')-v('G7')*1.16)<.01,TD('G8'),'G8: ‎=G7*16% · G9: ‎=G7+G8',[TYPE('G8','=G7*16%'),TYPE('G9','=G7+G8')]),
  RQ('نسبة الخصم بتنسيق %',()=>st('E2').nf==='pct',TD('E2'),'تحديد E2:E6 ← %',[SEL('E2:E6'),BTN('pct','%')])]},
 {t:'تطبيق: النسب وأولويات التنفيذ',kind:'do',setup:SU([['A1',[['الشعبة','عدد الطلاب','عدد الناجحين','نسبة النجاح'],[38,30,26],[53,28,21],[60,32,30]],1],['A7',[['الصيغة','ناتج Excel'],['10-2*3+4^2/8'],['80+90+70/3 (المعدّل)']],1]],{sh:{colW:{1:150,2:80,3:90,4:84}}}),reqs:[
  RQ('نسبة النجاح لكل شعبة بتنسيق %',()=>[2,3,4].every(r=>F('D'+r,new RegExp('C'+r+'/B'+r)))&&st('D2').nf==='pct',TD('D2'),'D2: ‎=C2/B2 ← السحب ← %',[TYPE('D2','=C2/B2'),SEL('D2'),FILL('D2:D4'),SEL('D2:D4'),BTN('pct','%')]),
  RQ('ناتج ‎10-2*3+4^2/8 في B8',()=>F('B8',null,6),TD('B8'),'B8: ‎=10-2*3+4^2/8',[TYPE('B8','=10-2*3+4^2/8')]),
  RQ('المعدّل الصحيح (80) في B9 باستخدام الأقواس',()=>F('B9',/\(/,80),TD('B9'),'B9: ‎=(80+90+70)/3',[TYPE('B9','=(80+90+70)/3')])]}];

/* ================= x5: الدوال البسيطة ================= */
const SH5=()=>SU([['A1',D5,1],['A12',[['أعلى علامة'],['أدنى علامة'],['متوسط المادة'],['عدد علامات العلوم'],['عدد الطلاب']]]],{sh:{colW:{1:110}}});
const X5L=[
 LES('SUM بالجمع التلقائي Σ',SH5(),[SEL('B2:D2','تحديد علامات أحمد B2:D2'),DD('autosum','autosum','سهم «جمع تلقائي» Σ'),MI('a:SUM','«مجموع»',()=>!!XL.edit||F('E2',/SUM/)),S_(TD('E2'),'Enter لاعتماد الصيغة',()=>F('E2',/SUM\(B2:D2\)/,226),()=>{if(XL.edit)XL.typeIn('E2','=SUM(B2:D2)')})],null,'Σ يقترح النطاق تلقائيًّا.','الدوال'),
 LES('كتابة الدالة يدويًّا وتعبئتها',SH5(),[TYPE('E2','=SUM(B2:D2)','E2: ‎=SUM(B2:D2)',()=>F('E2',/SUM/)),SEL('E2'),FILL('E2:E11','السحب حتى E11',()=>F('E11',/SUM\(B11:D11\)/))],null,null,'الدوال'),
 LES('AVERAGE و ROUND',SH5(),[TYPE('F2','=AVERAGE(B2:D2)','F2: ‎=AVERAGE(B2:D2)',()=>F('F2',/AVERAGE/)),TYPE('F3','=ROUND(AVERAGE(B3:D3),1)','F3: ‎=ROUND(AVERAGE(B3:D3),1) — تقريب لمنزلة واحدة',()=>F('F3',/ROUND/,57))],null,'ROUND(الرقم, عدد المنازل).','الدوال'),
 LES('MAX و MIN',SH5(),[TYPE('B12','=MAX(B2:B11)','B12: ‎=MAX(B2:B11)',()=>F('B12',/MAX/,100)),TYPE('B13','=MIN(B2:B11)','B13: ‎=MIN(B2:B11)',()=>F('B13',/MIN/,47))],null,null,'الدوال'),
 LES('COUNT و COUNTA',SH5(),[TYPE('B15','=COUNT(C2:C11)','B15: ‎=COUNT(C2:C11) — 9، الخلية الفارغة لا تُعدّ',()=>F('B15',/COUNT\(/,9)),TYPE('B16','=COUNTA(A2:A11)','B16: ‎=COUNTA(A2:A11) — تعدّ النصوص أيضًا',()=>F('B16',/COUNTA/,10))],null,null,'الدوال'),
 LES('إدراج دالة fx',SH5(),[SEL('B14','النقر على B14'),TAB('formulas','تبويب «الصيغ»'),BTN('insfx','«إدراج دالة»',()=>!!$('#dlgs #xfnl')),SETV('#xfnl','AVERAGE','اختيار AVERAGE'),OK('موافق ← يبدأ ‎=AVERAGE(',()=>!!XL.edit||F('B14',/AVERAGE/)),S_(TD('B14'),'إكمال: B2:B11) ثم Enter',()=>F('B14',/AVERAGE\(B2:B11\)/),()=>XL.typeIn('B14','=AVERAGE(B2:B11)'))],null,null,'الدوال')];
const X5T=[{t:'تطبيق: كشف علامات',kind:'do',setup:SH5(),reqs:[
  RQ('المجموع لكل طالب (E2:E11)',()=>[2,6,11].every(r=>F('E'+r,new RegExp('SUM\\(B'+r+':D'+r+'\\)'))),TD('E2'),'E2: ‎=SUM(B2:D2) ← السحب',[TYPE('E2','=SUM(B2:D2)'),SEL('E2'),FILL('E2:E11')]),
  RQ('المعدّل مقرّبًا لمنزلة (F2:F11)',()=>[2,6,11].every(r=>F('F'+r,/ROUND\(AVERAGE/)),TD('F2'),'F2: ‎=ROUND(AVERAGE(B2:D2),1) ← السحب',[TYPE('F2','=ROUND(AVERAGE(B2:D2),1)'),SEL('F2'),FILL('F2:F11')]),
  RQ('أعلى وأدنى علامة لكل مادة (الصفان 12 و 13)',()=>F('B12',/MAX/,100)&&F('D12',/MAX/)&&F('B13',/MIN/,47)&&F('D13',/MIN/),TD('B12'),'B12: ‎=MAX(B2:B11) · B13: ‎=MIN(B2:B11) ← السحب أفقيًّا حتى D',[TYPE('B12','=MAX(B2:B11)'),TYPE('B13','=MIN(B2:B11)'),SEL('B12:B13'),FILL('B12:D13')]),
  RQ('متوسط كل مادة (الصف 14)',()=>F('B14',/AVERAGE\(B2:B11\)/)&&F('D14',/AVERAGE/),TD('B14'),'B14: ‎=AVERAGE(B2:B11) ← السحب حتى D14',[TYPE('B14','=AVERAGE(B2:B11)'),SEL('B14'),FILL('B14:D14')]),
  RQ('COUNT للعلوم و COUNTA للطلاب',()=>F('B15',/COUNT\(C/,9)&&F('B16',/COUNTA/,10),TD('B15'),'B15: ‎=COUNT(C2:C11) · B16: ‎=COUNTA(A2:A11)',[TYPE('B15','=COUNT(C2:C11)'),TYPE('B16','=COUNTA(A2:A11)')])]}];

/* ================= x6: المخططات ================= */
const SH6=()=>SU([['A1',D6,1]],{sh:{colW:{1:70}}});
const CHA=()=>XL.charts();const ch1=t=>CHA().find(c=>!t||c.type===t);
const selChart=()=>()=>document.querySelector('#xcharts .xch');
const pickCh=()=>S_(selChart(),'النقر على المخطط لتحديده',()=>!!XL.chartSel,()=>{XL.chartSel=XL.sh().charts[0]&&XL.sh().charts[0].id;XL.tab='chart';XL.render()});
const X6L=[
 LES('إنشاء مخطط عمودي',SH6(),[SEL('A1:E5','تحديد البيانات مع العناوين A1:E5'),TAB('insert','تبويب «إدراج»'),BTN('chCol','«عمودي»',()=>!!ch1('col'))],null,'حدّد العناوين أيضًا: منها أسماء الفئات ووسيلة الإيضاح.','المخططات'),
 LES('عنوان المخطط',SU([['A1',D6,1]],{sh:{charts:[{id:'c1',type:'col',rng:'A1:E5',title:'عنوان المخطط',showTitle:true,legend:true,x:400,y:10,w:420,h:260,explode:-1}]}}),[pickCh(),S_(()=>document.querySelector('#xcharts [data-xh="ch-title"]'),'نقر مزدوج على «عنوان المخطط» وكتابة «مبيعات الفروع 2026»',()=>/مبيعات/.test((ch1()||{}).title||''),()=>XL.op.chTitle('مبيعات الفروع 2026'))],null,null,'المخططات'),
 LES('تسميات البيانات وعناوين المحاور',SU([['A1',D6,1]],{sh:{charts:[{id:'c1',type:'col',rng:'A1:E5',title:'مبيعات الفروع 2026',showTitle:true,legend:true,x:400,y:10,w:420,h:260,explode:-1}]}}),[pickCh(),S_(q('#xcharts [data-xh="chplus"]'),'زر + بجانب المخطط',()=>$('#xmenu').dataset.k==='chElem'&&$('#xmenu').classList.contains('open'),()=>XL.openMenu('chElem')),MI('e:labels','«تسميات البيانات»',()=>!!(ch1()||{}).labels),S_(q('#xcharts [data-xh="chplus"]'),'زر + مرة أخرى',()=>$('#xmenu').classList.contains('open'),()=>{const b=$('#xcharts [data-xh="chplus"]');if(b)b.click()}),MI('e:axes','«عناوين المحاور»',()=>!!(ch1()||{}).axes)],null,null,'المخططات'),
 LES('تبديل الصف/العمود',SU([['A1',D6,1]],{sh:{charts:[{id:'c1',type:'col',rng:'A1:E5',title:'مبيعات الفروع 2026',showTitle:true,legend:true,x:400,y:10,w:420,h:260,explode:-1}]}}),[pickCh(),TAB('chart','تبويب «تصميم المخطط»'),BTN('chSwap','«تبديل الصف/العمود»',()=>!!(ch1()||{}).swap)],null,'تتبدّل الفئات مع السلاسل: المقارنة حسب الربع بدل الفرع.','المخططات'),
 LES('مخطط دائري بنسب مئوية',SU([['A1',D6b,1]],{sh:{colW:{1:80}}}),[SEL('A1:B6','تحديد A1:B6'),TAB('insert'),BTN('chPie','«دائري»',()=>!!ch1('pie')),S_(q('#xcharts [data-xh="chplus"]'),'زر + ',()=>$('#xmenu').classList.contains('open'),()=>XL.openMenu('chElem')),MI('e:pct','«تسميات البيانات ← النسبة المئوية»',()=>!!(ch1('pie')||{}).pct)],null,null,'المخططات'),
 LES('فصل شريحة من الدائري',SU([['A1',D6b,1]],{sh:{colW:{1:80},charts:[{id:'c1',type:'pie',rng:'A1:B6',title:'توزيع التقديرات',showTitle:true,legend:true,pct:true,x:300,y:10,w:380,h:280,explode:-1}]}}),[pickCh(),S_(()=>document.querySelector('#xcharts [data-pt="0"]'),'النقر على شريحة «ممتاز» (نقرة ثانية تحدّدها وحدها)',()=>XL.pointSel===0,()=>{XL.pointSel=0;XL.render()}),S_(()=>document.querySelector('#xcharts [data-pt="0"]'),'سحب الشريحة للخارج',()=>(ch1('pie')||{}).explode===0,()=>{const ch=XL.sh().charts[0];ch.explode=0;XL.render();logAct('x:chExplode:0')})],null,null,'المخططات'),
 LES('مخطط خطي مع خط اتجاه',SU([['A1',D6c,1]],{sh:{colW:{1:70}}}),[SEL('A1:B9','تحديد A1:B9'),TAB('insert'),BTN('chLine','«خطي»',()=>!!ch1('line')),S_(q('#xcharts [data-xh="chplus"]'),'زر +',()=>$('#xmenu').classList.contains('open'),()=>XL.openMenu('chElem')),MI('e:trend','«خط الاتجاه»',()=>!!(ch1('line')||{}).trend)],null,null,'المخططات'),
 LES('نقل المخطط إلى ورقة جديدة',SU([['A1',D6,1]],{sh:{charts:[{id:'c1',type:'col',rng:'A1:E5',title:'مبيعات الفروع 2026',showTitle:true,legend:true,x:400,y:10,w:420,h:260,explode:-1}]}}),[pickCh(),TAB('chart'),BTN('chMove','«نقل المخطط»',()=>!!$('#dlgs #xpd')),SETV('#xpd','مخطط المبيعات','اسم الورقة: مخطط المبيعات'),OK('موافق',()=>XL.wb.sheets.some(s=>s.name==='مخطط المبيعات'))],null,null,'المخططات')];
const X6T=[
 {t:'تطبيق: مخطط مبيعات الفروع',kind:'do',setup:SH6(),reqs:[
  RQ('مخطط عمودي من A1:E5',()=>CHA().some(c=>c.type==='col'&&c.rng==='A1:E5'),TD('A1'),'تحديد A1:E5 ← إدراج ← عمودي',[SEL('A1:E5'),TAB('insert'),BTN('chCol','عمودي')]),
  RQ('العنوان «مبيعات الفروع 2026»',()=>CHA().some(c=>/مبيعات الفروع/.test(c.title)&&c.showTitle),selChart(),'نقر مزدوج على العنوان ← كتابة النص',[pickCh(),S_(()=>document.querySelector('#xcharts [data-xh="ch-title"]'),'العنوان',no,()=>XL.op.chTitle('مبيعات الفروع 2026'))]),
  RQ('عناوين المحاور وتسميات البيانات',()=>CHA().some(c=>c.axes&&c.labels),selChart(),'زر + ← ✓ عناوين المحاور ✓ تسميات البيانات',[pickCh(),S_(q('#xcharts [data-xh="chplus"]'),'+',no,()=>{XL.op.chSet('axes',true);XL.op.chSet('labels',true)})]),
  RQ('المخطط في ورقة «مخطط المبيعات»',()=>XL.wb.sheets.some(s=>s.name==='مخطط المبيعات'&&s.charts.length),XH('chMove'),'تصميم المخطط ← نقل المخطط ← ورقة جديدة',[pickCh(),TAB('chart'),BTN('chMove','نقل'),SETV('#xpd','مخطط المبيعات','الاسم'),OK()])]},
 {t:'تطبيق: دائري وخطي',kind:'do',setup:SU([['A1',D6b,1],['D1',D6c,1]],{sh:{colW:{1:80,4:70}}}),reqs:[
  RQ('دائري للتقديرات مع النسب المئوية',()=>CHA().some(c=>c.type==='pie'&&c.pct),TD('A1'),'تحديد A1:B6 ← إدراج ← دائري ← + ← النسبة المئوية',[SEL('A1:B6'),TAB('insert'),BTN('chPie','دائري'),S_(selChart(),'+',no,()=>XL.op.chSet('pct',true))]),
  RQ('شريحة «ممتاز» مفصولة',()=>CHA().some(c=>c.type==='pie'&&c.explode===0),selChart(),'نقرتان على «ممتاز» ← سحبها للخارج',[S_(selChart(),'فصل الشريحة',no,()=>{const ch=XL.sh().charts.find(c=>c.type==='pie');if(ch){XL.chartSel=ch.id;XL.op.chSet('explode',0)}})]),
  RQ('خطي للزيارات مع خط اتجاه',()=>CHA().some(c=>c.type==='line'&&c.trend),TD('D1'),'تحديد D1:E9 ← إدراج ← خطي ← + ← خط الاتجاه',[SEL('D1:E9'),TAB('insert'),BTN('chLine','خطي'),S_(selChart(),'+',no,()=>XL.op.chSet('trend',true))])]}];

/* ================= x7: الدوال الشرطية ================= */
const SH7=()=>SU([['A1',D7,1],['A16',[['المطلوب','','','الناتج'],['عدد الناجحين'],['عدد علامات 80 فأكثر'],['عدد طلاب الشعبة 38'],['عدد الإناث'],['مجموع علامات الإناث'],['مجموع علامات الشعبة 53'],['متوسط علامات الذكور']],1]],{sh:{colW:{1:150,5:70,6:80}}});
const X7L=[
 LES('دالة IF',SH7(),[TYPE('E2','=IF(D2>=50,"ناجح","راسب")','E2: ‎=IF(D2>=50,"ناجح","راسب")',()=>F('E2',/IF\(D2>=50/)),SEL('E2'),FILL('E2:E13','السحب حتى E13',()=>F('E13',/D13/))],()=>F('E13',/IF/),'IF(الشرط, إذا تحقق, إذا لم يتحقق) — النص بين " ".','IF'),
 LES('IF المتداخلة للتقدير',SH7(),[TYPE('F2','=IF(D2>=90,"ممتاز",IF(D2>=80,"جيد جدًّا",IF(D2>=65,"جيد",IF(D2>=50,"مقبول","راسب"))))','F2: IF متداخلة (90 ممتاز، 80 جيد جدًّا، 65 جيد، 50 مقبول)',()=>F('F2',/IF\(D2>=90/,'ممتاز')),SEL('F2'),FILL('F2:F13','السحب حتى F13',()=>F('F13',/D13/))],null,'كل IF تفحص شرطًا، وإن لم يتحقق تنتقل للتي بعدها.','IF'),
 LES('COUNTIF',SH7(),[TYPE('D19','=COUNTIF(B2:B13,38)','D19: ‎=COUNTIF(B2:B13,38)',()=>F('D19',/COUNTIF/,5)),TYPE('D20','=COUNTIF(C2:C13,"أنثى")','D20: ‎=COUNTIF(C2:C13,"أنثى")',()=>F('D20',/COUNTIF/,6))],null,'COUNTIF(النطاق, الشرط).','العد والجمع المشروط'),
 LES('COUNTIF بشرط مقارنة',SH7(),[TYPE('D18','=COUNTIF(D2:D13,">=80")','D18: ‎=COUNTIF(D2:D13,">=80")',()=>F('D18',/COUNTIF/,5))],null,'الشرط مع رمز مقارنة يُكتب بين " ".','العد والجمع المشروط'),
 LES('SUMIF',SH7(),[TYPE('D21','=SUMIF(C2:C13,"أنثى",D2:D13)','D21: ‎=SUMIF(C2:C13,"أنثى",D2:D13)',()=>F('D21',/SUMIF/,421))],null,'SUMIF(نطاق الشرط, الشرط, نطاق الجمع).','العد والجمع المشروط'),
 LES('AVERAGEIF',SH7(),[TYPE('D23','=AVERAGEIF(C2:C13,"ذكر",D2:D13)','D23: ‎=AVERAGEIF(C2:C13,"ذكر",D2:D13)',()=>F('D23',/AVERAGEIF/,66.83))],null,null,'العد والجمع المشروط')];
const X7T=[
 {t:'تطبيق: النتيجة والتقدير',kind:'do',setup:SH7(),reqs:[
  RQ('النتيجة بـ IF (E2:E13)',()=>[2,7,13].every(r=>F('E'+r,new RegExp('IF\\(D'+r+'>=50'))),TD('E2'),'E2: ‎=IF(D2>=50,"ناجح","راسب") ← السحب',[TYPE('E2','=IF(D2>=50,"ناجح","راسب")'),SEL('E2'),FILL('E2:E13')]),
  RQ('التقدير بـ IF متداخلة (F2:F13)',()=>[2,7,13].every(r=>F('F'+r,/IF\(D\d+>=90.*IF\(/))&&XL.v('F3')==='راسب'&&XL.v('F2')==='ممتاز',TD('F2'),'F2: IF متداخلة ← السحب',[TYPE('F2','=IF(D2>=90,"ممتاز",IF(D2>=80,"جيد جدًّا",IF(D2>=65,"جيد",IF(D2>=50,"مقبول","راسب"))))'),SEL('F2'),FILL('F2:F13')]),
  RQ('«راسب» بلون أحمر (تنسيق شرطي)',()=>XL.sh().cf.some(r=>r.type==='eq'&&r.val==='راسب'),TD('E2'),'تحديد E2:E13 ← تنسيق شرطي ← يساوي ← راسب',[SEL('E2:E13'),TAB('home'),DD('cond','cond','تنسيق شرطي'),MI('c:eq','يساوي'),SETV('#xcv','راسب','راسب'),SETV('#xcs','rt','نص أحمر'),OK()])]},
 {t:'تطبيق: COUNTIF و SUMIF',kind:'do',setup:SH7(),reqs:[
  RQ('عدد الناجحين (D17)',()=>F('D17',/COUNTIF/,9),TD('D17'),'D17: ‎=COUNTIF(D2:D13,">=50")',[TYPE('D17','=COUNTIF(D2:D13,">=50")')]),
  RQ('عدد علامات 80 فأكثر (D18)',()=>F('D18',/COUNTIF/,5),TD('D18'),'D18: ‎=COUNTIF(D2:D13,">=80")',[TYPE('D18','=COUNTIF(D2:D13,">=80")')]),
  RQ('عدد طلاب الشعبة 38 (D19)',()=>F('D19',/COUNTIF/,5),TD('D19'),'D19: ‎=COUNTIF(B2:B13,38)',[TYPE('D19','=COUNTIF(B2:B13,38)')]),
  RQ('عدد الإناث (D20)',()=>F('D20',/COUNTIF/,6),TD('D20'),'D20: ‎=COUNTIF(C2:C13,"أنثى")',[TYPE('D20','=COUNTIF(C2:C13,"أنثى")')]),
  RQ('مجموع علامات الإناث (D21)',()=>F('D21',/SUMIF/,421),TD('D21'),'D21: ‎=SUMIF(C2:C13,"أنثى",D2:D13)',[TYPE('D21','=SUMIF(C2:C13,"أنثى",D2:D13)')]),
  RQ('مجموع علامات الشعبة 53 (D22)',()=>F('D22',/SUMIF/,445),TD('D22'),'D22: ‎=SUMIF(B2:B13,53,D2:D13)',[TYPE('D22','=SUMIF(B2:B13,53,D2:D13)')]),
  RQ('متوسط علامات الذكور (D23)',()=>F('D23',/AVERAGEIF/,66.83),TD('D23'),'D23: ‎=AVERAGEIF(C2:C13,"ذكر",D2:D13)',[TYPE('D23','=AVERAGEIF(C2:C13,"ذكر",D2:D13)')])]}];

/* ================= تحدٍّ: فاتورة (Lab 1 مترجم) ================= */
const INV=[['المنتج','الكمية','السعر $','إجمالي السعر $','إجمالي السعر ₪'],['لوحة مفاتيح',15,9.8],['لوحة فأرة',20,1.2],['شاشة',8,99.2],['قرص صلب',17,120],['مودم',5,14.5],['مشغّل أقراص مرنة',3,7],['اللوحة الأم',11,110]];
const INV_SU=()=>SU([['B1',[['فاتورة']]],['B3',[['سعر الدولار :',null,3.56],['الزبون :',null,'معالي الجعبري']]],['B7',INV,0],
  ['B17',[['إجمالي الفاتورة ₪'],['متوسط إجمالي السعر ₪'],['أعلى إجمالي سعر $'],['أقل سعر $'],['عدد المنتجات'],['نسّق عمود «إجمالي السعر ₪»: تعبئة حمراء للأسعار > 1000 ₪، وخط أزرق للأسعار < 100 ₪.'],['افرز الجدول حسب «إجمالي السعر $» تصاعديًّا.']]]],
  {file:'فاتورة',sh:{colW:{1:44,2:170,3:64,4:104,5:100,6:104}}});
const RR=[8,9,10,11,12,13,14];const near=(a,b)=>typeof a==='number'&&Math.abs(a-b)<0.01;
const eOK=()=>RR.every(r=>F('E'+r,/C\d+\*D\d+|D\d+\*C\d+/)&&near(v('E'+r),v('C'+r)*v('D'+r)));
const fOK=()=>RR.every(r=>F('F'+r,/\$D\$3/)&&near(v('F'+r),v('E'+r)*3.56));
const sumF=()=>RR.reduce((t,r)=>t+(+v('F'+r)||0),0);
const INVOICE={t:'تحدٍّ: فاتورة مشتريات',kind:'do',goalImg:'img/x-invoice.png',g:'تحدٍّ شامل',setup:INV_SU(),
 intro:'إعادة تصميم الفاتورة كما في الصورة، ثم الحسابات والتنسيق الشرطي والفرز.',
 reqs:[
  RQ('العنوان «فاتورة» مدموج فوق الجدول بتعبئة وخط غامق',()=>{const m=XL.mergeAt(2,1);return !!m&&m.c2>=6&&!!st('B1').fill&&!!st('B1').b},TD('B1'),'تحديد B1:F1 ← دمج وتوسيط ← لون التعبئة ← غامق',[SEL('B1:F1'),BTN('merge','دمج وتوسيط'),DD('fill','fill','لون التعبئة'),MI('fill:#ed7d31','برتقالي'),BTN('bold','غامق'),S_(XH('fsize'),'حجم 16',no,()=>XL.op.fsize(16))]),
  RQ('سعر الدولار بتنسيق عملة ₪',()=>st('D3').nf==='cur',TD('D3'),'D3 ← تنسيق الأرقام ← عملة ₪',[SEL('D3'),S_(XH('nf'),'عملة ₪',no,()=>XL.op.nf('cur'))]),
  RQ('أرقام المنتجات 1 إلى 7 في A8:A14',()=>RR.every((r,i)=>parseFloat(v('A'+r))===i+1),TD('A8'),'A8: 1 ، A9: 2 ← تحديدهما ← السحب بمقبض التعبئة حتى A14',[TYPE('A8','1'),TYPE('A9','2'),SEL('A8:A9'),FILL('A8:A14')]),
  RQ('العناوين: تعبئة خضراء ونص مائل بزاوية',()=>[2,3,4,5,6].every(c=>{const x=st(XL.AD(c,7));return !!x.fill&&!!x.rot}),TD('B7'),'تحديد B7:F7 ← لون التعبئة ← اتجاه النص ← زاوية عكس عقارب الساعة',[SEL('B7:F7'),DD('fill','fill','لون التعبئة'),MI('fill:#e2efda','أخضر فاتح'),DD('orient','orient','اتجاه النص'),MI('r:45','زاوية عكس عقارب الساعة'),BTN('bold','غامق')]),
  RQ('السعر $ بتنسيق عملة $',()=>RR.every(r=>st('D'+r).nf==='usd'),TD('D8'),'تحديد D8:D14 ← تنسيق الأرقام ← عملة $',[SEL('D8:D14'),S_(XH('nf'),'عملة $',no,()=>XL.op.nf('usd'))]),
  RQ('إجمالي السعر $ = الكمية × السعر',eOK,TD('E8'),'E8: ‎=C8*D8 ← السحب حتى E14',[TYPE('E8','=C8*D8'),SEL('E8'),FILL('E8:E14')]),
  RQ('إجمالي السعر ₪ = إجمالي $ × سعر الدولار (مرجع مطلق $D$3)',fOK,TD('F8'),'F8: ‎=E8*$D$3 ← السحب حتى F14. علامة $ تثبّت المرجع فلا يتغيّر عند السحب.',[TYPE('F8','=E8*$D$3'),SEL('F8'),FILL('F8:F14')]),
  RQ('إجمالي الفاتورة ₪',()=>F('D17',/SUM\(F8:F14\)/)&&near(v('D17'),sumF()),TD('D17'),'D17: ‎=SUM(F8:F14)',[TYPE('D17','=SUM(F8:F14)')]),
  RQ('متوسط إجمالي السعر ₪',()=>F('D18',/AVERAGE\(F8:F14\)/),TD('D18'),'D18: ‎=AVERAGE(F8:F14)',[TYPE('D18','=AVERAGE(F8:F14)')]),
  RQ('أعلى إجمالي سعر $',()=>F('D19',/MAX\(E8:E14\)/),TD('D19'),'D19: ‎=MAX(E8:E14)',[TYPE('D19','=MAX(E8:E14)')]),
  RQ('أقل سعر $',()=>F('D20',/MIN\(D8:D14\)/,1.2),TD('D20'),'D20: ‎=MIN(D8:D14)',[TYPE('D20','=MIN(D8:D14)')]),
  RQ('عدد المنتجات',()=>F('D21',/COUNTA?\(/,7),TD('D21'),'D21: ‎=COUNTA(B8:B14)',[TYPE('D21','=COUNTA(B8:B14)')]),
  RQ('تنسيق شرطي: > 1000 ₪ تعبئة حمراء، < 100 ₪ خط أزرق',()=>{const cf=XL.sh().cf.filter(r=>/^F8/.test(r.rng));return cf.some(r=>r.type==='gt'&&+r.val===1000&&r.fill)&&cf.some(r=>r.type==='lt'&&+r.val===100&&r.col)},TD('F8'),'تحديد F8:F14 ← تنسيق شرطي ← أكبر من 1000 (تعبئة حمراء) ثم أصغر من 100 (نص أزرق)',
    [SEL('F8:F14'),TAB('home'),DD('cond','cond','تنسيق شرطي'),MI('c:gt','أكبر من'),SETV('#xcv','1000','1000'),SETV('#xcs','rf','تعبئة حمراء'),OK(),DD('cond','cond','تنسيق شرطي'),MI('c:lt','أصغر من'),SETV('#xcv','100','100'),SETV('#xcs','bt','نص أزرق'),OK()]),
  RQ('الجدول مفروز حسب إجمالي السعر $ تصاعديًّا',()=>{const e=RR.map(r=>v('E'+r));return e.every(x=>typeof x==='number')&&e.every((x,i)=>!i||e[i-1]<=x)&&eOK()},TD('E8'),'تحديد B7:F14 ← البيانات ← فرز ← حسب إجمالي السعر $ ← من الأصغر إلى الأكبر',
    [SEL('B7:F14'),TAB('data'),BTN('sortCustom','فرز'),SETV('.lvl .lc','5','إجمالي السعر $'),OK()]),
  RQ('الإجماليات والنتائج بتنسيق العملة',()=>RR.every(r=>st('E'+r).nf==='usd'&&st('F'+r).nf==='cur')&&st('D17').nf==='cur'&&st('D18').nf==='cur'&&st('D19').nf==='usd'&&st('D20').nf==='usd',TD('E8'),'E8:E14 و D19:D20 ← عملة $ · F8:F14 و D17:D18 ← عملة ₪',
    [SEL('E8:E14'),S_(XH('nf'),'عملة $',no,()=>XL.op.nf('usd')),SEL('F8:F14'),S_(XH('nf'),'عملة ₪',no,()=>XL.op.nf('cur')),SEL('D17:D18'),S_(XH('nf'),'عملة ₪',no,()=>XL.op.nf('cur')),SEL('D19:D20'),S_(XH('nf'),'عملة $',no,()=>XL.op.nf('usd'))]),
  RQ('جدول النتائج: حدود، والعناوين بتعبئة خضراء',()=>!!st('B17').brd&&!!st('D21').brd&&!!st('B17').fill&&!!st('B21').fill,TD('B17'),'تحديد B17:D21 ← كل الحدود · تحديد B17:B21 ← تعبئة خضراء فاتحة',
    [SEL('B17:D21'),TAB('home'),DD('borders','borders','حدود'),MI('b:all','كل الحدود'),SEL('B17:B21'),DD('fill','fill','لون التعبئة'),MI('fill:#e2efda','أخضر فاتح'),BTN('bold','غامق')]),
  RQ('حدود لكل خلايا الجدول',()=>!!st('B7').brd&&!!st('F14').brd&&!!st('C10').brd,TD('B7'),'تحديد A7:F14 ← حدود ← كل الحدود',[SEL('A7:F14'),TAB('home'),DD('borders','borders','حدود'),MI('b:all','كل الحدود')])]};
window.INVOICE_X=INVOICE;
X5T.push(INVOICE);
const XT=[
 ['x1','واجهة Excel والملفات والحافظة','الخلية، مربع الاسم، الحفظ، الحافظة، أشكال المؤشر','home',X1L,X1T],
 ['x2','إدارة ورقة العمل','الأوراق، الأعمدة والصفوف، تنسيق الخلايا، التنسيق الشرطي','table',X2L,X2T],
 ['x3','قائمة البيانات','التحقق من صحة البيانات، الفرز، التصفية','sort',X3L,X3T],
 ['x4','الصيغ','رموز العمليات، النسبة المئوية، أولويات التنفيذ','equation',X4L,X4T],
 ['x5','الدوال البسيطة','SUM, AVERAGE, COUNT, MAX, MIN','fraction',X5L,X5T],
 ['x6','المخططات','عمودي، دائري، خطي','chart',X6L,X6T],
 ['x7','الدوال الشرطية','IF, COUNTIF, SUMIF','check',X7L,X7T]];
XT.forEach(([id,title,sub,ic,ls,ts])=>TOPICS.push({id,prog:'excel',num:id.slice(1),title,sub,icon:ic,learn:ls.map(l=>{const r=['S',l];r.g=l.g;return r}),tasks:ts.map(t=>['S',t])}));
window.XL_TOPICS=XT;
})();
