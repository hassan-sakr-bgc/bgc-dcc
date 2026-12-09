(function(){
const CFG=window.DCC_CONFIG,PROJ=CFG.project;
const SECS=[
 [1,'العقود','fa-file-signature',['عقد رئيسي','ملحق عقد','مقترح أعمال إضافية','عقد مورد 1','عقد مورد 2','عقد مورد 3','عقد مقاول باطن 1','عقد مقاول باطن 2','عقد مقاول باطن 3']],
 [2,'المالية','fa-coins',['الموازنة','العقد التجاري','جدول التدفق النقدي','تقرير ضبط التكاليف','صور الفواتير','الأعمال التغييرية','طلب نقدية صغيرة','اتفاق مالي']],
 [3,'محاضر الاجتماعات','fa-people-group',['مجلس الإدارة','العميل / BGC','الموقع','الاجتماعات الدولية','الموردين','مقاولي الباطن']],
 [4,'التقارير','fa-chart-line',['التقرير اليومي للبرنامج','التقرير اليومي للموقع (EMC)','تقارير فنية','تقارير سلامة','أخرى']],
 [5,'الأفراد والتنظيم','fa-users',['الهيكل التنظيمي','قائمة وبيانات العاملين','السيرة الذاتية','تقييم العاملين']],
 [6,'الطلبات','fa-clipboard-list',['طلب مواد من القسم','طلب مواد للعميل','طلب مواد للمقاول','طلب مساعدة','مهمات سلامة','أخرى']],
 [7,'الخطابات والمذكرات','fa-envelope',['خطاب للعملاء','خطاب من العملاء','خطاب لمكتب BGC','خطاب من مكتب BGC','خطاب انضباط صادر','خطاب انضباط وارد','خطاب للموردين','خطاب من الموردين','خطاب لمقاولي الباطن','خطاب من مقاولي الباطن','مذكرة واردة','مذكرة صادرة','أخرى']],
 [8,'الإدارة','fa-building',['سياسة BGC','بيانات العاملين','كشف الحضور','العقود','إجازات الموظفين','ضمانات الموظفين','اللوائح العامة']],
 [9,'إدارة الأصول','fa-boxes-stacked',['مباني','سيارات','أثاث','منقولات','عدد وأدوات','أجهزة IT','نسخ مستندات']]];
const ST={draft:'مسودة',approved:'معتمد',archived:'مؤرشف'};
const ROLES={manager:'مدير الأرشيف',admin:'أدمن القسم',employee:'موظف'};
const NOW=new Date('2026-11-30T12:00:00');
const D=s=>new Date(s+'T12:00:00');
const fmt=d=>{d=new Date(d);return d.getDate()+' '+['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][d.getMonth()]};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const days=d=>Math.ceil((new Date(d)-NOW)/864e5);
const codeOf=x=>`${x.pnum||PROJ}-${x.sec}.${x.typ}-${String(x.ser).padStart(4,'0')}`;

/* ---------- demo data layer (localStorage) ---------- */
const demoUsers=[
 {code:'M001',secret:'1111',name:'أ/ ميرنا',role:'manager',sec:null},
 {code:'A001',secret:'2222',name:'م. ياسر منصور',role:'admin',sec:1},
 {code:'A002',secret:'3333',name:'أ/ محمود سامي',role:'admin',sec:2},
 {code:'A003',secret:'5555',name:'أدمن المحاضر (تجربة)',role:'admin',sec:3},{code:'A004',secret:'6666',name:'أدمن التقارير (تجربة)',role:'admin',sec:4},{code:'A005',secret:'7777',name:'أدمن الأفراد (تجربة)',role:'admin',sec:5},{code:'A006',secret:'8888',name:'أدمن الطلبات (تجربة)',role:'admin',sec:6},{code:'A007',secret:'9999',name:'أدمن الخطابات (تجربة)',role:'admin',sec:7},{code:'A008',secret:'1212',name:'أدمن الإدارة (تجربة)',role:'admin',sec:8},{code:'A009',secret:'3434',name:'أدمن الأصول (تجربة)',role:'admin',sec:9}];
function seed(){
 const docs=[];let id=1;
 const add=(sec,typ,title,owner,date,status,exp,size)=>docs.push({id:id++,sec,typ,ser:0,title,owner,date,status,exp,size,shared:[],vers:[{n:1,by:owner,date,note:'الرفع الأصلي'}],log:[{who:owner,what:'رفع المستند',at:date}]});
 const T=[
 [1,3,'مقترح أعمال إضافية — بند السباكة','م. كريم فؤاد','2026-11-27','approved',null,1.2],
 [1,2,'ملحق عقد 2 — أعمال إضافية الشروق','م. ياسر منصور','2026-11-22','approved',null,3.4],
 [1,7,'عقد مقاول باطن — النيل للخرسانة','أ/ محمود سامي','2026-11-18','approved','2027-03-01',5.8],
 [1,4,'عقد مورد — حديد تسليح (الدفعة 3)','أ/ ميرنا','2026-11-03','approved','2026-12-15',4.1],
 [1,5,'عقد مورد — أسمنت أسوان (دفعة 2)','أ/ ميرنا','2026-10-29','approved','2027-02-10',2.7],
 [1,8,'عقد مقاول باطن — أعمال الحفر','أ/ محمود سامي','2026-10-14','approved','2026-12-20',6.3],
 [1,2,'ملحق عقد 1 — تعديل الجدول الزمني','م. ياسر منصور','2026-10-02','approved',null,0.9],
 [1,6,'عقد مورد — أخشاب وشدة معدنية','أ/ ميرنا','2026-09-18','approved','2026-12-28',3.1],
 [1,9,'عقد مقاول باطن — أعمال الكهرباء','أ/ محمود سامي','2026-08-30','approved','2027-06-30',7.5],
 [1,1,'عقد العميل الرئيسي — برج الشروق','أ/ محمود سامي','2026-01-05','approved','2027-12-31',12.4],
 [2,1,'الموازنة التقديرية 2026','أ/ محمود سامي','2026-11-10','approved',null,1.8],
 [2,5,'فاتورة توريد حديد — نوفمبر','أ/ محمود سامي','2026-11-25','draft',null,0.6],
 [2,7,'طلب نقدية صغيرة — موقع الشروق','م. كريم فؤاد','2026-11-26','approved',null,0.2],
 [3,2,'محضر اجتماع العميل — الأسبوعي','م. ياسر منصور','2026-11-24','approved',null,0.4],
 [4,2,'التقرير اليومي للموقع — 29 نوفمبر','م. كريم فؤاد','2026-11-29','approved',null,1.1],
 [4,4,'تقرير سلامة شهري — نوفمبر','م. كريم فؤاد','2026-11-28','approved',null,2.2],
 [7,1,'خطاب للعميل — طلب تمديد','أ/ ميرنا','2026-11-20','approved',null,0.3],
 [9,2,'رخصة سيارة النقل 4412','أ/ ميرنا','2026-09-01','approved','2026-12-12',0.5]];
 T.forEach(t=>add(...t));
 const ser={};
 docs.forEach(d=>{const k=d.sec+'.'+d.typ;ser[k]=(ser[k]||0)+1;d.ser=ser[k]});
 // make sample #9 (hardened rebar) have 3 versions
 const d=docs.find(x=>x.sec==1&&x.typ==4);d.ser=9;
 d.vers=[{n:3,by:'م. ياسر منصور',date:'2026-11-27',note:'تعديل بند الكميات'},{n:2,by:'أ/ ميرنا',date:'2026-11-12',note:'ملحق الأسعار'},{n:1,by:'أ/ ميرنا',date:'2026-11-03',note:'الرفع الأصلي'}];
 d.log=[{who:'أ/ محمود سامي',what:'اعتمد المستند',at:'2026-11-28 10:41'},{who:'م. ياسر منصور',what:'رفع النسخة V3',at:'2026-11-27 15:02'},{who:'أ/ محمود سامي',what:'فتح المستند للاطلاع',at:'2026-11-27 16:20'}];
 return docs}
const demo={
 load(){let s=localStorage.getItem('dcc_demo_v1');if(!s){s=JSON.stringify(seed());localStorage.setItem('dcc_demo_v1',s)}return JSON.parse(s)},
 save(d){localStorage.setItem('dcc_demo_v1',JSON.stringify(d))},
 async login(c,s){const u=demoUsers.find(u=>u.code==c.trim().toUpperCase()&&u.secret==s.trim());if(!u)throw new Error('الكود أو الرقم السري غير صحيح');return{token:'demo',user:u}},
 async list(){return this.load()},
 async add(doc,user){const d=this.load();const ser=Math.max(0,...d.filter(x=>x.sec==doc.sec&&x.typ==doc.typ).map(x=>x.ser))+1;
  const n={id:Math.max(0,...d.map(x=>x.id))+1,...doc,ser,owner:user.name,date:NOW.toISOString().slice(0,10),status:'draft',shared:[],vers:[{n:1,by:user.name,date:'2026-11-30',note:'الرفع الأصلي'}],log:[{who:user.name,what:'رفع المستند',at:'2026-11-30 '+new Date().toTimeString().slice(0,5)}]};
  d.unshift(n);this.save(d);return n},
 async setStatus(id,k){return this.patch(id,x=>{x.status=k;x.log.unshift({who:S.user.name,what:'غيّر الحالة إلى '+ST[k],at:'2026-11-30 '+new Date().toTimeString().slice(0,5)})})},
 async newVersion(id,note){return this.patch(id,x=>{const v=x.vers[0].n+1;x.vers.unshift({n:v,by:S.user.name,date:'2026-11-30',note:note||'نسخة جديدة'});x.status='draft';x.log.unshift({who:S.user.name,what:'رفع النسخة V'+v,at:'2026-11-30 '+new Date().toTimeString().slice(0,5)})})},
 async share(id,c){return this.patch(id,x=>{x.shared=[...(x.shared||[]),c];x.log.unshift({who:S.user.name,what:'شارك المستند مع '+c,at:'2026-11-30 '+new Date().toTimeString().slice(0,5)})})},
 async attach(id,file){return this.patch(id,x=>{x.size=+(file.size/1048576).toFixed(1)||0.1})},
 async fileUrl(){throw new Error('التحميل بيشتغل على النسخة المتصلة بالخادم فقط')},
 async ocrPages(){return{}},async ocrState(){return{n:1,status:'none',done:0,pages:0}},async listPage(sec,flt,tlo,thi,off,lim){const a=this.load().filter(d=>flt=='archived'?d.status=='archived':true);return{rows:a.slice(off,off+lim),total:a.length}},async counts(){return{secs:{},all:0,pending:0,archived:0,soon:0,expired:0,nofile:0,openreqs:0}},async notifs(){return{count:0,items:[]}},async search(){return[]},async logout(){},async auditVerify(){return{ok:true,rows:0}},async auditExport(){return{rows:[],last_hash:''}},
 async timo(){throw new Error('تيمو بيشتغل على النسخة المتصلة بالخادم فقط')},async reqList(){return[]},async reqCreate(){throw new Error('الطلبات بتشتغل على النسخة المتصلة بالخادم فقط')},async reqDone(){return{}},
 async projectsAll(){return{projects:[{id:1,num:PROJ,name:'',status:'active',types:[],docs:0}],types:[]}},async projectCreate(){throw new Error('المشاريع بتشتغل على النسخة المتصلة بالخادم فقط')},async projectUpdate(){throw new Error('المشاريع بتشتغل على النسخة المتصلة بالخادم فقط')},async ptypeAdd(){throw new Error('بتشتغل على النسخة المتصلة بالخادم فقط')},async uploadAbort(){return{}},
 async patch(id,fn){const d=this.load();const x=d.find(x=>x.id==id);fn(x);this.save(d);return x}};

const sb=CFG.supabaseUrl?{
 sessExp(kind){try{const p=fetch(CFG.supabaseUrl+'/rest/v1/rpc/report_event',{method:'POST',headers:{apikey:CFG.supabaseKey,Authorization:'Bearer '+CFG.supabaseKey,'Content-Type':'application/json','Content-Profile':CFG.schema},body:JSON.stringify({p_kind:'session_expired',p_detail:String(kind||'').slice(0,80)})});if(p&&p.catch)p.catch(()=>{})}catch(e){}const _l=localStorage.getItem('dcc_lang');localStorage.clear();if(_l)localStorage.setItem('dcc_lang',_l);S.user=null;setTimeout(()=>{loginView();const e=document.getElementById('le');if(e)e.textContent='انتهت الجلسة، سجّل دخول من جديد'},0)},
 async rpc(f,a){const r=await fetch(CFG.supabaseUrl+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:CFG.supabaseKey,Authorization:'Bearer '+CFG.supabaseKey,'Content-Type':'application/json','Content-Profile':CFG.schema,'Accept-Profile':CFG.schema},body:JSON.stringify(a)});
  const t=await r.text();let d;try{d=JSON.parse(t)}catch(e){d=null}
  if(r.ok&&d&&d.error&&!Array.isArray(d)){if(f!=='login'&&/الجلسة|بدون جلسة/.test(d.error))this.sessExp(f||'');throw new Error(d.error)}if(!r.ok){const m=(d&&d.message)||'تعذر الاتصال بالخادم';if(f!=='login'&&/الجلسة|بدون جلسة/.test(m)){this.sessExp(f||'')}throw new Error(m)}return d},
 tok(){return JSON.parse(localStorage.getItem('dcc_s')||'{}').token},
 async login(c,s){return this.rpc('login',{p_code:c,p_secret:s})},
 async list(){return this.rpc('list',{p_token:this.tok()})},
 async docGet(id){return this.rpc('doc_get',{p_token:this.tok(),p_id:id})},
 async add(d){return this.rpc('add',{p_token:this.tok(),p_proj:d.proj,p_sec:d.sec,p_typ:d.typ,p_title:d.title,p_exp:d.exp,p_size:d.size})},
 async setStatus(id,k){return this.rpc('set_status',{p_token:this.tok(),p_id:id,p_status:k})},
 async newVersion(id,n){return this.rpc('new_version',{p_token:this.tok(),p_id:id,p_note:n})},
 async share(id,c,l,e){return this.rpc('share',{p_token:this.tok(),p_id:id,p_code:c,p_level:l,p_exp:e||null})},
 async reqList(){return this.rpc('req_list',{p_token:this.tok()})},
 async reqCreate(sec,typ,note){return this.rpc('req_create',{p_token:this.tok(),p_sec:sec,p_typ:typ,p_note:note})},
 async reqDone(id){return this.rpc('req_done',{p_token:this.tok(),p_id:id})},
 async ocrPages(id,n,pages,total,done,status){return this.rpc('ocr_pages',{p_token:this.tok(),p_id:id,p_n:n,p_pages:pages,p_total:total,p_done:done==null?null:done,p_status:status||null})},
 async ocrState(id){return this.rpc('ocr_state',{p_token:this.tok(),p_id:id})},
 async listPage(sec,flt,tlo,thi,off,lim){return this.rpc('list_page',{p_token:this.tok(),p_sec:sec==null?null:sec,p_flt:flt||null,p_tlo:tlo==null?null:tlo,p_thi:thi==null?null:thi,p_offset:off||0,p_limit:lim||50,p_proj:pArg()})},
 async counts(){return this.rpc('counts',{p_token:this.tok(),p_proj:pArg()})},
 async notifs(){return this.rpc('notif_list',{p_token:this.tok(),p_proj:pArg()})},
 async search(q){return this.rpc('search',{p_token:this.tok(),p_q:q,p_proj:pArg()})},
 async projectsAll(){return this.rpc('projects_all',{p_token:this.tok()})},
 async projectCreate(o){return this.rpc('project_create',{p_token:this.tok(),p_num:o.num,p_name:o.name,p_types:o.types,p_client:o.client,p_kind:o.kind,p_loc:o.loc,p_start:o.start||null,p_due:o.due||null,p_value:o.value===''||o.value==null?null:+o.value,p_descr:o.descr})},
 async projectUpdate(id,o){return this.rpc('project_update',{p_token:this.tok(),p_id:id,p_name:o.name,p_client:o.client,p_kind:o.kind,p_loc:o.loc,p_start:o.start||null,p_due:o.due||null,p_value:o.value===''||o.value==null?null:+o.value,p_descr:o.descr,p_status:o.status})},
 async ptypeAdd(n){return this.rpc('ptype_add',{p_token:this.tok(),p_name:n})},
 async uploadAbort(id){try{return await this.rpc('upload_abort',{p_token:this.tok(),p_id:id})}catch(e){return null}},
 async changePw(o,n){return this.rpc('change_pw',{p_token:this.tok(),p_old:o,p_new:n})},
 async timo(q,docId,history){return(await this.fn2('dcc-timo',{q,doc_id:docId||null,history})).answer},
 async fn2(name,a){const r=await fetch(CFG.supabaseUrl+'/functions/v1/'+name,{method:'POST',headers:{apikey:CFG.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({...a,token:this.tok()})});const t=await r.text();let d;try{d=JSON.parse(t)}catch(e){d=null}if(!r.ok||!d||d.error){const m=(d&&d.error)||'تعذر الاتصال بتيمو';if(/الجلسة/.test(m)){this.sessExp(name||'')}throw new Error(m)}return d},
 async fn(a){const r=await fetch(CFG.supabaseUrl+'/functions/v1/dcc-files',{method:'POST',headers:{apikey:CFG.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({...a,token:this.tok()})});
  const t=await r.text();let d;try{d=JSON.parse(t)}catch(e){d=null}
  if(!r.ok||!d||d.error){const m=(d&&d.error)||'تعذر الاتصال بالخادم';if(/الجلسة/.test(m)){this.sessExp((a&&a.action)||'dcc-files')}throw new Error(m)}return d},
 cfail(id,stage,msg){try{const p=this.rpc('log_client_fail',{p_token:this.tok(),p_id:id,p_stage:String(stage||''),p_msg:String(msg||'').slice(0,150)});if(p&&p.catch)p.catch(()=>{})}catch(e){}},
 async attach(id,file,retry){let stage='تجهيز الرفع';let meta=null;
  try{
  if(retry&&retry.meta){meta=retry.meta}else{const u=await this.fn({action:'upload',id,filename:file.name});stage='رفع الملف للتخزين';
   const r=await fetch(u.url,{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file});if(!r.ok)throw new Error('فشل رفع الملف ('+r.status+')');
   meta={id,path:u.path,name:file.name,mime:file.type||'application/octet-stream',size:+(file.size/1048576).toFixed(1)||0.1}}
  stage='تثبيت الملف وبصمته';
  if(retry&&retry.sha)await this.rpc('dup_ok',{p_token:this.tok(),p_id:id,p_sha:retry.sha});
  const c=await this.fn({action:'commit',id:meta.id,path:meta.path,name:meta.name,mime:meta.mime,size:meta.size});
  const dd=c.dup||(c.doc&&c.doc.dup);if(dd)return{dup:dd,meta};
  ocrRun(id,file,(c.doc&&c.doc.vers&&c.doc.vers[0]&&c.doc.vers[0].n)||1);return c.doc}catch(e){this.cfail(id,stage,e&&e.message);throw e}},
 async logout(){try{return await this.rpc('logout',{p_token:this.tok()})}catch(e){return null}},
 async auditVerify(){return this.rpc('audit_verify',{p_token:this.tok()})},
 async auditExport(from){return this.rpc('audit_export',{p_token:this.tok(),p_from:from||0})},
 async fileUrl(id,n,mode){return this.fn({action:mode||'download',id,n})},
 async editMeta(id,t,e){return this.rpc('edit_meta',{p_token:this.tok(),p_id:id,p_title:t,p_exp:e||null})},
 async revoke(sid){return this.rpc('revoke_share',{p_token:this.tok(),p_share:sid})},
 async audit(){return this.rpc('audit_list',{p_token:this.tok(),p_limit:300})},
 async log(id){try{await this.rpc('log_view',{p_token:this.tok(),p_id:id})}catch(e){}}
}:null;
const api=sb||demo;
window.DCC_API=api;

/* ---------- app ---------- */
const pArg=()=>(typeof S!=='undefined'&&S.proj&&S.proj!=='all')?S.proj:null;
let S={proj:null,projects:[],ptypes:[],reqs:[],user:null,docs:[],sec:1,tab:'all',flt:'all',q:'',sel:null,side:false,page:0,total:0,cnt:null};
const PAGE=50;
const inProj=d=>S.proj==='all'||!S.proj||d.proj==null||d.proj==S.proj;
function curProj(){return S.projects.find(p=>p.id==S.proj)}
async function loadProjects(){try{const r=await api.projectsAll();S.projects=r.projects||[];S.ptypes=r.types||[]}catch(e){}
 const st=localStorage.getItem('dcc_proj');const ok=v=>v==='all'?S.user.role==='manager':S.projects.some(p=>p.id==v);
 let v=st==='all'?'all':(st?+st:null);if(v==null||!ok(v)){const a=S.projects.find(p=>p.status==='active')||S.projects[0];v=a?a.id:null}S.proj=v}
function tabRange(){const t=S.tab;if(t=='all'||S.flt!='all')return[null,null];if(t=='sup')return[4,6];if(t=='sub')return[7,9];return[t,t]}
let ALL=null;
async function allDocs(){try{ALL=(await api.list()).filter(inProj);return ALL}catch(e){return S.docs}}
async function loadPage(){try{S.cnt=await api.counts()}catch(e){}if(S.q){S.docs=(await api.list()).filter(inProj);S.total=S.docs.length;return}const tr=tabRange();try{const r=await api.listPage(S.flt=='all'?S.sec:null,S.flt,tr[0],tr[1],S.page*PAGE,PAGE);S.docs=r.rows||[];S.total=r.total||0}catch(e){S.docs=[];S.total=0}}
const root=document.getElementById('root');
if(CFG.stagingBanner)document.getElementById('stg').style.display='block';

function visible(){const u=S.user;return S.docs.filter(d=>u.role=='manager'||(u.role=='admin'&&d.sec==u.sec)||(d.shared||[]).includes(u.code)||d.owner==u.name&&u.role=='employee')}
function eff(d){if(d.exp&&days(d.exp)<0)return 'exp';return d.status}
const noFile=d=>!(d.vers&&d.vers[0]&&d.vers[0].fname);
const nfH=d=>'';
function ocrH(d){const v=d.vers&&d.vers[0];if(!v||!v.fname||!v.ocr_total)return '';const t=v.ocr_total,dn=v.ocr_done||0,sk=t>300?t-300:0,stt=v.ocr_status;const lab=stt=='done'?'خلصت':stt=='partial'?'خلصت — فيه صفحات اتفوّتت':stt=='paused'?'وقفت — محتاجة تكملة':'شغالة';return `<div style="font-size:12px;color:var(--mu);margin:6px 0 2px"><i class="fa-solid fa-magnifying-glass"></i> الفهرسة: ${dn} من ${t} صفحة — ${lab}${sk?' · '+sk+' صفحة ما اتفهرسوش (حد 300)':''}${(stt=='running'&&dn<Math.min(t,300))?' · هتكمّل لوحدها':''}</div>`}
function mkExp(d){return d.exp&&days(d.exp)>=0&&days(d.exp)<=30}
const upBy=d=>{const v=(d.vers||[])[0];return (v&&v.by)||d.owner||''};
const upAt=d=>{const v=(d.vers||[])[0];if(!v||!v.at)return '';try{return new Date(v.at).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})}catch(e){return ''}}
function stampBand(lines){const c=document.createElement('canvas');c.width=1240;c.height=150;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 x.strokeStyle='#a30d25';x.lineWidth=4;x.beginPath();x.moveTo(0,c.height-2);x.lineTo(c.width,c.height-2);x.stroke();
 x.direction='rtl';x.textAlign='right';
 x.fillStyle='#a30d25';x.font='bold 30px sans-serif';x.fillText('BGC-DCC — أرشيف المشروعات',c.width-24,40);
 x.fillStyle='#222';x.font='28px sans-serif';x.fillText(lines[0],c.width-24,84);
 x.fillStyle='#555';x.font='22px sans-serif';x.fillText(lines[1],c.width-24,122);
 return c.toDataURL('image/png')}
async function stampedCopy(d,n){
 const v=(d.vers||[]).find(x=>x.n==n)||(d.vers||[])[0];
 const r=await api.fileUrl(d.id,n,'view');const res=await fetch(r.url);if(!res.ok)throw new Error('تعذر تحميل الملف');
 const buf=await res.arrayBuffer();
 const who=v.by||d.owner||'';const at=v.at?new Date(v.at):new Date();
 const dt=at.toLocaleString('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'});
 const band=stampBand(['رُفع بواسطة: '+who+' — '+dt,'الكود '+codeOf(d)+' · نسخة عرض/طباعة — الأصل محفوظ بدون تعديل']);
 const isPdf=/pdf/i.test(v.mime||'')||/\.pdf$/i.test(v.fname||'');
 if(isPdf){
  if(!window.PDFLib)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI');
  const pdf=await PDFLib.PDFDocument.load(buf,{ignoreEncryption:true});const png=await pdf.embedPng(band);
  pdf.getPages().forEach(p=>{const sz=p.getSize();const h=Math.min(72,sz.height*0.1);p.drawImage(png,{x:0,y:sz.height-h,width:sz.width,height:h})});
  const out=await pdf.save();return URL.createObjectURL(new Blob([out],{type:'application/pdf'}));
 }
 const bmp=await createImageBitmap(new Blob([buf],{type:v.mime||'image/png'}));
 const c=document.createElement('canvas');const bh=Math.round(bmp.width*150/1240);c.width=bmp.width;c.height=bmp.height+bh;
 const x=c.getContext('2d');x.drawImage(bmp,0,bh);const im=new Image();im.src=band;await im.decode();x.drawImage(im,0,0,c.width,bh);
 const blob=await new Promise(z=>c.toBlob(z,'image/png'));return URL.createObjectURL(blob)}
function lv(d){return d.lvl==null?(canEdit(d)?5:1):d.lvl}
const LVN=['','مشاهدة','تحميل','تعديل','إدارة','مالك/مسؤول'];
const LVD=['','تشوف المستند وتفتحه فقط','تشوف وتحمّل الملف','تعدّل العنوان وتاريخ الانتهاء وتغيّر الحالة (ساري/مؤرشف)','ترفع نسخة جديدة وتشارك المستند مع غيرك','كل الصلاحيات'];
function canEdit(d){return S.user.role=='manager'||(S.user.role=='admin'&&S.user.sec==d.sec)}
function canUpload(){return S.user.role!='employee'||true}

function loginView(){
 root.innerHTML=`<div class="login"><div class="logo">BGC-DCC</div><div class="f"><label>كود الحساب</label><input id="lc" autocomplete="username" dir="ltr"><label>الرقم السري</label><input id="ls" type="password" autocomplete="current-password" dir="ltr"><div class="err" id="le"></div><button class="btn p" style="width:100%" id="lb">دخول</button>${!sb?'<p style="color:#888;font-size:11px;margin:12px 0 0">تجربة: M001/1111 مدير الأرشيف · A001/2222 أدمن العقود · A002/3333 أدمن المالية · E001/4444 موظف</p>':''}</div><div style="margin-top:14px;font-size:12px;color:#6c757d;direction:ltr;text-align:center">Designed &amp; Developed by <b style="color:#a30d25">Merna Tarek</b></div></div>`;
 const go=async()=>{try{const r=await api.login(lc.value,ls.value);S.user=r.user;localStorage.setItem('dcc_s',JSON.stringify(r));await boot()}catch(e){le.textContent=e.message||'خطأ'}};
 lb.onclick=go;ls.onkeydown=e=>e.key=='Enter'&&go();}
async function boot(){S.side=false;S.sel=null;S.page=0;await loadProjects();await loadPage();try{S.reqs=S.user.role=='employee'?[]:await api.reqList()}catch(e){S.reqs=[]}try{S.ntf=S.user.role=='employee'?{count:0,items:[]}:await api.notifs()}catch(e){S.ntf=null}const u=S.user;S.sec=u.role=='admin'?u.sec:1;S.tab='all';render();setTimeout(autoResume,1500);if(!window.__ntfT){window.__ntfT=setInterval(refreshAlerts,60000)}}
function render(){
 const u=S.user,V=visible(),secs=SECS.filter(s=>u.role=='manager'||(S.cnt?((S.cnt.secs||{})[s[0]]||0)>0:V.some(d=>d.sec==s[0])));
 if(!secs.some(s=>s[0]==S.sec)&&secs.length)S.sec=secs[0][0];
 const sec=SECS.find(s=>s[0]==S.sec);
 const cnt=n=>S.cnt?((S.cnt.secs||{})[n]||0):V.filter(d=>d.sec==n).length;
 let L=S.docs;
 if(S.q){const q=S.q.toLowerCase();L=V.filter(d=>codeOf(d).toLowerCase().includes(q)||d.title.toLowerCase().includes(q)||(S.qids||[]).includes(d.id))}
 const tabsDef=sec[3].map((t,i)=>[i+1,t]);
 const groups=S.sec==1?[['all','الكل'],[1,'العقود الرئيسية','1.1'],[2,'الملاحق','1.2'],[3,'مقترحات إضافية','1.3'],['sup','عقود الموردين','1.4-1.6'],['sub','عقود مقاولي الباطن','1.7-1.9']]:[['all','الكل'],...tabsDef.map(t=>[t[0],t[1],S.sec+'.'+t[0]])];
 const inTab=d=>S.tab=='all'||(S.tab=='sup'?d.typ>=4&&d.typ<=6:S.tab=='sub'?d.typ>=7:d.typ==S.tab);
 if(S.q)L=L.filter(d=>d.status!='archived');
 const soon=S.cnt?S.cnt.soon:V.filter(mkExp).length;
 const openReqs=(S.reqs||[]).filter(r=>r.status=='open').length;const alerts=u.role=='employee'?soon:((S.ntf&&S.ntf.count!=null)?S.ntf.count:(soon+pend+(S.cnt?S.cnt.expired:V.filter(d=>d.exp&&days(d.exp)<0).length)+openReqs));
 const sel=S.sel?S.docs.find(d=>d.id==S.sel):null;
 const fl=(k,t,n)=>`<div class="fi ${S.flt==k?'on':''}" data-f="${k}"><i class="fa-solid ${k=='all'?'fa-circle':k=='soon'?'fa-bell':k=='pending'?'fa-filter':'fa-square'}" ${k=='all'?'style="font-size:8px"':''}></i>${t}${n!=null?`<span class="n">${n}</span>`:''}</div>`;
 root.innerHTML=`
 <div class="top"><button class="ic menu-btn" id="mb"><i class="fa-solid fa-bars"></i></button><span class="brand">BGC-DCC</span><select id="pj" class="pj" title="المشروع">${S.user.role=='manager'?`<option value="all" ${S.proj==='all'?'selected':''}>كل المشاريع</option>`:''}${S.projects.map(p=>`<option value="${p.id}" ${p.id==S.proj?'selected':''}>${esc(p.num)}${p.name?' — '+esc(p.name):''}</option>`).join('')}</select><span class="crumb">${esc(sec[1])}</span><span class="sp"></span>
 <div class="search"><button type="button" id="qb" title="بحث" style="background:none;border:0;color:inherit;cursor:pointer;padding:0"><i class="fa-solid fa-magnifying-glass"></i></button>&nbsp;<input id="q" placeholder="دوّر بالكود… أو بأي كلمة من جوه المستند (OCR)" value="${esc(S.q)}"></div>
 <button class="ic" id="timo" title="تيمو"><i class="fa-solid fa-robot"></i><span class="ail">AI</span></button><button class="ic" id="bell"><i class="fa-solid fa-bell"></i>${alerts?`<span class="badge">${alerts}</span>`:''}</button>
 <div class="av" id="av" title="خروج">${esc(u.name.replace(/^(أ\/|م\.)\s*/,'')[0])}</div></div>
 <div class="drawer-bg ${S.side?'open':''}" id="dbg"></div>
 <div class="app">
 <div class="side ${S.side?'open':''}">
  <div class="hd" style="display:none"></div>
  <h6>المجلدات — ${S.proj==='all'?'كل المشاريع':'مشروع '+esc((curProj()||{}).num||'')} · ${ROLES[u.role]}</h6>
  ${secs.map(s=>`<div class="fi ${S.flt=='all'&&S.sec==s[0]?'on':''}" data-s="${s[0]}"><i class="fa-solid ${s[2]}"></i>${s[1]}<span class="n">${cnt(s[0])}</span></div>`).join('')}
  <div class="fi" data-f="projects"><i class="fa-solid fa-diagram-project"></i>مشاريع<span class="n">${S.projects.length}</span></div><h6>المرشحات</h6>${fl('all','الكل')}${fl('week','الأحدث هذا الأسبوع')}${fl('soon','عقود تنتهي خلال 30 يوم',soon)}${fl('expired','منتهية')}${fl('archived','مؤرشف',S.cnt?S.cnt.archived:V.filter(d=>d.status=='archived').length)}${u.role!='employee'?`<div class="fi" data-f="import"><i class="fa-solid fa-file-import"></i>استيراد</div><div class="fi" data-f="missing"><i class="fa-solid fa-clipboard-question"></i>طلبات ناقصة${openReqs?`<span class="n">${openReqs}</span>`:''}</div>`:''}
  ${u.role=='manager'?'<h6>الإدارة</h6><div class="fi" data-f="reports"><i class="fa-solid fa-file-lines"></i>التقارير</div><div class="fi" data-f="audit"><i class="fa-solid fa-clock-rotate-left"></i>سجل الحركات</div>':''}
  <h6>حسابي</h6><div class="fi" id="lo"><i class="fa-solid fa-right-from-bracket"></i>خروج — ${esc(u.name)}</div>
 </div>
 <div class="main">
  <div class="bar">${S.user.role!='employee'?`<button class="btn p" id="up"><i class="fa-solid fa-upload"></i> رفع مستند</button>`:''}
   <span style="color:var(--mu)">${S.q?L.length:(S.total||L.length)} مستند</span>${S.q?'':`<span style="margin-inline-start:auto;display:flex;gap:8px;align-items:center;font-size:12px;color:var(--mu)"><button class="btn" id="pv" ${S.page<=0?'disabled':''}>السابق</button><span>صفحة ${S.page+1} من ${Math.max(1,Math.ceil((S.total||0)/PAGE))}</span><button class="btn" id="nx" ${((S.page+1)*PAGE>=(S.total||0))?'disabled':''}>التالي</button></span>`}</div>
  ${S.flt=='all'&&!S.q?`<div class="tabs">${groups.map(g=>`<div class="tab ${S.tab==g[0]?'on':''}" data-t="${g[0]}">${g[1]}${g[2]?`<small>${g[2]}</small>`:''}</div>`).join('')}</div>
  ${curProj()?`<div class="hint">الكود <b>${esc(curProj().num)}-1.4-0009</b> = المشروع ‹ القسم.النوع ‹ المسلسل</div>`:''}`:''}
  <div class="list"><table><thead><tr><th class="ck"><input type="checkbox"></th><th>المستند</th><th>الكود</th><th>رُفع بواسطة</th><th>تاريخ الرفع</th><th>الحجم</th><th>الحالة</th></tr></thead><tbody>
  ${L.map(d=>`<tr class="r ${S.sel==d.id?'sel':''}" data-d="${d.id}"><td class="ck"><input type="checkbox" onclick="event.stopPropagation()"></td><td><i class="fa-solid fa-file-pdf" style="color:var(--red)"></i> <b>${esc(d.title)}</b>${nfH(d)}${hitsH(d)}</td><td><span class="code">${codeOf(d)}</span></td><td>${esc(upBy(d))}</td><td>${esc(upAt(d))||fmt(d.date)}</td><td>${d.size} MB</td><td>${stBadge(d)}</td></tr>`).join('')||'<tr><td colspan=7 style="text-align:center;color:#999;padding:40px">لا توجد مستندات</td></tr>'}
  </tbody></table>
  <div class="cards">${L.map(d=>`<div class="card ${mkExp(d)?'exp':''}" data-d="${d.id}"><div class="t"><span>${esc(d.title)}${nfH(d)}</span>${stBadge(d)}</div>${hitsH(d)}<span class="code">${codeOf(d)}</span><div class="m">${esc(upBy(d))} · ${esc(upAt(d))||fmt(d.date)} · ${d.size} MB</div></div>`).join('')}</div></div>
 </div>
 ${sel?previewHtml(sel):''}</div>${sel||S.side||S.user.role=='employee'?'':'<button class="fab" id="fab"><i class="fa-solid fa-plus"></i> رفع مستند</button>'}`;
 bind();}
function canApprove(d){return !!(S.user&&S.user.role=='admin'&&d&&d.owner&&S.user.name==d.owner&&lv(d)>=5&&!noFile(d))}
function stBadge(d){if(mkExp(d))return `<span class="st exp">ينتهي ${fmt(d.exp)}</span>`;if(d.exp&&days(d.exp)<0)return '<span class="st exp">منتهي</span>';return `<span class="st ${d.status}">${ST[d.status]}</span>`}
function previewHtml(d){
 const ce=canEdit(d),L=lv(d),sec=SECS.find(s=>s[0]==d.sec);
 return `<div class="prev"><div class="hd"><span id="pc" style="cursor:pointer;margin-inline-end:10px"><i class="fa-solid fa-chevron-right"></i></span>معاينة المستند</div><div class="bd">
 <div class="page"><div style="width:60%"></div><div></div><div style="width:80%"></div><div style="width:50%"></div>${d.status=='approved'?'<span class="stamp">معتمد</span>':''}</div>
 ${L<5&&d.myshare?`<div class="alert" style="background:#e8f4f8;color:#0c5460;border-color:#bee5eb">صلاحيتك على المستند ده: <b>${LVN[L]}</b> — ${LVD[L]}.<br>شاركه معاك: ${esc(d.myshare.by)}${d.myshare.exp?' · ينتهي '+fmt(d.myshare.exp):' · بدون تاريخ انتهاء'}</div>`:''}<h3 style="margin:0 0 8px">${esc(d.title)}${L>=3?` <a id="em" style="font-size:12px;cursor:pointer">تعديل</a>`:''}</h3>
 <div><span class="code">${codeOf(d)}</span> · ${esc(sec[1])} / ${esc(sec[3][d.typ-1])}</div>
 <div style="color:var(--mu);margin-top:6px">رُفع بواسطة: <b>${esc(upBy(d))}</b> · ${esc(upAt(d))||fmt(d.date)} · ${d.size} MB</div>
 ${noFile(d)?`<div class="alert">المستند ده مفيهوش ملف مرفوع. مينفعش يتعتمد قبل ما الملف يترفع.${L>=4?'<br><button class="btn p" id="af" style="margin-top:6px"><i class="fa-solid fa-paperclip"></i> أرفق الملف</button><input type="file" id="afi" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" style="display:none">':''}</div>`:''}
 <div class="seg">${['approved','archived'].map(k=>`<button class="${d.status==k?'on':''}" data-st="${k}" ${L>=3?'':'disabled'}>${k=='archived'?'مؤرشف':'ساري'}</button>`).join('')}</div>
 
 ${mkExp(d)?`<div class="alert">تنبيه: ينتهي خلال ${days(d.exp)} يوم (${fmt(d.exp)}) — راجع التجديد</div>`:''}
 ${d.exp&&days(d.exp)<0?'<div class="alert">انتهى هذا المستند</div>':''}
 <div class="sec">الإصدارات — نفس الكود ونسخ متتالية</div>
 ${d.vers.map((v,i)=>`<div class="v"><span class="vn ${i==0?'cur':''}">V${v.n}</span><div>${i==0?'<b>الحالية</b> — ':''}${esc(v.by)}<div style="color:var(--mu);font-size:11px">${fmt(v.date)}${v.at?' · '+new Date(v.at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):''} · السبب: ${esc(v.note)}</div>${v.sha?`<div class="code" dir="ltr" style="font-size:10px;color:var(--mu)">SHA-256: ${v.sha.slice(0,16)}…</div>`:''}</div>${v.fname?`<a data-dl="${v.n}">${L>=2?'تحميل':'عرض'}</a>${v.sha?` <a data-vf="${v.n}">تحقق</a>`:''}`:'<span style="color:var(--mu);font-size:11px">بدون ملف</span>'}</div>`).join('')}
 ${ocrH(d)}
 <div class="sec">آخر الحركات</div>
 ${(d.log||[]).slice(0,8).map(l=>`<div class="lg"><i class="fa-solid fa-circle" style="color:#17a2b8"></i><span><b>${esc(l.who)}</b> ${esc(l.what)}<div style="color:var(--mu);font-size:11px">${esc(l.at)}</div></span></div>`).join('')}
 </div><div class="foot"><button class="btn p" data-dl="${d.vers[0].n}">${L>=2?'تحميل':'عرض'}</button>${L>=4?'<button class="btn" id="ix">'+(OCRN[d.id+':'+d.vers[0].n]?'كمّل الفهرسة':'فهرسة النص')+'</button><button class="btn" id="sh">مشاركة</button><button class="btn" id="nv">رفع نسخة جديدة</button>':''}<button class="btn" id="tq"><i class="fa-solid fa-robot"></i> اسأل تيمو عن المستند</button></div></div>`}
function bind(){
 const $=s=>root.querySelectorAll(s);
 const runSearch=async()=>{const val=q.value.trim();S.q=val;S.qids=[];S.qh={};let er='';if(val.length>1){try{const r=await api.search(val)||[];S.qids=r.map(x=>x.id);r.forEach(x=>S.qh[x.id]=x.hits||[])}catch(err){er=err.message||'تعذر البحث'}}
  const cur=document.getElementById('q');if(cur&&cur.value.trim()!==val)return;render();const q2=document.getElementById('q');if(q2){q2.focus();const n=q2.value.length;q2.setSelectionRange(n,n)}if(er&&!/الجلسة/.test(er))alert('تعذر البحث: '+er)};
 let qt=null;q.oninput=()=>{clearTimeout(qt);qt=setTimeout(runSearch,500)};q.onkeydown=e=>{if(e.key=='Enter'){clearTimeout(qt);runSearch()}};const qb=document.getElementById('qb');if(qb)qb.onclick=()=>{clearTimeout(qt);runSearch()};
 lo.onclick=async()=>{try{await api.logout()}catch(e){}localStorage.clear();S.user=null;loginView()};av.onclick=e=>{e.stopPropagation();const old=document.getElementById('umenu');if(old){old.remove();return}const u=S.user;const m=document.createElement('div');m.id='umenu';m.className='umenu';m.innerHTML=`<div class="nm">${esc(u.name)}</div><div class="rl">${ROLES[u.role]}${u.role=='admin'?' — '+esc((SECS.find(x=>x[0]==u.sec)||[0,''])[1]):''} · ${esc(u.code)}</div><button class="btn p" id="lgo" style="width:100%"><i class="fa-solid fa-right-from-bracket"></i> تسجيل خروج</button><button class="btn" id="cpw" style="width:100%;margin-top:6px"><i class="fa-solid fa-key"></i> تغيير كلمة السر</button>`;document.body.appendChild(m);m.querySelector('#cpw').onclick=()=>{m.remove();pwModal()};m.querySelector('#lgo').onclick=()=>{localStorage.clear();S.user=null;m.remove();loginView()};setTimeout(()=>document.addEventListener('click',function f(ev){if(!m.contains(ev.target)){m.remove()}document.removeEventListener('click',f)}),0)};
 pj.onchange=()=>{S.proj=pj.value==='all'?'all':+pj.value;localStorage.setItem('dcc_proj',String(S.proj));S.sel=null;S.page=0;S.q='';S.flt='all';S.tab='all';loadPage().then(render)};
 mb.onclick=()=>{S.side=true;render()};dbg.onclick=()=>{S.side=false;render()};
 document.getElementById('timo').onclick=()=>timoOpen();bell.onclick=()=>{if(S.user.role=='employee'){S.flt='soon';S.sel=null;render()}else notifView()};
 $('[data-s]').forEach(e=>e.onclick=()=>{S.sec=+e.dataset.s;S.flt='all';S.tab='all';S.q='';S.side=false;S.sel=null;S.page=0;loadPage().then(render)});
 $('[data-f]').forEach(e=>e.onclick=()=>{if(e.dataset.f=='projects'){S.side=false;render();projectsView();return}if(e.dataset.f=='audit'){auditView();return}if(e.dataset.f=='reports'){S.side=false;render();reportsView();return}if(e.dataset.f=='import'){S.side=false;render();importView();return}if(e.dataset.f=='missing'){S.side=false;render();reqView();return}S.flt=e.dataset.f;S.q='';S.side=false;S.sel=null;S.page=0;loadPage().then(render)});
 $('[data-t]').forEach(e=>e.onclick=()=>{const t=e.dataset.t;S.tab=isNaN(t)?t:+t;S.sel=null;S.page=0;loadPage().then(render)});
 $('[data-d]').forEach(e=>e.onclick=async()=>{S.sel=+e.dataset.d;const r0=S.docs.find(x=>x.id==S.sel);render();if(r0&&!r0.__full&&api.docGet){try{const f=await api.docGet(r0.id);if(f&&f.id){Object.assign(r0,f);r0.__full=1;render()}}catch(_){}}api.log&&api.log(S.sel,S.user,'فتح المستند للاطلاع')});
 const pc=document.getElementById('pc');if(pc)pc.onclick=()=>{S.sel=null;render()};
 const pv=document.getElementById('pv');if(pv)pv.onclick=()=>{if(S.page>0){S.page--;S.sel=null;loadPage().then(render)}};
 const nx=document.getElementById('nx');if(nx)nx.onclick=()=>{if((S.page+1)*PAGE<(S.total||0)){S.page++;S.sel=null;loadPage().then(render)}};
 $('[data-st]').forEach(b=>b.onclick=async()=>{const d=S.docs.find(x=>x.id==S.sel);const k=b.dataset.st;
  try{if(k=='approved'&&api.fn){const vr=await api.fn({action:'verify',id:d.id,n:d.vers[0].n});if(!vr.ok){alert('بصمة الملف مش مطابقة أو الملف مفقود — مش هينفع تغيّر حالة المستند.');return}}const n=await api.setStatus(d.id,k);Object.assign(d,n);render()}catch(e){alert(e.message)}});
 $('[data-vf]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const d=S.docs.find(x=>x.id==S.sel);b.textContent='...';try{const r=await api.fn({action:'verify',id:d.id,n:+b.dataset.vf});alert(r.ok?'الملف سليم ✓ البصمة مطابقة (V'+b.dataset.vf+')':'تحذير: بصمة الملف مختلفة عن المسجلة! ممكن الملف اتغيّر.')}catch(err){alert(err.message)}b.textContent='تحقق'});
 $('[data-dl]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const d=S.docs.find(x=>x.id==S.sel);const n=+b.dataset.dl;const v=d.vers.find(x=>x.n==n);
  if(!v||!v.fname){alert('مفيش ملف مرفوع للنسخة دي. ارفع نسخة جديدة وفيها الملف.');return}
  const w=window.open('','_blank');
  try{const url=await stampedCopy(d,n);if(w)w.location.href=url;else location.href=url}
  catch(err){try{const r=await api.fileUrl(d.id,n,lv(d)>=2?'download':'view');if(w)w.location.href=r.url;else location.href=r.url;toast('اتفتح الملف الأصلي — تعذر تجهيز النسخة المختومة')}catch(e2){if(w)w.close();alert('تعذر فتح الملف')}}});
 const ub=document.getElementById('up');if(ub)ub.onclick=uploadModal;const fb=document.getElementById('fab');if(fb)fb.onclick=uploadModal;
 const af=document.getElementById('af'),afi=document.getElementById('afi');if(af){af.onclick=()=>afi.click();afi.onchange=async()=>{const f=afi.files[0];if(!f)return;af.disabled=true;af.textContent='جاري الرفع...';try{await attachDup(S.sel,f);await loadPage();render();toast('الملف اترفع واتحفظت بصمته')}catch(e){af.disabled=false;af.textContent='أرفق الملف';alert(e&&e.canceled?'اتلغى الرفع.':'فشل رفع الملف: '+(e.message||''))}}}const ix=document.getElementById('ix');if(ix)ix.onclick=()=>ocrIndex(S.sel);const tq=document.getElementById('tq');if(tq)tq.onclick=()=>timoOpen(S.sel);const nv=document.getElementById('nv');if(nv)nv.onclick=newVersion;
 const sh=document.getElementById('sh');if(sh)sh.onclick=shareModal;const em=document.getElementById('em');if(em)em.onclick=editMetaModal;
}
function pwModal(){const m=modal(`<h3 style="margin:0 0 10px">تغيير كلمة السر</h3><label>كلمة السر الحالية</label><input id="po" type="password" autocomplete="current-password" style="width:100%;margin:4px 0 10px"><label>كلمة السر الجديدة (10 حروف على الأقل، فيها حروف وأرقام)</label><input id="pn" type="password" autocomplete="new-password" style="width:100%;margin:4px 0 10px"><label>تأكيد الجديدة</label><input id="pc" type="password" autocomplete="new-password" style="width:100%;margin:4px 0 10px"><div id="pe" style="color:#c00;min-height:18px"></div><div style="display:flex;gap:8px"><button class="btn p" id="ps">حفظ</button><button class="btn" id="px">إلغاء</button></div>`);const g=i=>m.querySelector(i);g('#px').onclick=()=>m.remove();g('#ps').onclick=async()=>{const n=g('#pn').value;if(n!==g('#pc').value){g('#pe').textContent='التأكيد مش مطابق';return}try{await api.changePw(g('#po').value,n);m.remove();toast('تم تغيير كلمة السر')}catch(e){g('#pe').textContent=e.message||'تعذر التغيير'}}}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box">${h}</div>`;m.onclick=e=>{if(e.target==m)m.remove()};document.body.appendChild(m);return m}
async function attachDup(id,file){const r=await api.attach(id,file);if(r&&r.dup){throw new Error('الملف ده موجود بالفعل في المشروع'+(r.dup.code?' في المستند '+r.dup.code:'')+' — نفس الملف مينفعش يترفع مرتين. لو الملف اتعدّل، ارفعه كنسخة جديدة على المستند الأصلي.')}return r}
function uploadModal(){
 const u=S.user,secs=SECS.filter(s=>u.role=='manager'||u.role!='manager'&&(u.role=='admin'?s[0]==u.sec:true));
 const m=modal(`<h3>رفع مستند</h3><label>المشروع</label><select id="up_p">${S.projects.filter(p=>p.status=='active').map(p=>`<option value="${p.id}" ${p.id==S.proj?'selected':''}>${esc(p.num)}${p.name?' — '+esc(p.name):''}</option>`).join('')}</select><label>القسم</label><select id="us">${secs.map(s=>`<option value="${s[0]}" ${s[0]==S.sec?'selected':''}>${s[0]} — ${s[1]}</option>`).join('')}</select><label>النوع</label><select id="ut"></select><label>العنوان</label><input id="ui" placeholder="مثال: عقد مورد — حديد تسليح"><label>تاريخ الانتهاء (اختياري)</label><input id="ue" type="date"><label>الملف (PDF أو صورة أو Word أو Excel)</label><input type="file" id="uf" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx"><label>أو التقط صورة بالكاميرا</label><input type="file" id="uc2" accept="image/*" capture="environment"><div class="hint" style="padding:10px 0;border:0">الكود المتوقع: <b class="code" id="uc"></b></div><div style="display:flex;gap:8px"><button class="btn p" id="ok" style="flex:1">حفظ</button><button class="btn" id="no">إلغاء</button></div>`);
 const f=()=>{const sec=SECS.find(s=>s[0]==+m.querySelector('#us').value);m.querySelector('#ut').innerHTML=sec[3].map((t,i)=>`<option value="${i+1}">${sec[0]}.${i+1} — ${t}</option>`).join('');g()};
 const g=()=>{const s=+m.querySelector('#us').value,t=+m.querySelector('#ut').value;const pp=S.projects.find(x=>x.id==+m.querySelector('#up_p').value);m.querySelector('#uc').textContent=(pp?pp.num:'')+'-'+s+'.'+t+'-(الرقم التسلسلي بيتحدد تلقائي بعد الحفظ)'};
 m.querySelector('#us').onchange=f;m.querySelector('#ut').onchange=g;m.querySelector('#up_p').onchange=g;f();
 m.querySelector('#no').onclick=()=>m.remove();
 m.querySelector('#ok').onclick=async()=>{const title=m.querySelector('#ui').value.trim();const file=m.querySelector('#uf').files[0]||m.querySelector('#uc2').files[0];
  if(!title){m.querySelector('#ui').focus();return}if(!file){alert('لازم تختار الملف. مفيش مستند بيتسجل من غير ملف.');return}
  const pj0=+m.querySelector('#up_p').value;if(!pj0){alert('اختار المشروع');return}
  const b=m.querySelector('#ok');b.disabled=true;b.textContent='جاري الرفع...';let id=null;
  try{const n=await api.add({proj:pj0,sec:+m.querySelector('#us').value,typ:+m.querySelector('#ut').value,title,exp:m.querySelector('#ue').value||null,size:+(file.size/1048576).toFixed(1)||0.1},S.user);id=n.id;
   const d=await attachDup(id,file);
   S.proj=(S.proj==='all')?'all':pj0;localStorage.setItem('dcc_proj',String(S.proj));await loadPage();S.sec=d.sec;S.flt='all';S.tab='all';S.sel=d.id;m.remove();render()}
  catch(e){if(id!=null)await api.uploadAbort(id);b.disabled=false;b.textContent='حفظ';alert(e&&e.canceled?'اتلغى الرفع. مفيش مستند اتسجل.':'الرفع فشل ومفيش مستند اتسجل. '+(e.message||''))}}}
function newVersion(){const d=S.docs.find(x=>x.id==S.sel);
 const m=modal(`<h3>رفع نسخة جديدة</h3><label>سبب النسخة الجديدة (إجباري، مثال: تعديل بند الكميات)</label><input id="vn"><label>الملف (PDF أو صورة أو Word أو Excel)</label><input type="file" id="vf" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx"><label>أو التقط صورة بالكاميرا</label><input type="file" id="vc" accept="image/*" capture="environment"><div style="display:flex;gap:8px;margin-top:10px"><button class="btn p" id="ok" style="flex:1">رفع</button><button class="btn" id="no">إلغاء</button></div>`);
 m.querySelector('#no').onclick=()=>m.remove();
 m.querySelector('#ok').onclick=async()=>{const b=m.querySelector('#ok');b.disabled=true;b.textContent='جاري الرفع...';const file=m.querySelector('#vf').files[0]||m.querySelector('#vc').files[0];
  const why=m.querySelector('#vn').value.trim();if(why.length<3){b.disabled=false;b.textContent='رفع';m.querySelector('#vn').focus();alert('اكتب سبب النسخة الجديدة (3 حروف على الأقل)');return}
  try{let n=await api.newVersion(d.id,why);Object.assign(d,n);
   if(!file){await api.uploadAbort(d.id);const L2=await api.list();const fresh=L2.find(x=>x.id==d.id);if(fresh)Object.assign(d,fresh);b.disabled=false;b.textContent='رفع';alert('لازم تختار الملف. النسخة اتلغت.');return}
   try{n=await attachDup(d.id,file);Object.assign(d,n)}catch(e){await api.uploadAbort(d.id);const fresh=(await api.list()).find(x=>x.id==d.id);if(fresh)Object.assign(d,fresh);b.disabled=false;b.textContent='رفع';alert('الرفع فشل والنسخة اتلغت. '+e.message);render();return}
   m.remove();render()}catch(e){b.disabled=false;b.textContent='رفع';alert(e.message)}}}
function shareModal(){const d=S.docs.find(x=>x.id==S.sel);
 const m=modal('');const draw=()=>{const ex=(d.shares||[]).map(x=>`<div class="lg" style="align-items:center"><span style="flex:1"><b>${esc(x.name||x.code)}</b> <span class="code">${esc(x.code)}</span> — ${LVN[x.level]}<div style="color:var(--mu);font-size:11px">شاركه: ${esc(x.by)} · ${x.exp?'ينتهي '+fmt(x.exp):'بدون انتهاء'}</div></span>${(lv(d)>=5||x.by_code==S.user.code)?`<button class="btn" data-rv="${x.id}">إلغاء</button>`:''}</div>`).join('');
  m.querySelector('.box').innerHTML=`<h3>مشاركة المستند</h3><label>كود الحساب</label><input id="sc" dir="ltr" placeholder="A002"><label>مستوى الصلاحية</label><select id="sl">${[1,2,3,4].map(i=>`<option value="${i}" ${i==2?'selected':''}>${LVN[i]} — ${LVD[i]}</option>`).join('')}</select><label>تاريخ انتهاء المشاركة (اختياري)</label><input id="se" type="date"><div style="display:flex;gap:8px;margin-top:10px"><button class="btn p" id="ok" style="flex:1">مشاركة</button><button class="btn" id="no">إغلاق</button></div>${ex?'<div class="sec">المشاركات الحالية</div>'+ex:''}`;
  m.querySelector('#no').onclick=()=>m.remove();
  m.querySelectorAll('[data-rv]').forEach(b=>b.onclick=async()=>{if(!confirm('إلغاء المشاركة دي؟'))return;try{Object.assign(d,await api.revoke(+b.dataset.rv));draw();render()}catch(e){alert(e.message)}});
  m.querySelector('#ok').onclick=async()=>{const c=m.querySelector('#sc').value.trim().toUpperCase();if(!c){m.querySelector('#sc').focus();return}try{Object.assign(d,await api.share(d.id,c,+m.querySelector('#sl').value,m.querySelector('#se').value));draw();render()}catch(e){alert(e.message)}}};draw()}
function editMetaModal(){const d=S.docs.find(x=>x.id==S.sel);
 const m=modal(`<h3>تعديل بيانات المستند</h3><label>العنوان</label><input id="et" value="${esc(d.title)}"><label>تاريخ الانتهاء (اختياري)</label><input id="ee" type="date" value="${d.exp||''}"><div style="display:flex;gap:8px;margin-top:10px"><button class="btn p" id="ok" style="flex:1">حفظ</button><button class="btn" id="no">إلغاء</button></div>`);
 m.querySelector('#no').onclick=()=>m.remove();
 m.querySelector('#ok').onclick=async()=>{try{Object.assign(d,await api.editMeta(d.id,m.querySelector('#et').value,m.querySelector('#ee').value));m.remove();render()}catch(e){alert(e.message)}}}
const NTFK={expiring:['عقود تنتهي خلال 30 يوم','fa-calendar-day','#b8860b','soon'],expired:['عقود منتهية','fa-calendar-xmark','#dc3545','expired']};
const ntfSecN=n=>((SECS.find(x=>x[0]==n)||[0,''])[1]);
async function refreshAlerts(){if(!S.user||!CFG.supabaseUrl||S.user.role=='employee')return;try{const before=(S.ntf&&S.ntf.count)||0;S.cnt=await api.counts();S.ntf=await api.notifs();S.reqs=await api.reqList();if((S.ntf.count||0)>before)toast('فيه '+(S.ntf.count||0)+' حاجة محتاجة متابعة — دوس على الجرس',true);render()}catch(e){}}
function notifView(){const u=S.user,mgr=u.role=='manager';
 const m=modal('<h3>الإشعارات</h3><div id="nb">جاري التحميل...</div>');
 const draw=()=>{const it=(S.ntf&&S.ntf.items)||[];const open=(S.reqs||[]).filter(r=>r.status=='open');
  let html=`<div class="sec">محتاج متابعة (${it.length})</div>`;
  if(!it.length)html+='<div class="hint" style="border:0">مفيش حاجة ناقصة دلوقتي.</div>';
  ['expiring','expired'].forEach(k=>{const rows=it.filter(x=>x.kind==k);if(!rows.length)return;const q=NTFK[k];
   html+=`<div style="margin:12px 0 4px;font-weight:700;color:${q[2]}"><i class="fa-solid ${q[1]}"></i> ${q[0]} (${rows.length})</div>`;
   html+=rows.slice(0,12).map(r=>`<div class="lg" data-nt="${esc(q[3])}" data-ns="${r.sec}"><i class="fa-solid fa-file-lines" style="color:var(--mu)"></i><span><b>${esc(r.title)}</b><div style="font-size:11px;color:var(--mu)"><span class="code">${esc(r.code||'')}</span> · ${esc(ntfSecN(r.sec))}${r.who?' · '+esc(r.who):''}${r.dt?' · '+esc(r.dt):''}</div></span></div>`).join('');
   if(rows.length>12)html+=`<div style="font-size:11px;color:var(--mu);padding:2px 6px">و${rows.length-12} كمان — افتح الفلتر من القايمة</div>`});
  html+=`<div class="sec">طلبات مستندات ناقصة مفتوحة (${open.length})</div>`;
  html+=open.length?open.map(r=>`<div class="lg"><i class="fa-solid fa-clipboard-question" style="color:#e0a800"></i><span><b>${esc(ntfSecN(r.sec))}</b> — ${esc(((SECS.find(x=>x[0]==r.sec)||[0,'',0,[]])[3][r.typ-1])||('نوع '+r.typ))}<div>${esc(r.note||'')}</div><div style="color:var(--mu);font-size:11px">من ${esc(r.by||'')} · ${esc(r.at||'')}</div><button class="btn" data-rd="${r.id}" style="margin-top:4px">تم / اتقفل</button></span></div>`).join(''):'<div class="hint" style="border:0">مفيش طلبات مفتوحة.</div>';
  if(mgr)html+='<button class="btn p" id="rn" style="width:100%;margin:10px 0">+ طلب مستند ناقص من قسم</button>';
  html+='<div style="margin-top:8px;display:flex;gap:8px"><button class="btn" id="ra" style="flex:1"><i class="fa-solid fa-rotate"></i> تحديث</button><button class="btn" id="rc" style="flex:1">إغلاق</button></div>';
  m.querySelector('.box').innerHTML=html;
  m.querySelector('#rc').onclick=()=>m.remove();
  m.querySelector('#ra').onclick=async()=>{try{S.ntf=await api.notifs();S.reqs=await api.reqList();draw();render()}catch(e){alert(e.message)}};
  const rn=m.querySelector('#rn');if(rn)rn.onclick=()=>{m.remove();reqNew()};
  m.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{try{await api.reqDone(+b.dataset.rd);S.reqs=await api.reqList();S.ntf=await api.notifs();draw();render()}catch(e){alert(e.message)}});
  m.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{S.flt=b.dataset.nt;S.sec=+b.dataset.ns;S.sel=null;S.q='';S.page=0;m.remove();loadPage().then(render)});
 };
 draw();api.notifs().then(x=>{S.ntf=x;if(document.body.contains(m))draw()}).catch(e=>{m.querySelector('#nb').textContent=e.message})}
function reqView(){const u=S.user,mgr=u.role=='manager';
 const secName=n=>(SECS.find(x=>x[0]==n)||[0,'؟'])[1],typName=(n,t)=>{const x=SECS.find(y=>y[0]==n);return x&&x[3][t-1]?x[3][t-1]:'نوع '+t};
 const m=modal('');const draw=()=>{const L=S.reqs||[];const open=L.filter(r=>r.status=='open'),done=L.filter(r=>r.status!='open');
  const soon=S.cnt?S.cnt.soon:S.docs.filter(mkExp).length,exp=S.cnt?S.cnt.expired:S.docs.filter(d=>d.exp&&days(d.exp)<0).length;
  m.querySelector('.box').innerHTML=`<h3>الإشعارات والطلبات</h3>
  ${soon+exp?`<div class="alert" style="cursor:pointer" id="rx">${soon} مستند ينتهي قريبًا${exp?' و'+exp+' منتهي':''} — اضغط للعرض</div>`:''}
  ${mgr?'<button class="btn p" id="rn" style="width:100%;margin:8px 0">+ طلب مستند ناقص من قسم</button>':''}
  <div class="sec">مفتوحة (${open.length})</div>${open.length?open.map(r=>`<div class="lg"><i class="fa-solid fa-clipboard-question" style="color:#e0a800"></i><span><b>${esc(secName(r.sec))}</b> — ${esc(typName(r.sec,r.typ))}<div>${esc(r.note||'')}</div><div style="color:var(--mu);font-size:11px">من ${esc(r.by)} · ${esc(r.at)}</div><button class="btn" data-rd="${r.id}" style="margin-top:4px">تم / اتقفل</button></span></div>`).join(''):'<div class="hint" style="border:0">مفيش طلبات مفتوحة.</div>'}
  ${done.length?`<div class="sec">اتقفلت (${done.length})</div>${done.slice(0,10).map(r=>`<div class="lg"><i class="fa-solid fa-circle-check" style="color:#28a745"></i><span>${esc(secName(r.sec))} — ${esc(typName(r.sec,r.typ))}<div style="color:var(--mu);font-size:11px">${esc(r.done_by||'')} · ${esc(r.done_at||'')}</div></span></div>`).join('')}`:''}
  <div style="margin-top:10px"><button class="btn" id="rc">إغلاق</button></div>`;
  m.querySelector('#rc').onclick=()=>m.remove();
  const rx=m.querySelector('#rx');if(rx)rx.onclick=()=>{m.remove();S.flt='soon';S.sel=null;render()};
  const rn=m.querySelector('#rn');if(rn)rn.onclick=()=>{m.remove();reqNew()};
  m.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{try{await api.reqDone(+b.dataset.rd);S.reqs=await api.reqList();draw();render()}catch(e){alert(e.message)}})};
 draw();api.reqList().then(l=>{S.reqs=l;if(document.body.contains(m))draw()}).catch(()=>{})}
function reqNew(){const m=modal(`<h3>طلب مستند ناقص</h3><label>القسم</label><select id="rs">${SECS.map(s=>`<option value="${s[0]}">${s[0]} — ${s[1]}</option>`).join('')}</select><label>النوع</label><select id="rt"></select><label>ملاحظة (اختياري)</label><input id="rnote" placeholder="مثال: مطلوب قبل اجتماع الخميس"><div style="display:flex;gap:8px;margin-top:10px"><button class="btn p" id="ok" style="flex:1">إرسال الطلب</button><button class="btn" id="no">إلغاء</button></div><p style="color:var(--mu);font-size:12px">الطلب هيظهر لأدمن القسم ده بس، ويتقفل أوتوماتيك لما يترفع مستند من نفس النوع.</p>`);
 const f=()=>{const sec=SECS.find(s=>s[0]==+m.querySelector('#rs').value);m.querySelector('#rt').innerHTML=sec[3].map((t,i)=>`<option value="${i+1}">${sec[0]}.${i+1} — ${t}</option>`).join('')};
 m.querySelector('#rs').onchange=f;f();m.querySelector('#no').onclick=()=>{m.remove();reqView()};
 m.querySelector('#ok').onclick=async()=>{const b=m.querySelector('#ok');b.disabled=true;try{await api.reqCreate(+m.querySelector('#rs').value,+m.querySelector('#rt').value,m.querySelector('#rnote').value);S.reqs=await api.reqList();m.remove();render();reqView()}catch(e){b.disabled=false;alert(e.message)}}}
const LOGO='data:image/png;base64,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';
const REPS={
 exp30:['مستندات تنتهي خلال 30 يوم',()=>docRows(R().filter(mkExp))],
 exp60:['مستندات تنتهي خلال 60 يوم',()=>docRows(R().filter(d=>d.exp&&days(d.exp)>=0&&days(d.exp)<=60))],
 expired:['مستندات منتهية',()=>docRows(R().filter(d=>d.exp&&days(d.exp)<0))],

 miss:['طلبات المستندات الناقصة',()=>({cols:['القسم','النوع','ملاحظة','طلبها','التاريخ','الحالة'],rows:(S.reqs||[]).map(r=>{const x=SECS.find(y=>y[0]==r.sec);return[x?x[1]:r.sec,x&&x[3][r.typ-1]||r.typ,r.note||'',r.by,r.at,r.status=='open'?'مفتوح':'اتقفل']})})],
 cnt:['عدد المستندات لكل قسم',()=>({cols:['القسم','الإجمالي','معتمد','تنتهي ≤30 يوم'],rows:SECS.map(x=>{const L=R().filter(d=>d.sec==x[0]);return[x[1],L.length,L.filter(d=>d.status=='approved').length,L.filter(mkExp).length]})})]};
function R(){return ALL||S.docs}
function docRows(L){return{cols:['الكود','المستند','القسم','الحالة','رُفع بواسطة','تاريخ الرفع','تاريخ الانتهاء','الحجم MB'],rows:L.map(d=>[codeOf(d),d.title,(SECS.find(x=>x[0]==d.sec)||[0,''])[1],ST[d.status],upBy(d),upAt(d)||fmt(d.date),d.exp||'',d.size])}}
function loadScript(u,ig){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;if(ig){e.integrity=ig;e.crossOrigin='anonymous';e.referrerPolicy='no-referrer'}e.onload=ok;e.onerror=()=>no(new Error('تعذر تحميل مكتبة خارجية (محتاج إنترنت)'));document.head.appendChild(e)})}
async function reportsView(){let key='exp30';await allDocs();
 const m=modal('');const draw=()=>{const r=REPS[key][1]();
  m.querySelector('.box').innerHTML=`<h3>التقارير</h3><div class="rp-bar"><select id="rk">${Object.entries(REPS).map(([k,v])=>`<option value="${k}" ${k==key?'selected':''}>${v[0]}</option>`).join('')}</select></div>
  <div id="rp"><div class="rph"><img src="${LOGO}" alt="BGC" style="height:46px"><div style="text-align:left;font-size:11px;color:#555">BGC-DCC · أرشيف المستندات<br>${fmt(NOW)}</div></div><h4 style="margin:8px 0">${REPS[key][0]} — ${S.proj==='all'?'كل المشاريع':'مشروع '+esc((curProj()||{}).num||'')}</h4><div style="color:var(--mu);font-size:12px;margin-bottom:6px">${fmt(NOW)} · ${r.rows.length} صف</div>
  <div style="overflow:auto;max-height:50vh"><table class="rp-t"><thead><tr>${r.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${r.rows.length?r.rows.map(x=>`<tr>${x.map(c=>`<td>${esc(String(c??''))}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${r.cols.length}" style="text-align:center;color:var(--mu)">مفيش بيانات</td></tr>`}</tbody></table></div></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn p" id="rxl"><i class="fa-solid fa-file-excel"></i> تصدير Excel</button><button class="btn" id="rpd"><i class="fa-solid fa-file-pdf"></i> PDF / طباعة</button><button class="btn" id="rc">إغلاق</button></div>`;
  m.querySelector('#rk').onchange=e=>{key=e.target.value;draw()};m.querySelector('#rc').onclick=()=>m.remove();
  m.querySelector('#rpd').onclick=()=>{document.body.classList.add('printing');m.classList.add('print-me');setTimeout(()=>{window.print();setTimeout(()=>{document.body.classList.remove('printing');m.classList.remove('print-me')},500)},100)};
  m.querySelector('#rxl').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{if(!window.XLSX)await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT');
   const ws=XLSX.utils.aoa_to_sheet([r.cols,...r.rows]);ws['!cols']=r.cols.map(()=>({wch:24}));const wb=XLSX.utils.book_new();wb.Workbook={Views:[{RTL:true}]};XLSX.utils.book_append_sheet(wb,ws,'تقرير');XLSX.writeFile(wb,'BGC-DCC-'+key+'-'+NOW.toISOString().slice(0,10)+'.xlsx')}catch(err){alert(err.message)}b.disabled=false}};
 draw()}
function toast(t,keep){let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:fixed;bottom:34px;inset-inline-start:12px;background:#333;color:#fff;padding:8px 12px;border-radius:6px;font-size:12px;z-index:70;max-width:80vw';document.body.appendChild(e)}e.textContent=t;e.style.display='block';clearTimeout(e._t);if(!keep)e._t=setTimeout(()=>e.style.display='none',4000)}
let ocrQ=Promise.resolve();const OCRN={};const OCR_CAP=40;let AR=0;
async function autoResume(){if(AR||!CFG.supabaseUrl||!S.user)return;const _L=await allDocs();const d=(_L||[]).find(x=>{const v=x.vers&&x.vers[0];return v&&v.fname&&v.ocr_status=='running'&&(v.ocr_done||0)<Math.min(v.ocr_total||300,300)});if(!d)return;AR=1;toast('بكمّل فهرسة «'+String(d.title).slice(0,40)+'» من صفحة '+((d.vers[0].ocr_done||0)+1),true);try{await ocrIndex(d.id)}catch(e){}AR=0}
function hitsH(d){const h=(S.q&&S.qh&&S.qh[d.id])||[];if(!h.length)return '';return '<div style="font-size:12px;color:var(--mu);margin-top:4px">'+h.slice(0,3).map(x=>'<div><span class="code">ص '+x.page+(x.n>1?' · V'+x.n:'')+'</span> '+esc(x.snip||'')+'</div>').join('')+'</div>'}
function ocrRun(id,file,n){ocrQ=ocrQ.then(()=>ocrOne(id,file,n,1)).catch(()=>{})}
async function ocrIndex(id){let d=S.docs.find(x=>x.id==id);if(!d){const _L=await allDocs();d=_L.find(x=>x.id==id)}if(!d)return;const n=d.vers[0].n;let st={};try{st=await api.ocrState(id)}catch(e){}const rstart=(st&&st.done>0&&['running','paused'].includes(st.status))?st.done+1:(OCRN[id+':'+n]||1);try{toast('بحمّل الملف للفهرسة...',true);const u=await api.fileUrl(id,n,'view');const r=await fetch(u.url);if(!r.ok)throw new Error('تعذر تحميل الملف');const b=await r.blob();const vv=d.vers[0];const f=new File([b],(vv.fname||d.title),(vv.mime?{type:vv.mime}:{type:b.type}));ocrQ=ocrQ.then(()=>ocrOne(id,f,n,rstart)).catch(()=>{})}catch(e){toast('تعذر الفهرسة: '+(e.message||''))}}
async function ocrOne(id,file,n,start){if(!CFG.supabaseUrl)return;const isPdf=/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name),isImg=/^image\//.test(file.type),isDoc=/\.docx$/i.test(file.name)||/wordprocessingml/.test(file.type),isXls=/\.(xlsx|xls|csv)$/i.test(file.name)||/spreadsheetml|ms-excel|csv/i.test(file.type);if(!isPdf&&!isImg&&!isDoc&&!isXls)return;const key=id+':'+n;
  const sendParts=async(parts)=>{for(let i=0;i<parts.length;i+=50){await api.ocrPages(id,n,parts.slice(i,i+50),parts.length,Math.min(i+50,parts.length),'running')}await api.ocrPages(id,n,[],parts.length,parts.length,'done')};
 try{let ocrN=0;
  const ld=async()=>{if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js','sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F')};
  if(isImg){toast('جاري قراءة النص من الصورة...',true);await ld();const r=await Tesseract.recognize(file,'ara+eng');const t=r.data.text.trim();if(t.length<3){toast('مفيش نص واضح في الملف');return}await api.ocrPages(id,n,[{page:1,text:t,src:'ocr'}],1,1,'done');delete OCRN[key];toast('اتفهرس 1 من 1 صفحة');try{await loadPage();render()}catch(x){}return}
  if(isDoc){toast('بستخرج نص ملف Word...',true);if(!window.mammoth)await loadScript('https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js','sha384-nFoSjZIoH3CCp8W639jJyQkuPHinJ2NHe7on1xvlUA7SuGfJAfvMldrsoAVm6ECz');const rr=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});const t=(rr.value||'').trim();const parts=[];for(let i=0;i<t.length;i+=15000)parts.push({page:parts.length+1,text:t.slice(i,i+15000),src:'text'});if(!parts.length)parts.push({page:1,text:'(ملف بدون نص)'});await sendParts(parts);delete OCRN[key];toast('اتفهرس نص Word ('+parts.length+' جزء) — البحث بقى يلاقيه');try{await loadPage();render()}catch(x){}return}
  if(isXls){toast('بستخرج نص ملف Excel...',true);if(!window.XLSX)await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT');const wb=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:'array'});const parts=[];for(const sn of wb.SheetNames){const csv=XLSX.utils.sheet_to_csv(wb.Sheets[sn],{blankrows:false});const full='['+sn+'] '+csv;for(let i=0;i<full.length;i+=15000)parts.push({page:parts.length+1,text:full.slice(i,i+15000),src:'text'})}if(!parts.length)parts.push({page:1,text:'(ملف بدون نص)'});await sendParts(parts);delete OCRN[key];toast('اتفهرس نص Excel ('+wb.SheetNames.length+' شيت) — البحث بقى يلاقيه');try{await loadPage();render()}catch(x){}return}
  if(!window.pdfjsLib){window.pdfjsLib=await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.min.mjs');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.mjs'}
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;const realTotal=pdf.numPages,T=Math.min(realTotal,300);let buf=[],done=Math.max(0,Math.min((start||1)-1,T));
  const flush=async(status)=>{if(buf.length||status){await api.ocrPages(id,n,buf,realTotal,done,status||'running');buf=[]}};
  for(let i=(start&&start>1?start:done+1);i<=T;i++){
   toast('بفهرس صفحة '+i+' من '+T+(realTotal>T?' (الملف '+realTotal+' صفحة)':'')+'...',true);
   const pg=await pdf.getPage(i);const tc=await pg.getTextContent();let t=tc.items.map(x=>x.str).join(' ').trim();let psrc='text';
   if(t.replace(/\s/g,'').length<20){if(ocrN>=OCR_CAP){await flush('paused');OCRN[key]=i;toast('اتفهرس '+done+' من '+realTotal+' صفحة — دوس "كمّل الفهرسة" لباقي الصفحات الممسوحة');try{await loadPage();render()}catch(x){}return}
    await ld();const vp=pg.getViewport({scale:2});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const r=await Tesseract.recognize(c,'ara+eng');t=r.data.text.trim();psrc='ocr';ocrN++}
   if(t.length>=2)buf.push({page:i,text:t.slice(0,20000),src:psrc});done=i;if(buf.length>=20)await flush('running')}
  await flush(realTotal>T?'partial':'done');delete OCRN[key];toast('اتفهرس '+done+' من '+realTotal+' صفحة'+(realTotal>T?' — باقي '+(realTotal-T)+' صفحة ما اتفهرسوش (حد 300 صفحة)':'')+' — البحث بقى يلاقيها');try{await loadPage();render()}catch(x){}}
 catch(e){toast('تعذر استخراج النص: '+(e.message||''))}}
if(!window.__wig&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){window.__wig=setInterval(()=>{const b=document.getElementById('timo'),p=document.getElementById('timop');if(!b||document.hidden||(p&&p.style.display=='flex'))return;b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');setTimeout(()=>b.classList.remove('wig'),1100)},60000)}
let timoHist=[],timoDoc=null,timoSpeak=false;
function timoOpen(docId){if(docId)timoDoc=docId;let p=document.getElementById('timop');if(!p){p=document.createElement('div');p.id='timop';p.className='timo';document.body.appendChild(p)}p.style.display='flex';timoDraw()}
function timoFmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function timoDraw(){const p=document.getElementById('timop');if(!p)return;const d=timoDoc?S.docs.find(x=>x.id==timoDoc):null;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 p.innerHTML=`<div class="th"><b><i class="fa-solid fa-robot"></i> تيمو<span class="aip">AI</span></b><span style="flex:1"></span><button class="ic" id="tsp" title="قراءة الردود بصوت" style="${timoSpeak?'':'opacity:.5'}"><i class="fa-solid fa-volume-high"></i></button><button class="ic" id="tx"><i class="fa-solid fa-xmark"></i></button></div>
 <div class="tb" id="tb">${timoHist.length?'':'<div class="tn">أهلا '+esc((S.user&&S.user.name)||'')+'<br>أنا timo المساعد الذكي - استفسارك عن إيه</div>'}${timoHist.map(m=>`<div class="tm ${m.r}">${timoFmt(m.t)}</div>`).join('')}</div>
 ${d?`<div class="tc">عن المستند: <b>${codeOf(d)}</b> <a id="tnd">✕</a></div>`:''}
 <div class="ti"><input id="tin" placeholder="اكتب سؤالك..." enterkeyhint="send">${SR?'<button class="ic" id="tmic" title="اتكلم"><i class="fa-solid fa-microphone"></i></button>':''}<button class="btn p" id="tsd"><i class="fa-solid fa-paper-plane"></i></button></div>`;
 const tb=p.querySelector('#tb');tb.scrollTop=tb.scrollHeight;
 p.querySelector('#tx').onclick=()=>{p.style.display='none';speechSynthesis&&speechSynthesis.cancel&&speechSynthesis.cancel()};
 p.querySelector('#tsp').onclick=()=>{timoSpeak=!timoSpeak;if(!timoSpeak&&window.speechSynthesis)speechSynthesis.cancel();timoDraw()};
 const nd=p.querySelector('#tnd');if(nd)nd.onclick=()=>{timoDoc=null;timoDraw()};
 const inp=p.querySelector('#tin');
 const send=async()=>{const q=inp.value.trim();if(!q)return;const hist=timoHist.slice(-6);timoHist.push({r:'u',t:q});timoHist.push({r:'b',t:'ثواني بعمل بحث'});timoDraw();
  try{const a=await api.timo(q,timoDoc,hist);timoHist[timoHist.length-1].t=a;if(timoSpeak&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(a.replace(/[*#]/g,''));u.lang='ar-EG';speechSynthesis.speak(u)}}
  catch(e){timoHist[timoHist.length-1].t=e.message}timoDraw()};
 p.querySelector('#tsd').onclick=send;inp.onkeydown=e=>{if(e.key=='Enter')send()};
 const mic=p.querySelector('#tmic');if(mic)mic.onclick=()=>{try{const r=new SR();r.lang='ar-EG';r.interimResults=false;r.onresult=e=>{inp.value=e.results[0][0].transcript;timoSpeak=true};r.onerror=()=>{toast('الميكروفون مش متاح أو الإذن مرفوض')};r.onend=()=>{mic.style.color=''};mic.style.color='#c8102e';r.start()}catch(e){toast('الميكروفون مش متاح على المتصفح ده')}}}

const KINDN={private:'خاص',gov:'حكومي'};
function projectsView(){const mgr=S.user.role=='manager';
 const m=modal('');const draw=()=>{m.querySelector('.box').innerHTML=`<h3>المشاريع</h3>${mgr?'<button class="btn p" id="pn" style="width:100%;margin-bottom:8px"><i class="fa-solid fa-plus"></i> مشروع جديد</button>':''}
 <table class="rp-t"><thead><tr><th>الرقم</th><th>الاسم</th><th>الحالة</th><th>المستندات</th></tr></thead><tbody>${S.projects.map(p=>`<tr data-p="${p.id}" style="cursor:pointer"><td><b>${esc(p.num)}</b></td><td>${esc(p.name)||'<span style="color:var(--mu)">بدون اسم</span>'}</td><td>${p.status=='active'?'شغال':'متسلّم'}</td><td>${p.docs}</td></tr>`).join('')}</tbody></table><div style="margin-top:10px"><button class="btn" id="pcl">إغلاق</button></div>`;
  m.querySelector('#pcl').onclick=()=>m.remove();const pn=m.querySelector('#pn');if(pn)pn.onclick=()=>{m.remove();newProjectView()};
  m.querySelectorAll('[data-p]').forEach(r=>r.onclick=()=>{m.remove();projectDetail(+r.dataset.p)})};draw()}
function projectDetail(id){const p=S.projects.find(x=>x.id==id);if(!p)return;const mgr=S.user.role=='manager';
 const ty=(p.types||[]).map(t=>esc(t.t)+((t.s||[]).length?' ('+t.s.map(esc).join('، ')+')':'')).join(' · ')||'—';
 const m=modal(`<h3>مشروع ${esc(p.num)}</h3>${mgr?`<label>اسم المشروع</label><input id="e_n" value="${esc(p.name)}"><label>العميل / المالك</label><input id="e_c" value="${esc(p.client||'')}"><div class="seg"><button data-k="private" class="${p.kind=='private'?'on':''}">خاص</button><button data-k="gov" class="${p.kind=='gov'?'on':''}">حكومي</button></div><label>الموقع</label><input id="e_l" value="${esc(p.loc||'')}"><label>تاريخ البداية</label><input id="e_s" type="date" value="${p.start||''}"><label>تاريخ التسليم</label><input id="e_d" type="date" value="${p.due||''}"><label>قيمة العقد (${esc(p.cur||'EGP')})</label><input id="e_v" type="password" inputmode="decimal" autocomplete="off" value="${p.value??''}"><label>وصف مختصر</label><input id="e_t" value="${esc(p.descr||'')}"><label>الحالة</label><select id="e_st"><option value="active" ${p.status=='active'?'selected':''}>شغال</option><option value="delivered" ${p.status=='delivered'?'selected':''}>متسلّم</option></select>`:`<div style="margin:6px 0">${esc(p.name)||'بدون اسم'}</div><div>الحالة: ${p.status=='active'?'شغال':'متسلّم'}</div>${p.start?`<div>البداية: ${fmt(p.start)}</div>`:''}${p.due?`<div>التسليم: ${fmt(p.due)}</div>`:''}`}
 <label>النوع</label><div style="font-size:13px">${ty}</div><div style="margin-top:6px;color:var(--mu)">عدد المستندات: ${p.docs}</div><div id="e_e" style="color:#c00;min-height:18px"></div>
 <div style="display:flex;gap:8px;margin-top:8px"><button class="btn p" id="e_o" style="flex:1">فتح مستنداته</button>${mgr?'<button class="btn" id="e_sv">حفظ</button>':''}<button class="btn" id="e_x">إغلاق</button></div>`);
 let kind=p.kind||null;m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;m.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x==b))});
 m.querySelector('#e_x').onclick=()=>m.remove();
 m.querySelector('#e_o').onclick=()=>{m.remove();S.proj=p.id;localStorage.setItem('dcc_proj',String(p.id));S.sel=null;S.page=0;S.flt='all';S.tab='all';S.q='';loadPage().then(render)};
 const sv=m.querySelector('#e_sv');if(sv)sv.onclick=async()=>{const g=i=>m.querySelector(i).value;try{await api.projectUpdate(p.id,{name:g('#e_n'),client:g('#e_c'),kind,loc:g('#e_l'),start:g('#e_s'),due:g('#e_d'),value:g('#e_v'),descr:g('#e_t'),status:g('#e_st')});await loadProjects();m.remove();render();toast('اتحفظ')}catch(e){m.querySelector('#e_e').textContent=e.message}}}
function newProjectView(){
 let sel=[];let open=null;let kind='private';let adding=false;
 const m=modal('');m.classList.add('np');
 const has=n=>sel.find(x=>x.t==n);
 const chips=()=>sel.flatMap(x=>[`<span class="pill on">${esc(x.t)}</span>`,...x.s.map(z=>`<span class="pill">${esc(z)}</span>`)]).join('')||'<span style="color:var(--mu)">اختار نوع أو أكتر</span>';
 let ddOpen=false;
 const draw=(keep)=>{const v=keep||{};const g=k=>v[k]??'';
  m.querySelector('.box').innerHTML=`<h3 style="display:flex;justify-content:space-between"><span>مشروع جديد</span><span id="npx" style="cursor:pointer">✕</span></h3>
 <label>رقم المشروع <span style="color:var(--red)">*</span></label><input id="n_num" dir="ltr" value="${esc(g('num'))}" placeholder="مثال: 4102">
 <label>اسم المشروع <span style="color:var(--red)">*</span></label><input id="n_name" value="${esc(g('name'))}">
 <label>نوع المشروع</label><div class="tsel" id="tsel"><div class="chips">${chips()}</div><span>${ddOpen?'▴':'▾'}</span></div>
 ${ddOpen?`<div class="tdd">${S.ptypes.map(t=>{const subs=t.subs||[];const on=has(t.name);const op=open==t.name;
   if(!subs.length)return `<div class="ti2 ${on?'on':''}" data-m="${esc(t.name)}"><span class="cbx ${on?'on':''}">${on?'✓':''}</span>${esc(t.name)}</div>`;
   return `<div class="ti2 hd2 ${op?'op':''}" data-h="${esc(t.name)}">${esc(t.name)}<span>${op?'▾':'‹'}</span></div>${op?subs.map(z=>{const c=on&&on.s.includes(z);return `<div class="ti2 sb" data-sm="${esc(t.name)}" data-sv="${esc(z)}"><span class="cbx ${c?'on':''}">${c?'✓':''}</span>${esc(z)}</div>`}).join(''):''}`}).join('')}
   ${adding?`<div class="ti2"><input id="n_nt" placeholder="اسم النوع الجديد" style="flex:1"><button class="btn p" id="n_ntok">إضافة</button></div>`:`<div class="ti2 add" id="n_add">+ نوع جديد</div>`}</div><div class="hint" style="border:0;padding:6px 0">الأنواع الفرعية: اختار واحد أو أكتر. المختار بيظهر في الحقل فوق.</div>`:''}
 <label>العميل / المالك</label><input id="n_cl" value="${esc(g('client'))}" placeholder="اسم الجهة"><div class="seg"><button data-k="private" class="${kind=='private'?'on':''}">خاص</button><button data-k="gov" class="${kind=='gov'?'on':''}">حكومي</button></div>
 <label>الموقع</label><input id="n_loc" value="${esc(g('loc'))}" placeholder="المدينة / الموقع">
 <div style="display:flex;gap:8px"><div style="flex:1"><label>تاريخ البداية <span style="color:var(--red)">*</span></label><input id="n_s" type="date" value="${esc(g('start'))}"></div><div style="flex:1"><label>تاريخ التسليم</label><input id="n_d" type="date" value="${esc(g('due'))}"></div></div>
 <label>قيمة العقد</label><div style="display:flex;gap:8px"><input id="n_v" type="password" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(g('value'))}"><input value="جنيه مصري" disabled style="max-width:120px"></div>
 <label>وصف مختصر</label><textarea id="n_t" rows="3" style="width:100%;font:inherit;font-size:16px;border:1px solid var(--bd);border-radius:3px;padding:8px">${esc(g('descr'))}</textarea>
 <div style="color:var(--mu);font-size:12px;margin-top:6px">الحالة: شغال (تتغير لـ«متسلّم» من شاشة المشروع).</div><div id="n_e" style="color:#c00;min-height:18px"></div>
 <div style="display:flex;gap:8px;margin-top:6px"><button class="btn p" id="n_ok" style="flex:1">حفظ المشروع</button><button class="btn" id="n_no">إلغاء</button></div>`;
  const q=i=>m.querySelector(i);const snap=()=>({num:q('#n_num').value,name:q('#n_name').value,client:q('#n_cl').value,loc:q('#n_loc').value,start:q('#n_s').value,due:q('#n_d').value,value:q('#n_v').value,descr:q('#n_t').value});
  q('#npx').onclick=q('#n_no').onclick=()=>m.remove();
  q('#tsel').onclick=()=>{ddOpen=!ddOpen;draw(snap())};
  m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;m.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x==b))});
  m.querySelectorAll('[data-h]').forEach(e=>e.onclick=()=>{open=open==e.dataset.h?null:e.dataset.h;draw(snap())});
  m.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{const n=e.dataset.m;if(has(n))sel=sel.filter(x=>x.t!=n);else sel.push({t:n,s:[]});draw(snap())});
  m.querySelectorAll('[data-sm]').forEach(e=>e.onclick=()=>{const n=e.dataset.sm,z=e.dataset.sv;let x=has(n);if(!x){x={t:n,s:[]};sel.push(x)}if(x.s.includes(z))x.s=x.s.filter(y=>y!=z);else x.s.push(z);if(!x.s.length)sel=sel.filter(y=>y!=x);draw(snap())});
  const ad=q('#n_add');if(ad)ad.onclick=()=>{adding=true;draw(snap());setTimeout(()=>{const i=m.querySelector('#n_nt');i&&i.focus()},0)};
  const ao=q('#n_ntok');if(ao)ao.onclick=async()=>{const nm=q('#n_nt').value.trim();try{await api.ptypeAdd(nm);await loadProjects();sel.push({t:nm,s:[]});adding=false;draw(snap())}catch(e){q('#n_e').textContent=e.message}};
  q('#n_ok').onclick=async()=>{const o=snap();const e=q('#n_e');if(!o.num.trim()){e.textContent='رقم المشروع مطلوب';return}if(!o.name.trim()){e.textContent='اسم المشروع مطلوب';return}if(!o.start){e.textContent='تاريخ البداية مطلوب';return}
   const b=q('#n_ok');b.disabled=true;try{const r=await api.projectCreate({...o,kind,types:sel});await loadProjects();S.proj=r.id;localStorage.setItem('dcc_proj',String(r.id));await loadPage();m.remove();render();toast('المشروع اتحفظ')}catch(err){b.disabled=false;e.textContent=err.message}}};
 draw()}
function importView(){const u=S.user;
 const m=modal(`<h3>استيراد مستندات</h3>
 <div class="sec">1) من ملف Excel (السجل القديم)</div>
 <p style="color:var(--mu);font-size:12px;margin:4px 0">الأعمدة: القسم (رقم 1-9) · النوع (رقم) · العنوان · تاريخ الانتهاء (اختياري) · اسم الملف (إجباري). لازم تختار الملفات نفسها، والصف اللي ملفه مش موجود ما بيتسجلش. ${u.role=='admin'?'هتستورد لقسمك بس.':''}</p>
 <button class="btn" id="tpl"><i class="fa-solid fa-download"></i> تنزيل نموذج Excel</button>
 <label>ملف Excel</label><input type="file" id="xf" accept=".xlsx,.xls,.csv"><label>الملفات (PDF أو صور أو Word أو Excel)</label><input type="file" id="xfiles" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" multiple><div id="xp"></div>
 <div class="sec" style="margin-top:14px">2) ملفات PDF أو صور (عدة ملفات مرة واحدة)</div>
 <label>المشروع</label><select id="ip">${S.projects.filter(p=>p.status=='active').map(p=>`<option value="${p.id}" ${p.id==S.proj?'selected':''}>${esc(p.num)}${p.name?' — '+esc(p.name):''}</option>`).join('')}</select><label>القسم</label><select id="ps">${SECS.filter(s=>u.role=='manager'||s[0]==u.sec).map(s=>`<option value="${s[0]}">${s[0]} — ${s[1]}</option>`).join('')}</select><label>النوع</label><select id="pt"></select>
 <input type="file" id="pf" accept=".pdf,image/*" multiple style="margin-top:8px"><div id="pp"></div>
 <div style="margin-top:12px"><button class="btn" id="rc">إغلاق</button></div>`);
 const f=()=>{const sec=SECS.find(s=>s[0]==+m.querySelector('#ps').value);m.querySelector('#pt').innerHTML=sec[3].map((t,i)=>`<option value="${i+1}">${sec[0]}.${i+1} — ${t}</option>`).join('')};m.querySelector('#ps').onchange=f;f();
 m.querySelector('#rc').onclick=()=>m.remove();
 const xl=async()=>{if(!window.XLSX)await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT')};
 m.querySelector('#tpl').onclick=async()=>{try{await xl();const ws=XLSX.utils.aoa_to_sheet([['القسم','النوع','العنوان','تاريخ الانتهاء','اسم الملف'],[1,1,'عقد مثال — اسم المشروع','2027-01-31','contract1.pdf'],[3,2,'محضر اجتماع العميل — 12 نوفمبر','','meeting12.pdf']]);ws['!cols']=[{wch:8},{wch:8},{wch:50},{wch:16}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'استيراد');XLSX.writeFile(wb,'BGC-DCC-import-template.xlsx')}catch(e){alert(e.message)}};
 const dstr=v=>{if(v==null||v==='')return null;if(typeof v=='number'){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}const t=String(v).trim();return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:null};
 m.querySelector('#xf').onchange=async e=>{const file=e.target.files[0];if(!file)return;const box=m.querySelector('#xp');box.textContent='جاري القراءة...';
  try{await xl();const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}).slice(1).filter(r=>r.some(c=>c!==''));
   const ok=[],bad=[];rows.forEach((r,i)=>{const sec=+r[0],typ=+r[1],title=String(r[2]||'').trim();const S0=SECS.find(x=>x[0]==sec);
    if(!S0||!(typ>=1&&typ<=S0[3].length)||!title)bad.push(i+2);else if(u.role=='admin'&&sec!=u.sec)bad.push(i+2);else ok.push({sec,typ,title,exp:dstr(r[3]),fname:String(r[4]||'').trim()})});
   const fmap={};[...m.querySelector('#xfiles').files].forEach(f=>fmap[f.name.toLowerCase()]=f);ok.forEach(o=>{o.file=fmap[o.fname.toLowerCase()]||null});const nofl=ok.filter(o=>!o.file);const ok2=ok.filter(o=>o.file);
   box.innerHTML=`<p>معاينة: <b>${ok2.length}</b> صف جاهز (ليه ملف)${nofl.length?` · ${nofl.length} صف بلا ملف مطابق هيتجاهلوا (مفيش مستند من غير ملف)`:''}${bad.length?` · ${bad.length} صف فيه مشكلة (صفوف: ${bad.slice(0,15).join('، ')}) هيتجاهلوا`:''}</p><div style="max-height:150px;overflow:auto"><table class="rp-t">${ok.slice(0,8).map(o=>`<tr><td>${o.sec}.${o.typ}</td><td>${esc(o.title)}</td><td>${o.exp||''}</td></tr>`).join('')}</table></div><label>المشروع</label><select id="xpj">${S.projects.filter(p=>p.status=='active').map(p=>`<option value="${p.id}" ${p.id==S.proj?'selected':''}>${esc(p.num)}${p.name?' — '+esc(p.name):''}</option>`).join('')}</select><button class="btn p" id="go" ${ok2.length?'':'disabled'} style="margin-top:6px">استيراد ${ok2.length} مستند</button><div id="pg"></div>`;
   box.querySelector('#go').onclick=async()=>{const go=box.querySelector('#go');go.disabled=true;let n=0,fail=0,dups=0;const xp1=+box.querySelector('#xpj').value;for(const o of ok2){let did=null;try{const d=await api.add({sec:o.sec,typ:o.typ,title:o.title,exp:o.exp,proj:xp1,size:+(o.file.size/1048576).toFixed(1)||0.1},S.user);did=d.id;await api.attach(did,o.file);n++}catch(err){if(/موجود بالفعل/.test((err&&err.message)||''))dups++;else fail++;if(did!=null)await api.uploadAbort(did)}box.querySelector('#pg').textContent=`تم ${n} / ${ok2.length}${dups?' · مكرر '+dups:''}${fail?' · فشل '+fail:''}`}
    await loadPage();render();box.querySelector('#pg').textContent=`خلص: اتضاف ${n} مستند${dups?' و${dups} مكرر مرفوض':''}${fail?' وفشل '+fail:''}.`}
  }catch(err){box.textContent='تعذر قراءة الملف: '+err.message}};
 m.querySelector('#pf').onchange=async e=>{const files=[...e.target.files];if(!files.length)return;const box=m.querySelector('#pp');const sec=+m.querySelector('#ps').value,typ=+m.querySelector('#pt').value;const pj1=+m.querySelector('#ip').value;let n=0,fail=0,dups=0;
  for(const file of files){box.textContent=`جاري الرفع ${n+fail+1} / ${files.length}...`;{let did=null;try{const d=await api.add({proj:pj1,sec,typ,title:file.name.replace(/\.[^.]+$/,'').slice(0,150),exp:null,size:+(file.size/1048576).toFixed(1)||0.1},S.user);did=d.id;await api.attach(did,file);n++}catch(err){if(/موجود بالفعل/.test((err&&err.message)||''))dups++;else fail++;if(did!=null)await api.uploadAbort(did)}}}
  await loadPage();S.sec=sec;S.flt='all';S.tab='all';render();box.textContent=`خلص: اترفع ${n} ملف${dups?' و${dups} مكرر مرفوض':''}${fail?' وفشل '+fail:''}.`}}
async function auditView(){const m=modal('<h3>سجل الحركات</h3><div id="ab">جاري التحميل...</div>');
 try{const a=await api.audit();const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;margin:6px 0 8px;flex-wrap:wrap';bar.innerHTML='<button class="btn" id="av2"><i class="fa-solid fa-shield-halved"></i> فحص السلسلة</button><button class="btn" id="ae"><i class="fa-solid fa-download"></i> تنزيل نسخة CSV</button>';m.querySelector('.box').insertBefore(bar,m.querySelector('#ab'));
  m.querySelector('#av2').onclick=async()=>{try{const v=await api.auditVerify();alert(v.ok?('السلسلة سليمة: '+v.rows+' صف متطابق. آخر بصمة: '+String(v.last_hash||'').slice(0,16)):('فيه خلل في السلسلة عند الصف '+v.first_bad_seq))}catch(e){alert(e.message)}};
  m.querySelector('#ae').onclick=async()=>{try{const e2=await api.auditExport(0);const hd=['seq','ts','user','ucode','op','what','doc','old','new','ok','src','prev','hash'];const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const csv='\ufeff'+[hd.join(',')].concat(e2.rows.map(r=>hd.map(k=>q(k=='ts'?new Date(r.ts).toISOString():r[k])).join(','))).join('\r\n');const a2=document.createElement('a');a2.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a2.download='dcc-audit-'+new Date().toISOString().slice(0,10)+'.csv';a2.click()}catch(e){alert(e.message)}};
  m.querySelector('#ab').innerHTML=a.length?`<div style="color:var(--mu);font-size:11px;margin-bottom:6px">سجل للقراءة فقط: مفيش حد يقدر يعدّل أو يمسح منه.</div><div style="overflow:auto;max-height:60vh"><table class="rp-t"><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>المستند</th><th>قبل</th><th>بعد</th><th>النتيجة</th><th>المصدر</th></tr></thead><tbody>${a.map(l=>`<tr><td>${esc(new Date(l.ts).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'}))}</td><td>${esc(l.user||'')} <span class="code">${esc(l.ucode||'')}</span></td><td>${esc(l.op||'')}</td><td class="code">${esc(l.doc||'')}</td><td>${esc(l.ov||'')}</td><td>${esc(l.new||'')}</td><td style="color:${l.ok?'#28a745':'#dc3545'}">${l.ok?'نجح':'فشل'}</td><td style="font-size:10px">${esc(l.src||'')}</td></tr>`).join('')}</tbody></table></div>`:'مفيش حركات';}catch(e){m.querySelector('#ab').textContent=e.message}}
const saved=localStorage.getItem('dcc_s');
if(saved){try{S.user=JSON.parse(saved).user;boot()}catch(e){loginView()}}else loginView();
})();
