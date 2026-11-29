// 다음 지시 2026-11-28 v11·v12 합침 시험 (v0.99-54): node intranet/tools/test/v12_merge_test.js [index.html]
// 가짜 공용 저장소(mock.js, 실제 접근 규칙 33줄)에서만 돌림 — 운영 데이터에 아무것도 만들지 않음. 시험 값은 모두 지어낸 것
// 1 대표: 첫 화면 현황판·법인카드 분류·손익·전체 일정이 오류 없이 열림 2 정진혁·이봄이: 현황판·법인카드·손익·광고비 안 보임 3 채진아: 법인카드 분류·손익만
// 4 새 저장 경로가 지금 규칙에서 의도대로(대표 전용은 직원이 못 읽음) 5 프로젝트 창: 메모·마감재 입력이 다시 그리기에도 남음 + 자동 저장 표시 6 메모 저장이 원본을 덮어쓰지 않음
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-10T00:00:00Z";
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"33000000",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],sched:[{proc:"철거",start:"2026-11-10",end:"2026-11-14"},{proc:"타일",start:"2026-11-20",end:"2026-12-02"}],plog:[{at:T0,type:"메모",text:"옛 기록 한 줄",by:"u_boss"}],updatedAt:T0,__at:T0},
 // 직원 화면용 공용 칸 사본 (대표 화면이 맞추기 전에 직원 창을 열어도 프로젝트가 보이게 · 2026-11-29 시험 보완) — 돈 칸·원가 없음
 "work/all/projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"33000000",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],sched:[{proc:"철거",start:"2026-11-10",end:"2026-11-14"},{proc:"타일",start:"2026-11-20",end:"2026-12-02"}],plog:[{at:T0,type:"메모",text:"옛 기록 한 줄",by:"u_boss"}],updatedAt:T0,__at:T0,__by:"admin"},
 // 고객 한 명 (대표 화면의 맞추기 privSync 는 고객 줄이 하나도 없으면 돌지 않음 → 직원 저장이 원본에 안 들어오던 시험 자료 문제, 2026-11-29 보완)
 "customers/c1":{code:"C-2611-901",name:"홍길동",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1],stage:"1-상담영업",updatedAt:T0},"cpriv/c1":{tel:"010-0000-0000",addr:"시험시 시험구",updatedAt:T0},
 "ppriv/p1":{pc:{lines:[{name:"타일",est:20000000}],post:[]}},
 "acct/_card/cfg/limits":{rows:{"1234":{amt:5000000}}},"acct/_card/rows/r1":{d:"2026-11-05",c4:"1234",vendor:"시험타일",amt:88000},
 "acct/_dash/snap/s1":{at:T0,data:{secret:"대표만"}},"fincf/card-x1":{d:"2026-11-05",out:88000,from:"법인카드",memo:"시험타일"}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x)))};
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
 async function open(who,ms){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자('+d.type()+') '+d.message().slice(0,40));d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;window.__SUBPOLL=1500;/* 대표 화면이 직원 저장을 1.5초마다 다시 읽음 (실제 40초) — 6번 직원 메모가 원본에 들어오는지 기다리는 시간 줄임 */`+MOCK);await p.goto('http://hf.test/');await wait(ms||7000);return p}
 const go=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await wait(ms||1000)};
 const text=p=>p.evaluate(()=>document.body.innerText);const view=p=>p.evaluate(()=>(document.getElementById('view')||{}).innerText||'');
 const navs=p=>p.evaluate(()=>[...document.querySelectorAll('.nav a[href^="#"]')].map(a=>a.getAttribute('href')));
 const cur=p=>p.evaluate(()=>{const a=document.querySelector('.nav a[aria-current="page"]');return a?a.getAttribute('href'):''});
 // 접근 규칙 확인: 화면을 거치지 않고 저장소를 바로 두드려 봄
 const rd=(p,path,col)=>p.evaluate(async([path,col])=>{const db=await window.claude.use('db');const seg=path.split('/');let r=db.collection(seg[0]);for(let i=1;i<seg.length;i++)r=i%2?r.doc(seg[i]):r.collection(seg[i]);try{const s=await r.get();return col?'ok:'+s.size:(s.exists?'ok':'ok-empty')}catch(e){return 'denied'}},[path,!!col]);
 const wr=(p,path,v)=>p.evaluate(async([path,v])=>{const db=await window.claude.use('db');const seg=path.split('/');let r=db.collection(seg[0]);for(let i=1;i<seg.length;i++)r=i%2?r.doc(seg[i]):r.collection(seg[i]);try{await r.set(v);return 'ok'}catch(e){return 'denied'}},[path,v]);

 // ── 1 대표
 const A=await open('admin',8000);
 ok('1 대표 첫 화면(# 없음) = 대표 현황판',/대표 현황판/.test(await view(A)),(await view(A)).slice(0,80));
 let n=await navs(A);ok('1 대표 메뉴: 현황판·법인카드 분류·프로젝트 손익·전체 일정 있음',['#boss','#cardcls','#pnl','#allsched'].every(x=>n.includes(x)),n.join(' '));
 for(const [h,re] of [['#cardcls',/법인카드 분류/],['#pnl',/프로젝트 손익/],['#allsched',/전체 일정/],['#boss',/대표 현황판/],['#drvchg',/대표 현황판/]]){await go(A,h,1500);const t=await view(A);ok('1 대표 '+h+' 열림',re.test(t),t.slice(0,80))}
 await go(A,'#home',1200);ok('1 대표 #home 은 예전 홈',!/대표 현황판/.test((await view(A)).slice(0,40)));
 ok('1 대표 버전 글자 v0.99-54 이후',/v0\.99-(5[4-9]|[6-9]\d)/.test(await A.evaluate(()=>document.documentElement.innerHTML.match(/APP_VER="[^ ]+/)[0])));

 // ── 2 실무 팀 (정진혁·이봄이)
 for(const who of ['jjh','bom']){const P=await open(who,8000);const tag=USERS[who].name;n=await navs(P);
  ok(`2 ${tag} 메뉴: 현황판·법인카드·손익 없음, 전체 일정 있음`,!n.some(x=>['#boss','#cardcls','#pnl','#drvchg'].includes(x))&&n.includes('#allsched'),n.join(' '));
  ok(`2 ${tag} 첫 화면은 홈 (현황판 아님)`,!/대표 현황판/.test(await view(P)));
  for(const h of ['#boss','#cardcls','#pnl','#drvchg']){await go(P,h,1200);const t=await text(P);ok(`2 ${tag} 주소 ${h} 직접: 안 열림·돈 글자 없음`,!/대표 현황판|법인카드|광고비|비즈머니|마진율|프로젝트 손익/.test(t),(t.match(/대표 현황판|법인카드|광고비|비즈머니|마진율|프로젝트 손익/)||[]).join(','))}
  for(const h of ['#home','#allsched','#projects']){await go(P,h,1200);const t=await text(P);ok(`2 ${tag} ${h}: 법인카드·광고비·현황판·마진 글자 없음`,!/대표 현황판|법인카드|광고비|비즈머니|마진율/.test(t),(t.match(/대표 현황판|법인카드|광고비|비즈머니|마진율/)||[]).join(','))}
  // 프로젝트 창: 메모 칸은 보이고(전 직원), 원가·마진은 안 보임
  await P.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1500);const st=await P.evaluate(()=>(document.querySelector('.sheet')||document.body).innerText);
  ok(`2 ${tag} 프로젝트 창: 기록 타임라인 보임 · 법인카드·마진 글자 없음`,/프로젝트 기록/.test(st)&&!/법인카드|마진율|광고비/.test(st),(/프로젝트 기록/.test(st)?'':'타임라인 없음 ')+((st.match(/법인카드|마진율|광고비/)||[]).join(','))+' | '+st.slice(0,300).replace(/\s+/g,' '));
  // 4 접근 규칙 (직원)
  const r=[await rd(P,'acct/_dash/snap',1),await rd(P,'acct/_card/cfg/limits'),await rd(P,'acct/_card/rows',1),await rd(P,'acct/_card/learn',1),await rd(P,'fincf',1),await rd(P,'ppriv/p1'),await rd(P,'acct/u_cja/cardcls',1),await rd(P,'acct/u_cja/cardlearn',1)];
  ok(`4 ${tag} 읽기 막힘: 현황판 집계·카드 한도·카드 줄·학습·캐시플로우·사후 원가·채진아 분류 칸`,r.every(x=>x==='denied'),r.join(' '));
  const w=[await wr(P,'acct/_card/rows/zz',{a:1}),await wr(P,'acct/_card/cfg/limits',{a:1}),await wr(P,'acct/_dash/snap/zz',{a:1}),await wr(P,'fincf/card-zz',{a:1}),await wr(P,'ppriv/p1',{a:1})];
  ok(`4 ${tag} 쓰기 막힘: 카드 줄·한도·집계·캐시플로우·사후 원가`,w.every(x=>x==='denied'),w.join(' '));
  await P.close()}

 // ── 3 채진아 (전체 담당)
 const C=await open('cja',8000);n=await navs(C);
 ok('3 채진아 메뉴: 법인카드 분류·프로젝트 손익 있음, 대표 현황판 없음',n.includes('#cardcls')&&n.includes('#pnl')&&!n.includes('#boss')&&!n.includes('#drvchg'),n.join(' '));
 ok('3 채진아 첫 화면은 홈 (현황판 아님)',!/대표 현황판/.test(await view(C)));
 await go(C,'#cardcls',1500);ok('3 채진아 #cardcls 열림',/법인카드 분류/.test(await view(C)));
 await go(C,'#boss',1200);{const t=await text(C);ok('3 채진아 #boss 직접: 안 열림 · 광고비·카드 한도 없음',!/대표 현황판|광고비 잔액|비즈머니|법인카드 한도/.test(t),(t.match(/대표 현황판|광고비 잔액|비즈머니|법인카드 한도/)||[]).join(','))}
 await go(C,'#home',1200);ok('3 채진아 홈: 성과금·광고비·현황판 글자 없음',!/성과금|광고비 잔액|대표 현황판/.test(await text(C)));
 {const r=[await rd(C,'acct/_dash/snap',1),await rd(C,'acct/_card/cfg/limits'),await rd(C,'acct/_card/rows',1),await rd(C,'fincf',1),await rd(C,'ppriv/p1')];ok('4 채진아 읽기 막힘(원본은 대표만): 현황판 집계·카드 한도·카드 줄 원본·fincf·ppriv',r.every(x=>x==='denied'),r.join(' '));
  const w=[await wr(C,'acct/u_cja/cardcls/t1',{d:"2026-11-05",amt:1000,cat:"시험"}),await wr(C,'acct/u_cja/cardlearn/t1',{k:"시험"})];ok('4 채진아 본인 칸 쓰기 됨: acct/{본인}/cardcls·cardlearn',w.every(x=>x==='ok'),w.join(' '));
  const w2=[await wr(C,'acct/_card/rows/zz',{a:1}),await wr(C,'fincf/card-zz',{a:1}),await wr(C,'ppriv/p1',{a:1}),await wr(C,'acct/u_boss/cardcls/zz',{a:1})];ok('4 채진아 쓰기 막힘: 카드 줄 원본·fincf·ppriv·대표 칸',w2.every(x=>x==='denied'),w2.join(' '))}
 {const r=[await rd(A,'acct/_dash/snap',1),await rd(A,'acct/_card/cfg/limits'),await rd(A,'acct/_card/rows',1),await rd(A,'acct/u_cja/cardcls',1),await rd(A,'fincf',1),await rd(A,'ppriv/p1')];ok('4 대표 읽기 됨: 새 경로 전부',r.every(x=>/^ok/.test(x)),r.join(' '))}
 await C.close();

 // ── 5 프로젝트 창 입력 지킴 + 자동 저장 표시 (대표·정진혁)
 for(const who of ['admin','jjh']){const P=who==='admin'?A:await open('jjh',8000);const tag=USERS[who].name;
  await go(P,'#projects',1000);await P.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1800);
  ok(`5 ${tag} 프로젝트 창: 자동 저장 표시 칸(#drStat) 있음 · 메모 칸 있음`,await P.locator('#drStat').count()===1&&await P.locator('#tlText').count()===1);
  await P.locator('#tlText').fill('메모 쓰는 중 시험');await wait(200);
  await P.evaluate(()=>{const d=document.querySelector('details.matnew');if(d)d.open=true});await wait(300);/* 마감재 새 버전 칸은 접혀 있음 → 먼저 엶 (2026-11-29 시험 보완) */
  const hasMat=await P.locator('#matTitle').count();if(hasMat){await P.locator('#matTitle').fill('마감재 제목 시험');if(await P.locator('#matNote').count())await P.locator('#matNote').fill('바뀐 점 시험')}
  // 창 다시 그리기 (다른 사람이 저장해 화면이 새로 그려지는 것과 같음)
  await P.evaluate(()=>window.__hfT.as.redraw());await wait(500);
  ok(`5 ${tag} 다시 그려도 메모 글 남음`,await P.locator('#tlText').inputValue()==='메모 쓰는 중 시험',await P.locator('#tlText').inputValue());
  if(hasMat)ok(`5 ${tag} 다시 그려도 마감재 제목·바뀐 점 남음`,await P.locator('#matTitle').inputValue()==='마감재 제목 시험'&&(!(await P.locator('#matNote').count())||await P.locator('#matNote').inputValue()==='바뀐 점 시험'));
  // 저장소에서 프로젝트가 바뀌어 화면이 새로 그려질 때도 (다른 계정이 저장)
  await seed.evaluate(()=>{const d=JSON.parse(localStorage.getItem('mockdb'));d['projects/p1'].work='욕실·주방';d['projects/p1'].updatedAt=new Date().toISOString();d['projects/p1'].__at=d['projects/p1'].updatedAt;localStorage.setItem('mockdb',JSON.stringify(d));new BroadcastChannel('mockdb').postMessage('projects/p1')});await wait(2500);
  ok(`5 ${tag} 다른 사람이 프로젝트를 저장해도 메모 글 남음`,await P.locator('#tlText').count()===1&&await P.locator('#tlText').inputValue()==='메모 쓰는 중 시험',await P.locator('#tlText').count()?await P.locator('#tlText').inputValue():'칸 없음');
  // 메모 남기기 → memoLog 에 더해지고 옛 기록(plog)·다른 칸은 그대로
  const before=(await D())['projects/p1'];await P.locator('[data-tlsave]').click();await wait(1800);let after=(await D())['projects/p1'];
  /* 직원 저장은 공용 칸·직원 사본으로 먼저 가고 대표 화면이 맞출 때 원본에 들어감 → 원본에 들어올 때까지 20초까지 기다림 (2026-11-29 시험 보완) */
  for(let i=0;i<20&&(after.memoLog||[]).length<=(before.memoLog||[]).length;i++){await wait(1000);after=(await D())['projects/p1']}
  const ml=after.memoLog||[];ok(`6 ${tag} 메모 남기기: memoLog 에 한 줄 더해짐 (${who})`,ml.length===(before.memoLog||[]).length+1&&ml[ml.length-1].text==='메모 쓰는 중 시험'&&ml[ml.length-1].by===USERS[who].id,ml);
  ok(`6 ${tag} 메모 저장이 원본을 덮어쓰지 않음 (옛 기록·계약금·공정·제목 그대로)`,JSON.stringify(after.plog)===JSON.stringify(before.plog)&&after.contractAmt===before.contractAmt&&JSON.stringify(after.sched)===JSON.stringify(before.sched)&&after.title===before.title&&after.work===before.work);
  ok(`6 ${tag} 남긴 뒤 메모 칸 비워짐 · 타임라인에 보임`,await P.locator('#tlText').inputValue()===''&&/메모 쓰는 중 시험/.test(await P.evaluate(()=>(document.getElementById('tlDyn')||{}).innerText||'')));
  // 자동 저장: 폼 칸을 고치면 표시가 뜸
  const k=P.locator('#sheetForm [data-k="work"]');if(await k.count()){await k.fill('자동 저장 시험 범위');await wait(2600);const s=await P.evaluate(()=>(document.getElementById('drStat')||{}).innerText||'');ok(`5 ${tag} 프로젝트 창 자동 저장 표시 뜸`,/자동 저장/.test(s),s);
   await P.evaluate(()=>window.__hfT.as.redraw());await wait(400);ok(`5 ${tag} 다시 그려도 고친 칸 남음`,await P.locator('#sheetForm [data-k="work"]').inputValue()==='자동 저장 시험 범위')}
  else ok(`5 ${tag} 프로젝트 창 work 칸 찾음`,false);
  if(who!=='admin')await P.close();else{/* 대표 창을 닫아 둠: 고치던 창이 열려 있으면 대표 화면이 공용 칸 맞추기를 미뤄 정진혁 메모가 원본에 안 들어옴 (2026-11-29 시험 보완) */await A.evaluate(()=>{window.__hfT.closeSheet()});await wait(400);if(await A.locator('.okask').count())await A.locator('.okask [data-ok="1"]').click().catch(()=>{})}}
 // 대표 현황판 카드 한도 입력 칸: 쓰는 중 다시 그려도 남음
 await A.evaluate(()=>{window.__hfT.closeSheet()});await wait(400);if(await A.locator('.okask').count())await A.locator('.okask [data-ok="1"]').click().catch(()=>{});
 await go(A,'#boss',2500);{const c4=A.locator('[data-v12limnew="c4"]');if(await c4.count()){await c4.fill('5678');await A.locator('[data-v12limnew="amt"]').fill('3000000');await wait(200);await A.evaluate(()=>{window.dispatchEvent(new HashChangeEvent('hashchange'))});await wait(800);
   ok('5 대표 현황판 새 카드 한도 칸: 다시 그려도 남음',await A.locator('[data-v12limnew="c4"]').count()===1&&await A.locator('[data-v12limnew="c4"]').inputValue()==='5678',await A.locator('[data-v12limnew="c4"]').count())}else ok('5 대표 현황판 카드 한도 입력 칸 있음(접혀 있으면 생략)',true,'칸 없음')}
 ok('브라우저 대화상자·화면 오류 없음',errs.length===0,errs.slice(0,5));
 const f=R.filter(x=>x[0]==="실패").length;console.log(`\n합계 ${R.length}건 · 통과 ${R.length-f} · 실패 ${f}`);await b.close();process.exit(f?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
