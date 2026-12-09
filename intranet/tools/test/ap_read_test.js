// 전자결재 상세·종이로 보기 속도 시험 (다음 지시 2026-12-07 v0 part 2 '서버 쪽' = 저장소 읽기)
// node intranet/tools/test/ap_read_test.js [index.html]  · 가짜 공용 저장소(mock.js)에서만 돌림
// 결재 하나를 열 때·종이 미리 보기를 열 때·첨부 탭을 열 때 저장소 읽기(get·새 구독) 수와 걸린 시간을 잰다
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||__dirname+'/../../index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T1="2026-11-26T01:00:00Z";
const NM={u_jjh:"정진혁",u_bom:"이봄이",u_cja:"채진아",u_boss:"최윤수"};
const FIX=[["검토","채진아"],["결재","최윤수"],["최종결재","신혜현"]];
const line=by=>FIX.filter((x,i)=>i===2||x[1]!==NM[by]).map(x=>({role:x[0],name:x[1]}));
const SIG="data:image/png;base64,"+"A".repeat(20000);
const H=(name,by)=>({at:"2026-11-26T02:00:00.000Z",by:by||"u_cja",name,result:"승인",note:"",sig:name==="채진아"?"":SIG});
const ap=(by,title,step,x)=>{const al=line(by);return Object.assign({kind:"기안품의서 (본사)",title,status:step>=al.length?"승인":step>0?"결재 진행":"결재 대기",step,pno:"본사",amount:120000,createdBy:by,createdAt:T1,updatedAt:T1,approver:"신혜현",reviewer:"",aline:al,history:al.slice(0,step).map(a=>H(a.name,a.name==="채진아"?"u_cja":"u_boss")),files:[{id:"as_img1",name:"영수증.png",type:"image/png"},{name:"견적.pdf",url:"https://drive.google.com/file/d/1abcdefghijklmnop/view"}]},x||{})};
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"본사"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"}};
// 결재 서류 120건 (이미 승인된 것 많음 · 사인 그림 포함) + 시험 대상 t1(정진혁 기안, 승인 끝)
for(let i=0;i<120;i++){const by=["u_jjh","u_bom","u_cja"][i%3];SEED["approvals/b"+i]=ap(by,"쌓인 결재 "+i,i%4===0?1:3,{createdAt:new Date(Date.parse(T1)-i*36e5).toISOString()})}
SEED["approvals/t1"]=ap("u_jjh","속도 시험 결재",3,{body:"내용 줄\n두 번째 줄",vendor:"시험업체",docNo:"26-11-77"});
SEED["approvals/b1"].docNo="26-11-78";
// 대표가 올린 급여 결재 (실무 팀에는 안 보여야 함)
SEED["approvals/s1"]=ap("u_boss","급여 지급 시험",0,{kind:"기안품의서 (본사)",hqlines:[{item:"급여",amount:3000000,vendor:"직원"}]});
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
// 저장소 읽기 세기: db 의 get·onSnapshot 을 감싸 경로별로 셈
const COUNT=`(()=>{const C=window.__rd={get:[],sub:[]};const u0=window.claude.use;
 const wrapRef=r=>{if(!r||r.__w)return r;const o=Object.assign({},r,{__w:1});
  if(r.get)o.get=(...a)=>{C.get.push(r.path);return r.get(...a)};
  if(r.onSnapshot)o.onSnapshot=(cb,err,...x)=>{C.sub.push(r.path);if(r.path==="approvals"&&window.__DELAYAP){let off=false,un=null;const t=setTimeout(()=>{if(!off)un=r.onSnapshot(cb,err,...x)},window.__DELAYAP);window.__apRelease=()=>{clearTimeout(t);if(!off&&!un)un=r.onSnapshot(cb,err,...x)};return ()=>{off=true;clearTimeout(t);un&&un()}}return r.onSnapshot(cb,err,...x)};
  if(r.doc)o.doc=id=>wrapRef(r.doc(id));if(r.collection)o.collection=c=>wrapRef(r.collection(c));
  ["orderBy","limit","where"].forEach(k=>{if(r[k])o[k]=(...a)=>wrapRef(r[k](...a))});return o};
 window.claude.use=async n=>{const v=await u0(n);if(n!=="db")return v;return {collection:p=>wrapRef(v.collection(p)),doc:p=>wrapRef(v.doc(p))}}})();`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,400)))};
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));
 await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 await ctx.route(/\/_blob\//,r=>r.fulfill({contentType:'image/png',body:Buffer.from('89504e470d0a1a0a','hex')}));
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const before=await seed.evaluate(()=>localStorage.getItem('mockdb'));
 async function open(who,ms,pre){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자('+d.type()+')');d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;${pre||''}`+MOCK+COUNT);await p.goto('http://hf.test/');await wait(ms||7000);const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});/* 휴대폰처럼 느린 CPU */return p}
 const snap=p=>p.evaluate(()=>({get:window.__rd.get.length,sub:window.__rd.sub.length,gets:window.__rd.get.slice(),subs:window.__rd.sub.slice()}));
 const diff=(a,b)=>({get:b.get-a.get,sub:b.sub-a.sub,gets:b.gets.slice(a.get),subs:b.subs.slice(a.sub)});
 const RES={};
 for(const who of ['admin','jjh','cja','bom']){const P=await open(who,who==='admin'?12000:9000);const tag=USERS[who].name;const TID=who==='bom'?'b1':'t1';
  await P.evaluate(()=>{location.hash='#approvals'});await wait(1200);
  const blobs=[];P.on('request',r=>{if(/\/_blob\//.test(r.url()))blobs.push(r.url())});
  const s0=await snap(P);
  const t=await P.evaluate(TID=>{const t0=performance.now();window.__hfT.closeSheet();window.__hfT.open('approvals',TID);const t1=performance.now();return {open:t1-t0,ok:!!document.querySelector('.sheet')}},TID);
  await wait(2500);const s1=await snap(P);const d1=diff(s0,s1);const B1=blobs.length;
  const tapped=await P.evaluate(()=>{const im=document.querySelector('#fileList img[data-lazyimg]');if(!im)return 'none';im.click();return im.getAttribute('src')||''});await wait(800);const B2=blobs.length;
  ok(tag+': 결재 상세를 열 때 첨부 사진 원본을 받지 않음 · 사진을 누르면 그때 받음',B1===0&&/\/_blob\/as_img1/.test(tapped)&&B2>=1,{B1,B2,tapped});
  const pv=await P.evaluate(async()=>{const b=document.querySelector('[data-appreview]');if(!b)return null;const t0=performance.now();b.click();const t1=performance.now();let f=null;for(let i=0;i<60;i++){f=document.getElementById('ppFrame');if(f&&/<th>/.test(f.__apHtml||f.srcdoc||''))break;await new Promise(r=>setTimeout(r,50))}return {ms:t1-t0,html:f?(f.__apHtml||f.srcdoc||''):''}});
  await wait(1500);const s2=await snap(P);const d2=diff(s1,s2);
  // 첨부 탭 (사진·드라이브 이름이 먼저 보이고, 저장소 읽기는 열람 기록 1번뿐)
  const at=await P.evaluate(()=>{const v=document.getElementById('ppVeil');if(v)v.remove();const b=document.querySelector('[data-aptab="att"]');if(!b)return null;b.click();const L=[...document.querySelectorAll('[data-apatt]')].map(x=>x.innerText.replace(/\s+/g,' '));return L});
  await wait(1500);const s3=await snap(P);const d3=diff(s2,s3);
  // 같은 결재를 5번 더 열기 (가운데 값)
  const t2=await P.evaluate(async TID=>{const L=[];for(let i=0;i<5;i++){const t0=performance.now();window.__hfT.closeSheet();window.__hfT.open('approvals',TID);L.push(performance.now()-t0);await new Promise(r=>setTimeout(r,150))}return L.sort((a,b)=>a-b)[2]},TID);
  await wait(1200);const s4=await snap(P);const d4=diff(s3,s4);
  RES[tag]={openMs:+t.open.toFixed(1),open2Ms:+t2.toFixed(1),previewMs:pv?+pv.ms.toFixed(1):null,openReads:d1.get+d1.sub,previewReads:d2.get+d2.sub,attReads:d3.get+d3.sub,reopenReads:d4.get+d4.sub,photoBeforeTap:B1,photoAfterTap:B2};
  console.log(tag,'| 열기',t.open.toFixed(1)+'ms · 다시 열기',t2.toFixed(1)+'ms · 종이 미리 보기',pv&&pv.ms.toFixed(1)+'ms','| 열 때 읽기',d1.get+d1.sub,JSON.stringify(d1.gets.concat(d1.subs)),'| 미리 보기',d2.get+d2.sub,JSON.stringify(d2.gets.concat(d2.subs)),'| 첨부 탭',d3.get+d3.sub,JSON.stringify(d3.gets.concat(d3.subs)),'| 다시 열기',d4.get+d4.sub,JSON.stringify(d4.gets.concat(d4.subs)));
  if(pv&&who==='bom')ok(tag+': 종이 미리 보기 결재란 (기안·검토·결재·최종결재) + 대결 없음',/<th>기안<\/th><th>검토<\/th><th>결재<\/th><th>최종결재<\/th>/.test(pv.html)&&!/대결/.test(pv.html));
  else if(pv){ok(tag+': 종이 미리 보기 결재란 칸 (기안·검토·결재·최종결재) · 채진아·최윤수(사인)·신혜현(사인) + 대결 글자 없음',/<th>기안<\/th><th>검토<\/th><th>결재<\/th><th>최종결재<\/th>/.test(pv.html)&&!/대결/.test(pv.html)&&/채진아/.test(pv.html)&&/최윤수 사인/.test(pv.html)&&/신혜현 사인/.test(pv.html),pv.html.slice(0,300))}
  else ok(tag+': 종이 미리 보기 버튼',false);
  ok(tag+': 첨부 탭 목록에 파일 이름 바로 보임',Array.isArray(at)&&at.length===2&&/영수증\.png/.test(at[0])&&/견적\.pdf/.test(at[1]),at);
  ok(tag+': 결재 하나 열 때 저장소에서 결재 전체를 다시 읽지 않음',!d1.gets.concat(d1.subs).some(x=>/approvals/.test(x)),d1);
  ok(tag+': 종이 미리 보기를 열 때 저장소 읽기 0건',d2.get===0&&d2.sub===0,d2);
  ok(tag+': 같은 결재를 다시 열 때 저장소 읽기 0건',d4.get===0&&d4.sub===0,d4);
  const vis=await P.evaluate(()=>{window.__hfT.closeSheet();window.__hfT.open('approvals','s1');const sh=document.querySelector('.sheet');return !!sh&&/급여 지급 시험/.test(sh.innerText||'')});
  if(who==='jjh'||who==='bom')ok(tag+': 대표가 올린 급여 결재는 열리지 않음',!vis);
  await P.close()}
 // 결재 목록(전체)이 아직 안 내려왔을 때 알림 등에서 결재 하나를 열면: 그 한 건만 읽어 바로 보여 줌 (빈 창 없음)
 for(const who of ['admin','jjh','bom']){const P=await open(who,who==='admin'?9000:7000,'window.__DELAYAP=60000;');const tag=USERS[who].name;const TID=who==='bom'?'b1':'t1';
  const s0=await snap(P);const r=await P.evaluate(TID=>{window.__hfT.closeSheet();window.__hfT.open('approvals',TID);return window.__hfT.S().approvals.length},TID);await wait(1500);
  const info=await P.evaluate(()=>{const sh=document.querySelector('#veil .sheet');return {t:sh?sh.innerText:'',paper:(()=>{const f=document.getElementById('apInline')||{};return f.__apHtml||f.srcdoc||''})()}});const d=diff(s0,await snap(P));
  ok(tag+': 결재 목록 오기 전에 연 결재 — 그 한 건만 읽어 제목·결재란이 보임 (빈 창 아님)',r===0&&/(속도 시험 결재|쌓인 결재 1)/.test(info.t)&&/최종결재/.test(info.paper)&&d.gets.filter(x=>/^approvals\//.test(x)).length===1&&!d.subs.includes('approvals'),{r,t:info.t.slice(0,120),d});
  ok(tag+': 그때도 대결 글자 없음',!/대결/.test(info.t+info.paper));
  ok(tag+': 한 건 창 문서번호는 저장된 번호 그대로',/26-11-7[78]/.test(info.paper),info.paper.match(/\d\d-\d\d-\d\d/));
  const lockedBefore=await P.evaluate(()=>({save:!!document.getElementById('saveSheet'),dec:document.querySelectorAll('[data-decide]').length}));
  ok(tag+': 한 건만 읽은 창은 보기만 (저장·승인 버튼 없음 → 빈 값 덮어쓰기 막힘)',!lockedBefore.save&&!lockedBefore.dec,lockedBefore);
  // 문서번호가 아직 없는 기안품의서(b3·b6)는 번호를 짐작하지 않고, 목록이 오면 바로 열림
  const NOID=who==='bom'?'b4':'b3';await P.evaluate(i=>{window.__hfT.closeSheet();window.__hfT.open('approvals',i)},NOID);await wait(1200);
  const pend=await P.evaluate(()=>!!document.querySelector('#veil .sheet'));ok(tag+': 문서번호 없는 기안품의서는 목록 오기 전엔 짐작 번호로 열지 않음',!pend);
  await P.evaluate(()=>window.__apRelease&&window.__apRelease());await wait(1500);
  const after1=await P.evaluate(()=>({n:window.__hfT.S().approvals.length,sh:window.__hfT.sheet(),t:(document.querySelector('#veil .sheet')||{}).innerText||''}));
  ok(tag+': 목록이 오면 기다리던 결재가 열림 (목록 값 · 승인된 문서는 그대로 보기만)',after1.n>100&&after1.sh&&after1.sh.id===NOID,{n:after1.n,sh:after1.sh});
  // 남의 결재(권한 없음)는 한 건 읽기로도 안 열림 (새로 열어 목록 전 상태로)
  await P.close();const P2=await open(who,who==='admin'?9000:7000,'window.__DELAYAP=60000;');
  if(who!=='admin'){await P2.evaluate(()=>{window.__hfT.closeSheet();window.__hfT.open('approvals','s1')});await wait(1200);const t=await P2.evaluate(()=>{const sh=document.querySelector('#veil .sheet');return sh?sh.innerText:''});ok(tag+': 목록 오기 전에도 볼 권한 없는 결재(급여)는 안 열림',!/급여 지급 시험/.test(t),t.slice(0,100))}
  RES[tag+' (목록 전)']={oneDocReads:d.gets.length+d.subs.length,paths:d.gets.concat(d.subs)};await P2.close()}
 const after=await seed.evaluate(()=>localStorage.getItem('mockdb'));const A0=JSON.parse(before),A1=JSON.parse(after);
 ok('결재 서류 값 그대로 (지우기·덮어쓰기 없음)',Object.keys(A0).filter(k=>k.startsWith('approvals/')).every(k=>JSON.stringify(A0[k])===JSON.stringify(A1[k])));
 ok('알림창(alert/confirm/prompt) 없음 · 화면 오류 없음',!errs.length,errs);
 console.log('RESULT',JSON.stringify(RES));
 const bad=R.filter(x=>x[0]==='실패').length;console.log(`결과: 통과 ${R.length-bad} / 실패 ${bad}`);await b.close();process.exit(bad?1:0)})();
