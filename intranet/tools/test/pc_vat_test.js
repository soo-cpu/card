// 프로젝트 원가 관리 — 부가세 기준·실행 원가(확정)·공사 구분·입력 칸 가림 없앰 시험 (v0.99-71, 대표 지시 2026-12-29): node intranet/tools/test/pc_vat_test.js [index.html]
// 자료는 모두 지어낸 것 (실제 고객·금액 아님).
// ① 계약 금액을 부가세 별도로(÷1.1) 보여 주고, 업체 금액은 ‘부가세 포함’ 줄만 ÷1.1 · 표시 없는 옛 줄은 금액 그대로 + ‘기준 확인 필요’ · 결재에서 온 줄은 결재 서류 표시 · 저장된 금액(amt·sale·계약 금액)은 그대로
// ② 예상 원가 → 실행 원가(확정) → 마진율 순서 · 대표만 확정/확정 풀기 · 확정하면 금액 고정 · 직원 사본으로 확정 값을 바꿀 수 없음
// ③ 공사 구분(아파트(주거)/관공서·학교): 프로젝트 구분을 먼저 가져오고, 가져올 값이 없으면 견적서를 넣을 때 고르게 함 · 프로젝트 문서의 구분은 안 바뀜
// ④ 금액 입력 칸은 점으로 가리지 않음 (글자로 보이는 원가의 HF-RO 코드는 그대로) ⑤ 390px 폭 넘침 없음 ⑥ 이봄이(담당 아님)는 안 보임 · 공용 칸에 안 샘
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=JSON.parse(fs.readFileSync(__dirname+'/postcost_test.js','utf8').match(/^const RULES=(\[.*\]\])\.map\(/m)[1]).map(([path,read,write])=>({path,read,write})); // 접근 규칙은 사후 원가 시험과 같은 것
const T0="2026-11-01T00:00:00Z",XT="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const gap=(direct,ind,total)=>[["갑지"],["견적서 / ESTIMATE"],["NO","명 칭","자 재 비","노 무 비","총액","비고"],["","직 접 공 사 비"]].concat(direct.map(([n,m,l],i)=>[i+1,n,m,l,m+l,""])).concat([["소계","",direct.reduce((t,d)=>t+d[1],0),direct.reduce((t,d)=>t+d[2],0),direct.reduce((t,d)=>t+d[1]+d[2],0)],["","간 접 공 사 비"]]).concat(ind.map(([n,a],i)=>[i+1,n,"",5,"%",a])).concat([["","소 계","","","",ind.reduce((t,d)=>t+d[1],0)],["","총 합 계","","부가세포함","",total]]);
// 부가세 별도 견적서: 항목 합 5,000,000 · 총 합계(부가세 포함) 5,500,000 → 차이 500,000(부가세)이 ‘할인·절사’ 줄로 들어감
const XV=gap([["도장공사",1000000,2000000],["바닥공사",1000000,1000000]],[],5500000);
const xf=(id,name,rows)=>{const b=Buffer.from(JSON.stringify({SheetNames:["갑지"],Sheets:{"갑지":rows}}),'utf8');return {["xfile/"+id]:{name,type:XT,size:b.length,n:1,by:"u_boss",at:T0},["xfile/"+id+"_0"]:{data:b.toString('base64'),i:0,of:id}}};
const STAFF={"staff/st-chae":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",finOk:"허락"},"staff/st-choi":{name:"최윤수",uid:"u_boss",state:"재직",pos:"대표이사"},"staff/st-jung":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st-lee":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},
 "members/u_jjh":{active:true,staffId:"st-jung",name:"정진혁"},"members/u_bom":{active:true,staffId:"st-lee",name:"이봄이"},"members/u_cja":{active:true,staffId:"st-chae",name:"채진아"}};
const AP=(no,vat,amt)=>({kind:"지급품의",title:"시험 지급 "+no,docNo:no,status:"승인",pno:"P-2612-801",vendor:"시험업체",amount:amt,vat,d:"2026-11-02",by:"u_boss",writer:"최윤수",pcSynced:T0,cfSynced:T0,createdAt:T0,updatedAt:T0});
const PC1={lines:[{proc:"철거공사",sale:3300000,est:2000000,act:"",st:"예상",hist:[],lid:"pl_a"},{proc:"목공사",sale:7700000,est:5000000,act:"",st:"예상",hist:[],lid:"pl_b"}],
 post:[{vendor:"",proc:"철거공사",amt:2200000,file:"",it:1,lid:"pl_a",at:T0,by:"u_boss"},                       // 표시 없는 옛 줄 → 금액 그대로 + 기준 확인 필요
       {vendor:"가나목재",proc:"목공사",amt:4400000,file:"",apKey:"ap1#0",apId:"ap1",apNo:"26-11-01",at:T0,by:"결재 자동"},   // 결재 서류 = VAT 포함 → ÷1.1 = 4,000,000
       {vendor:"다라설비",proc:"기타 설비",amt:500000,file:"",apKey:"ap2#0",apId:"ap2",apNo:"26-11-02",at:T0,by:"결재 자동"}, // 결재 서류 = VAT 별도 → 그대로
       {vendor:"시험마트",proc:"잡자재",amt:110000,file:"",cardKey:"k1",d:"2026-11-03",at:T0,by:"법인카드 자동"}],            // 표시 없음 → 그대로
 by:"u_boss",updatedAt:T0};
const SEED=Object.assign({},STAFF,xf("v1","시험 별도 견적서.xlsx",XV),{
 "customers/c1":{code:"C-2612-801",name:"시험고객",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1,2],stage:"1-상담영업",inq:"2026-11-01",createdAt:T0,updatedAt:T0},
 "projects/p1":{no:"P-2612-801",title:"시험 아파트 현장",custName:"시험고객",custCode:"C-2612-801",stage:"시공",mgr:"정진혁",contractAmt:11000000,cat:"주거",inq:"2026-11-01",files:[],updatedAt:T0},
 "ppriv/p1":{pc:PC1,updatedAt:T0},"approvals/ap1":AP("26-11-01","VAT 포함",4400000),"approvals/ap2":AP("26-11-02","VAT 별도",500000),
 "projects/p2":{no:"P-2612-802",title:"시험 일반 현장",custName:"시험고객",custCode:"C-2612-801",stage:"계약",mgr:"정진혁",contractAmt:5500000,cat:"일반공사",inq:"2026-11-02",files:[{id:"xf_v1",name:"시험 별도 견적서.xlsx",type:XT,size:900}],updatedAt:T0},
 "projects/p3":{no:"P-2612-803",title:"시험 학교 현장",custName:"시험고객",custCode:"C-2612-801",stage:"계약",mgr:"정진혁",contractAmt:33000000,cat:"관공서·학교",inq:"2026-11-03",files:[],updatedAt:T0},
 "projects/p4":{no:"P-2612-804",title:"시험 기준 모름 현장",custName:"시험고객",custCode:"C-2612-801",stage:"계약",mgr:"정진혁",contractAmt:10000000,cat:"주거",inq:"2026-11-04",files:[],updatedAt:T0},
 "ppriv/p4":{pc:{lines:[{proc:"전기공사",sale:8000000,est:"",act:"",st:"예상",hist:[],lid:"pl_c"}],post:[],by:"u_boss",updatedAt:T0},updatedAt:T0}});
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const STUB=`window.confirm=()=>false;window.XLSX={read:u=>JSON.parse(new TextDecoder().decode(u)),utils:{sheet_to_json:w=>w}};`;
const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?'통과':'실패',n,x===undefined?'':String(x).slice(0,360))};const wait=ms=>new Promise(r=>setTimeout(r,ms));
const HF=v=>String(Math.abs(Math.round(v))).replace(/\d/g,c=>"SHOMEFURNI"[+c]); // 원가 코드 (HF-RO)
const sq=s=>String(s||'').replace(/\s+/g,' ').trim();
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[];
 const mk=async(opt,seedObj)=>{const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},opt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));
  await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[seedObj,RULES]);
  const open=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{dialogs.push(who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__SUBPOLL=2500;window.__MOCKUSER=${JSON.stringify(USERS[who])};`+STUB+MOCK);await p.goto('http://hf.test/');await wait(ms||7000);return p};
  return {ctx,open,seed}};
 const pc=(p,id)=>p.evaluate(i=>window.__hfT.pc(i),id);
 const dbv=(seed,k)=>seed.evaluate(k=>JSON.parse(localStorage.getItem('mockdb')||'{}')[k]||null,k);
 const openPc=async(p,id,tab,wt)=>{await p.evaluate(()=>{location.hash='#projects'});await wait(500);await p.evaluate(i=>window.__hfT.open('projects',i),id);await wait(1000);if(!(await p.locator('#veil [data-pctop]').count()))return false;await p.locator('#veil [data-pctop]').first().click();await wait(wt||1800);if(tab){await p.locator('#veil [data-pctab="'+tab+'"]').click();await wait(700)}return true};
 const plain=async(p,on)=>{const cur=await p.locator('#veil .pcbox [data-costplain]').first().getAttribute('aria-pressed');if((cur==='true')!==on){await p.locator('#veil .pcbox [data-costplain]').first().click();await wait(500)}};
 const txt=async(p,sel)=>sq(await p.locator(sel).first().innerText());
 const rowsOf=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s+' tbody tr')].map(tr=>[...tr.children].map(td=>{const i=td.querySelector('input'),se=td.querySelector('select'),c=td.cloneNode(true);c.querySelectorAll('select').forEach(x=>x.remove());return (c.innerText||'').replace(/\s+/g,' ').trim()+(i?' ['+i.value+']':'')+(se?' {'+se.value+'}':'')})),sel);
 const noOver=p=>p.evaluate(()=>{const s=document.querySelector('#veil .sheet');return document.documentElement.scrollWidth<=window.innerWidth+2&&s.scrollWidth<=s.clientWidth+2});
 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['폰 390',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const {ctx,open,seed}=await mk(opt,SEED);const A=await open('admin',12000);const tag=vn+' ';
  // ── ① 요약: 계약 금액 부가세 별도 · 칸 순서 · 코드 가림 ──
  ok(tag+'대표: 원가 관리 열림 (사후 원가 탭)',await openPc(A,'p1','post'));
  let h=await txt(A,'#veil .pcbox');
  ok(tag+'글자로 보이는 원가는 기본으로 HF-RO 코드 (사후 원가 6,810,000 → '+HF(6810000)+' · 숫자 없음) · 계약 금액은 숫자',h.includes(HF(6810000))&&!h.includes('6,810,000')&&h.includes('10,000,000원'),h.slice(0,260));
  // ④ 금액 입력 칸은 점으로 가리지 않음 (코드로 보는 중에도)
  const sec=await A.evaluate(()=>[...document.querySelectorAll('#veil .pcbox input[data-pcpi],#veil .pcbox input[data-pcp^="amt|"]')].map(i=>getComputedStyle(i).webkitTextSecurity+'/'+i.type));
  ok(tag+'금액 입력 칸: 점 가림 없음 · type=text (코드로 보는 중에도 숫자 그대로)',sec.length>=1&&sec.every(v=>v==='none/text')&&await A.evaluate(()=>document.querySelector('#veil .pcbox input[data-pcpi="0"]').value==='2,200,000'),sec.join(' '));
  await plain(A,true);h=await txt(A,'#veil .pcbox');
  ok(tag+'계약 금액 (부가세 별도) 10,000,000원 = 저장된 부가세 포함 11,000,000원 ÷ 1.1',(await txt(A,'#veil .pcbox [data-pcx="cx"]'))==='10,000,000원'&&/부가세 포함 11,000,000원 ÷ 1\.1/.test(h),await txt(A,'#veil .pcbox [data-pcx="cx"]'));
  const cells=await A.evaluate(()=>[...document.querySelectorAll('#veil .pcbox [data-pcx="sum"] > div')].map(d=>(d.innerText||'').replace(/\s+/g,' ').trim()));
  ok(tag+'칸 순서: 예상 원가 → 실행 원가 (확정) → 마진율',cells.length===3&&/^예상 원가/.test(cells[0])&&/^실행 원가 \(확정\)/.test(cells[1])&&/^마진율/.test(cells[2]),cells.map(c=>c.slice(0,14)).join(' | '));
  ok(tag+'예상 원가 7,000,000원 · 예정 마진 3,000,000원 · 30% (계약 부가세 별도 기준)',/7,000,000원/.test(cells[0])&&/3,000,000원 · 30%/.test(cells[0]),cells[0]);
  ok(tag+'실행 원가(확정) 칸: 확정 전 · 지금 사후 원가 합 6,810,000원 (2,200,000 그대로 + 4,400,000÷1.1 + 500,000 + 110,000 그대로)',/6,810,000원/.test(cells[1])&&/확정 전/.test(cells[1]),cells[1]);
  ok(tag+'마진율 31.9% = (10,000,000 − 6,810,000) ÷ 10,000,000 · 확정 전 표시',/31\.9%/.test(cells[2])&&/확정 전/.test(cells[2]),cells[2]);
  ok(tag+'‘부가세 기준 확인 필요 2줄’ 표시 · 적힌 금액 합 7,210,000원도 보임',/부가세 기준 확인 필요 2줄/.test(h)&&/적힌 금액 합 7,210,000원/.test(h));
  ok(tag+'‘실행 원가 (예상)’ 글자 없음 · ① 탭 이름은 ‘예상 원가’',!/실행 원가 \(예상\)/.test(h)&&/① 예상 원가/.test(h));
  // ── ② 사후 원가 표: 같은 기준(부가세 별도)으로 비교 ──
  let T=await rowsOf(A,'#pcPostT');
  ok(tag+'견적 항목이 부가세 포함으로 보임(합계 = 계약 금액) → 철거 3,300,000 → 3,000,000 · 목 7,700,000 → 7,000,000 (적힌 금액도 같이)',/^3,000,000/.test(T[0][1])&&/적힌 금액 3,300,000/.test(T[0][1])&&/^7,000,000/.test(T[1][1])&&/적힌 금액 7,700,000/.test(T[1][1])&&/부가세 포함/.test(await txt(A,'#veil .pcbox [data-pcx="basis"]')),T.slice(0,2).map(r=>r[1]).join(' / '));
  ok(tag+'철거: 표시 없는 옛 줄 → 금액 그대로 2,200,000 · 고르는 칸은 ‘기준 확인 필요’ · 차액 800,000 · 26.7%',/\[2,200,000\]/.test(T[0][2])&&/\{\}$/.test(T[0][2])&&T[0][3]==='800,000'&&T[0][4]==='26.7%',T[0].join(' | '));
  ok(tag+'목공사: 결재 서류가 VAT 포함 → 4,400,000 ÷ 1.1 = 4,000,000 · 차액 3,000,000 · 42.9%',/4,000,000/.test(T[1][2])&&T[1][3]==='3,000,000'&&T[1][4]==='42.9%',T[1].join(' | '));
  await A.locator('#veil details[data-pcven] summary').click();await wait(400);let V=await rowsOf(A,'#pcVenT');
  ok(tag+'업체별 내역: 결재 줄은 결재 서류 표시 고정(포함 · 별도 4,000,000 / 별도) · 카드 줄은 고르는 칸(기준 확인 필요)',/\[4,400,000\]/.test(V[0][2])&&/부가세 포함 \(결재 서류\)/.test(V[0][2])&&/별도 4,000,000/.test(V[0][2])&&/부가세 별도 \(결재 서류\)/.test(V[1][2])&&/\[110,000\]/.test(V[2][2])&&/\{\}$/.test(V[2][2]),V.map(r=>r[2]).join(' / '));
  ok(tag+'사후 원가 화면 가로 넘침 없음',await noOver(A));
  // 줄에서 ‘부가세 포함’ 고르기 → 저장된 금액은 그대로, 계산만 ÷1.1
  await A.locator('#pcPostT select[data-pcpvat="0"]').selectOption('incl');await wait(1200);let c=await pc(A,'p1');T=await rowsOf(A,'#pcPostT');
  ok(tag+'철거 줄 ‘부가세 포함’ 고름 → 저장 금액 2,200,000 그대로 · 표시 칸(vat)만 생김 · 옛 값 기록',c.post[0].amt===2200000&&c.post[0].vat==='incl'&&c.post[0].vatBy==='u_boss'&&Array.isArray(c.post[0].vatPrev)&&c.post[0].vatPrev[0].vat==='',JSON.stringify(c.post[0]));
  ok(tag+'철거: 별도 2,000,000 으로 계산 → 차액 1,000,000 · 33.3% · 합계 6,610,000',/별도 2,000,000/.test(T[0][2])&&T[0][3]==='1,000,000'&&T[0][4]==='33.3%'&&/6,610,000원/.test(await txt(A,'#pcPostT tfoot')),T[0].join(' | '));
  ok(tag+'대표가 저장하면 결재 줄에 결재 서류의 부가세 표시가 적힘 (금액 그대로)',c.post[1].vat==='incl'&&c.post[1].vatSrc==='결재'&&c.post[1].amt===4400000&&c.post[2].vat==='excl'&&c.post[2].amt===500000,JSON.stringify(c.post.slice(1,3).map(r=>[r.amt,r.vat,r.vatSrc])));
  // ── ③ 실행 원가 확정 (대표) ──
  ok(tag+'대표 화면: ‘확정 (대표)’ 버튼 있음',(await A.locator('#veil .pcbox [data-pcfin]').count())===1);
  await A.locator('#veil .pcbox [data-pcfin]').click();await wait(500);const q1=sq(await A.locator('.okask').last().innerText());
  ok(tag+'확정 누르면 화면 안 확인 창 (금액 6,610,000원 · 부가세 별도 · 기준 안 고른 줄 1개 안내)',/6,610,000원 \(부가세 별도\)로 확정/.test(q1)&&/안 고른 줄 1개/.test(q1),q1.slice(0,160));
  await A.locator('.okask [data-ok="0"]').last().click();await wait(500);ok(tag+'확인 창에서 ‘취소’ → 확정 안 됨',!(await pc(A,'p1')).fin);
  await A.locator('#veil .pcbox [data-pcfin]').click();await wait(500);await A.locator('.okask [data-ok="1"]').last().click();await wait(1500);c=await pc(A,'p1');
  ok(tag+'확정 → 금액 6,610,000 고정 · 누가(최윤수)·언제 기록 · 사후 원가 줄 금액은 그대로',c.fin&&c.fin.amt===6610000&&c.fin.by==='u_boss'&&c.fin.name==='최윤수'&&/^\d{4}-\d\d-\d\dT/.test(c.fin.at)&&c.fin.caEx===10000000&&c.finLog.length===1&&c.post.map(r=>r.amt).join(',')==='2200000,4400000,500000,110000',JSON.stringify(c.fin));
  let cs=await A.evaluate(()=>[...document.querySelectorAll('#veil .pcbox [data-pcx="sum"] > div')].map(d=>(d.innerText||'').replace(/\s+/g,' ').trim()));
  ok(tag+'확정 뒤: 실행 원가(확정) 6,610,000원 · ‘확정’ · 최윤수 · 마진율 33.9%',/6,610,000원/.test(cs[1])&&/확정 최윤수/.test(cs[1])&&!/확정 전/.test(cs[1])&&/33\.9%/.test(cs[2])&&!/확정 전/.test(cs[2]),cs.slice(1).join(' | '));
  // 확정 뒤 사후 원가가 바뀌어도 확정 금액은 그대로
  await A.locator('#pcVenT select[data-pcpvat="3"]').selectOption('incl');await wait(1200);c=await pc(A,'p1');cs=await A.evaluate(()=>[...document.querySelectorAll('#veil .pcbox [data-pcx="sum"] > div')].map(d=>(d.innerText||'').replace(/\s+/g,' ').trim()));
  ok(tag+'확정 뒤 카드 줄을 ‘포함’으로 → 지금 합계 6,600,000 이지만 확정 금액 6,610,000·마진율 33.9% 그대로 + 바뀜 안내',c.fin.amt===6610000&&/6,610,000원/.test(cs[1])&&/확정 뒤 사후 원가가 바뀌었어요/.test(cs[1])&&/6,600,000원/.test(cs[1])&&/33\.9%/.test(cs[2]),cs.slice(1).join(' | '));
  await A.locator('#veil [data-pctab="est"]').click();await wait(700);const EH=sq(await A.locator('#pcEstT thead').innerText()),ET=await rowsOf(A,'#pcEstT');
  ok(tag+'① 예상 원가 표 머리: 공종·품목 | 계약 견적 | 예상 원가 | 실행 원가 (확정) | 마진율',/공종·품목\s*계약 견적 \(부가세 별도\)\s*예상 원가\s*실행 원가 \(확정\)\s*마진율/.test(EH),EH);
  ok(tag+'① 표 줄: 철거 확정 2,000,000 · 33.3% / 목 확정 4,000,000 · 42.9% (확정 때 금액)',/2,000,000/.test(ET[0][3])&&/33\.3%/.test(ET[0][4])&&/4,000,000/.test(ET[1][3])&&/42\.9%/.test(ET[1][4])&&!/확정 전/.test(ET[0][3]),ET.slice(0,2).map(r=>r.join(' | ')).join(' // '));
  ok(tag+'① 예상 원가 입력 칸도 점 가림 없음',await A.evaluate(()=>{const i=document.querySelector('#pcEstT input[data-pcv^="est|"]');return !!i&&getComputedStyle(i).webkitTextSecurity==='none'&&i.type==='text'}));
  ok(tag+'① 예상 원가 화면 가로 넘침 없음',await noOver(A));
  await A.locator('#veil [data-pctab="cmp"]').click();await wait(600);const CM=await txt(A,'#veil .pcbox');
  ok(tag+'③ 비교표: ‘예상 원가’ 칸 · 계약 금액 (부가세 별도) 10,000,000원 · 실행 원가 (확정) 마진율 33.9%',/견적 금액 \(부가세 별도\)\s*예상 원가\s*사후 원가/.test(CM)&&/계약 금액 \(부가세 별도\) 10,000,000원/.test(CM)&&/실행 원가 \(확정\) 6,610,000원 · 마진율 33\.9%/.test(CM)&&await noOver(A),CM.slice(-330));
  // ── ⑥ 담당 직원(정진혁): 같은 숫자 · 확정 버튼 없음 · 사본으로 확정 값을 못 바꿈 ──
  await wait(1500);const J=await open('jjh');ok(tag+'정진혁(담당): 원가 관리 열림',await openPc(J,'p1','post'));await plain(J,true);
  const jc=await J.evaluate(()=>[...document.querySelectorAll('#veil .pcbox [data-pcx="sum"] > div')].map(d=>(d.innerText||'').replace(/\s+/g,' ').trim()));
  ok(tag+'정진혁: 대표와 같은 확정 금액·마진율 (6,610,000원 · 33.9%) · 확정/확정 풀기 버튼 없음',/6,610,000원/.test(jc[1])&&/33\.9%/.test(jc[2])&&(await J.locator('#veil [data-pcfin],#veil [data-pcunfin]').count())===0,jc.slice(1).join(' | '));
  const jv=await rowsOf(J,'#pcPostT');ok(tag+'정진혁: 결재 서류를 못 보는 계정에서도 결재 줄 기준이 적힌 표시대로 (목공사 4,000,000)',/4,000,000/.test(jv[1][2])&&jv[1][3]==='3,000,000',jv[1].join(' | '));
  await seed.evaluate(()=>{const D=JSON.parse(localStorage.getItem('mockdb')||'{}'),c=JSON.parse(JSON.stringify(D['acct/u_jjh/pcost/p1']));c.fin={amt:1,at:new Date().toISOString(),by:'u_jjh',name:'정진혁'};c.post.push({vendor:'',proc:'같이 넣은 줄',amt:'',file:'',at:new Date().toISOString(),by:'u_jjh'});c.updatedAt=new Date().toISOString();c.by='u_jjh';D['acct/u_jjh/pcost/p1']=c;localStorage.setItem('mockdb',JSON.stringify(D))}).catch(e=>errs.push('forge '+e.message)); /* 직원 계정이 제 사본에 직접 써 넣은 것을 흉내 */
  await wait(9000);const pv=await dbv(seed,'ppriv/p1'),jcp=await dbv(seed,'acct/u_jjh/pcost/p1');
  ok(tag+'직원 사본에 다른 확정 값(1원)을 써도 대표 원본의 확정 금액은 6,610,000 그대로 · 직원 사본도 되돌림',pv&&pv.pc&&pv.pc.fin&&pv.pc.fin.amt===6610000&&pv.pc.fin.by==='u_boss'&&jcp&&jcp.fin&&jcp.fin.amt===6610000,JSON.stringify([pv&&pv.pc&&pv.pc.fin&&pv.pc.fin.amt,jcp&&jcp.fin&&jcp.fin.amt]));
  ok(tag+'그때 직원이 같이 넣은 줄은 대표 원본·직원 사본 양쪽에 남음 (확정 두 칸만 되돌림)',pv.pc.post.some(r=>r.proc==='같이 넣은 줄')&&jcp.post.some(r=>r.proc==='같이 넣은 줄'),JSON.stringify([pv.pc.post.length,jcp.post.length]));
  const Bm=await open('bom');await Bm.evaluate(()=>{location.hash='#projects'});await wait(500);await Bm.evaluate(()=>window.__hfT.open('projects','p1'));await wait(1000);const bt=await Bm.locator('#veil').innerText();
  ok(tag+'이봄이(담당 아님): 원가 관리·확정 금액·마진율 없음',(await Bm.locator('#veil [data-pctop]').count())===0&&(await Bm.locator('.pcbox').count())===0&&!/원가 관리|마진|6,610,000|6,810,000|실행 원가/.test(bt),(bt.match(/.{20}(원가 관리|마진|6,610,000|실행 원가).{20}/s)||[''])[0]);
  const Cj=await open('cja');ok(tag+'채진아(전체 담당): 기존 권한 그대로 보임 · 확정 버튼 없음',await openPc(Cj,'p1','post')&&/실행 원가 \(확정\)/.test(await txt(Cj,'#veil .pcbox'))&&(await Cj.locator('#veil [data-pcfin],#veil [data-pcunfin]').count())===0);
  const leak=await seed.evaluate(()=>{const D=JSON.parse(localStorage.getItem('mockdb')||'{}'),bad=[];Object.keys(D).forEach(k=>{if(/^(ppriv\/|acct\/u_jjh\/pcost\/|acct\/u_cja\/pcost\/|xfile\/|knock\/|activity\/|approvals\/)/.test(k))return;const s=JSON.stringify(D[k]);const m=s.match(/"(pc|post|fin|finLog|saleVat|wkSrc|wkLog|vatSrc)":|6610000|6810000|2200000/);if(m)bad.push(k+' '+m[0])});return bad});
  ok(tag+'확정 금액·부가세 표시·공사 구분은 대표 칸(ppriv)과 담당·채진아 원가 사본에만 (공용 칸·이봄이 사본·프로젝트 문서에 없음)',leak.length===0,leak.join(','));
  await J.close();await Bm.close();await Cj.close();
  // 확정 풀기 (대표)
  await A.locator('#veil .pcbox [data-pcunfin]').click();await wait(500);await A.locator('.okask [data-ok="1"]').last().click();await wait(1500);c=await pc(A,'p1');
  ok(tag+'확정 풀기 → 확정 값 비움 · 풀기 전 값은 기록에 남음 · 다시 ‘확정 전’',!c.fin&&c.finLog.length===2&&c.finLog[1].act==='확정 풀기'&&c.finLog[1].prev.amt===6610000&&/확정 전/.test(await txt(A,'#veil .pcbox [data-pcx="sum"]')),JSON.stringify(c.finLog.map(l=>l.act)));
  // ── 공사 구분 ──
  let kb=await txt(A,'#veil .pcbox [data-pckindbox]');
  ok(tag+'공사 구분: 프로젝트 구분(주거)을 먼저 가져와 ‘아파트(주거)’ 눌림 · 자동 표시',(await A.locator('#veil .pcbox [data-pckind="주거"]').getAttribute('aria-pressed'))==='true'&&/자동/.test(kb),kb);
  await A.locator('#veil .pcbox [data-pckind="관공서·학교"]').click();await wait(1200);c=await pc(A,'p1');const pj1=await dbv(seed,'projects/p1');
  ok(tag+'‘관공서·학교’로 고름 → 원가 문서에 저장(옛 값 기록) · 프로젝트 문서의 구분(주거)·계약 금액은 안 바뀜 · 숫자도 그대로',c.wk==='관공서·학교'&&c.wkSrc==='pick'&&c.wkLog.length===1&&pj1.cat==='주거'&&pj1.contractAmt===11000000&&(await txt(A,'#veil .pcbox [data-pcx="cx"]'))==='10,000,000원'&&(await A.locator('#veil .pcbox [data-pckind="관공서·학교"]').getAttribute('aria-pressed'))==='true',JSON.stringify([c.wk,c.wkSrc,pj1.cat]));
  // p3: 프로젝트 구분 = 관공서·학교 → 그대로 가져옴 · 계약 금액 한 줄 넣기 = 부가세 포함으로 봄
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(300);await openPc(A,'p3','q');await plain(A,true);
  ok(tag+'관공서·학교 프로젝트: 공사 구분 ‘관공서·학교’가 기본으로',(await A.locator('#veil .pcbox [data-pckind="관공서·학교"]').getAttribute('aria-pressed'))==='true');
  await A.locator('#veil [data-pcfill="contract"]').click();await wait(1200);c=await pc(A,'p3');
  ok(tag+'계약 금액 한 줄로 넣기: 저장 33,000,000 그대로 · 기준 = 부가세 포함(자동) · 계약 금액 (부가세 별도) 30,000,000원 (계산은 아파트와 같음)',c.lines[0].sale===33000000&&/부가세 포함/.test(await txt(A,'#veil .pcbox [data-pcx="basis"]'))&&(await txt(A,'#veil .pcbox [data-pcx="cx"]'))==='30,000,000원'&&/부가세 별도 30,000,000원/.test(await txt(A,'#veil .pcbox tfoot')),await txt(A,'#veil .pcbox tfoot'));
  // p4: 항목 합계가 계약 금액과도 ÷1.1 과도 다름 → 추측하지 않고 금액 그대로 + 기준 확인 필요 → 직접 고름
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(300);await openPc(A,'p4','post');await plain(A,true);T=await rowsOf(A,'#pcPostT');
  ok(tag+'기준을 알 수 없는 견적 항목: 8,000,000 그대로 · ‘기준 확인 필요’',/^8,000,000/.test(T[0][1])&&!/적힌 금액/.test(T[0][1])&&/기준 확인 필요/.test(await txt(A,'#veil .pcbox [data-pcx="basis"]')),T[0][1]);
  await A.locator('#veil .pcbox select[data-pcsvat]').selectOption('incl');await wait(1200);c=await pc(A,'p4');T=await rowsOf(A,'#pcPostT');
  ok(tag+'‘부가세 포함’으로 직접 고름 → 7,272,727 로 계산 · 저장 금액 8,000,000 그대로 · 고른 값·옛 값 기록',c.saleVat==='incl'&&c.lines[0].sale===8000000&&c.saleVatLog.length===1&&/^7,272,727/.test(T[0][1])&&/적힌 금액 8,000,000/.test(T[0][1]),T[0][1]);
  // p2: 부가세 별도 견적서(엑셀) — 항목을 또 ÷1.1 하지 않음 · 구분을 가져올 값이 없으면(일반공사) 다시 넣을 때 고르게 함
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(300);await openPc(A,'p2','post',3000);await plain(A,true);c=await pc(A,'p2');T=await rowsOf(A,'#pcPostT');
  ok(tag+'별도 견적서 자동 넣기: 항목 3,000,000 · 2,000,000 + 할인·절사 줄 500,000(부가세) 저장 그대로',c&&c.xl&&c.lines.map(l=>l.sale).join(',')==='3000000,2000000,500000'&&c.xl.total===5500000,JSON.stringify(c&&c.lines&&c.lines.map(l=>[l.proc,l.sale])));
  ok(tag+'항목 합계 = 계약 금액 ÷ 1.1 → ‘부가세 별도’로 봄 · 항목을 또 나누지 않음 (3,000,000 · 2,000,000 그대로) · 부가세가 든 조정 줄은 비교에서 0 · 합계 5,000,000원 = 계약 (부가세 별도) 5,000,000원',/부가세 별도/.test(await txt(A,'#veil .pcbox [data-pcx="basis"]'))&&/^3,000,000$/.test(T[0][1])&&/^2,000,000$/.test(T[1][1])&&/^0 ?적힌 금액 500,000/.test(T[2][1])&&/합계 부가세 별도 5,000,000원/.test(await txt(A,'#pcPostT tfoot'))&&(await txt(A,'#veil .pcbox [data-pcx="cx"]'))==='5,000,000원'&&!/항목 합계와 차이/.test(await txt(A,'#pcPostT tfoot')),T.slice(0,3).map(r=>r[1]).join(' / ')+' // '+await txt(A,'#pcPostT tfoot'));
  kb=await txt(A,'#veil .pcbox [data-pckindbox]');ok(tag+'가져올 구분이 없는 프로젝트(일반공사): ‘구분을 골라 주세요’ · 아무것도 안 눌림',/구분을 골라 주세요/.test(kb)&&(await A.locator('#veil .pcbox [data-pckind][aria-pressed="true"]').count())===0&&!c.wk,kb);
  await A.locator('#veil [data-pcxlre]').click();await wait(1200);if(await A.locator('.okask [data-ok="1"]').count()){await A.locator('.okask [data-ok="1"]').last().click();await wait(1500)}
  const pk=await A.locator('.okask [data-pick]').count(),pq=pk?sq(await A.locator('.okask').last().innerText()):'';
  ok(tag+'견적서 다시 읽기 → 화면 안 창에서 공사 구분을 고르게 함 (아파트(주거) / 관공서·학교)',pk===2&&/어떤 공사인가요/.test(pq)&&/아파트\(주거\)/.test(pq)&&/관공서·학교/.test(pq),pq.slice(0,120));
  if(pk){await A.locator('.okask [data-pick="1"]').click();await wait(2000)}c=await pc(A,'p2');const pj2=await dbv(seed,'projects/p2');
  ok(tag+'‘관공서·학교’ 고름 → 원가 문서·읽은 견적서 기록에 구분 저장 · 프로젝트 구분(일반공사)은 안 바뀜',c.wk==='관공서·학교'&&c.xl.wk==='관공서·학교'&&pj2.cat==='일반공사'&&pj2.contractAmt===5500000,JSON.stringify([c.wk,c.xl&&c.xl.wk,pj2.cat]));
  ok(tag+'저장된 원래 금액 그대로: 프로젝트 계약 금액 4건',(await Promise.all(['p1','p2','p3','p4'].map(i=>dbv(seed,'projects/'+i)))).map(x=>x.contractAmt).join(',')==='11000000,5500000,33000000,10000000');
  // 프로젝트 창의 접힌 요약도 같은 식
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(300);await A.evaluate(()=>window.__hfT.open('projects','p1'));await wait(1200);const sm=await A.evaluate(()=>{const g=document.querySelector('#veil [data-pcx="sum"]');return g?(g.innerText||'').replace(/\s+/g,' ').trim():''});
  ok(tag+'프로젝트 창 요약(원가 창을 열기 전): 예상 원가 → 실행 원가 (확정) → 마진율 · 확정 버튼 없음 · 넘침 없음',/^예상 원가.*실행 원가 \(확정\).*마진율/.test(sm)&&(await A.locator('#veil [data-pcfin]').count())===0&&await noOver(A),sm.slice(0,160));
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(300);await A.evaluate(()=>window.__hfT.open('projects','p3'));await wait(1200);const s3=await A.evaluate(()=>{const g=document.querySelector('#veil [data-pcx="sum"]');return g?(g.innerText||'').replace(/\s+/g,' ').trim():''});
  ok(tag+'사후 원가·확정 금액이 아직 없는 프로젝트의 접힌 요약: 예상 원가·실행 원가 (확정) 칸만 (마진율 칸 없음 — 예전 요약과 같게)',/^예상 원가/.test(s3)&&/실행 원가 \(확정\)/.test(s3)&&!/마진율/.test(s3),s3.slice(0,120));
  await A.close();await ctx.close()}
 // ── 연달아 저장 (검토 반려 2026-12-29): 대표가 확정한 직후, 확정 값을 아직 못 받은 직원 화면이 연달아 두 번 저장해도 둘째 저장이 사라지지 않음 ──
 // 직원 사본에 직접 써서 흉내 (첫 저장 = 확정 값 없는 옛 화면 + 줄 A → 간격 → 둘째 저장 = 줄 B). 간격을 바꿔 가며 되풀이
 {const {ctx,open,seed}=await mk({viewport:{width:1280,height:900}},SEED);const A=await open('admin',12000);await wait(3000);await openPc(A,'p1','post');
  await A.locator('#veil .pcbox [data-pcfin]').click();await wait(500);await A.locator('.okask [data-ok="1"]').last().click();await wait(4000);const f0=((await dbv(seed,'ppriv/p1')).pc.fin||{}).amt;
  ok('연달아 저장: 먼저 대표가 확정 (6,810,000) · 채진아 사본에도 내려감',f0===6810000&&((await dbv(seed,'acct/u_cja/pcost/p1')).fin||{}).amt===6810000,f0);
  const GAPS=(process.env.RACE_GAPS||'300,600,900,1200,1600,2000,2500,3000,4000,5000').split(',').map(Number);let lost=0;const miss=[];
  const put=(nm,ahead,nofin)=>seed.evaluate(([nm,ahead,nofin])=>{const D=JSON.parse(localStorage.getItem('mockdb')||'{}'),c=JSON.parse(JSON.stringify(D['acct/u_cja/pcost/p1']));if(nofin)c.fin=null;c.post.push({vendor:'',proc:nm,amt:1,file:'',at:new Date().toISOString(),by:'u_cja'});c.updatedAt=new Date(Date.now()+ahead).toISOString();c.by='u_cja';D['acct/u_cja/pcost/p1']=c;localStorage.setItem('mockdb',JSON.stringify(D))},[nm,ahead,nofin]);
  for(const g of GAPS){await put('연달아A'+g,2000,true);await wait(g);await put('연달아B'+g,4000,false);await wait(12000);
   const a=await dbv(seed,'ppriv/p1'),c2=await dbv(seed,'acct/u_cja/pcost/p1'),has=(d,n)=>d.some(r=>r.proc===n);
   if(!has(a.pc.post,'연달아A'+g)||!has(a.pc.post,'연달아B'+g)||!has(c2.post,'연달아A'+g)||!has(c2.post,'연달아B'+g)){lost++;miss.push(g)}}
  console.log('연달아 저장 되풀이 '+GAPS.length+'번 · 사라짐 '+lost+'번'+(miss.length?' (간격 '+miss.join(',')+'ms)':''));
  ok('연달아 저장 '+GAPS.length+'번(간격 '+GAPS.join('·')+'ms): 첫째·둘째 저장 줄이 대표 원본·직원 사본에 모두 남음 (사라짐 0번)',lost===0,'사라짐 '+lost+' · 간격 '+miss.join(','));
  const a=await dbv(seed,'ppriv/p1'),c2=await dbv(seed,'acct/u_cja/pcost/p1');
  ok('연달아 저장 뒤에도 대표 확정 값 6,810,000 그대로 · 직원 사본의 확정 칸도 대표 값으로 맞춰짐',a.pc.fin&&a.pc.fin.amt===6810000&&a.pc.fin.by==='u_boss'&&c2.fin&&c2.fin.amt===6810000&&c2.fin.by==='u_boss',JSON.stringify([a.pc.fin&&a.pc.fin.amt,c2.fin&&c2.fin.amt]));
  await A.close();await ctx.close()}
 ok('브라우저 알림 창(alert·confirm·prompt) 안 뜸',dialogs.length===0,dialogs.join(','));
 ok('화면 오류 없음',errs.length===0,errs.join(' / '));
 await b.close();const bad=R.filter(v=>!v).length;console.log('\n결과: 통과 '+(R.length-bad)+' / 실패 '+bad);process.exit(bad?1:0)})();
