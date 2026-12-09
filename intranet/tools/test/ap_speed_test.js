// 전자결재 속도 측정 도구 (다음 지시 2026-12-07 v0) — 고치지 않고 '재기만' 함
// node intranet/tools/test/ap_speed_test.js [index.html]
// 재는 것: ① 결재 목록에서 한 건 누름 → 상세 글자가 보일 때까지 (+ 안쪽 '회사 양식' 종이까지)
//          ② '종이 미리 보기' 누름 → 종이 서류가 그려질 때까지
//          ③ 'PDF 저장' 누름 → PDF 가 만들어질 때까지 (외부 라이브러리를 그때 받는지 보려고)
//          + 각 동작 동안 저장소 읽기·쓰기 횟수·문서 수·바이트, 외부 요청(글꼴·CDN)과 크기, 긴 작업(50ms 넘게 화면이 멈춘 시간)
// 두 번 돌림: 보통(제한 없음) / 약한 휴대폰 신호(지연 400ms · 400kbps · CPU 4배 느리게 · 저장소 한 번 부를 때마다 300ms 지연)
// 가짜 공용 저장소(mock.js)에서만 돌림 — 실제 운영 데이터에는 아무것도 쓰지 않음
// 참고: Playwright 가 대신 내려 주는 응답(route)에는 CDP 네트워크 제한이 안 걸려서, 같은 조건(지연 + 대역폭 한 줄 공유)을 이 도구가 직접 흉내 냄.
//       글꼴은 처음 한 번 실제 주소에서 받아 크기를 재고(캐시), 못 받으면 35KB 로 셈. CDN(html2canvas·jsPDF)은 npm 꾸러미 크기(gzip)로 셈.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os'),zlib=require('zlib'),cp=require('child_process');
const HTML=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../index.html'),'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const HTML_GZ=zlib.gzipSync(HTML).length;
const N_AP=+process.env.N_AP||60,SAMPLES=+process.env.SAMPLES||3;
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false}};
const PROFILES={normal:{label:"보통 (제한 없음)",lat:0,kbps:0,cpu:1,io:0},slow3g:{label:"약한 휴대폰 신호 (400ms·400kbps·CPU 4배·저장소 300ms)",lat:400,kbps:400,cpu:4,io:300}};

// ───────── 시험 데이터: 결재 60건 (승인 문서엔 사인 이미지, 일부 첨부) ─────────
const T=i=>new Date(Date.UTC(2026,10,1+Math.floor(i/3),1+i%9)).toISOString();
const KINDS=["기안품의서 (본사)","기안품의서 (현장)","휴가신청서","지출결의서","여비교통비 신청서"];
const BY=["u_jjh","u_bom","u_cja"],NM={u_jjh:"정진혁",u_bom:"이봄이",u_cja:"채진아"};
const FIX=[["검토","채진아"],["결재","최윤수"],["최종결재","신혜현"]];
function makeAps(sig){const o={};for(let i=0;i<N_AP;i++){const by=BY[i%3],al=FIX.filter((x,j)=>j===2||x[1]!==NM[by]).map(x=>({role:x[0],name:x[1]}));
  const st=i%12<5?"승인":i%12<8?"결재 진행":i%12<11?"결재 대기":"반려";const step=st==="승인"?al.length:st==="결재 진행"?1:st==="반려"?1:0;
  const hist=al.slice(0,step).map((a,j)=>({at:T(i+j+1),by:a.name==="채진아"?"u_cja":"u_boss",name:a.name,result:st==="반려"&&j===step-1?"반려":"승인",note:j===0?"확인했어요":"",
    sig:a.name!=="채진아"&&st==="승인"?sig[a.name]:undefined}));
  const kind=KINDS[i%KINDS.length];
  const a={kind,title:"속도 시험 결재 "+(i+1),status:st,step,pno:kind==="기안품의서 (현장)"?"P-2611-901":"본사",amount:100000+i*1000,createdBy:by,createdAt:T(i),updatedAt:T(i+step),approver:"신혜현",reviewer:"",aline:al,history:hist,
    body:"시험용 본문입니다. ".repeat(20)+"\n2줄째 내용",vendor:"시험업체",method:"카드",due:T(i+5).slice(0,10)};
  if(kind==="휴가신청서")Object.assign(a,{leave:"연차",from:"2026-12-03",to:"2026-12-03",days:1,amount:""});
  if(/기안품의서|지출결의서/.test(kind)&&i%2===0)a.lines=[{pno:"P-2611-901",item:"타일",vendor:"시험타일",amount:50000},{pno:"P-2611-901",item:"자재",vendor:"시험자재",amount:50000}];
  if(i%3===0)a.files=[{id:"as_f"+i,name:"견적서 "+i+".pdf",type:"application/pdf",size:240000},{id:"as_g"+i,name:"현장 사진 "+i+".jpg",type:"image/jpeg",size:1800000}].concat(i%6===0?[{name:"드라이브 자료.xlsx",drive:{id:"1abcDEFghijkLMNop"+i}}]:[]);
  o["approvals/a"+(i+1)]=a}return o}
const BASE={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_shh":{name:"신혜현",uid:"u_shh",level:"관리자",state:"재직",pos:"대표이사"},
 "staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"현장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",dept:"디자인"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",dept:"관리"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"시험고객",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],updatedAt:T(0),__at:T(0)}};

// ───────── 저장소 계측 (mock.js 뒤에 붙음): 부를 때마다 횟수·문서 수·바이트를 세고, 지정한 만큼 늦춤 ─────────
const INSTR=`(()=>{const DELAY=window.__IODELAY||0,KBPS=window.__IOKBPS||0;let linkFree=0;const enc=new TextEncoder();const sz=v=>v===undefined?0:enc.encode(JSON.stringify(v)).length;
 const z=()=>({reads:0,snaps:0,docs:0,bytes:0,dbytes:0,writes:0,wbytes:0,subs:0,by:{}});let st=z();
 window.__ioReset=()=>{st=z()};window.__ioStat=()=>JSON.parse(JSON.stringify(st));
 const key=p=>{const s=p.split('/');return s[0]==='mine'||s[0]==='acct'||s[0]==='knock'?s[0]+'/*/'+(s[2]||''):s[0]};
 const lg=(p,f,n)=>{const k=key(p);const o=st.by[k]=st.by[k]||{r:0,d:0,b:0,w:0,wb:0};o[f]+=n};
 const later=(f,b)=>{let ms=DELAY;if(KBPS&&b){const now=performance.now(),s0=Math.max(now+DELAY,linkFree),fin=s0+b*8/KBPS;linkFree=fin;ms=fin-now}return ms?setTimeout(f,ms):f()};// 저장소 응답: 지연 + 받은 바이트만큼 시간 (한 줄 회선)
 const wr=(p,v,fn)=>{st.writes++;const b=sz(v);st.wbytes+=b;lg(p,'w',1);lg(p,'wb',b);return new Promise((ok,no)=>later(()=>{try{fn().then(ok,no)}catch(e){no(e)}}))};
 function snapCount(p,s,seen,first){// 받은 문서 수·바이트 (전체) + 바뀐 것만 (실제 저장소는 바뀐 문서만 보냄)
  st.snaps++;const docs=s.docs?s.docs:[s];let b=0,db=0,n=0;docs.forEach(d=>{const v=d.exists===false?undefined:d.data();const j=v===undefined?'':JSON.stringify(v);const L=enc.encode(j).length;b+=L;n++;if(seen){if(seen[d.id]!==j){db+=L;seen[d.id]=j}}else db+=L});
  st.docs+=n;st.bytes+=b;st.dbytes+=db;lg(p,'r',1);lg(p,'d',n);lg(p,'b',db);return db}
 function wDoc(r){return {id:r.id,path:r.path,
  get:()=>{st.reads++;return new Promise((ok,no)=>r.get().then(s=>{const b=snapCount(r.path,s,null);later(()=>ok(s),b)},e=>later(()=>no(e))))},
  set:v=>wr(r.path,v,()=>r.set(v)),update:v=>wr(r.path,v,()=>r.update(v)),delete:()=>wr(r.path,null,()=>r.delete()),
  onSnapshot:(cb,err)=>{st.subs++;let live=true;const seen={};const u=r.onSnapshot(s=>{const b=snapCount(r.path,s,seen);later(()=>{if(live)cb(s)},b)},e=>later(()=>{if(live&&err)err(e)}));return ()=>{live=false;u()}},
  collection:c=>wCol(r.collection(c))}}
 function wCol(c){return {path:c.path,doc:id=>wDoc(c.doc(id)),add:v=>wr(c.path+'/+',v,()=>c.add(v)).then(x=>wDoc(x)),orderBy:(...a)=>wCol(c.orderBy(...a)),limit:(...a)=>wCol(c.limit(...a)),where:(...a)=>wCol(c.where(...a)),
  get:()=>{st.reads++;return new Promise((ok,no)=>c.get().then(s=>{const b=snapCount(c.path,s,null);later(()=>ok(s),b)},e=>later(()=>no(e))))},
  onSnapshot:(cb,err)=>{st.subs++;let live=true;const seen={};const u=c.onSnapshot(s=>{const b=snapCount(c.path,s,seen);later(()=>{if(live)cb(s)},b)},e=>later(()=>{if(live&&err)err(e)}));return ()=>{live=false;u()}}}}
 const orig=window.claude.use;
 window.claude.use=async n=>{if(n==='downloads')return {save:async o=>{window.__dlDone=performance.now();window.__dlName=o&&o.filename}};const r=await orig(n);return n==='db'?{collection:p=>wCol(r.collection(p)),doc:p=>wDoc(r.doc(p))}:r};
 // 긴 작업(50ms 넘게 화면이 멈춘 시간)
 window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true})}catch(e){}
})();`;

// ───────── 외부 요청: 한 줄 회선(대역폭 공유) 흉내 ─────────
const CACHE=path.join(os.tmpdir(),'hf_apspeed_cache');fs.mkdirSync(CACHE,{recursive:true});
const NPM={'html2canvas':['html2canvas@1.4.1','dist/html2canvas.min.js'],'jspdf':['jspdf@2.5.1','dist/jspdf.umd.min.js']};
function cdnBody(url){const k=/html2canvas/.test(url)?'html2canvas':/jspdf/.test(url)?'jspdf':null;if(!k)return null;const f=path.join(CACHE,k+'.js');
 if(!fs.existsSync(f)){try{const d=fs.mkdtempSync(path.join(CACHE,'npm'));cp.execFileSync('npm',['pack',NPM[k][0],'--silent'],{cwd:d,timeout:60000,stdio:['ignore','pipe','ignore']});const tgz=fs.readdirSync(d).find(x=>x.endsWith('.tgz'));cp.execFileSync('tar',['xzf',tgz],{cwd:d});fs.copyFileSync(path.join(d,'package',NPM[k][1]),f)}catch(e){return null}}
 return fs.readFileSync(f)}
function fetchCached(url,ua){const f=path.join(CACHE,Buffer.from(url).toString('base64url').slice(-120));if(fs.existsSync(f))return fs.readFileSync(f);
 try{const b=cp.execFileSync('curl',['-s','-f','-m','15','-A',ua,url],{maxBuffer:5e6});fs.writeFileSync(f,b);return b}catch(e){return null}}
const UA='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function run(profName,who,sigs){const P=PROFILES[profName];const t0=Date.now();
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA,timezoneId:'Asia/Seoul'});
 let linkFree=0;const NET=[];let phase='boot';
 const net=bytes=>{if(!P.kbps)return 0;const now=Date.now(),start=Math.max(now+P.lat,linkFree),fin=start+bytes*8/P.kbps;linkFree=fin;return fin-now};
 const serve=async(route,body,type,wire,ext)=>{const ms=net(wire);if(ext||phase!=='boot')NET.push({phase,t:Date.now()-t0,url:route.request().url().replace(/\?.*$/,'').slice(0,110),bytes:wire,ms:Math.round(ms)});if(ms)await wait(ms);try{await route.fulfill({status:body?200:404,contentType:type,headers:{'access-control-allow-origin':'*','cache-control':'max-age=3600'},body:body||''})}catch(e){}};
 // 첨부 파일(/_blob/…): 시험 데이터의 파일 크기 그대로 (사진 1.8MB · PDF 240KB) — 첨부 원본을 언제 받는지 보려고
 const BLOB={};Object.values(makeAps(sigs)).forEach(a=>(a.files||[]).forEach(f=>{if(f.id)BLOB[f.id]=f}));
 await ctx.route('http://hf.test/**',r=>{const u=r.request().url();const m=u.match(/\/_blob\/([\w-]+)/);if(m){const f=BLOB[m[1]];return serve(r,f?Buffer.alloc(f.size):null,f?f.type:'text/plain',f?f.size:0,true)}const seed=u.includes('seed');serve(r,seed?'<html></html>':HTML,'text/html',seed?0:HTML_GZ,false)});
 await ctx.route(/fonts\.googleapis\.com/,r=>{const body=fetchCached(r.request().url(),UA);serve(r,body,'text/css',body?zlib.gzipSync(body).length:0,true)});
 await ctx.route(/fonts\.gstatic\.com/,r=>{const body=fetchCached(r.request().url(),UA)||Buffer.alloc(35000);serve(r,body,'font/woff2',body.length,true)});
 await ctx.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com/,r=>{const body=cdnBody(r.request().url());serve(r,body,'application/javascript',body?zlib.gzipSync(body).length:0,true)});
 await ctx.route(/^https?:\/\/(?!hf\.test|fonts\.g|cdnjs|cdn\.jsdelivr|unpkg)/,r=>{NET.push({phase,url:r.request().url().slice(0,110),bytes:0,ms:0,note:'막음(시험 밖 주소)'});r.abort()});
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');
 const DB=Object.assign({},BASE,makeAps(sigs),{"seal/sign_cys":{data:sigs["최윤수"],how:"그림",name:"최윤수",at:T(0),by:"u_boss"},"seal/sign_shh":{data:sigs["신혜현"],how:"그림",name:"신혜현",at:T(0),by:"u_boss"}});
 await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[DB,RULES]);
 const apBytes=Object.keys(DB).filter(k=>k.startsWith('approvals/')).reduce((t,k)=>t+Buffer.byteLength(JSON.stringify(DB[k])),0);
 await seed.close();
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
 const cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable');
 if(P.kbps)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:P.lat,downloadThroughput:P.kbps*1000/8,uploadThroughput:P.kbps*1000/8});
 if(P.cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:P.cpu});
 await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;window.__IODELAY=${P.io};window.__IOKBPS=${P.kbps};`+MOCK+INSTR);
 // ── 시작 (참고): 주소 열기 → 결재 목록에 결재가 보일 때까지
 const bootT0=Date.now();await p.goto('http://hf.test/',{timeout:120000});const htmlMs=Date.now()-bootT0;
 const mine=who==='admin'?null:'u_'+who;
 await p.waitForFunction(()=>window.__hfT&&window.__hfT.S&&window.__hfT.S().approvals.length>0,null,{timeout:90000,polling:100});
 const bootMs=Date.now()-bootT0;const bootIo=await p.evaluate(()=>window.__ioStat());const bootLong=await p.evaluate(()=>({n:window.__lt.length,ms:Math.round(window.__lt.reduce((t,x)=>t+x[1],0))}));
 // 곧바로 누르기: 결재가 막 보이기 시작했을 때(뒤따르는 동기화가 아직 도는 중) 첫 결재를 누름 — 휴대폰에서 앱을 다시 열자마자 누르는 경우
 const quick=await p.evaluate(async()=>{const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));const until=async(f,ms)=>{const e=performance.now()+ms;while(performance.now()<e){try{if(f())return performance.now()}catch(x){}await raf()}return -1};
  const t0=performance.now();location.hash='#approvals';const tList=await until(()=>document.querySelector('[data-open="approvals"][data-id]'),60000);const el=document.querySelector('[data-open="approvals"][data-id]');if(!el)return {list:-1};
  const id=el.dataset.id,title=(window.__hfT.S().approvals.find(a=>a.id===id)||{}).title||'';const t1=performance.now();window.__lt=[];el.click();
  const tText=await until(()=>{const s=document.querySelector('.sheet');return s&&s.innerText.includes(title)},60000);const lt=window.__lt;
  const r={list:Math.round(tList-t0),text:Math.round(tText-t1),longN:lt.length,longMs:Math.round(lt.reduce((t,x)=>t+x[1],0))};try{window.__hfT.closeSheet()}catch(e){}return r});
 await wait(P.io?4000:2500);// 시작 뒤 뒤따라오는 동기화가 가라앉게
 await p.evaluate(()=>{location.hash='#approvals'});await wait(P.io?1500:1000);
 const visible=await p.evaluate(()=>window.__hfT.S().approvals.map(a=>a.id));
 // 측정할 결재 고르기: 사인·첨부가 있는 승인 문서 / 진행 중 / 휴가
 const want=(who==='admin'?['a1','a2','a3','a10','a5']:['a1','a4','a10','a7','a13']).filter(i=>visible.includes(i)).slice(0,P.io?Math.min(2,SAMPLES):SAMPLES);
 const R=[];
 for(const id of want){
  // ① 목록에서 누르기 → 상세
  phase='detail:'+id;await p.evaluate(()=>{window.__ioReset();window.__lt=[]});
  const det=await p.evaluate(async id=>{const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));const until=async(f,ms)=>{const e=performance.now()+ms;while(performance.now()<e){try{if(f())return performance.now()}catch(x){}await raf()}return -1};
   const title=(window.__hfT.S().approvals.find(a=>a.id===id)||{}).title||'';
   let el=document.querySelector('[data-open="approvals"][data-id="'+id+'"]');const how=el?'목록 클릭':'목록에 없음 → 바로 열기';
   const t0=performance.now();if(el){el.scrollIntoView();el.click()}else window.__hfT.open('approvals',id);
   const tText=await until(()=>{const s=document.querySelector('.sheet');return s&&s.innerText.includes(title)&&/기안/.test(s.innerText)},60000);
   const tInline=await until(()=>{const f=document.getElementById('apInline');const d=f&&f.contentDocument;return d&&d.getElementById('pg')&&d.readyState==='complete'},60000);
   await raf();await raf();const tPaint=performance.now();
   const lt=window.__lt.filter(x=>x[0]>=t0);return {how,text:Math.round(tText-t0),inline:Math.round(tInline-t0),paint:Math.round(tPaint-t0),longN:lt.length,longMs:Math.round(lt.reduce((t,x)=>t+x[1],0)),io:window.__ioStat()}},id);
  await wait(P.io?2000:1000);det.ioAfter=await p.evaluate(()=>window.__ioStat());
  // ② 종이 미리 보기
  phase='paper:'+id;await p.evaluate(()=>{window.__ioReset();window.__lt=[]});
  const pap=await p.evaluate(async id=>{const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));const until=async(f,ms)=>{const e=performance.now()+ms;while(performance.now()<e){try{if(f())return performance.now()}catch(x){}await raf()}return -1};
   const btn=document.querySelector('[data-appreview="'+id+'"]');if(!btn)return {err:'종이 미리 보기 버튼 없음'};const t0=performance.now();btn.click();
   const tShown=await until(()=>document.getElementById('ppVeil'),30000);
   const tDoc=await until(()=>{const f=document.getElementById('ppFrame');const d=f&&f.contentDocument;return d&&d.getElementById('pg')&&d.readyState==='complete'&&d.images&&[...d.images].every(i=>i.complete)},60000);
   await raf();await raf();const tPaint=performance.now();const f=document.getElementById('ppFrame');const imgs=f?[...f.contentDocument.images].map(i=>i.src.length):[];
   const lt=window.__lt.filter(x=>x[0]>=t0);return {shown:Math.round(tShown-t0),doc:Math.round(tDoc-t0),paint:Math.round(tPaint-t0),srcdocKB:Math.round((f&&(f.__apHtml||f.srcdoc)||'').length/1024),imgs:imgs.length,imgKB:Math.round(imgs.reduce((t,x)=>t+x,0)/1024),longN:lt.length,longMs:Math.round(lt.reduce((t,x)=>t+x[1],0)),io:window.__ioStat()}},id);
  await wait(P.io?1500:600);pap.ioAfter=await p.evaluate(()=>window.__ioStat());
  await p.evaluate(()=>{const c=document.querySelector('[data-ppclose]');if(c)c.click()});
  R.push({id,detail:det,paper:pap,net:NET.filter(n=>n.phase==='detail:'+id||n.phase==='paper:'+id)});
  await p.evaluate(()=>{try{window.__hfT.closeSheet()}catch(e){}});await wait(400)}
 // ③ PDF 저장 (승인 문서 하나) — 외부 라이브러리를 이때 처음 받음
 let pdf=null;const pid=want.find(i=>i==='a1')||want[0];
 if(pid){phase='pdf:'+pid;await p.evaluate(i=>{window.__hfT.closeSheet&&window.__hfT.closeSheet();window.__hfT.open('approvals',i)},pid);await wait(P.io?1500:600);
  await p.evaluate(()=>{window.__ioReset();window.__lt=[];window.__dlDone=0});
  pdf=await p.evaluate(async id=>{const b=document.querySelector('[data-apout="'+id+'"]');if(!b)return {err:'PDF 저장 버튼 없음 (승인 문서만)'};const t0=performance.now();b.click();
   const e=performance.now()+40000;while(!window.__dlDone&&performance.now()<e)await new Promise(r=>setTimeout(r,50));const lt=window.__lt.filter(x=>x[0]>=t0);
   return {ms:window.__dlDone?Math.round(window.__dlDone-t0):-1,timeout:!window.__dlDone,longN:lt.length,longMs:Math.round(lt.reduce((t,x)=>t+x[1],0)),io:window.__ioStat()}},pid);
  pdf.net=NET.filter(n=>n.phase==='pdf:'+pid)}
 const dbKB=await p.evaluate(()=>Math.round((localStorage.getItem('mockdb')||'').length/1024));
 await b.close();
 return {profile:profName,label:P.label,who,elapsedS:Math.round((Date.now()-t0)/1000),htmlKB:Math.round(HTML.length/1024),htmlGzKB:Math.round(HTML_GZ/1024),htmlMs,bootMs,bootIo:{reads:bootIo.reads,snaps:bootIo.snaps,subs:bootIo.subs,docs:bootIo.docs,KB:Math.round(bootIo.dbytes/1024),writes:bootIo.writes,top:Object.entries(bootIo.by).sort((x,y)=>y[1].b-x[1].b).slice(0,8).map(([k,v])=>k+' '+Math.round(v.b/1024)+'KB/'+v.r+'회')},
  bootLong,quick,bootNet:NET.filter(n=>n.phase==='boot').reduce((o,n)=>{o.n++;o.KB+=n.bytes/1024;return o},{n:0,KB:0}),approvalsKB:Math.round(apBytes/1024),mockdbKB:dbKB,samples:R,pdf,net:NET,errors:errs.slice(0,5)}}

const med=a=>{a=a.filter(x=>x>=0).sort((x,y)=>x-y);return a.length?a[Math.floor((a.length-1)/2)]:-1};
const kb=n=>Math.round(n/102.4)/10;
(async()=>{const TT=Date.now();
 // 실제 크기의 사인 이미지(가로 360 이하로 자른 PNG)를 브라우저에서 그려서 만듦
 const b0=await chromium.launch();const p0=await b0.newPage();
 const sigs=await p0.evaluate(()=>{const mk=seed=>{const c=document.createElement('canvas');c.width=360;c.height=150;const x=c.getContext('2d');x.lineWidth=5;x.lineCap='round';x.strokeStyle='#111';let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
  for(let k=0;k<3;k++){x.beginPath();let px=20+r()*300,py=40+r()*70;x.moveTo(px,py);for(let j=0;j<40;j++){px=Math.max(8,Math.min(352,px+(r()-.45)*24));py=Math.max(8,Math.min(142,py+(r()-.5)*30));x.lineTo(px,py)}x.stroke()}return c.toDataURL('image/png')};return {"최윤수":mk(7),"신혜현":mk(13)}});await b0.close();
 const out={tool:'ap_speed_test.js',date:new Date().toISOString(),approvals:N_AP,sigKB:{최윤수:kb(sigs['최윤수'].length),신혜현:kb(sigs['신혜현'].length)},runs:[]};
 const plan=(process.env.PLAN||'normal:admin,normal:jjh,slow3g:admin,slow3g:jjh').split(',').map(x=>x.split(':'));
 const one=async([pf,who])=>{try{const r=await run(pf,who,sigs);console.error('· 끝: '+pf+' / '+who+' ('+r.elapsedS+'초)');return r}catch(e){console.error('· 실패: '+pf+' / '+who+' '+e.message);return {profile:pf,who,error:String(e.message||e).slice(0,300)}}};
 // 보통은 차례로, 약한 신호는 시간이 오래 걸려 브라우저를 따로 띄워 함께 돌림 (3분 안에 끝나게) — 각자 자기 회선·CPU 제한을 가짐
 for(const x of plan.filter(x=>x[0]==='normal'))out.runs.push(await one(x));
 (await Promise.all(plan.filter(x=>x[0]!=='normal').map(one))).forEach(r=>out.runs.push(r));
 // 요약
 out.summary=out.runs.filter(r=>!r.error).map(r=>{const S=r.samples;const det=S.map(s=>s.detail),pap=S.map(s=>s.paper);
  return {상황:r.label,사용자:r.who==='admin'?'대표':'직원(정진혁)',
   시작_결재목록까지_ms:r.bootMs,시작_HTML받기_ms:r.htmlMs,시작_긴작업ms:r.bootLong.ms,곧바로_누름_상세_ms:r.quick.text,시작_저장소읽기:r.bootIo.snaps+r.bootIo.reads,시작_받은KB:r.bootIo.KB,시작_외부요청:r.bootNet.n,시작_외부KB:Math.round(r.bootNet.KB),
   상세_글자_ms:med(det.map(d=>d.text)),상세_안쪽종이까지_ms:med(det.map(d=>d.inline)),상세_저장소읽기:med(det.map(d=>d.ioAfter.reads+d.ioAfter.snaps)),상세_저장소쓰기:med(det.map(d=>d.ioAfter.writes)),상세_받은KB:kb(med(det.map(d=>d.ioAfter.dbytes))),상세_긴작업ms:med(det.map(d=>d.longMs)),
   종이_그려짐_ms:med(pap.map(d=>d.doc)),종이_저장소읽기:med(pap.map(d=>d.ioAfter?d.ioAfter.reads+d.ioAfter.snaps:-1)),종이_받은KB:kb(med(pap.map(d=>d.ioAfter?d.ioAfter.dbytes:-1))),종이_사인이미지KB:med(pap.map(d=>d.imgKB)),종이_긴작업ms:med(pap.map(d=>d.longMs)),
   상세_첨부원본받기:S.reduce((t,s)=>t+s.net.filter(n=>/_blob/.test(n.url)).length,0),상세_첨부원본KB:Math.round(S.reduce((t,s)=>t+s.net.filter(n=>/_blob/.test(n.url)).reduce((u,n)=>u+n.bytes,0),0)/1024),
   상세종이_외부요청:S.reduce((t,s)=>t+s.net.filter(n=>!/_blob/.test(n.url)).length,0),상세종이_외부KB:Math.round(S.reduce((t,s)=>t+s.net.filter(n=>!/_blob/.test(n.url)).reduce((u,n)=>u+n.bytes,0),0)/1024),
   PDF_ms:r.pdf?(r.pdf.timeout?'40000+ (못 끝냄)':r.pdf.ms):-1,PDF_외부요청:r.pdf&&r.pdf.net?r.pdf.net.filter(n=>!/_blob/.test(n.url)).length:0,PDF_외부KB:r.pdf&&r.pdf.net?Math.round(r.pdf.net.filter(n=>!/_blob/.test(n.url)).reduce((u,n)=>u+n.bytes,0)/1024):0}});
 const outF=path.join(os.tmpdir(),'ap_speed_result.json');fs.writeFileSync(outF,JSON.stringify(out,null,1));
 console.log(JSON.stringify(out.summary,null,1));
 console.log('\n전자결재 속도 (가운데 값 · ms = 1/1000초)');
 const cols=['상황','사용자','시작_결재목록까지_ms','곧바로_누름_상세_ms','상세_글자_ms','상세_안쪽종이까지_ms','상세_저장소읽기','상세_받은KB','상세_첨부원본KB','종이_그려짐_ms','종이_저장소읽기','상세종이_외부요청','PDF_ms','PDF_외부KB'];
 console.log('| '+cols.join(' | ')+' |\n|'+cols.map(()=>'---').join('|')+'|');out.summary.forEach(s=>console.log('| '+cols.map(c=>s[c]).join(' | ')+' |'));
 console.log('\n자세한 결과(JSON): '+outF+' · 걸린 시간 '+Math.round((Date.now()-TT)/1000)+'초');
 const bad=out.runs.filter(r=>r.error||(r.errors&&r.errors.length));if(bad.length)console.log('오류: '+JSON.stringify(bad.map(r=>r.error||r.errors)));
 process.exit(0)})();
