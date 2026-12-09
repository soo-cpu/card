// 전자결재 상세 종이가 바로 보이는지 재는 시험 (2026-12-09 대표 휴대폰 '이런식으로 너무 느려' · v0.99-59)
// node intranet/tools/test/ap_open_fast_test.js [index.html] [--measure]
//  · 휴대폰 조건: 390×844 · CPU 4배 느리게(CDP) · 느린 3G(지연 400ms·400kbps, 저장소 한 번 부를 때마다 300ms + 받은 바이트만큼 시간)
//  · 결재 57건(승인 문서엔 실제 크기 사인 2개) + 알림 3건 — 가짜 공용 저장소(mock.js)에서만 돌림, 실제 저장소 안 건드림
//  · 두 경우를 잼: ① 처음 열기(목록이 다 온 뒤 목록에서 누름) ② 목록 도착 중 열기(앱을 열자마자 알림에서 결재를 엶 → 한 건 읽기 → 목록이 내려옴)
//    잰 것: 누른 순간부터 '그리는 중' 틀이 사라지고 종이가 보일 때까지(ms) · 종이가 한 번 보인 뒤 틀이 다시 덮인 횟수 · 종이 iframe 을 새로 만든 횟수
//  · --measure: 숫자만 찍고 통과/실패 판정 안 함 (옛 판 재기용)
const {chromium}=require('playwright');const fs=require('fs');
const ARGS=process.argv.slice(2),FILE=ARGS.find(x=>!x.startsWith('--'))||__dirname+'/../../index.html',MEASURE=ARGS.includes('--measure');
const HTML=fs.readFileSync(FILE,'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const NOW="2026-12-09T22:39:00.000Z";
const T=i=>new Date(Date.UTC(2026,10,1+Math.floor(i/3),1+i%9)).toISOString();
const KINDS=["기안품의서 (본사)","기안품의서 (현장)","휴가신청서","지출결의서","여비교통비 신청서"];
const BY=["u_jjh","u_bom","u_cja"],NM={u_jjh:"정진혁",u_bom:"이봄이",u_cja:"채진아"};
const FIX=[["검토","채진아"],["결재","최윤수"],["최종결재","신혜현"]];
const line=by=>FIX.filter((x,j)=>j===2||x[1]!==NM[by]).map(x=>({role:x[0],name:x[1]}));
function makeAps(sig){const o={};for(let i=0;i<56;i++){const by=BY[i%3],al=line(by);
  const st=i%12<5?"승인":i%12<8?"결재 진행":i%12<11?"결재 대기":"반려";const step=st==="승인"?al.length:st==="결재 진행"?1:st==="반려"?1:0;
  const hist=al.slice(0,step).map((a,j)=>({at:T(i+j+1),by:a.name==="채진아"?"u_cja":"u_boss",name:a.name,role:a.role,result:st==="반려"&&j===step-1?"반려":"승인",note:"",sig:a.name!=="채진아"&&st==="승인"?sig[a.name]:undefined}));
  const kind=KINDS[i%KINDS.length];
  const a={kind,title:"결재 "+(i+1)+" 자재 발주",status:st,step,pno:kind==="기안품의서 (현장)"?"P-2611-901":"본사",amount:100000+i*1000,createdBy:by,createdAt:T(i),updatedAt:T(i+step),approver:"신혜현",reviewer:"",aline:al,history:hist,
    body:"시험용 본문입니다. ".repeat(20),vendor:"시험업체",method:"카드",due:T(i+5).slice(0,10),docNo:/기안품의서/.test(kind)?"26-11-"+String(i+1).padStart(2,"0"):undefined};
  if(kind==="휴가신청서")Object.assign(a,{leave:"연차",from:"2026-12-03",to:"2026-12-03",days:1,amount:""});
  if(a.docNo===undefined)delete a.docNo;
  o["approvals/a"+(i+1)]=a}
 // 대표 스크린샷의 서류: 채진아 기안 · 결재 대기 · 사인 없음
 o["approvals/t1"]={kind:"기안품의서 (본사)",title:"11월분 4대보험료 외 납부 건.",status:"결재 대기",step:0,pno:"본사",amount:3456000,createdBy:"u_cja",createdAt:"2026-12-09T00:30:00.000Z",updatedAt:"2026-12-09T00:30:00.000Z",
  approver:"신혜현",reviewer:"",aline:line("u_cja"),history:[],body:"11월분 4대보험료\n원천세 외 납부",vendor:"국민건강보험공단 외",method:"자동이체",due:"2026-12-10",docNo:"26-12-03"};
 return o}
// 실제 크기 비슷한 다른 자료 (목록 그리기에 화면이 바쁘도록): 프로젝트 300 · 고객 300 · 견적 120(줄 30개) · 업무보고 200
function bulk(){const o={};for(let i=0;i<300;i++){o["projects/bp"+i]={no:"P-2611-"+String(100+i),title:"현장 "+i+" 아파트 리모델링",custName:"고객"+i,custCode:"C-2611-"+(100+i),stage:["상담","디자인","견적","계약","시공"][i%5],mgr:["정진혁","이봄이"][i%2],cat:"주거",inq:"2026-1"+(i%2)+"-0"+(1+i%9),work:"욕실·주방·거실 전체",memo:"메모 ".repeat(40),files:[],updatedAt:T(i%60),__at:T(i%60)};
  o["customers/bc"+i]={code:"C-2611-"+(100+i),name:"고객"+i,tel:"010-0000-"+String(1000+i),addr:"경기도 남양주시 어딘가 "+i,route:"오늘의집",memo:"상담 메모 ".repeat(30),updatedAt:T(i%60)}}
 for(let i=0;i<120;i++)o["quotes/bq"+i]={code:"C-2611-"+(100+i),name:"고객"+i,title:"견적 "+i,pno:"P-2611-"+(100+i),status:"작성 중",items:Array.from({length:30},(_,j)=>({space:"거실",name:"품목 "+j,q:2,unit:"식",price:150000+j})),updatedAt:T(i%60)};
 for(let i=0;i<200;i++)o["reports/br"+i]={by:["u_jjh","u_bom","u_cja"][i%3],date:T(i%60).slice(0,10),title:"업무보고 "+i,body:"오늘 한 일 ".repeat(40),updatedAt:T(i%60)};
 return o}
const BASE={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_shh":{name:"신혜현",uid:"u_shh",level:"관리자",state:"재직",pos:"대표이사"},
 "staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"현장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",dept:"디자인"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",dept:"관리"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"시험고객",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],updatedAt:T(0),__at:T(0)},
 "notify/n1":{to:["u_boss"],kind:"결재 차례",name:"기안품의서 (본사) · 이찬 주고 받은 건",work:"기안 정진혁",apId:"a1",at:T(50)},
 "notify/n2":{to:["u_boss"],kind:"결재 차례",name:"기안품의서(본사) · 2026년 보험",work:"기안 채진아",apId:"a2",at:T(51)},
 "notify/n3":{to:["u_boss"],kind:"결재 차례",name:"기안품의서 (본사) · 26.11.09 홈퍼니싱 명함 발주",work:"기안 이봄이",apId:"t1",at:T(52)}};
// 저장소 늦춤: 부를 때마다 300ms + 받은 바이트만큼 (400kbps)
const INSTR=`(()=>{const DELAY=window.__IODELAY||0,KBPS=window.__IOKBPS||0;let linkFree=0;const enc=new TextEncoder();
 const later=(f,b)=>{const ms=DELAY+(KBPS&&b?b*8/KBPS:0);return ms?setTimeout(f,ms):f()};// 응답마다 따로(HTTP/2 처럼 함께 받음) — 한 건 읽기가 큰 목록 뒤에 줄 서지 않게
 const bytes=s=>{const docs=s.docs?s.docs:[s];let b=0;docs.forEach(d=>{const v=d.exists===false?undefined:d.data();b+=v===undefined?0:enc.encode(JSON.stringify(v)).length});return b};
 const wr=(fn)=>new Promise((ok,no)=>later(()=>{try{fn().then(ok,no)}catch(e){no(e)}}));
 function wDoc(r){return {id:r.id,path:r.path,get:()=>new Promise((ok,no)=>r.get().then(s=>later(()=>ok(s),bytes(s)),e=>later(()=>no(e)))),set:v=>wr(()=>r.set(v)),update:v=>wr(()=>r.update(v)),delete:()=>wr(()=>r.delete()),
  onSnapshot:(cb,err)=>{let live=true;const seen={};const u=r.onSnapshot(s=>{later(()=>{if(live)cb(s)},bytes(s))},e=>later(()=>{if(live&&err)err(e)}));return ()=>{live=false;u()}},collection:c=>wCol(r.collection(c))}}
 function wCol(c){return {path:c.path,doc:id=>wDoc(c.doc(id)),add:v=>wr(()=>c.add(v)).then(x=>wDoc(x)),orderBy:(...a)=>wCol(c.orderBy(...a)),limit:(...a)=>wCol(c.limit(...a)),where:(...a)=>wCol(c.where(...a)),
  get:()=>new Promise((ok,no)=>c.get().then(s=>later(()=>ok(s),bytes(s)),e=>later(()=>no(e)))),
  onSnapshot:(cb,err)=>{let live=true;const u=c.onSnapshot(s=>{if(c.path==='approvals')window.__apSnapN=(window.__apSnapN||0)+1;later(()=>{if(live){if(c.path==='approvals')window.__apSnapAt=(window.__apSnapAt||[]).concat([performance.now()]);cb(s)}},bytes(s))},e=>later(()=>{if(live&&err)err(e)}));return ()=>{live=false;u()}}}}
 const orig=window.claude.use;window.claude.use=async n=>{const r=await orig(n);return n==='db'?{collection:p=>wCol(r.collection(p)),doc:p=>wDoc(r.doc(p))}:r};
})();`;
// 화면 감시: 매 프레임 상세 종이 칸 상태(none·skel·paper)를 기록 + 종이 iframe 이 새로 생긴 횟수
const MON=`(()=>{const M=window.__apMon={ev:[],frames:0,ifr:0};let last='',lastF=null;const tick=()=>{try{const f=document.getElementById('apInline');const w=f&&f.closest('.apwrap');
  let s='none';if(w){const sk=w.querySelector('.apskel');const skOn=sk&&getComputedStyle(sk).display!=='none'&&sk.getBoundingClientRect().height>40;s=skOn?'skel':'paper'}
  if(f&&f!==lastF){lastF=f;M.ifr++}if(s!==last){M.ev.push([performance.now(),s]);last=s}}catch(e){}requestAnimationFrame(tick)};requestAnimationFrame(tick)})();`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=[];const ok=(n,v,x)=>{if(MEASURE){console.log('·',n,x===undefined?'':JSON.stringify(x).slice(0,300));return}R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,500)))};
// 감시 기록 요약: t0 뒤 처음 'paper' 까지 · 그 뒤 'skel' 로 되돌아간 횟수 · 마지막으로 'paper' 가 된 시각
function sum(ev,t0,end){const E=ev.filter(e=>e[0]>=t0-1);let first=-1,back=0,lastPaper=-1,cur=null,sk=-1;
 E.forEach(e=>{if(e[1]==='skel'&&sk<0)sk=Math.round(e[0]-t0);if(e[1]==='paper'){if(first<0)first=e[0]-t0;lastPaper=e[0]-t0}else if(e[1]==='skel'&&cur==='paper')back++;cur=e[1]});
 return {firstSkel:sk,firstPaper:Math.round(first),skelBack:back,finalPaper:cur==='paper'?Math.round(lastPaper):-1,end:cur}}
async function run(who,sigs,scen){const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));
 await ctx.route(/fonts\.googleapis|fonts\.gstatic/,r=>r.fulfill({contentType:'text/css',body:''}));await ctx.route(/cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');
 const DB=Object.assign({},BASE,bulk(),makeAps(sigs));await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[DB,RULES]);
 const before=JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('대화상자 '+d.type());d.dismiss()});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:400*1000/8,uploadThroughput:400*1000/8});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;window.__IODELAY=300;window.__IOKBPS=400;window.open=function(){window.__opened=(window.__opened||0)+1;return null};`+MOCK+INSTR+MON);
 let res;
 if(scen==='during'){// ② 앱을 열자마자(목록 오기 전) 알림에서 결재를 엶
  await p.goto('http://hf.test/',{timeout:120000});
  await p.waitForFunction(()=>window.__hfT&&window.__hfT.open,null,{timeout:90000,polling:50});
  const pre=await p.evaluate(()=>({n:window.__hfT.S().approvals.length,snaps:window.__apSnapN||0}));
  const t0=await p.evaluate(()=>{const t=performance.now();window.__hfT.open('approvals','t1');return t});
  const tEnd=Date.now()+40000;// 목록이 오고 그 뒤로도 4초 조용할 때까지 지켜봄
  while(Date.now()<tEnd){const s=await p.evaluate(()=>({n:window.__hfT.S().approvals.length,at:(window.__apSnapAt||[]).slice(-1)[0]||0,now:performance.now()}));if(s.n>0&&s.now-s.at>6000)break;await wait(300)}
  const m=await p.evaluate(()=>({ev:window.__apMon.ev,ifr:window.__apMon.ifr,snaps:window.__apSnapAt||[],sheet:window.__hfT.sheet(),txt:(document.querySelector('.sheet')||{}).innerText||''}));
  res=Object.assign(sum(m.ev,t0),{scen:'목록 도착 중 열기',who,listBefore:pre.n,listAt:m.snaps.map(x=>Math.round(x-t0)),iframes:m.ifr,title:/4대보험료/.test(m.txt)})}
 else if(scen==='early'){// ③ 결재 목록이 막 온 순간(다른 자료·알림이 아직 내려오는 중) 목록에서 누름
  await p.goto('http://hf.test/',{timeout:120000});
  await p.waitForFunction(()=>window.__hfT&&window.__hfT.S&&window.__hfT.S().approvals.length>50,null,{timeout:90000,polling:30});
  const t0=await p.evaluate(()=>{const t=performance.now();window.__hfT.open('approvals','t1');window.__apMon.ifr=0;return t});
  const tEnd=Date.now()+30000;while(Date.now()<tEnd){const s=await p.evaluate(()=>({at:(window.__apSnapAt||[]).slice(-1)[0]||0,now:performance.now(),e:window.__apMon.ev.slice(-1)[0]}));if(s.now-s.at>6000&&s.e&&s.now-s.e[0]>6000)break;await wait(300)}
  const m=await p.evaluate(()=>({ev:window.__apMon.ev,ifr:window.__apMon.ifr,snaps:window.__apSnapAt||[],txt:(document.querySelector('.sheet')||{}).innerText||''}));
  res=Object.assign(sum(m.ev,t0),{scen:'목록 막 온 순간 열기',who,listAt:m.snaps.map(x=>Math.round(x-t0)),iframes:m.ifr,title:/4대보험료/.test(m.txt)})}
 else{// ① 처음 열기: 목록이 다 오고 가라앉은 뒤 목록에서 누름
  await p.goto('http://hf.test/',{timeout:120000});
  await p.waitForFunction(()=>window.__hfT&&window.__hfT.S&&window.__hfT.S().approvals.length>50,null,{timeout:90000,polling:200});await wait(9000);
  await p.evaluate(()=>{location.hash='#approvals'});await wait(3000);
  const t0=await p.evaluate(()=>{const el=document.querySelector('[data-open="approvals"][data-id="t1"]');const t=performance.now();if(el){el.scrollIntoView();el.click()}else window.__hfT.open('approvals','t1');window.__apMon.ifr=0;return t});
  await wait(8000);
  const m=await p.evaluate(()=>({ev:window.__apMon.ev,ifr:window.__apMon.ifr,txt:(document.querySelector('.sheet')||{}).innerText||''}));
  res=Object.assign(sum(m.ev,t0),{scen:'처음 열기',who,iframes:m.ifr,title:/4대보험료/.test(m.txt)})}
 // 종이 안 결재란 · 대결 글자 없음
 res.paper=await p.evaluate(()=>{const f=document.getElementById('apInline');const d=f&&f.contentDocument;const t=d&&d.body?d.body.innerText:'';return {has:/기\s*안/.test(t)&&/최종결재/.test(t)&&/4대보험료/.test(t),dae:/대결/.test(t)+/대결/.test((document.querySelector('.sheet')||{}).innerText||'')}});
 const after=JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
 const chg=Object.keys(before).filter(k=>k.startsWith('approvals/')&&JSON.stringify(before[k])!==JSON.stringify(after[k]));res.apChg=chg.map(k=>k+':'+Object.keys(Object.assign({},before[k],after[k])).filter(f=>JSON.stringify(before[k][f])!==JSON.stringify(after[k][f])).join('/')).slice(0,6);
 // 대표 화면이 켜질 때 도는 예전 정리(apMigrate 등)가 새 칸을 더하는 것은 이번 일과 별개 — 원래 있던 칸 값이 바뀌거나 빠지면 실패
 res.apSame=chg.every(k=>Object.keys(before[k]).every(f=>JSON.stringify(before[k][f])===JSON.stringify(after[k][f])));
 res.noLoss=Object.keys(before).every(k=>k in after);res.errs=errs.slice(0,5);res.opened=await p.evaluate(()=>window.__opened||0);
 await b.close();return res}
(async()=>{const b0=await chromium.launch();const p0=await b0.newPage();
 const sigs=await p0.evaluate(()=>{const mk=seed=>{const c=document.createElement('canvas');c.width=360;c.height=150;const x=c.getContext('2d');x.lineWidth=5;x.lineCap='round';x.strokeStyle='#111';let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
  for(let k=0;k<3;k++){x.beginPath();let px=20+r()*300,py=40+r()*70;x.moveTo(px,py);for(let j=0;j<40;j++){px=Math.max(8,Math.min(352,px+(r()-.45)*24));py=Math.max(8,Math.min(142,py+(r()-.5)*30));x.lineTo(px,py)}x.stroke()}return c.toDataURL('image/png')};return {"최윤수":mk(7),"신혜현":mk(13)}});await b0.close();
 const plan=(process.env.PLAN||'admin:first,admin:early,admin:during,cja:during').split(',').map(x=>x.split(':'));
 const out=await Promise.all(plan.map(([w,s])=>run(w,sigs,s).catch(e=>({scen:s,who:w,error:String(e.message||e).slice(0,300)}))));
 console.log('\n| 경우 | 사용자 | 틀 보임 ms | 종이 처음 보임 ms | 종이 보인 뒤 틀이 다시 덮인 횟수 | 마지막에 종이 보임 ms | 종이 iframe 새로 만든 수 | 목록 도착 ms |');console.log('|---|---|---|---|---|---|---|---|');
 out.forEach(r=>console.log(`| ${r.scen} | ${r.who==='admin'?'대표':'채진아'} | ${r.firstSkel} | ${r.firstPaper} | ${r.skelBack} | ${r.finalPaper} | ${r.iframes} | ${(r.listAt||[]).join(',')} |`));
 out.forEach(r=>{const nm=r.scen+' · '+(r.who==='admin'?'대표':'채진아');if(r.error){ok(nm+': 돌리기',false,r.error);return}
  ok(nm+': 종이가 '+r.firstPaper+'ms 에 보임 (< 2000)',r.firstPaper>=0&&r.firstPaper<2000,r);
  ok(nm+': 종이가 한 번 보인 뒤 틀로 다시 가려지지 않음 ('+r.skelBack+'번)',r.skelBack===0,r);
  ok(nm+': 끝에 종이가 보이는 상태',r.end==='paper',r.end);
  ok(nm+': 결재 서류 제목·결재란(기안·최종결재) 그대로',r.title&&r.paper.has,r.paper);
  ok(nm+': 대결 글자 없음',!r.paper.dae,r.paper);
  ok(nm+': 결재 문서 원래 값 안 바뀜 · 문서 안 지워짐',r.apSame&&r.noLoss,r.apChg);
  ok(nm+': 화면 오류·막힌 대화상자·새 창 없음',!r.errs.length&&!r.opened,r.errs)});
 if(!MEASURE){const bad=R.filter(r=>r[0]==='실패');console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad.length} · 실패 ${bad.length}`);process.exit(bad.length?1:0)}process.exit(0)})().catch(e=>{console.error(e);process.exit(2)});
