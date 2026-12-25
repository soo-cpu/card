// 기안품의서 ‘본사 지급 항목’ 줄 메모가 결재 상세에 나오는지 시험 (직원 요청 채진아 2026-12-23 · femxzi0vmcslyw)
// node intranet/tools/test/ap_memo_view_test.js [index.html]  · 가짜 공용 저장소(mock.js)에서만 돌림 — 실제 결재 문서는 읽지 않음
// 입력 → 저장 → 결재 상세(회사 양식 종이·종이 미리 보기·입력 칸) 를 기안자·검토자·대표, PC·폰에서 확인. 권한 없는 사람에게는 안 보여야 함
const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||__dirname+'/../../index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=eval(fs.readFileSync(__dirname+'/autosave_test.js','utf8').split("\n").find(l=>l.startsWith("const RULES=")).replace(/^const RULES=/,"").replace(/;\s*$/,""));
const T1="2026-12-20T01:00:00Z";
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 // 폰·한 건 열기 시험용: 채진아가 올린 본사 기안품의서 (줄 메모 있음 · 문서번호 있음)
 "approvals/seedA":{kind:"기안품의서 (본사)",title:"심어 둔 결재",status:"결재 대기",step:0,pno:"본사",amount:1000,createdBy:"u_cja",createdAt:T1,updatedAt:T1,approver:"신혜현",reviewer:"",docNo:"26-12-77",aline:[{role:"결재",name:"최윤수"},{role:"최종결재",name:"신혜현"}],history:[],files:[],hqlines:[{item:"통신비",vendor:"시험통신",amount:1000,memo:"심은메모-SEED"}]}};
// 참고용(통과·실패에 안 넣음): 기안품의서가 아닌 서류 종류에 본사 지급 줄 메모가 있을 때 종이에 나오는지
const OTHER=["법인카드 사용 결재","전도금 신청서","접대비 지출내역서","여비교통비 신청서","지출결의서 (개인청구)"];
OTHER.forEach((k,i)=>{SEED["approvals/oth"+i]=Object.assign({},SEED["approvals/seedA"],{kind:k,title:"다른 종류 "+i,docNo:"",hqlines:[{item:"기타",vendor:"시험업체",amount:1000,memo:"다른종류메모-"+i}]})});
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,400)))};
const DELAY=`(()=>{const u0=window.claude.use;const wrap=r=>{if(!r||r.__w)return r;const o=Object.assign({},r,{__w:1});
  if(r.onSnapshot)o.onSnapshot=(cb,err,...x)=>{if(r.path==="approvals"&&window.__DELAYAP){let off=false,un=null;const t=setTimeout(()=>{if(!off)un=r.onSnapshot(cb,err,...x)},window.__DELAYAP);return ()=>{off=true;clearTimeout(t);un&&un()}}return r.onSnapshot(cb,err,...x)};
  if(r.doc)o.doc=id=>wrap(r.doc(id));if(r.collection)o.collection=c=>wrap(r.collection(c));["orderBy","limit","where"].forEach(k=>{if(r[k])o[k]=(...a)=>wrap(r[k](...a))});return o};
 window.claude.use=async n=>{const v=await u0(n);if(n!=="db")return v;return {collection:p=>wrap(v.collection(p)),doc:p=>wrap(v.doc(p))}}})();`;
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[];
 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['폰',devices['iPhone 13']]]){
  const ctx=await b.newContext(Object.assign({},opt,{timezoneId:'Asia/Seoul'}));
  await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
  const open=async(who,ms,pre)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));p.on('dialog',d=>{dialogs.push(vn+' '+who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};${pre||''}`+MOCK+DELAY);await p.goto('http://hf.test/');await wait(ms||7000);return p};
  // 결재 상세를 열어: 회사 양식 종이(화면에 그려진 글자) · 종이 미리 보기 · 입력 칸 값 · 창이 열렸는지
  const look=(Q,id,M)=>Q.evaluate(async([id,M])=>{window.__hfT.closeSheet();window.__hfT.open('approvals',id);await new Promise(r=>setTimeout(r,1800));
    const sh=document.querySelector('#veil .sheet'),f=document.getElementById('apInline');let dt='',lm=[];try{dt=f.contentDocument.body.innerText;lm=[...f.contentDocument.querySelectorAll('.ln .lm')].map(e=>({t:e.textContent,h:Math.round(e.getBoundingClientRect().height),disp:getComputedStyle(e).display}))}catch(e){}
    let ph='';const pb=document.querySelector('[data-appreview]');if(pb){pb.click();let p=null;for(let i=0;i<60;i++){p=document.getElementById('ppFrame');if(p&&/<th>/.test(p.__apHtml||p.srcdoc||''))break;await new Promise(r=>setTimeout(r,50))}ph=p?(p.__apHtml||p.srcdoc||''):'';const v=document.getElementById('ppVeil');if(v)v.remove()}
    const all=(sh?sh.innerText:'')+dt+ph+[...document.querySelectorAll('#veil input,#veil textarea')].map(e=>e.value).join(' ');
    return {open:!!sh&&!!f,paper:M.map(m=>dt.includes(m)),preview:M.map(m=>ph.includes(m)),lm,inp:[...document.querySelectorAll('#rows_hqlines [data-c="memo"]')].map(e=>e.value),any:M.some(m=>all.includes(m)),dae:/대결/.test(dt+ph),dec:document.querySelectorAll('[data-decide]').length}},[id,M]);
  const all=a=>a.length>0&&a.every(Boolean);
  const A=await open('admin',11000);
  // ── 1. 채진아가 본사 기안품의서를 올림 (검토 칸 건너뜀) · 줄 3개: 항목+메모 / 메모만 / 기타+메모(금액 없음)
  const C=await open('cja');const M1=[vn+'메모-하나 12월분',vn+'메모-둘 항목 없이',vn+'메모-셋 금액 없이 길게 적은 메모 내용 확인용'];
  await C.evaluate(()=>window.__hfT.open('approvals'));await wait(900);
  ok(vn+' 채진아: 새 결재 기본 종류가 기안품의서 (본사) · 본사 지급 항목 줄 칸',await C.evaluate(()=>document.querySelector('#sheetForm [data-k="kind"]').value==='기안품의서 (본사)'&&!!document.querySelector('[data-addrow="hqlines"]')));
  await C.locator('#sheetForm [data-k="title"]').fill(vn+' 채진아 메모 시험');
  for(let i=0;i<3;i++){await C.locator('[data-addrow="hqlines"]').click();await wait(250)}
  await C.locator('#rows_hqlines [data-c="item"]').nth(0).selectOption('부가세');await C.locator('#rows_hqlines [data-c="amount"]').nth(0).fill('1000');
  await C.locator('#rows_hqlines [data-c="amount"]').nth(1).fill('2000');await C.locator('#rows_hqlines [data-c="item"]').nth(2).selectOption('기타');
  for(let i=0;i<3;i++){const m=C.locator('#rows_hqlines [data-c="memo"]').nth(i);await m.click();await m.pressSequentially(M1[i],{delay:3})}
  // 쓰는 중 화면이 다시 그려져도(다른 사람 자료가 내려올 때) 메모가 남는지 → 종류를 바꿨다 돌아와도 → 저장
  await C.evaluate(()=>window.__hfT.as.redraw());await wait(500);
  await C.locator('#sheetForm [data-k="kind"]').selectOption('지출결의서 (개인청구)');await wait(600);await C.locator('#sheetForm [data-k="kind"]').selectOption('기안품의서 (본사)');await wait(700);
  ok(vn+' 채진아: 쓰는 중 다시 그림·종류 왕복 뒤에도 메모 칸 3개 그대로',JSON.stringify(await C.evaluate(()=>[...document.querySelectorAll('#rows_hqlines [data-c="memo"]')].map(e=>e.value)))===JSON.stringify(M1));
  await C.locator('#saveSheet').click();await wait(3000);
  let d=await D();const k1=Object.keys(d).find(k=>k.startsWith('approvals/')&&d[k].title===vn+' 채진아 메모 시험');const id1=k1?k1.split('/')[1]:'';const doc1=d[k1]||{};
  ok(vn+' 채진아: 저장된 서류에 줄 메모 3개 그대로 (칸 이름 hqlines[].memo)',JSON.stringify((doc1.hqlines||[]).map(l=>l.memo))===JSON.stringify(M1),doc1.hqlines);
  ok(vn+' 채진아: 결재선은 검토 칸 없이 최윤수→신혜현',JSON.stringify((doc1.aline||[]).map(x=>x.name))==='["최윤수","신혜현"]',doc1.aline);
  let r=await look(C,id1,M1);
  ok(vn+' 채진아(기안자): 결재 상세 회사 양식 종이에 메모 3개 모두 보임',r.open&&all(r.paper),r);
  ok(vn+' 채진아(기안자): 종이 미리 보기에도 메모 3개',all(r.preview),r.preview);
  ok(vn+' 채진아(기안자): 항목이 있는 줄의 메모는 항목 아래 작은 글씨로 (높이 있음 · 숨김 아님)',r.lm.length===2&&r.lm.every(x=>x.h>0&&x.disp!=='none')&&r.lm[0].t===M1[0]&&r.lm[1].t===M1[2],r.lm);
  ok(vn+' 채진아(기안자): 상세 입력 칸에도 메모 값',JSON.stringify(r.inp)===JSON.stringify(M1),r.inp);
  ok(vn+' 종이·미리 보기에 대결 글자 없음',!r.dae);
  r=await look(A,id1,M1);ok(vn+' 대표(결재 차례): 종이·미리 보기에 메모 3개 · 승인 버튼 있음',r.open&&all(r.paper)&&all(r.preview)&&r.dec>0,r);
  // 권한: 실무 팀(정진혁·이봄이)은 남이 올린 결재를 못 봄 → 메모도 안 보여야 함
  const J=await open('jjh');r=await look(J,id1,M1);ok(vn+' 정진혁: 채진아가 올린 결재는 열리지 않고 메모도 안 보임',!r.open&&!r.any,r);
  const Bm=await open('bom');r=await look(Bm,id1,M1);ok(vn+' 이봄이: 채진아가 올린 결재는 열리지 않고 메모도 안 보임',!r.open&&!r.any,r);
  await Bm.close();
  // ── 2. 올린 뒤 메모를 고쳐 다시 저장 → 다시 열면 새 메모
  await C.evaluate(i=>{window.__hfT.closeSheet();window.__hfT.open('approvals',i)},id1);await wait(1500);await C.locator('#rows_hqlines [data-c="memo"]').nth(0).fill(vn+'메모-고침');await C.locator('#saveSheet').click();await wait(3000);
  r=await look(C,id1,[vn+'메모-고침',M1[1]]);ok(vn+' 채진아: 올린 뒤 메모를 고쳐 저장 → 상세 종이에 새 메모 (다른 줄 메모 그대로)',r.open&&all(r.paper)&&all(r.preview),r);
  // ── 3. 정진혁 기안 → 채진아 검토 → 대표
  const M2=[vn+'정진혁메모-검토흐름'];
  await J.evaluate(()=>{window.__hfT.closeSheet();window.__hfT.open('approvals')});await wait(900);await J.locator('#sheetForm [data-k="title"]').fill(vn+' 정진혁 메모 시험');await J.locator('[data-addrow="hqlines"]').click();await wait(250);
  await J.locator('#rows_hqlines [data-c="item"]').first().selectOption('기타');await J.locator('#rows_hqlines [data-c="amount"]').first().fill('1000');await J.locator('#rows_hqlines [data-c="memo"]').first().fill(M2[0]);await J.locator('#saveSheet').click();await wait(3000);
  d=await D();const k2=Object.keys(d).find(k=>k.startsWith('approvals/')&&d[k].title===vn+' 정진혁 메모 시험');const id2=k2?k2.split('/')[1]:'';
  ok(vn+' 정진혁: 저장된 서류에 메모 · 결재선 채진아(검토)→최윤수→신혜현',((d[k2]||{}).hqlines||[]).map(l=>l.memo).join()===M2[0]&&JSON.stringify(((d[k2]||{}).aline||[]).map(x=>x.name))==='["채진아","최윤수","신혜현"]',d[k2]);
  r=await look(J,id2,M2);ok(vn+' 정진혁(기안자): 상세 종이·미리 보기에 메모',r.open&&all(r.paper)&&all(r.preview),r);
  r=await look(C,id2,M2);ok(vn+' 채진아(검토 차례): 상세 종이·미리 보기에 메모 · 승인 버튼',r.open&&all(r.paper)&&all(r.preview)&&r.dec>0,r);
  await C.locator('[data-decide="승인"]').first().click();await wait(3500);d=await D();
  ok(vn+' 채진아 검토 승인 뒤에도 저장된 메모 그대로 · 다음 차례로',(d[k2].hqlines||[]).map(l=>l.memo).join()===M2[0]&&d[k2].status==='결재 진행'&&d[k2].step===1,d[k2]);
  r=await look(C,id2,M2);ok(vn+' 채진아(검토 뒤 · 잠긴 창): 종이·미리 보기에 메모',r.open&&all(r.paper)&&all(r.preview),r);
  r=await look(A,id2,M2);ok(vn+' 대표(결재 차례): 정진혁 서류 종이·미리 보기에 메모',r.open&&all(r.paper)&&all(r.preview),r);
  r=await look(J,id2,M2);ok(vn+' 정진혁(진행 중 · 잠긴 창): 종이·미리 보기에 메모',r.open&&all(r.paper)&&all(r.preview),r);
  await A.locator('[data-decide="승인"]').first().click();await wait(4500);d=await D();
  ok(vn+' 대표 승인(두 칸 한 번에) 뒤에도 저장된 메모 그대로 · 최종 승인',(d[k2].hqlines||[]).map(l=>l.memo).join()===M2[0]&&d[k2].status==='승인',{s:d[k2].status,h:d[k2].hqlines});
  for(const [Q,nm] of [[J,'정진혁'],[C,'채진아'],[A,'대표']]){r=await look(Q,id2,M2);ok(vn+' '+nm+'(승인 뒤): 종이·미리 보기에 메모 · 대결 글자 없음',r.open&&all(r.paper)&&all(r.preview)&&!r.dae,r)}
  // ── 4. 임시본 복구(쓰다 닫았다가 ‘이어서 쓰기’) 뒤 저장해도 메모가 남는지
  const M3=[vn+'복구메모'];await C.evaluate(()=>{window.__hfT.closeSheet();window.__hfT.open('approvals')});await wait(900);await C.locator('#sheetForm [data-k="title"]').fill(vn+' 복구 시험');await C.locator('[data-addrow="hqlines"]').click();await wait(250);
  await C.locator('#rows_hqlines [data-c="item"]').first().selectOption('기타');await C.locator('#rows_hqlines [data-c="amount"]').first().fill('1000');await C.locator('#rows_hqlines [data-c="memo"]').first().fill(M3[0]);await C.locator('#sheetForm [data-k="title"]').click();await wait(3500);
  await C.evaluate(()=>window.__hfT.closeSheet());await wait(500);await C.evaluate(()=>window.__hfT.open('approvals'));await wait(1300);const use=await C.$('#draftBar [data-draft="use"]');if(use){await use.click();await wait(900)}
  ok(vn+' 채진아: 임시본 ‘이어서 쓰기’ → 줄 메모가 돌아옴',!!use&&(await C.evaluate(()=>[...document.querySelectorAll('#rows_hqlines [data-c="memo"]')].map(e=>e.value))).join()===M3[0]);
  await C.locator('#saveSheet').click();await wait(3000);d=await D();const k3=Object.keys(d).find(k=>k.startsWith('approvals/')&&d[k].title===vn+' 복구 시험');
  r=k3?await look(C,k3.split('/')[1],M3):{};ok(vn+' 채진아: 복구해 올린 서류 상세 종이에 메모',!!k3&&r.open&&all(r.paper),r);
  // ── 5. 결재 목록이 아직 안 내려왔을 때(알림에서 바로 열기 · 폰에서 흔함) 한 건만 읽어 연 상세
  for(const who of ['cja','admin']){const P=await open(who,who==='admin'?9000:7000,'window.__DELAYAP=60000;');
   const r5=await P.evaluate(async()=>{window.__hfT.closeSheet();window.__hfT.open('approvals','seedA');await new Promise(r=>setTimeout(r,2500));const f=document.getElementById('apInline');let dt='';try{dt=f.contentDocument.body.innerText}catch(e){}return {n:window.__hfT.S().approvals.length,paper:dt.includes('심은메모-SEED'),dae:/대결/.test(dt)}});
   ok(vn+' '+USERS[who].name+': 목록 오기 전에 한 건만 읽어 연 상세 종이에도 메모',r5.n===0&&r5.paper&&!r5.dae,r5);await P.close()}
  // ── 참고: 기안품의서가 아닌 서류 종류의 본사 지급 줄 메모 (이번 요청 범위 밖 · 통과/실패에 안 넣음)
  for(let i=0;i<OTHER.length;i++){const x=await look(C,'oth'+i,['다른종류메모-'+i]);console.log('참고',vn,OTHER[i],'— 본사 지급 줄 메모가 종이에',x.paper[0]?'나옴':'안 나옴','· 입력 칸에는',x.inp.length?'있음':'없음')}
  await ctx.close()}
 ok('페이지 오류 없음',errs.length===0,errs);ok('alert·confirm·prompt 대화상자 없음',dialogs.length===0,dialogs);
 await b.close();const f=R.filter(x=>x[0]==="실패").length;console.log(`\n결과: ${R.length}항목 중 통과 ${R.length-f} · 실패 ${f}`);process.exit(f?1:0)})();
