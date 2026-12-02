// v0.99-57 수금 자동 확인 시험 (다음 지시 2026-12-02 v1 B·C): node intranet/tools/test/ar_match_test.js [index.html]
// 금액·이름은 모두 가짜 값 (실제 회사 숫자 없음)
// 1 표기 차이(초등학교/초·(주)·공백) 2 자동 매칭·이름+금액·확인 필요 3 확인 필요에서 한 번 눌러 연결(누가·언제) 4 입금자명 별칭
// 5 계산서 기록 + 잔금 0 → 자동 수금 완료 · 손으로 수금 완료·되돌리기 6 기한 지남 빨강·대표 알림 7 법적 절차 따로 · 알림 빠짐
// 8 수금 이상(계약보다 많이 받음)은 대표 알림에만 9 채진아: 고칠 수 있음(내 칸 → 대표 화면이 합침) 10 정진혁·이봄이: 메뉴·칸 없음 · 써도 합쳐지지 않음 11 지운 것 없음
// 16 재무 자료 오기 전: 불러오는 중·버튼 없음·저장 막힘 · 저장은 서버 최신 armeta 위에 · 저장 실패 안내·다시 시도 · 넘치는 기록은 보관 문서로 (검토 반려 v0.99-57)
// 12 교문초와 같은 원인(수금 일정 없음·견적 금액≠계약 금액·적요 세.계) 13 엑셀 미수금 표 기준(줄 있음/없음) 14 같은 거래처 여러 현장·번지·계약 금액 빈 현장 15 ROUTES(입찰계약·수의계약)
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
 "projects/p3":{no:"P-2611-903",title:"별빛 아파트",custName:"홍가짜",cat:"주거",stage:"시공",mgr:"정진혁",contractAmt:"300000",inq:"2026-10-01",pays:pays(["잔금",300000,"2099-01-01"]),updatedAt:T0},
 "projects/p4":{no:"P-2611-904",title:"달빛 빌라",custName:"홍가짜",cat:"주거",stage:"시공",mgr:"이봄이",contractAmt:"400000",inq:"2026-10-01",pays:pays(["잔금",400000,"2099-01-01"]),updatedAt:T0},
 "projects/p5":{no:"P-2611-905",title:"다온 주택",custName:"박다온",cat:"주거",stage:"시공",mgr:"정진혁",contractAmt:"200000",inq:"2026-10-01",pays:pays(["잔금",200000,"2099-01-01"]),updatedAt:T0},
 "fin/recvlink":{map:{"cf_old":"P-2611-905"}},
 // 12 교문초와 같은 원인 (가짜 값): 수금 일정 없음 · 계약 견적 금액이 계약 금액과 다름 · 입금 적요에 학교명·세.계
 "projects/p6":{no:"P-2611-906",title:"가온초 체육활동 여건개선",custName:"가짜교육청 가온초등학교",cat:"관공서·학교",stage:"사후관리",mgr:"정진혁",contractAmt:"700000",inq:"2026-10-01",end:"2026-11-20",updatedAt:T0},
 "quotes/q6":{no:"Q-906",qno:"P-2611-906-3차",pno:"P-2611-906",status:"계약",amount:"712000",d:"2026-11-01",updatedAt:T0},
 "fincf/cf7":{d:"2026-11-25",io:"입금",amt:700000,who:"[가온초등학교]",memo:"가온초 체육활동 여건 개선사업 공사(가온초등학교) · 11/24일 세.계",src:"엑셀"},
 // 13 엑셀 미수금 표: 가짜건설 상가 줄 있음 / 구름 빌딩(종료) 줄 없음
 "projects/p7":{no:"P-2611-907",title:"구름 빌딩 3층",custName:"구름상사",cat:"상업",stage:"종료",mgr:"정진혁",contractAmt:"900000",inq:"2026-01-01",end:"2026-03-01",updatedAt:T0},
 "fin/cfsheet-2026-11":{days:{"2026-11-30":{ar:{rows:[{r:80,mon:"",name:"가짜건설 상가",tot:2000000,left:1500000}],total:1500000}}}},
 // 14 같은 거래처 여러 현장 (번지로 가름) · 계약 금액 빈 현장
 "projects/p8":{no:"P-2611-908",title:"여주 부평리 172-16 (가짜홈)",custName:"가짜홈",cat:"주거",stage:"시공",mgr:"이봄이",contractAmt:"5000000",inq:"2026-10-01",updatedAt:T0},
 "projects/p9":{no:"P-2611-909",title:"여주 부평리 172-28 (가짜홈)",custName:"가짜홈",cat:"주거",stage:"시공",mgr:"이봄이",contractAmt:"6000000",inq:"2026-10-01",updatedAt:T0},
 "projects/p10":{no:"P-2611-910",title:"의정부 가능동 89-2 스크린 골프장",custName:"가짜엔지니어링",cat:"상업",stage:"계약",mgr:"정진혁",inq:"2026-10-01",updatedAt:T0},
 "projects/p11":{no:"P-2611-911",title:"가짜 도자미술관",custName:"가짜엔지니어링",cat:"관공서·학교",stage:"시공",mgr:"정진혁",contractAmt:"8000000",inq:"2026-10-01",updatedAt:T0},
 "fincf/cf8":{d:"2026-10-29",io:"입금",amt:333000,who:"[가짜홈]",memo:"여주 부평리 172-16(가짜홈)",src:"엑셀"},
 "fincf/cf9":{d:"2026-10-30",io:"입금",amt:222000,who:"[가짜홈]",memo:"강원 양구읍 수인리 433(가짜홈)",src:"엑셀"},
 "fincf/cf10":{d:"2026-10-31",io:"입금",amt:777000,who:"[가짜엔지니어링]",memo:"의정부 가능동 89-2 스크린 골프장",src:"엑셀"},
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
 {const r=await A.evaluate(()=>{const n=window.__hfT.ar.norm;return [n("시험초등학교"),n("(주) 박다온"),n("박다온 주식회사"),n("가짜 남양주 교육지원청"),n("㈜가짜건설(계약금)"),n("시험고등학교"),n("[가온초등학교]")]});
  ok('1 표기 차이: 초등학교→초 · (주)·주식회사·공백 지움 · 괄호 안 거래처 이름은 남김',JSON.stringify(r)===JSON.stringify(["시험초","박다온","박다온","가짜남양주교육지원청","가짜건설계약금","시험고","가온초"]),JSON.stringify(r))}
 // 2 자동 매칭
 {const m=await A.evaluate(()=>{const M=window.__hfT.ar.match();const o={};Object.entries(M.byNo).forEach(([k,v])=>o[k]=v.map(e=>e.id+":"+e.how));return {o,chk:M.chk.map(e=>e.id+":"+e.why+":"+e.cands.join("/")),un:M.un.map(e=>e.id)}});
  ok('2 "시험초등학교" 입금 → 시험초 화장실 개선 (표기 차이 맞춤)',(m.o["P-2611-901"]||[]).some(x=>x.startsWith("cf1:")),JSON.stringify(m.o));
  ok('2 이름이 두 곳(홍가짜)인데 금액이 한 곳과 같음 → 이름+금액으로 연결',(m.o["P-2611-903"]||[]).includes("cf3:이름+금액"),JSON.stringify(m.o["P-2611-903"]));
  ok('2 이름이 두 곳이고 금액도 안 맞음 → 확인 필요 (후보 2곳)',m.chk.some(x=>x.startsWith("cf4:")&&/2곳/.test(x)&&/P-2611-903/.test(x)&&/P-2611-904/.test(x)),JSON.stringify(m.chk));
  ok('2 교육지원청 입금(이름 없음, 금액만 중도금과 같음) → 확인 필요 · 자동 연결 안 함',m.chk.some(x=>x.startsWith("cf2:")&&/금액만/.test(x))&&!(m.o["P-2611-901"]||[]).some(x=>x.startsWith("cf2:")),JSON.stringify(m.chk));
  ok('2 "(주) 박다온" → 다온 주택 · 출금 줄은 안 셈',(m.o["P-2611-905"]||[]).some(x=>x.startsWith("cf5:"))&&!JSON.stringify(m).includes("cf6"),JSON.stringify(m.o["P-2611-905"]));
  ok('12 "[가온초등학교]" 입금 → 가온초 체육활동 여건개선 (괄호 안 학교명·초등학교/초)',(m.o["P-2611-906"]||[]).some(x=>x.startsWith("cf7:")),JSON.stringify(m.o["P-2611-906"]));
  ok('14 같은 거래처(가짜홈) 두 현장 → 번지 172-16 으로 한 곳에 연결',(m.o["P-2611-908"]||[]).some(x=>x.startsWith("cf8:"))&&!(m.o["P-2611-909"]||[]).some(x=>x.startsWith("cf8:")),JSON.stringify([m.o["P-2611-908"],m.o["P-2611-909"]]));
  ok('14 거래처 이름만 맞는 다른 현장 입금(수인리) → 자동 연결 안 함 · 확인 필요',m.chk.some(x=>x.startsWith("cf9:"))&&!Object.values(m.o).flat().some(x=>x.startsWith("cf9:")),JSON.stringify(m.chk));
  ok('14 계약 금액이 빈 현장(스크린 골프장)도 후보 → 같은 거래처 다른 현장(도자미술관)에 안 붙음',(m.o["P-2611-910"]||[]).some(x=>x.startsWith("cf10:"))&&!(m.o["P-2611-911"]||[]).some(x=>x.startsWith("cf10:")),JSON.stringify([m.o["P-2611-910"],m.o["P-2611-911"]]))}
 // 12 교문초와 같은 원인 → 수금 완료
 {const r=await row(A,"P-2611-906"),x=await A.evaluate(()=>window.__hfT.ar.stl("P-2611-906"));
  ok('12 가온초: 수금 일정 없어도 입금 연결 + 적요 세.계 → 수금 완료 · 남은 잔금 0 · 수금률 100%',r.ar==="수금 완료"&&r.left===0&&r.rate===100,JSON.stringify([r.ar,r.left,r.rate,r.basis]));
  ok('12 세금계산서: 적요 ‘11/24일 세.계’를 발행일로 읽음',r.tax.length===1&&r.tax[0].d==="2026-11-24"&&r.tax[0].auto===true,JSON.stringify(r.tax));
  ok('12 현장 정산 요약: 계약 금액 = 프로젝트 계약 금액(견적 금액 아님) · 받은 돈 = 입금 · 안 받은 돈 0',x.ca===700000&&x.got===700000&&x.left===0,JSON.stringify(x));
  const red=await A.evaluate(()=>window.__hfT.ar.red().map(x=>x.title).join("|"));ok('12 가온초는 대표 알림에 안 뜸',!/P-2611-906/.test(red),red)}
 // 13 엑셀 미수금 표 기준
 {const r2=await row(A,"P-2611-902"),r7=await row(A,"P-2611-907"),x7=await A.evaluate(()=>window.__hfT.ar.stl("P-2611-907"));
  ok('13 엑셀 표에 줄 있음(가짜건설 상가) → 남은 잔금 = 엑셀 금액 · 근거 엑셀',r2.basis==="엑셀"&&r2.left===1500000&&r2.ar==="일부 수금",JSON.stringify([r2.basis,r2.left,r2.ar]));
  ok('13 종료 현장이 엑셀 표에 없음(구름 빌딩) → 수금 완료 · 정산 요약 안 받은 돈 0',r7.ar==="수금 완료"&&r7.left===0&&r7.basis==="엑셀 없음"&&x7.left===0,JSON.stringify([r7.ar,r7.left,r7.basis,x7]))}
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
 ok('3 확인 필요 탭: 입금 3건(cf2·cf4·cf9)',/확인 필요 입금 3건/.test(await view(A)),(await view(A)).slice(0,400));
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
  await go(P,'#recv',1200);{const v=await view(P);ok('10 '+nm+': #recv 직접 열어도 막힘 (미수금 화면 안 열림)',!/프로젝트별 수금|남은 잔금|확인 필요 입금/.test(v),v.slice(0,200))}
  ok('10 '+nm+': 고객 미수 칸은 예전 값 그대로 (수금 계산 안 씀)',await P.evaluate(()=>window.__hfT.ar.cust("C-2611-901")===null));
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
 // 16 재무 자료(fin)가 늦게 오는 대표 화면
 {const SLOW=`(()=>{const iv=setInterval(()=>{if(!window.claude||!window.claude.use)return;clearInterval(iv);const u=window.claude.use;window.claude.use=async n=>{const d=await u(n);if(n!=="db")return d;return {doc:p=>d.doc(p),collection:p=>{const c=d.collection(p);if(p!=="fin")return c;return Object.assign({},c,{onSnapshot:(cb,er)=>c.onSnapshot(s=>setTimeout(()=>cb(s),15000),er)})}}}},0)})();`;
  const before=JSON.stringify((await D())['fin/armeta']);
  const S=await ctx.newPage();S.on('pageerror',e=>errs.push('slow: '+e.message));S.on('dialog',d=>{dialogs.push('slow '+d.type());d.dismiss()});await S.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS.admin)};window.__SUBPOLL=1500;`+STUB+MOCK+SLOW);await S.goto('http://hf.test/');await wait(6000);
  await S.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1200);
  const w=await S.evaluate(()=>{const b=document.getElementById('arBox');return {wait:!!(b&&b.querySelector('[data-arwait]')),btn:b?b.querySelectorAll('[data-ara],[data-arf]').length:-1,t:b?b.innerText:''}});
  ok('16 불러오기 전: 프로젝트 수금 칸은 ‘불러오는 중’만 · 고치는 버튼·칸 없음',w.wait&&w.btn===0&&!/미수|수금 완료|일부 수금/.test(w.t),JSON.stringify(w));
  const r0=await S.evaluate(async()=>{const red=window.__hfT.ar.red().filter(x=>/^ar-/.test(x.k)).length;const ok=await window.__hfT.ar.act('done','P-2611-902',true);return {red,ok}});
  ok('16 불러오기 전: 저장 막힘 · 대표 알림(수금) 계산 안 함',r0.ok===false&&r0.red===0,JSON.stringify(r0));
  await S.evaluate(()=>{window.__hfT.closeSheet();location.hash='#recv'});await wait(800);
  ok('16 불러오기 전: 미수금 메뉴도 ‘불러오는 중’만',/불러오는 중/.test(await view(S))&&!/프로젝트별 수금/.test(await view(S)));
  ok('16 불러오기 전에는 fin/armeta 그대로 (덮어쓰지 않음)',JSON.stringify((await D())['fin/armeta'])===before);
  await wait(17000);
  await S.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1200);
  ok('16 자료가 오면 수금 정보와 버튼이 보임',await S.locator('#arBox [data-ara="done"]').count()===1);
  // 다른 화면에서 바뀐 armeta(서버) 위에 저장 — 이 화면의 FIN 은 아직 옛 값
  const fr=await S.evaluate(async()=>{const d=JSON.parse(localStorage.getItem('mockdb'));const M=d['fin/armeta'];M.pj=M.pj||{};M.pj['P-2611-909']={alias:[{n:'다른 화면에서 추가',by:'u_boss',byName:'최윤수',at:new Date().toISOString()}],log:[]};localStorage.setItem('mockdb',JSON.stringify(d));return await window.__hfT.ar.act('alias','P-2611-908','이 화면에서 추가')});
  {const M=(await D())['fin/armeta'];ok('16 저장 직전에 서버 최신 armeta 를 다시 읽어 합침 (다른 화면 것·이전 기록 모두 남음)',fr===true&&((M.pj['P-2611-909']||{}).alias||[]).length===1&&((M.pj['P-2611-908']||{}).alias||[]).some(x=>x.n==='이 화면에서 추가')&&!!(M.pj['P-2611-902']||{}).legal&&!!(M.link||{}).cf4,JSON.stringify(Object.keys(M.pj)))}
  // 저장 실패 → 원인 안내 + 다시 시도
  await S.evaluate(()=>{window.__MOCKFAIL={"fin/armeta":{code:"unavailable",message:"offline"}}});
  const f1=await S.evaluate(()=>window.__hfT.ar.act('alias','P-2611-907','실패 뒤 다시'));
  const sn=await S.evaluate(()=>{const b=document.getElementById('saveNote');return b?{t:b.innerText,retry:!!b.querySelector('[data-sn-retry]')}:null});
  ok('16 저장 실패: 공통 실패 안내(saveNote) + ‘다시 시도’ 버튼',f1===false&&sn&&/저장하지 못했어요/.test(sn.t)&&sn.retry,JSON.stringify(sn));
  await S.evaluate(()=>{window.__MOCKFAIL=null});await S.click('#saveNote [data-sn-retry]');await wait(1200);
  ok('16 ‘다시 시도’ → 같은 한 일이 한 번 저장됨',(((await D())['fin/armeta'].pj['P-2611-907']||{}).alias||[]).filter(x=>x.n==='실패 뒤 다시').length===1);
  // 넘치는 기록은 보관 문서로 (지우지 않음)
  await S.evaluate(async()=>{for(let i=0;i<45;i++)await window.__hfT.ar.act('alias','P-2611-907','별칭'+i)});
  {const d=await D(),M=d['fin/armeta'],log=(M.pj['P-2611-907']||{}).log||[];const ak=Object.keys(d).filter(k=>k.startsWith('fin/armeta-log-'));const arch=ak.flatMap(k=>d[k].items||[]).filter(x=>x.k==='log'&&x.no==='P-2611-907');
   ok('16 바꾼 기록은 최근 40개만 armeta 에 · 넘친 것은 fin/armeta-log-YYYY-MM 보관 문서로 (합계 그대로)',log.length===40&&ak.length>=1&&/^fin\/armeta-log-\d{4}-\d\d/.test(ak[0])&&arch.length+log.length===46,JSON.stringify([log.length,ak,arch.length]))}
  await S.close()}
 // 11 지운 것 없음
 {const d=await D();ok('11 원본 입금 줄·프로젝트·옛 연결 그대로',['cf1','cf2','cf3','cf4','cf5','cf6','cf7','cf8','cf9','cf10'].every(k=>JSON.stringify(d['fincf/'+k])===JSON.stringify(SEED['fincf/'+k]))&&['p1','p2','p3','p4','p5','p6','p7','p8','p9','p10','p11'].every(k=>d['projects/'+k]&&d['projects/'+k].contractAmt===SEED['projects/'+k].contractAmt&&JSON.stringify(d['projects/'+k].pays)===JSON.stringify(SEED['projects/'+k].pays))&&JSON.stringify(d['fin/recvlink'])===JSON.stringify(SEED['fin/recvlink'])&&JSON.stringify(d['quotes/q6'])===JSON.stringify(SEED['quotes/q6'])&&JSON.stringify(d['fin/cfsheet-2026-11'])===JSON.stringify(SEED['fin/cfsheet-2026-11']))}
 ok('15 ROUTES: "기타" 바로 앞에 "입찰계약","수의계약"',/const ROUTES=\[[^\]]*"소개 카드","입찰계약","수의계약","기타"\]/.test(HTML));
 ok('브라우저 대화상자 0 (확인은 화면 안 창)',!dialogs.length,dialogs.join(','));ok('화면 오류 0',!errs.length,errs.slice(0,3).join(' | '));
 console.log('\n결과: 통과 '+pass+' / 실패 '+fail);await b.close();process.exit(fail?1:0)})();
