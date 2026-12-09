// 결재 날짜 한국 날짜 시험 (v0.99-55 · 대표 결정 2026-11-29 '앞으로 찍히는 날짜만 한국 날짜, 옛 기록 그대로'): node intranet/tools/test/apdate_test.js [index.html]
// 가짜 공용 저장소(mock.js)에서만 돌림. 페이지 시각을 한국 2026-12-01 07:30 (= UTC 2026-11-30 22:30) 으로 고정해 승인
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const NOW="2026-11-30T22:30:00.000Z";       // 한국 2026-12-01 07:30
const TC="2026-11-30T22:00:00.000Z";        // 기안 시각: 한국 2026-12-01 07:00 (UTC 로는 11-30)
const TOLD="2026-11-20T22:00:00.000Z";      // 이번 판 전 옛 서류: UTC 앞 10자(11-20)로 보이던 것 → 그대로 11-20
const FIX=[{role:"검토",name:"채진아"},{role:"결재",name:"최윤수"},{role:"최종결재",name:"신혜현"}];
const H=(name,role,at)=>({at,by:name==="채진아"?"u_cja":"u_boss",name,role,result:"승인",note:""});
const base=(by,title,x)=>Object.assign({kind:"기안품의서 (본사)",title,pno:"본사",amount:120000,createdBy:by,createdAt:TC,updatedAt:TC,approver:"신혜현",reviewer:"",aline:FIX,status:"결재 진행",step:1,history:[H("채진아","검토","2026-11-30T22:10:00.000Z")]},x||{});
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"현장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "approvals/n1":base("u_jjh","날짜 시험 새 기안"),                                   // 최윤수 차례 → 지금(한국 아침) 승인
 "approvals/n2":base("u_jjh","날짜 시험 휴가",{kind:"휴가신청서",leave:"연차",from:"2026-12-03",to:"2026-12-03",days:1,pno:"",amount:""}),
 "approvals/o1":base("u_jjh","날짜 시험 옛 서류",{createdAt:TOLD,updatedAt:TOLD,status:"승인",step:3,history:[H("채진아","검토","2026-11-20T22:10:00.000Z"),H("최윤수","결재","2026-11-20T22:30:00.000Z"),H("신혜현","최종결재","2026-11-20T22:30:00.000Z")]}),
 "fin/bonuspay":{pays:[{id:"bp1",docNo:"성-26-12-01",name:"정진혁",d:"2026-12-05",amt:1000000,period:"시험",status:"결재 대기",at:TC,by:"u_boss",steps:{draft:TC}},{id:"bp0",docNo:"성-26-11-01",name:"정진혁",d:"2026-11-25",amt:1000000,period:"옛",status:"승인",at:TOLD,by:"u_boss",steps:{draft:TOLD,ok1:"2026-11-20T22:30:00.000Z",ok2:"2026-11-20T22:30:00.000Z"}}],rules:{}}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,600)))};
const plain=h=>String(h||"").replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.clock.install({time:new Date(NOW)});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const BEFORE=await D();
 // 출력: window.print 를 막고 출력 내용(printRoot)을 잡아 둠 (새 창은 열지 않음)
 const CAP=`window.__printed=[];window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'))};window.open=function(){return null};`;
 async function open(who,ms){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자('+d.type()+') '+d.message().slice(0,40));d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK+';'+CAP);await p.goto('http://hf.test/');await wait(ms||7000);return p}
 const go=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await wait(ms||900)};
 const openAp=async(p,id)=>{await p.evaluate(i=>{window.__hfT.closeSheet();window.__hfT.open('approvals',i)},id);await wait(1200)};
 const paper=p=>p.evaluate(()=>{const fr=document.getElementById('apInline');return fr?(fr.__apHtml||fr.srcdoc||''):''});
 const sheetText=p=>p.evaluate(()=>{const f=document.querySelector('.sheet');return f?f.innerText:''});
 const printOf=async p=>{await p.evaluate(()=>{window.__printed=[]});const bt=p.locator('.sheet [data-apprint]').first();if(!(await bt.count()))return '';await bt.click();await wait(800);return p.evaluate(()=>window.__printed.slice(-1)[0]||'')};

 const A=await open('admin',14000);
 ok('페이지 시각 고정: 한국 2026-12-01 07:30 (UTC 11-30 22:30)',await A.evaluate(()=>new Date().toISOString().slice(0,15))==='2026-11-30T22:3',await A.evaluate(()=>new Date().toISOString()));
 ok('버전: APP_VER 에 v0.99-55 설명 · 뒤에 v0.99-54 설명 그대로 (앞에 더 새 판이 붙어도 됨)',/const APP_VER="(v0\.99-\d+ \([^"]*?\) · )?v0\.99-55 \(결재 날짜 한국 날짜[^"]*· v0\.99-54 \(다음 지시 2026-11-28 v11·v12 합침/.test(HTML));

 // ── 새 서류: 한국 아침에 승인 ──
 await openAp(A,'n1');await A.locator('[data-decide="승인"]').first().click();await wait(1500);
 let d=await D();let a=d['approvals/n1'];const last=a.history.slice(-2);
 ok('승인 기록: 최윤수·신혜현 두 칸 (대표 결재 한 번에 켜짐 기본)',a.status==='승인'&&last.map(h=>h.name).join()==='최윤수,신혜현',a.history);
 ok('저장된 history.at 은 UTC ISO 그대로 (2026-11-30T22:3…Z · 한국 날짜로 바꿔 저장하지 않음)',last.every(h=>/^2026-11-30T22:3\d:\d\d\.\d{3}Z$/.test(h.at)),last.map(h=>h.at));
 ok('기안 시각(createdAt)도 저장 값 그대로',a.createdAt===TC&&a.history[0].at===BEFORE['approvals/n1'].history[0].at);
 await openAp(A,'n1');let pp=plain(await paper(A));
 ok('회사 양식 결재란: 기안·검토·결재·최종결재 네 칸 모두 12 / 1 (전날 11 / 30 아님)',(pp.split('12 / 1').length-1)>=4&&!/11 \/ 30/.test(pp),pp.slice(0,400));
 ok('회사 양식 기안일자: 2026-12-01',/기 안 일 자 2026-12-01/.test(pp),pp.match(/기 안 일 자.{0,20}/));
 let st=await sheetText(A);ok('화면 기록 줄(결재란 순서): 2026-12-01 · 2026-11-30 없음',/2026-12-01 · 결재 최윤수/.test(st)&&/2026-12-01 · 최종결재 신혜현/.test(st)&&!/2026-11-30/.test(st),(st.match(/.{0,60}2026-1[12]-[0-9]{2}.{0,40}/g)||[]));
 let pr=plain(await printOf(A));ok('출력 내용(인쇄 화면): 결재란 12 / 1 · 기안일자 2026-12-01',(pr.split('12 / 1').length-1)>=4&&/2026-12-01/.test(pr)&&!/11 \/ 30|2026-11-30/.test(pr),(pr.match(/.{0,60}(2026-11-30|11 \/ 30).{0,40}/g)||[]));
 // 휴가신청서: 신청일은 한국 날짜, 휴가 날짜(날짜만 있는 값)는 그대로
 await openAp(A,'n2');pp=plain(await paper(A));
 ok('휴가신청서: 신청일 2026년 12월 1일 · 휴가기간 2026년 12월 3일 그대로',/신 청 일 2026년 12월 1일/.test(pp)&&/2026년 12월 3일 \(목\) 부터/.test(pp),pp.match(/휴가기간.{0,80}|신 청 일.{0,20}/g));

 // ── 옛 서류(이번 판 전 at): 표시는 지금과 같음 ──
 await openAp(A,'o1');pp=plain(await paper(A));st=await sheetText(A);
 ok('옛 서류 결재란: 예전처럼 11 / 20 (UTC 앞 10자) · 11 / 21 로 바뀌지 않음',(pp.split('11 / 20').length-1)>=4&&!/11 \/ 21/.test(pp),pp.slice(0,400));
 ok('옛 서류 기안일자·기록 줄: 2026-11-20 그대로',/기 안 일 자 2026-11-20/.test(pp)&&/2026-11-20 · 결재 최윤수/.test(st)&&!/2026-11-21/.test(st+pp),(st.match(/.{0,60}2026-11-2[01].{0,40}/g)||[]));
 pr=plain(await printOf(A));ok('옛 서류 출력: 11 / 20 그대로',(pr.split('11 / 20').length-1)>=4&&!/11 \/ 21|2026-11-21/.test(pr));

 // ── 성과금 품의서 ──
 await A.evaluate(()=>window.__hfT.closeSheet());await go(A,'#bonus',1500);
 if(await A.locator('[data-bpgo="bp1"][data-v="승인"]').count()){await A.locator('[data-bpgo="bp1"][data-v="승인"]').click();await wait(1500)}
 d=await D();let bp=d['fin/bonuspay'].pays.find(x=>x.id==='bp1');
 ok('성과금 승인: steps 저장 값은 UTC ISO 그대로',bp.status==='승인'&&/^2026-11-30T22:3/.test(bp.steps.ok1||'')&&/^2026-11-30T22:3/.test(bp.steps.ok2||'')&&bp.steps.draft===TC,bp);
 await go(A,'#bonus',1200);await A.evaluate(()=>{window.__printed=[]});await A.locator('[data-bpp="bp1"]').first().click();await wait(800);pr=plain(await A.evaluate(()=>window.__printed.slice(-1)[0]||''));
 ok('성과금 품의서 출력: 기안·결재·최종결재·작성일 2026-12-01 (2026-11-30 없음)',(pr.split('2026-12-01').length-1)>=4&&!/2026-11-30/.test(pr),pr.slice(0,300));
 await A.evaluate(()=>{window.__printed=[]});await A.locator('[data-bpp="bp0"]').first().click();await wait(800);pr=plain(await A.evaluate(()=>window.__printed.slice(-1)[0]||''));
 ok('옛 성과금 품의서 출력: 2026-11-20 그대로',(pr.split('2026-11-20').length-1)>=4&&!/2026-11-21/.test(pr),pr.slice(0,300));

 // ── 직원 화면: 성과금 숨김 그대로 · 결재 날짜 한국 날짜 ──
 const J=await open('jjh',9000);
 ok('정진혁: 성과금 글자·금액 안 보임',await J.evaluate(()=>!/성과금|1,000,000/.test(document.body.innerText)));
 await openAp(J,'n1');pp=plain(await paper(J));ok('정진혁(기안자): 자기 서류 결재란 12 / 1',(pp.split('12 / 1').length-1)>=4&&!/11 \/ 30/.test(pp),pp.slice(0,300));
 await J.close();

 // ── 데이터 ──
 d=await D();const lost=Object.keys(BEFORE).filter(k=>!(k in d));ok('처음 있던 문서 하나도 지워지지 않음',lost.length===0,lost);
 ok('옛 서류(o1) 저장 값 하나도 안 바뀜',JSON.stringify(d['approvals/o1'])===JSON.stringify(BEFORE['approvals/o1']));
 ok('옛 성과금(bp0) 저장 값 안 바뀜',JSON.stringify(d['fin/bonuspay'].pays.find(x=>x.id==='bp0'))===JSON.stringify(BEFORE['fin/bonuspay'].pays.find(x=>x.id==='bp0')));
 ok('막힌 대화상자(alert·confirm·prompt)·화면 오류 없음',errs.length===0,errs);
 await b.close();const bad=R.filter(r=>r[0]==='실패');console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad.length} · 실패 ${bad.length}`);process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(2)});
