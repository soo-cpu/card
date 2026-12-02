// v0.99-57 수금 자동 확인 시험 (다음 지시 2026-12-02 v1 B·C): node intranet/tools/test/ar_match_test.js [index.html]
// 금액·이름은 모두 가짜 값 (실제 회사 숫자 없음)
// 1 표기 차이(초등학교/초·(주)·공백) 2 자동 매칭·이름+금액·확인 필요 3 확인 필요에서 한 번 눌러 연결(누가·언제) 4 입금자명 별칭
// 5 계산서 기록 + 잔금 0 → 자동 수금 완료 · 손으로 수금 완료·되돌리기 6 기한 지남 빨강·대표 알림 7 법적 절차 따로 · 알림 빠짐
// 8 수금 이상(계약보다 많이 받음)은 대표 알림에만 9 채진아: 고칠 수 있음(내 칸 → 대표 화면이 합침) 10 정진혁·이봄이: 메뉴·칸 없음 · 써도 합쳐지지 않음 11 지운 것 없음
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../index.html'),'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-01T00:00:00Z",KT=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const pays=(...a)=>a.map(([step,amt,due])=>({step,amt:String(amt),due,paid:""}));
const SEED={"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",email:"jjh@test"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",email:"bom@test"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",email:"cja@test"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "customers/c1":{code:"C-2611-901",name:"가나다",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1],stage:"1-상담영업",updatedAt:T0},"cpriv/c1":{tel:"010-0000-0000",addr:"시험시",updatedAt:T0},
 "projects/p1":{no:"P-2611-901",title:"시험초 화장실 개선",custName:"시험학교장",cat:"관공서·학교",stage:"시공",mgr:"정진혁",contractAmt:"1000000",inq:"2026-10-01",pays:pays(["계약금",100000,"2026-10-05"],["중도금",400000,"2026-10-20"],["잔금",500000,"2026-11-01"]),updatedAt:T0},
 "projects/p2":{no:"P-2611-902",title:"가짜건설 상가",custName:"가짜건설",cat:"상업",stage:"사후관리",mgr:"이봄이",contractAmt:"2000000",inq:"2026-10-01",pays:pays(["잔금",2000000,"2026-10-10"]),updatedAt:T0},
 "projects/p3":{no:"P-2611-903",title:"별빛 아파트",custName:"홍가짜",cat:"주거",stage:"준공",mgr:"정진혁",contractAmt:"300000",inq:"2026-10-01",pays:pays(["잔금",300000,"2099-01-01"]),updatedAt:T0},
 "projects/p4":{no:"P-2611-904",title:"달빛 빌라",custName:"홍가짜",cat:"주거",stage:"시공",mgr:"이봄이",contractAmt:"400000",inq:"2026-10-01",pays:pays(["잔금",400000,"2099-01-01"]),updatedAt:T0},
 "projects/p5":{no:"P-2611-905",title:"다온 주택",custName:"박다온",cat:"주거",stage:"시공",mgr:"정진혁",contractAmt:"200000",inq:"2026-10-01",pays:pays(["잔금",200000,"2099-01-01"]),updatedAt:T0},
 "fin/recvlink":{map:{"cf_old":"P-2611-905"}},
 "fincf/cf1":{d:"2026-10-06",io:"입금",amt:100000,who:"시험초등학교",memo:"",src:"엑셀"},
 "fincf/cf2":{d:"2026-10-21",io:"입금",amt:400000,who:"가짜남양주교육지원청",memo:"",src:"엑셀"},
 "fincf/cf3":{d:"2026-10-22",io:"입금",amt:300000,who:"홍가짜",memo:"",src:"엑셀"},
 "fincf/cf4":{d:"2026-10-23",io:"입금",amt:123000,who:"홍가짜",memo:"",src:"엑셀"},
 "fincf/cf5":{d:"2026-10-24",io:"입금",amt:250000,who:"(주) 박다온",memo:"",src:"엑셀"},
 "fincf/cf6":{d:"2026-10-25",io:"출금",amt:999000,who:"시험초등학교",memo:"",src:"엑셀"}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const STUB=`window.confirm=()=>{throw new Error('blocked')};`;
let pass=0,fail=0;const ok=(t,c,x)=>{c?pass++:fail++;console.log((c?'통과':'실패')+' · '+t+(c||x===undefined?'':' → '+x))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const errs=[],dialogs=[];const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{dialogs.push(who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__SUBPOLL=1500;`+STUB+MOCK);await p.goto('http://hf.test/');return p};
 const wr=(p,path,v)=>p.evaluate(async([path,v])=>{const db=await window.claude.use('db');const seg=path.split('/');let r=db.collection(seg[0]);for(let i=1;i<seg.length;i++)r=i%2?r.doc(seg[i]):r.collection(seg[i]);try{await r.set(v);return 'ok'}catch(e){return 'denied'}},[path,v]);
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const go=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await wait(ms||1200)};const view=p=>p.evaluate(()=>(document.getElementById('view')||{}).innerText||'');
 const yes=async p=>{await p.waitForSelector('.okask [data-ok="1"]',{timeout:4000});await p.click('.okask [data-ok="1"]');await wait(900)};
 const row=(p,no)=>p.evaluate(n=>{try{return JSON.parse(JSON.stringify(window.__hfT.ar.row(n),(k,v)=>k==="p"||k==="pm"?undefined:v))}catch(e){return {err:e.message}}},no);
 const A=await open('admin');await wait(9000);
 // 1 표기 차이
 {const r=await A.evaluate(()=>{const n=window.__hfT.ar.norm;return [n("시험초등학교"),n("(주) 박다온"),n("박다온 주식회사"),n("가짜 남양주 교육지원청"),n("㈜가짜건설(계약금)"),n("시험고등학교")]});
  ok('1 표기 차이: 초등학교→초 · (주)·주식회사·공백·괄호 지움',JSON.stringify(r)===JSON.stringify(["시험초","박다온","박다온","가짜남양주교육지원청","가짜건설","시험고"]),JSON.stringify(r))}
 // 2 자동 매칭
 {const m=await A.evaluate(()=>{const M=window.__hfT.ar.match();const o={};Object.entries(M.byNo).forEach(([k,v])=>o[k]=v.map(e=>e.id+":"+e.how));return {o,chk:M.chk.map(e=>e.id+":"+e.why+":"+e.cands.join("/")),un:M.un.map(e=>e.id)}});
  ok('2 "시험초등학교" 입금 → 시험초 화장실 개선 (표기 차이 맞춤)',(m.o["P-2611-901"]||[]).some(x=>x.startsWith("cf1:")),JSON.stringify(m.o));
  ok('2 이름이 두 곳(홍가짜)인데 금액이 한 곳과 같음 → 이름+금액으로 연결',(m.o["P-2611-903"]||[]).includes("cf3:이름+금액"),JSON.stringify(m.o["P-2611-903"]));
  ok('2 이름이 두 곳이고 금액도 안 맞음 → 확인 필요 (후보 2곳)',m.chk.some(x=>x.startsWith("cf4:")&&/2곳/.test(x)&&/P-2611-903/.test(x)&&/P-2611-904/.test(x)),JSON.stringify(m.chk));
  ok('2 교육지원청 입금(이름 없음, 금액만 중도금과 같음) → 확인 필요 · 자동 연결 안 함',m.chk.some(x=>x.startsWith("cf2:")&&/금액만/.test(x))&&!(m.o["P-2611-901"]||[]).some(x=>x.startsWith("cf2:")),JSON.stringify(m.chk));
  ok('2 "(주) 박다온" → 다온 주택 · 출금 줄은 안 셈',(m.o["P-2611-905"]||[]).some(x=>x.startsWith("cf5:"))&&!JSON.stringify(m).includes("cf6"),JSON.stringify(m.o["P-2611-905"]))}
 // 6·8 기한 지남·수금 이상 (대표 알림)
 {const r1=await row(A,"P-2611-901");ok('6 시험초: 일부 수금 · 받은 100,000 · 잔금 900,000 · 수금률 10% · 기한 지남',r1.ar==="일부 수금"&&r1.gotSum===100000&&r1.left===900000&&r1.rate===10&&r1.late>0,JSON.stringify([r1.ar,r1.gotSum,r1.left,r1.rate,r1.late]));
  ok('6 단계별: 계약금 받은 금액·날짜 채움, 중도금·잔금 0',r1.steps[0].g===100000&&r1.steps[0].d==="2026-10-06"&&r1.steps[1].g===0&&r1.steps[2].g===0,JSON.stringify(r1.steps.map(s=>[s.step,s.g,s.d])));
  const r5=await row(A,"P-2611-905");ok('8 다온 주택: 계약보다 많이 받음 → 이상 표시',r5.odd.length===1&&/더 받음/.test(r5.odd[0]),JSON.stringify(r5.odd));
  const red=await A.evaluate(()=>window.__hfT.ar.red().map(x=>x.kind+"|"+x.title));
  ok('6 빨간 종: 잔금 기한 지남 (시험초·가짜건설)',red.some(x=>/잔금 기한 지남\|P-2611-901/.test(x))&&red.some(x=>/잔금 기한 지남\|P-2611-902/.test(x)),JSON.stringify(red));
  ok('8 빨간 종: 수금 이상 (다온 주택)',red.some(x=>/수금 이상\|P-2611-905/.test(x)));
  const bs=await A.evaluate(()=>window.__hfT.ar.boss().map(x=>x.txt));ok('6 대표 현황판 바로 볼 것에도 들어감',bs.some(x=>/잔금 기한 지남/.test(x)),JSON.stringify(bs).slice(0,300))}
 // 미수금 메뉴
 await go(A,'#recv',1500);
 {const t=await view(A),h=await A.evaluate(()=>document.getElementById('view').innerHTML);
  ok('C2 미수금 메뉴: 프로젝트별 목록 (남은 잔금·마지막 입금일·경과 일수)',/프로젝트별 수금/.test(t)&&/마지막 입금일/.test(t)&&/경과 일수/.test(t)&&/P-2611-901/.test(t));
  ok('C2 기한 지난 줄은 빨간 줄',await A.evaluate(()=>{const b=[...document.querySelectorAll('#view tr.rw-bad')].map(x=>x.innerText);return b.some(x=>/P-2611-901/.test(x))}))}
 // 3 확인 필요 → 한 번 눌러 연결
 await A.click('[data-artab="chk"]');await wait(500);
 ok('3 확인 필요 탭: 입금 2건(cf2·cf4)',/확인 필요 입금 2건/.test(await view(A)),(await view(A)).slice(0,400));
 await A.click('[data-arlink="cf4|P-2611-904"]');await yes(A);
 {const d=await D(),M=d['fin/armeta']||{};const l=(M.link||{}).cf4||{};
  ok('3 연결 저장: fin/armeta link cf4 → P-2611-904 · 누가(최윤수)·언제',l.no==="P-2611-904"&&l.byName==="최윤수"&&!!l.at,JSON.stringify(l));
  const r4=await row(A,"P-2611-904");ok('3 달빛 빌라 받은 돈 123,000 · 손으로 연결',r4.gotSum===123000&&r4.got[0].how==="손으로 연결",JSON.stringify([r4.gotSum,r4.got.map(x=>x.how)]));
  ok('3 옛 연결 기록(fin/recvlink)은 그대로',JSON.stringify(d['fin/recvlink'])===JSON.stringify(SEED['fin/recvlink']))}
 // 4 별칭 (대표가 프로젝트 화면에서)
 await A.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1800);
 {const t=await A.evaluate(()=>(document.getElementById('arBox')||{}).innerText||'');
  ok('C1 프로젝트 화면 수금 확인: 계약 금액·총 수금액·남은 잔금·수금률·사후 원가 줄',/계약 금액/.test(t)&&/총 수금액/.test(t)&&/남은 잔금/.test(t)&&/수금률/.test(t)&&/사후 원가 · 마진율/.test(t)&&/원가 정보 없음/.test(t),t.slice(0,500));
  ok('C1 단계별 받을 금액·받은 금액·받은 날짜 (계약금·중도금·잔금)',/계약금/.test(t)&&/중도금/.test(t)&&/잔금/.test(t)&&/받은 날짜/.test(t))}
 await A.click('#arBox [data-arev]');await wait(400);
 ok('C1 금액을 누르면 근거 입금 줄(시험초등학교 · 캐시플로우에서 보기)',/시험초등학교/.test(await A.evaluate(()=>document.getElementById('arBox').innerText))&&await A.locator('#arBox [data-arcf]').count()>=1);
 await A.fill('#arBox [data-arf="al"]','가짜남양주 교육지원청');await wait(2200);
 ok('자동 저장: 별칭 칸 쓰는 중 임시 저장 (자동 저장됨 표시)',/자동 저장/.test(await A.evaluate(()=>document.getElementById('arBox').innerText)));
 await A.click('#arBox [data-ara="alias"]');await wait(1200);
 {const d=await D(),al=((((d['fin/armeta']||{}).pj||{})['P-2611-901']||{}).alias)||[];
  ok('4 별칭 저장 (누가·언제)',al.length===1&&al[0].byName==="최윤수"&&!!al[0].at,JSON.stringify(al));
  const r1=await row(A,"P-2611-901");ok('4 별칭으로 교육지원청 입금(공백 다름)도 연결 → 받은 500,000 · 중도금 채움',r1.gotSum===500000&&r1.steps[1].g===400000&&r1.steps[1].d==="2026-10-21",JSON.stringify([r1.gotSum,r1.steps.map(s=>s.g)]));
  ok('자동 저장: 저장한 뒤 임시본 정리',!Object.keys(d).some(k=>k.startsWith('acct/u_boss/draft/')&&/arpj/.test(k)),Object.keys(d).filter(k=>/draft/.test(k)).join(','))}
 // 5 손으로 수금 완료 · 되돌리기
 await A.click('#arBox [data-ara="done"][data-v="1"]');await yes(A);
 {const r1=await row(A,"P-2611-901");const d=await D(),dn=((d['fin/armeta'].pj['P-2611-901']||{}).done)||{};
  ok('5 손으로 수금 완료 → 상태 수금 완료 · 처리자·시각',r1.ar==="수금 완료"&&r1.done&&dn.on===true&&dn.byName==="최윤수"&&!!dn.at,JSON.stringify(dn));
  ok('5 손으로 완료하면 기한 알림에서 빠짐',!(await A.evaluate(()=>window.__hfT.ar.red().map(x=>x.title).join("|"))).includes("P-2611-901 시험초"))}
 await A.click('#arBox [data-ara="done"][data-v="0"]');await yes(A);
 {const r1=await row(A,"P-2611-901");const dn=((await D())['fin/armeta'].pj['P-2611-901'].done);
  ok('5 되돌리기 → 일부 수금 · 옛 값은 hist 에 남음',r1.ar==="일부 수금"&&dn.on===false&&(dn.hist||[]).length===1&&dn.hist[0].on===true,JSON.stringify(dn))}
 await A.evaluate(()=>{window.__hfT.closeSheet()});await wait(300);
 // 7 법적 절차 (가짜건설)
 await A.evaluate(()=>{window.__hfT.open('projects','p2')});await wait(1500);
 await A.fill('#arBox [data-arf="lm"]','소송 진행 (시험)');await A.click('#arBox [data-ara="legal"][data-v="1"]');await yes(A);
 {const r2=await row(A,"P-2611-902");ok('7 법적 절차 켬 (메모·누가)',r2.legal===true,JSON.stringify(r2.legal));
  const red=await A.evaluate(()=>window.__hfT.ar.red().map(x=>x.title).join("|"));ok('7 법적 절차 건은 대표 기한 알림에서 빠짐',!/P-2611-902/.test(red),red)}
 await A.evaluate(()=>{window.__hfT.closeSheet()});await go(A,'#recv',1000);await A.click('[data-artab="pj"]');await wait(400);
 {const t=await view(A);ok('7 미수금 메뉴: 법적 절차 진행 중 따로 · 표시',/법적 절차 진행 중 1곳/.test(t)&&/법적 절차/.test(t),t.slice(0,600))}
 await wait(4000);// 대표 화면이 채진아 사본을 만들 시간
 // 9 채진아
 const C=await open('cja');await wait(9000);
 {const nav=await C.evaluate(()=>(document.getElementById('nav')||{}).innerText||'');ok('9 채진아: 미수금 메뉴 보임',/미수금/.test(nav));
  await go(C,'#recv',1500);const t=await view(C);ok('9 채진아 미수금: 프로젝트별 목록·법적 절차 사본 반영',/P-2611-901/.test(t)&&/법적 절차 진행 중 1곳/.test(t),t.slice(0,300));
  await C.evaluate(()=>{window.__hfT.open('projects','p3')});await wait(1800);
  const t3=await C.evaluate(()=>(document.getElementById('arBox')||{}).innerText||'');ok('9 채진아 프로젝트 화면: 수금 확인 · 계산서 기록 추가 버튼',/총 수금액/.test(t3)&&await C.locator('#arBox [data-ara="tax"]').count()===1,t3.slice(0,200));
  const r3=await row(C,"P-2611-903");ok('5 별빛 아파트: 입금 끝·계산서 없음 → 아직 일부 수금',r3.ar==="일부 수금"&&r3.paidOk&&!r3.taxOk,JSON.stringify([r3.ar,r3.paidOk,r3.taxOk]));
  await C.fill('#arBox [data-arf="td"]','2026-10-22');await C.fill('#arBox [data-arf="ta"]','300000');await C.fill('#arBox [data-arf="tl"]','https://drive.google.com/fake');await C.click('#arBox [data-ara="tax"]');await wait(1200);
  const r3b=await row(C,"P-2611-903");ok('5 채진아가 계산서 기록 → 계산서 + 잔금 0 → 자동 수금 완료 (채진아 화면 바로)',r3b.ar==="수금 완료"&&!r3b.done,JSON.stringify([r3b.ar,r3b.done]));
  const d=await D();const k=Object.keys(d).filter(x=>x.startsWith('acct/u_cja/arin/'));ok('9 채진아 기록은 내 칸(acct/u_cja/arin)에만 · fin 은 못 씀',k.length===1&&d[k[0]].act==="tax"&&d[k[0]].byName==="채진아",k.join(','));
  const w=await wr(C,'fin/armeta',{x:1});ok('9 채진아 fin/armeta 직접 쓰기 막힘',w==='denied',w)}
 // 10 정진혁·이봄이
 for(const who of ['jjh','bom']){const P=await open(who);await wait(8000);const nm=USERS[who].name;
  const nav=await P.evaluate(()=>(document.getElementById('nav')||{}).innerText||'');ok('10 '+nm+': 미수금 메뉴 없음',!/미수금/.test(nav));
  await go(P,'#recv',1200);ok('10 '+nm+': #recv 직접 열어도 막힘',/대표·경리만/.test(await view(P)));
  await P.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1500);const st=await P.evaluate(()=>(document.querySelector('.sheet')||document.body).innerText);
  ok('10 '+nm+': 프로젝트 화면에 수금 확인·받은 돈·계산서 칸 없음',!/수금 확인|총 수금액|세금계산서|입금자명 별칭/.test(st));
  const me2=USERS[who].id;const w=[await wr(P,'fin/armeta',{act:'done'}),await wr(P,'acct/u_cja/arin/x',{act:'done'}),await wr(P,'acct/'+me2+'/arin/evil'+me2,{id:'evil'+me2,act:'done',no:'P-2611-902',v:true,by:me2,byName:'x',at:new Date().toISOString()})];
  ok('10 '+nm+': fin·남의 칸 쓰기 막힘',w[0]==='denied'&&w[1]==='denied',w.join(' '));await P.close()}
 // 대표 화면이 다시 열려 합침
 await A.reload();await wait(12000);
 {const d=await D(),M=d['fin/armeta'];const t3=((M.pj['P-2611-903']||{}).tax)||[];
  ok('9 대표 화면이 채진아 계산서 기록을 합침 (누가: 채진아)',t3.length===1&&t3[0].byName==="채진아"&&t3[0].amt===300000,JSON.stringify(t3));
  const k=Object.keys(d).filter(x=>x.startsWith('acct/u_cja/arin/'));ok('9 채진아 칸은 지우지 않고 merged 표시',k.length===1&&d[k[0]].merged===true);
  ok('10 직원(실무 팀)이 올린 것은 합치지 않음',!(M.pj['P-2611-902']||{}).done&&d['acct/u_jjh/arin/evilu_jjh'].merged!==true,JSON.stringify((M.pj['P-2611-902']||{}).done));
  const r3=await row(A,"P-2611-903");ok('5 대표 화면도 별빛 아파트 수금 완료(자동)',r3.ar==="수금 완료");
  const cp=d['acct/u_cja/fin/all']||{};ok('9 채진아 사본에 수금 기록(armeta) 들어감 · 정진혁 사본 없음',!!cp.armeta&&!d['acct/u_jjh/fin/all']||(d['acct/u_jjh/fin/all']||{}).revoked===true,Object.keys(cp).join(','))}
 // 11 지운 것 없음
 {const d=await D();ok('11 원본 입금 줄·프로젝트·옛 연결 그대로',['cf1','cf2','cf3','cf4','cf5','cf6'].every(k=>JSON.stringify(d['fincf/'+k])===JSON.stringify(SEED['fincf/'+k]))&&['p1','p2','p3','p4','p5'].every(k=>d['projects/'+k]&&d['projects/'+k].contractAmt===SEED['projects/'+k].contractAmt&&JSON.stringify(d['projects/'+k].pays)===JSON.stringify(SEED['projects/'+k].pays))&&JSON.stringify(d['fin/recvlink'])===JSON.stringify(SEED['fin/recvlink']))}
 ok('브라우저 대화상자 0 (확인은 화면 안 창)',!dialogs.length,dialogs.join(','));ok('화면 오류 0',!errs.length,errs.slice(0,3).join(' | '));
 console.log('\n결과: 통과 '+pass+' / 실패 '+fail);await b.close();process.exit(fail?1:0)})();
