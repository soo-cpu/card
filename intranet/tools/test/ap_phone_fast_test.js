// 폰 속도 고침 시험 (대표 지시 2026-12-18, v0.99-66 · v0.99-64 로 준비했다가 번호 올림): node intranet/tools/test/ap_phone_fast_test.js [index.html]
// 가짜 공용 저장소(mock.js)에서만 돌림 — 실제 운영 데이터에는 아무것도 쓰지 않음
//  · 폰 화면(390x844 · 모바일 UA)에서: 승인 누른 직후 버튼 잠김·'처리 중' · 3번 연타 1번 처리 · 저장 실패 때 되돌림 · 목록 20줄·더 보기·검색은 전체
//  · 폰에 남긴 목록: 다시 열 때 먼저 보임 · 승인 버튼은 새 목록 뒤에만 · 사인·금액·본문·급여·성과금 없음 · 잠금·로그아웃·다른 계정 때 지움
//  · 고치기 전 판(git 의 v0.99-63)과 같은 자료로 돌려 비교: 직원 3명 메뉴, 보이는 결재, 승인·검토·반려 결과 문서
const {chromium}=require('playwright');const fs=require('fs'),cp=require('child_process'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'../../index.html');const HTML=fs.readFileSync(FILE,'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const OLD_REV=process.env.OLD_REV||'cfb7547';let OLD='';try{OLD=cp.execSync('git show '+OLD_REV+':intranet/index.html',{cwd:path.join(__dirname,'../../..'),maxBuffer:1e8}).toString()}catch(e){}
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const UA='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false},out:{id:"u_out",name:"바깥사람",email:"out@test",isOwner:false}};
const NM={u_jjh:"정진혁",u_bom:"이봄이",u_cja:"채진아",u_boss:"최윤수"},BY=["u_jjh","u_bom","u_cja"];
const FIX=[["검토","채진아"],["결재","최윤수"],["최종결재","신혜현"]];const line=by=>FIX.filter((x,j)=>j===2||x[1]!==NM[by]).map(x=>({role:x[0],name:x[1]}));
const T=i=>new Date(Date.UTC(2026,10,1+Math.floor(i/3),1+i%9)).toISOString();const SIG="data:image/png;base64,"+"A".repeat(4000);const DEV="dphonetest0000001";
function seed(){const o={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_shh":{name:"신혜현",uid:"u_shh",level:"관리자",state:"재직",pos:"대표이사"},
  "staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"현장",joined:"2023-02-20"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",dept:"디자인",joined:"2023-12-01"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",dept:"관리",joined:"2020-06-15"},
  "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
  "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"시험고객",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],updatedAt:T(0),__at:T(0)}};
 ["u_jjh","u_bom","u_cja"].forEach(u=>{o["access/"+u+"/devs/"+DEV]={dev:DEV,devName:"Android 휴대폰",first:true,at:T(0)}});
 const K=["기안품의서 (본사)","지출결의서 (개인청구)","발주서","견적요청서"];
 for(let i=0;i<60;i++){const by=BY[i%3],al=line(by);const st=i%12<4?"승인":i%12<8?"결재 진행":i%12<11?"결재 대기":"반려";const step=st==="승인"?al.length:st==="결재 진행"?(by==="u_cja"?0:1):st==="반려"?1:0;
  const hist=al.slice(0,step).map((a,j)=>({at:T(i+j+1),by:a.name==="채진아"?"u_cja":"u_boss",name:a.name,role:a.role,result:st==="반려"&&j===step-1?"반려":"승인",note:"비밀메모"+i,sig:st==="승인"&&a.name!=="채진아"?SIG:undefined}));
  o["approvals/a"+(i+1)]={kind:K[i%K.length],title:"폰시험 결재 "+(i+1)+"번",status:st,step,pno:"본사",amount:7770000+i,createdBy:by,createdAt:T(i),updatedAt:T(i+step),approver:"신혜현",reviewer:"",aline:al,history:hist,body:"본문비밀내용"+i,vendor:"시험업체",method:"카드",due:"2026-12-20",docNo:"26-11-"+String(i+1).padStart(2,"0"),files:i%5===0?[{id:"as_x"+i,name:"첨부비밀"+i+".pdf",type:"application/pdf",size:1000}]:[]}}
 const mk=(id,by,x)=>{const al=line(by);o["approvals/"+id]=Object.assign({kind:"기안품의서 (본사)",title:id,status:"결재 진행",step:by==="u_cja"?0:1,pno:"본사",amount:5550000,createdBy:by,createdAt:T(70),updatedAt:T(180),approver:"신혜현",reviewer:"",aline:al,history:by==="u_cja"?[]:[{at:T(71),by:"u_cja",name:"채진아",role:"검토",result:"승인",note:""}],body:"본문",docNo:"26-12-"+id.replace(/\D/g,"").padStart(2,"0")},x||{})};
 mk("z1","u_jjh",{title:"승인 시험 한번에"});mk("z2","u_bom",{title:"연타 시험"});mk("z3","u_jjh",{title:"실패 시험"});mk("z4","u_bom",{title:"반려 시험"});
 mk("z5","u_jjh",{title:"검토 시험",status:"결재 대기",step:0,history:[]});
 mk("s1","u_cja",{title:"12월 급여 지급",hqlines:[{item:"급여",vendor:"직원",amount:"9990000",memo:"급여메모"}]});
 mk("s2","u_cja",{title:"성과금 지급 품의"});
 mk("m1","u_cja",{title:"메모 출력 시험",amount:"1000",hqlines:[{item:"통신비",vendor:"시험통신",amount:"1000",due:"2026-12-20",memo:"메모출력확인 12월분"},{item:"",vendor:"시험처",amount:"0",memo:"항목없는메모"}]});
 mk("s3","u_jjh",{kind:"휴가신청서",title:"병원 진료 사유 연차",leave:"연차",from:"2026-12-23",to:"2026-12-23",days:1,amount:""});
 o["fin/cfnew"]={days:[{d:"2026-12-17",in:1000,out:500,bal:123456}],at:T(0)};
 return o}
// 저장소 늦춤·기록: approvals 첫 목록을 __APDELAY ms 늦게, approvals 문서 쓰기를 __SETDELAY ms 늦게, 쓰기 기록 __wlog
const INSTR=`(()=>{const orig=window.claude.use;window.__wlog=[];const AD=+window.__APDELAY||0,SD=+window.__SETDELAY||0;
 const wDoc=r=>new Proxy(r,{get(t,k){if(k==='set'&&/^(approvals|notify)\\//.test(t.path))return v=>{window.__wlog.push([t.path,performance.now()]);return new Promise((ok,no)=>setTimeout(()=>t.set(v).then(ok,no),/^approvals/.test(t.path)?SD:0))};if(k==='collection')return c=>wCol(t.collection(c));return t[k]}});
 const wCol=c=>new Proxy(c,{get(t,k){if(k==='doc')return id=>wDoc(t.doc(id));if(k==='onSnapshot'&&t.path==='approvals'&&AD)return (cb,err)=>{let first=true;return t.onSnapshot(s=>{if(first){first=false;setTimeout(()=>{window.__apFullAt=performance.now();cb(s)},AD)}else cb(s)},err)};if(k==='orderBy'||k==='limit'||k==='where')return (...a)=>wCol(t[k](...a));return t[k]}});
 window.claude.use=async n=>{const r=await orig(n);return n==='db'?{collection:p=>wCol(r.collection(p)),doc:p=>wDoc(r.doc(p))}:r}})();`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];let FAIL=0;const ok=(n,v,x)=>{R.push(v);if(!v)FAIL++;console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,400)))};
const errs=[],dialogs=[];
(async()=>{const b=await chromium.launch();
 const newCtx=async(phone)=>{const c=await b.newContext(phone===false?{viewport:{width:1280,height:900},timezoneId:'Asia/Seoul',locale:'ko-KR'}:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA,timezoneId:'Asia/Seoul',locale:'ko-KR'});
  await c.route('http://hf.test/**',r=>{const u=r.request().url();if(u.includes('seed'))return r.fulfill({contentType:'text/html',body:'<html></html>'});if(u.includes('old'))return r.fulfill({contentType:'text/html',body:OLD});if(/_blob|favicon/.test(u))return r.fulfill({status:404,body:''});r.fulfill({contentType:'text/html',body:HTML})});
  await c.route(/^https?:\/\/(?!hf\.test)/,r=>r.abort());
  const s=await c.newPage();await s.goto('http://hf.test/seed');await s.evaluate(([d,r,dev])=>{localStorage.setItem('mockdb',JSON.stringify(d));localStorage.setItem('mockrules',JSON.stringify(r));localStorage.setItem('hf-dev-id',dev)},[seed(),RULES,DEV]);c.__seed=s;return c};
 const open=async(c,who,o)=>{o=o||{};const p=await c.newPage();p.on('pageerror',e=>errs.push((o.old?'[옛 판] ':'')+e.message.slice(0,200)));p.on('dialog',d=>{dialogs.push(d.type()+': '+d.message().slice(0,60));d.dismiss()});
  await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;window.__APDELAY=${o.apDelay||0};window.__SETDELAY=${o.setDelay||0};`+MOCK+INSTR);
  await p.goto('http://hf.test/'+(o.old?'old':'')+(o.hash||'#approvals'));if(!o.noWait)await p.waitForFunction(()=>window.__hfT&&window.__hfT.S().staff.length>0,null,{timeout:60000});return p};
 const dbGet=async c=>JSON.parse(await c.__seed.evaluate(()=>localStorage.getItem('mockdb')));
 const lsKeys=async c=>c.__seed.evaluate(()=>Object.keys(localStorage).filter(k=>k.indexOf('hf-apc')===0));
 const rowsOf=p=>p.evaluate(()=>[...document.querySelectorAll('#view tr[data-open="approvals"][data-id]')].map(x=>x.dataset.id));
 const listed=p=>p.waitForFunction(()=>window.__hfT.S().approvals.length>0&&document.querySelector('#view tr[data-open="approvals"][data-id]')&&!document.getElementById('apPreNote'),null,{timeout:60000});
 const norm=a=>{const x=JSON.parse(JSON.stringify(a));delete x.updatedAt;(x.history||[]).forEach(h=>{delete h.at});return x};

 // ───── ① 대표 · 폰: 목록 20줄 · 더 보기 · 검색 ─────
 const C=await newCtx();let p=await open(C,'admin',{setDelay:700});await listed(p);
 let st=await p.evaluate(()=>({rows:document.querySelectorAll('#view tr[data-open="approvals"][data-id]').length,mine:(document.querySelector('.chip[data-filter="__mine"]')||{}).getAttribute&&document.querySelector('.chip[data-filter="__mine"]').getAttribute('aria-pressed'),all:document.querySelector('.chip[data-filter=""]').textContent.trim(),more:(document.querySelector('[data-apmore]')||{}).textContent||'',total:window.__hfT.S().approvals.length}));
 ok("폰 · 대표: 처음 고르기가 '내가 결재할 것'",st.mine==='true',st);ok("폰 · 대표: 목록은 20줄만 먼저",st.rows===20,st);ok("폰 · 대표: '더 보기' 버튼에 남은 건수",/더 보기 \(남은 \d+건\)/.test(st.more),st);ok("폰 · 대표: '전체' 개수는 전체 기준 ("+st.total+")",st.all==='전체 '+st.total&&st.total===69,st);
 await p.evaluate(()=>document.querySelector('[data-apmore]').click());await wait(200);let n2=(await rowsOf(p)).length;ok("폰 · 더 보기를 누르면 20줄 더 ("+n2+")",n2>20&&n2<=40,n2);
 await p.evaluate(()=>document.querySelector('.chip[data-filter=""]').click());await wait(200);let all1=await rowsOf(p);ok("폰 · '전체'를 눌러도 20줄씩",all1.length===20,all1.length);
 await p.evaluate(async()=>{for(let i=0;i<8;i++){const m=document.getElementById('apMore');if(!m)break;m.scrollIntoView();await new Promise(r=>setTimeout(r,250))}});let allN=(await rowsOf(p)).length;ok("폰 · 끝까지 내리면 저절로 이어서 다 나옴 ("+allN+")",allN===69,allN);
 await p.evaluate(()=>{const q=document.getElementById('q');q.value='결재 3번';q.dispatchEvent(new Event('input',{bubbles:true}))});await wait(300);let sr=await rowsOf(p);ok("폰 · 검색은 전체에서 찾음 (맨 뒤쪽 오래된 서류 a3)",sr.length===1&&sr[0]==='a3',sr);
 await p.evaluate(()=>{const q=document.getElementById('q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.chip[data-filter="__mine"]').click()});await wait(300);

 // ───── ② 승인: 누른 직후 잠김·'처리 중' · 3번 연타 1번 처리 ─────
 const openDoc=async(pg,id)=>{await pg.evaluate(i=>window.__hfT.open('approvals',i),id);await pg.waitForFunction(()=>document.querySelector('.sheet'),null,{timeout:20000});await wait(300)};
 await openDoc(p,'z2');const w0=await p.evaluate(()=>window.__wlog.length);
 let tap=await p.evaluate(async()=>{const b=document.querySelector('[data-decide="승인"]'),rj=document.querySelector('[data-decide="반려"]');if(!b)return {err:'버튼 없음'};const t0=b.textContent;b.click();const s1={dis:b.disabled,txt:b.textContent,busy:b.getAttribute('aria-busy'),rj:rj.disabled};
   await new Promise(r=>setTimeout(r,120));const b2=document.querySelector('[data-decide="승인"]');if(b2)b2.click();if(rj.isConnected)rj.click();await new Promise(r=>setTimeout(r,300));const b3=document.querySelector('[data-decide="승인"]');const s3=b3?{dis:b3.disabled,txt:b3.textContent}:null;if(b3)b3.click();return {t0,s1,s3}});
 ok("승인 누른 바로 그 순간 버튼 잠김",tap.s1&&tap.s1.dis===true&&tap.s1.rj===true,tap);ok("누른 버튼에 '처리 중…' · aria-busy",tap.s1&&tap.s1.txt==='처리 중…'&&tap.s1.busy==='true',tap);ok("저장 중(0.4초 뒤)에도 그대로 잠김",tap.s3&&tap.s3.dis===true&&tap.s3.txt==='처리 중…',tap);
 await p.waitForFunction(()=>!document.querySelector('[data-decide]')&&!document.querySelector('.sheet'),null,{timeout:20000});await wait(1500);
 let D=await dbGet(C),z2=D['approvals/z2'];let wl=await p.evaluate(n=>window.__wlog.slice(n).map(x=>x[0]),w0);
 ok("3번 연타(승인·승인·반려 섞어)해도 결재 저장 1번",wl.filter(x=>x==='approvals/z2').length===1,wl);ok("연타: 알림 1건 · 기록 2줄(대표 두 칸 한 번에)만 늘어남",wl.filter(x=>/^notify\//.test(x)).length===1&&z2.history.length===3,[wl,z2.history.length]);
 ok("대표 한 번에 두 칸: 상태 승인 · 칸 이름 최윤수·신혜현 · '대결' 글자 없음",z2.status==='승인'&&z2.history.slice(1).map(h=>h.name).join()==='최윤수,신혜현'&&!/대결/.test(JSON.stringify(z2)),z2.history.map(h=>h.name));

 // ───── ③ 저장 실패: 버튼 되돌림 · 다시 누르면 처리 ─────
 await openDoc(p,'z3');await p.evaluate(()=>{window.__MOCKFAIL={"approvals/":{code:"unavailable",message:"net"}};document.querySelector('[data-decide="승인"]').click()});
 await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/저장하지 못했어요/.test(t.textContent)),null,{timeout:20000});
 let f1=await p.evaluate(()=>{const b=document.querySelector('[data-decide="승인"]'),rj=document.querySelector('[data-decide="반려"]');return b?{dis:b.disabled,txt:b.textContent,busy:b.getAttribute('aria-busy'),rj:rj.disabled,toast:[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('|')}:null});
 ok("저장 실패: 창은 그대로 · 버튼 다시 누를 수 있음 · 글자 되돌림",f1&&f1.dis===false&&f1.rj===false&&!/처리 중/.test(f1.txt)&&f1.busy===null,f1);ok("저장 실패: 원인 안내 글",f1&&/저장하지 못했어요/.test(f1.toast)&&/다시/.test(f1.toast),f1);
 D=await dbGet(C);ok("저장 실패: 결재 문서 안 바뀜",D['approvals/z3'].status==='결재 진행'&&D['approvals/z3'].history.length===1,D['approvals/z3'].status);
 await p.evaluate(()=>{window.__MOCKFAIL=null;document.querySelector('[data-decide="승인"]').click()});await p.waitForFunction(()=>!document.querySelector('.sheet'),null,{timeout:20000});await wait(1200);
 D=await dbGet(C);ok("실패 뒤 다시 누르면 한 번 처리",D['approvals/z3'].status==='승인'&&D['approvals/z3'].history.length===3,D['approvals/z3'].history.length);

 // ───── ④ 폰에 남긴 목록: 내용 점검 ─────
 await wait(2500);let keys=await lsKeys(C);const raw=await C.__seed.evaluate(()=>localStorage.getItem('hf-apc-v1:u_boss')||'');let cj=null;try{cj=JSON.parse(raw)}catch(e){}
 ok("폰에 남긴 목록: 계정별 한 칸 (hf-apc-v1:u_boss)",keys.join()==='hf-apc-v1:u_boss'&&cj&&cj.uid==='u_boss',keys);
 ok("남긴 목록: 최대 40건 · 내가 결재할 것 먼저",cj&&cj.rows.length===40&&cj.rows[0].m===1&&(cj.rows.findIndex(r=>!r.m)<0||cj.rows.findIndex(r=>!r.m)===cj.rows.filter(r=>r.m).length),cj&&cj.rows.length);
 ok("남긴 목록: 사인 그림 없음",!/data:image|AAAAAAAA/.test(raw));ok("남긴 목록: 금액 없음",!/7770|5550000|9990000|amount/.test(raw));ok("남긴 목록: 본문·의견·첨부·지급 줄 없음",!/본문|비밀메모|첨부비밀|hqlines|history|급여메모/.test(raw));
 ok("남긴 목록: 급여·성과금 서류는 통째로 없음",cj&&!cj.rows.some(r=>r.id==='s1'||r.id==='s2')&&!/급여|성과금/.test(raw));
 {const lv=cj&&cj.rows.find(r=>r.id==='s3');ok("남긴 목록: 휴가 서류는 제목 대신 서류 종류만 (사유 없음)",!/병원|사유/.test(raw)&&(!lv||lv.t==='휴가신청서'),lv)}
 ok("남긴 목록: 칸 이름은 정해진 것만",cj&&cj.rows.every(r=>Object.keys(r).sort().join()==='al,ap,ca,cb,id,k,m,p,rv,s,sk,st,t,ua'),cj&&Object.keys(cj.rows[0]));
 await p.close();

 // ───── ⑤ 다시 열기: 남긴 목록 먼저 · 승인 버튼은 새 목록 뒤에만 ─────
 p=await open(C,'admin',{apDelay:5000,noWait:true});await p.waitForFunction(()=>document.querySelector('#view tr[data-open="approvals"][data-id]'),null,{timeout:30000});
 let r5=await p.evaluate(()=>({note:(document.getElementById('apPreNote')||{}).textContent||'',rows:document.querySelectorAll('#view tr[data-open="approvals"][data-id]').length,S:window.__hfT.S().approvals.length,full:window.__apFullAt||0,money:[...document.querySelectorAll('#view td.num')].map(x=>x.textContent).join(''),txt:document.getElementById('view').innerText}));
 ok("다시 열기: 새 목록이 오기 전에 남긴 목록이 먼저 보임",r5.rows>0&&r5.S===0&&!r5.full,r5.rows);ok("다시 열기: '이전에 본 목록 · 새로 받는 중' 표시",/이전에 본 목록/.test(r5.note)&&/받는 중/.test(r5.note),r5.note);ok("다시 열기: 남긴 목록 화면에 금액·급여·성과금 없음",!/\d원/.test(r5.money)&&!/급여|성과금/.test(r5.txt),r5.money.slice(0,60));
 const pid=await p.evaluate(()=>document.querySelector('#view tr[data-open="approvals"][data-id]').dataset.id);await p.evaluate(()=>document.querySelector('#view tr[data-open="approvals"][data-id]').click());
 await p.waitForFunction(()=>document.querySelector('.sheet'),null,{timeout:20000});await wait(400);
 let r6=await p.evaluate(()=>({dec:document.querySelectorAll('[data-decide]').length,S:window.__hfT.S().approvals.length,sheet:!!document.querySelector('.sheet'),save:!!document.getElementById('saveSheet')}));
 ok("남긴 목록만 있을 때: 줄을 누르면 그 한 건이 열리고 승인·반려 버튼은 없음 ("+pid+")",r6.sheet&&r6.dec===0&&r6.S===0,r6);
 await p.waitForFunction(()=>window.__hfT.S().approvals.length>0,null,{timeout:30000});await wait(600);
 let r7=await p.evaluate(()=>({dec:document.querySelectorAll('[data-decide]').length,note:!!document.getElementById('apPreNote')}));ok("새 목록이 오면: 열려 있던 서류에 승인·반려 버튼이 나옴 · 표시 사라짐",r7.dec>=2&&!r7.note,r7);
 await p.evaluate(()=>window.__hfT.closeSheet());await p.close();

 // ───── ⑥ 다른 계정으로 열면 남의 목록 안 보임 · 지움 ─────
 p=await open(C,'cja',{apDelay:3000,noWait:true});await p.waitForFunction(()=>window.__hfT&&window.__hfT.S().staff.length>0,null,{timeout:30000});await wait(300);
 let r8=await p.evaluate(()=>({note:(document.getElementById('apPreNote')||{}).textContent||'',keys:Object.keys(localStorage).filter(k=>k.indexOf('hf-apc')===0)}));
 ok("다른 계정(채진아)으로 열면 대표가 남긴 목록은 지워짐",!r8.keys.includes('hf-apc-v1:u_boss'),r8.keys);ok("다른 계정: '이전에 본 목록'으로 남의 목록이 보이지 않음",!/이전에 본 목록/.test(r8.note),r8.note);
 await listed(p);await wait(2000);keys=await lsKeys(C);ok("채진아 목록이 채진아 칸에만 남음",keys.join()==='hf-apc-v1:u_cja',keys);
 // 잠금(접근 막힘) → 지움
 await p.evaluate(()=>window.__hfT.as.lock("시험 잠금","시험"));keys=await lsKeys(C);ok("접근 막힘 화면(lockScreen)이 뜨면 남긴 목록 지움",keys.length===0,keys);await p.close();
 // 로그아웃 길을 누르면 지움
 p=await open(C,'admin');await listed(p);await wait(2000);keys=await lsKeys(C);const had=keys.length;await p.evaluate(()=>{const a=document.getElementById('whoOut');a.addEventListener('click',e=>e.preventDefault());a.click()});keys=await lsKeys(C);ok("로그아웃 길을 누르면 남긴 목록 지움",had===1&&keys.length===0,[had,keys]);await p.close();
 // 명단에 없는 계정: 잠금 화면 · 남긴 것 없음
 await C.__seed.evaluate(()=>localStorage.setItem('hf-apc-v1:u_out',JSON.stringify({v:1,uid:'u_out',at:Date.now(),rows:[{id:'a1',k:'x',t:'남의 것'}]})));
 p=await open(C,'out',{noWait:true});await p.waitForFunction(()=>/접근 권한 없음|보기/.test(document.body.innerText),null,{timeout:30000});
 let r9=await p.evaluate(()=>({txt:document.body.innerText.slice(0,200),rows:document.querySelectorAll('tr[data-open="approvals"]').length}));keys=await lsKeys(C);ok("로그인 화면: 연결 안 된 계정은 잠금 화면 · 지금 계정 표시",/지금 로그인한 계정/.test(r9.txt)&&r9.rows===0,r9.txt);ok("연결 안 된 계정: 남긴 목록 안 쓰고 지움",keys.length===0,keys);await p.close();await C.close();

 // ───── ⑦ 처음 여는 폰(남긴 목록 없음): 최근 20건 먼저 ─────
 const C2=await newCtx();p=await open(C2,'cja',{apDelay:5000,noWait:true});await p.waitForFunction(()=>document.querySelector('#view tr[data-open="approvals"][data-id]'),null,{timeout:30000});
 let r10=await p.evaluate(()=>({note:(document.getElementById('apPreNote')||{}).textContent||'',rows:document.querySelectorAll('#view tr[data-open="approvals"][data-id]').length,S:window.__hfT.S().approvals.length,dec:document.querySelectorAll('[data-decide]').length,st:[...document.querySelectorAll('#view tr[data-open="approvals"][data-id]')].map(x=>x.innerText)}));
 ok("처음 여는 폰: 전체 목록 전에 결재 중인 서류 20건 이하가 먼저 보임",r10.rows>0&&r10.rows<=20&&r10.S===0&&/결재 중인 서류 먼저/.test(r10.note)&&r10.st.every(s=>/결재 대기|결재 진행/.test(s)),r10);
 await listed(p);let r11=await p.evaluate(()=>({mine:document.querySelector('.chip[data-filter="__mine"]').getAttribute('aria-pressed'),n:document.querySelector('.chip[data-filter="__mine"]').textContent}));ok("채진아 폰: 전체 목록이 오면 '내가 결재할 것' 먼저",r11.mine==='true',r11);await p.close();await C2.close();

 // ───── ⑧ 고치기 전 판과 비교: 직원 3명 메뉴·보이는 결재 · 승인·검토·반려 결과 ─────
 if(!OLD){ok("고치기 전 판("+OLD_REV+")을 git 에서 읽음",false)}else{
  const view=async(who,old)=>{const c=await newCtx();const pg=await open(c,who,{old});await pg.waitForFunction(()=>window.__hfT.S().approvals.length>0&&document.querySelector('#nav a'),null,{timeout:60000});await wait(1500);
   await pg.evaluate(async()=>{const ch=document.querySelector('.chip[data-filter=""]');if(ch)ch.click();await new Promise(r=>setTimeout(r,200));for(let i=0;i<10&&document.querySelector('[data-apmore]');i++){document.querySelector('[data-apmore]').click();await new Promise(r=>setTimeout(r,60))}});
   const v=await pg.evaluate(()=>({nav:[...document.querySelectorAll('#nav a')].map(a=>a.getAttribute('href')).sort(),rows:[...document.querySelectorAll('#view tr[data-open="approvals"][data-id]')].map(x=>x.dataset.id).sort(),chips:[...document.querySelectorAll('#view .chip')].map(x=>x.textContent.trim())}));
   await pg.evaluate(()=>{location.hash='#home'});await wait(600);v.home=await pg.evaluate(()=>document.getElementById('view').innerText.replace(/\d{1,2}:\d{2}/g,'').slice(0,3000));await c.close();return v};
  for(const who of ['jjh','bom','cja']){const a=await view(who,true),n=await view(who,false);const nm=USERS[who].name;
   ok(nm+": 메뉴가 고치기 전과 같음 ("+n.nav.length+"개)",JSON.stringify(a.nav)===JSON.stringify(n.nav),[a.nav,n.nav]);ok(nm+": 성과금 메뉴 없음"+(who==='cja'?"":" · 재무·캐시플로우 메뉴 없음"),!n.nav.includes('#bonus')&&(who==='cja'||!n.nav.some(h=>/#cflow|#fdash|#fstate|#fcost|#recv|#pnl/.test(h))),n.nav);
   ok(nm+": 보이는 결재가 고치기 전과 같음 ("+n.rows.length+"건)",JSON.stringify(a.rows)===JSON.stringify(n.rows),[a.rows.length,n.rows.length]);ok(nm+": 고르기 칸 개수 표시가 고치기 전과 같음 (v0.99-75 에 더해진 '회수' 칸 빼고)",JSON.stringify(a.chips)===JSON.stringify(n.chips.filter(x=>!/^회수 \d+$/.test(x))),[a.chips,n.chips]);
   ok(nm+": 급여 서류(s1)는 "+(who==='cja'?"기안자라 보임":"안 보임")+" · 홈 화면 글 같음",(who==='cja')===n.rows.includes('s1')&&a.home===n.home,[n.rows.includes('s1')])}
  const act=async(who,id,what,old)=>{const c=await newCtx();const pg=await open(c,who,{old});await pg.waitForFunction(()=>window.__hfT.S().approvals.length>0,null,{timeout:60000});await wait(800);await openDoc(pg,id);
   const has=await pg.evaluate(w=>{const b=document.querySelector('[data-decide="'+w+'"]');if(!b)return false;const n=document.getElementById('decNote');if(n)n.value='시험 의견';b.click();return true},what);
   if(has){await pg.waitForFunction(()=>!document.querySelector('.sheet'),null,{timeout:20000});await wait(2500)}const D=await dbGet(c);const nt=Object.keys(D).filter(k=>k.startsWith('notify/')).map(k=>({to:D[k].to,kind:D[k].kind,name:D[k].name,work:D[k].work,apId:D[k].apId,by:D[k].by})).filter(x=>x.apId===id);await c.close();return {has,doc:norm(D['approvals/'+id]),nt}};
  for(const [who,id,what,label] of [['admin','z1','승인','대표 승인 한 번에 두 칸(최종 승인)'],['cja','z5','승인','채진아 검토 승인'],['admin','z4','반려','대표 반려'],['jjh','z5','승인','정진혁(실무 팀)은 승인 버튼 없음']]){const a=await act(who,id,what,true),n=await act(who,id,what,false);
   ok(label+": 결과 문서가 고치기 전과 같은 값 (상태 "+n.doc.status+" · 단계 "+n.doc.step+" · 기록 "+(n.doc.history||[]).length+"줄)",a.has===n.has&&JSON.stringify(a.doc)===JSON.stringify(n.doc),[a.doc.status,n.doc.status,a.has,n.has]);
   ok(label+": 알림 문서도 같음 ("+n.nt.length+"건)",JSON.stringify(a.nt)===JSON.stringify(n.nt),[a.nt,n.nt])}}

 // ───── ⑨ 캐시플로우·PC 화면 그대로 ─────
 const C3=await newCtx(false);p=await open(C3,'admin',{hash:'#cflow'});await wait(2500);let cf=await p.evaluate(()=>({h:(document.querySelector('#view h1')||{}).textContent||'',len:document.getElementById('view').innerText.length,font:[...document.querySelectorAll('link[rel=stylesheet]')].some(l=>/fonts\.googleapis/.test(l.href))}));
 ok("PC · 대표: 캐시플로우 화면이 뜸",/캐시플로우/.test(cf.h)&&cf.len>100,cf);ok("PC: 글꼴은 지금처럼 받음(그리기를 막지 않는 방식)",cf.font===true,cf);
 await p.evaluate(()=>{location.hash='#approvals'});await wait(800);let pc=await p.evaluate(()=>({rows:document.querySelectorAll('#view tr[data-open="approvals"][data-id]').length,more:!!document.querySelector('[data-apmore]'),mine:document.querySelector('.chip[data-filter="__mine"]').getAttribute('aria-pressed'),ls:Object.keys(localStorage).filter(k=>k.indexOf('hf-apc')===0).length}));
 ok("PC: 전자결재 목록은 지금처럼 전부 · 기본 '전체' · 폰용 목록 남기지 않음",pc.rows===69&&!pc.more&&pc.mine==='false'&&pc.ls===0,pc);
 // 직원 요청(채진아 2026-12-18): 기안품의서 '+ 한 줄' 메모가 종이(출력·PDF 원본)에도 나옴
 const paper=async(pg)=>{await openDoc(pg,'m1');await pg.waitForFunction(()=>{const f=document.getElementById('apInline');const d=f&&f.contentDocument;return d&&d.getElementById('pg')},null,{timeout:20000});await wait(500);return pg.evaluate(()=>{const d=document.getElementById('apInline').contentDocument;const tb=d.querySelector('table.ln');return {txt:tb?tb.innerText:'',cols:tb?tb.querySelectorAll('tr:first-child th').length:0,cell:tb?[...tb.querySelectorAll('tr')][1].children[1].innerText:''}})};
 let pm=await paper(p);ok("종이 양식 지급 줄: 항목 아래에 메모가 같이 나옴",/통신비/.test(pm.cell)&&/메모출력확인 12월분/.test(pm.cell),pm);ok("종이 양식: 칸 배치 그대로(4칸) · 항목 없는 줄은 메모 한 번만",pm.cols===4&&(pm.txt.match(/항목없는메모/g)||[]).length===1,pm);
 await p.evaluate(()=>window.__hfT.closeSheet());
 if(OLD){const po=await open(C3,'admin',{old:true});await wait(1500);const om=await paper(po);ok("(확인) 고치기 전 판은 같은 서류에서 메모가 종이에 없었음",!/메모출력확인/.test(om.txt),om.cell);await po.close()}
 await p.close();await C3.close();
 const C4=await newCtx();p=await open(C4,'admin');await wait(1500);let ph=await p.evaluate(()=>({font:[...document.querySelectorAll('link[rel=stylesheet]')].some(l=>/fonts\.googleapis/.test(l.href)),fn:typeof window.__hfFont}));ok("폰: 처음엔 글꼴 파일을 받지 않음 · 필요할 때 받는 길 있음",ph.font===false&&ph.fn==='function',ph);
 await p.evaluate(()=>{location.hash='#cflow'});await wait(1500);cf=await p.evaluate(()=>({h:(document.querySelector('#view h1')||{}).textContent||''}));ok("폰 · 대표: 캐시플로우 화면이 뜸",/캐시플로우/.test(cf.h),cf);await p.close();
 p=await open(C4,'jjh',{hash:'#cflow'});await wait(2000);cf=await p.evaluate(()=>({txt:document.getElementById('view').innerText.slice(0,300)}));ok("폰 · 정진혁: 캐시플로우 주소로 가도 잔액 숫자 안 보임",!/123,?456/.test(cf.txt),cf.txt.slice(0,80));await p.close();await C4.close();


 // ───── ⑩ 글꼴: 폰에서 글꼴 시트가 늦게 와도 증명서·명세서·인쇄는 글꼴을 받은 뒤에 만듦 (reviewer 반려 2026-12-18) ─────
 //  · 바깥 망에 기대지 않음: 글꼴 시트·글꼴 파일을 route 로 흉내 (@font-face 6개 = 굵기 3 x 글자 묶음 2, 아주 작은 시험 글꼴)
 const TINY=Buffer.from("AAEAAAALAIAAAwAwTUFUSAk/M4QAAAJoAAAA9k9TLzJqGm9MAAABOAAAAFZjbWFwAAwAlAAAAZgAAAA0Z2x5Zke7J4kAAAHUAAAAOGhlYWQs8OcyAAAAvAAAADZoaGVhDOcDqgAAAPQAAAAkaG10eApGAHYAAAGQAAAACGxvY2EAHAAAAAABzAAAAAZtYXhwAAUADAAAARgAAAAgbmFtZQLmCwoAAAIMAAAAPHBvc3T/2wBaAAACSAAAACAAAQAAAAJeuFQUwVVfDzz1AB8IAAAAAADg+tE5AAAAAOdKbG8AEAAABWgF1QAAAAgAAgAAAAAAAAABAAAHbf4dAAAFeQAQABEFaAABAAAAAAAAAAAAAAAAAAAAAgABAAAAAgALAAIAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEEDgGQAAUAAAUzBZkAAAEeBTMFmQAAA9cAZgISAAACCwYDAwgEAgIEAAAAAQAAAAAAAAAAAAAAAFBmRWQAQABBAEEGFP4UAZoHbQHjAAAAAQAAAAAAAATNAGYFeQAQAAAAAgAAAAMAAAAUAAMAAQAAABQABAAgAAAABAAEAAEAAABB//8AAABB////wAABAAAAAAAAAAAAHAAAAAIAEAAABWgF1QACAAoAAAEBIQEzASMDIQMjArz+7gIl/nvlAjnSiP1fiNUFDv0ZA676KwF//oEAAAACAB4AAwABBAkAAQAWAAAAAwABBAkAAgAIABYARABlAGoAYQBWAHUAIABTAGEAbgBzAEIAbwBvAGsAAwAAAAAAAP/YAFoAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAACgDgAOgAUAA8DAAH3QAAAAACggAABGAAAAXVAAAAAAAABGAAAAAAAAAAAAAAAAAAAARgAAAAAAAAAWgAAARgAAAAVQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDgAAAnYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFoAAAEOAAAAWgAAAFoAAAEOAAAAAAAAAAAAAAEOAAAAWgAAAFoAAAEOAAAAWgAAAFoAAABaAAABcgAAAFoAAABaAAACOAAA+48AAAA8AAAAAAAAAAAAKAAKAAoAAAAAAAEAAAAA","base64");
 const FCSS=[400,500,700].map(w=>[["U+AC00-D7A3","kr"],["U+0000-00FF,U+3000-303F","la"]].map(([u,n])=>`@font-face{font-family:'Noto Sans KR';font-style:normal;font-weight:${w};font-display:swap;src:url(https://fonts.gstatic.com/fake/${n}-${w}.ttf) format('truetype');unicode-range:${u}}`).join("\n")).join("\n");
 const fontCtx=async(phone,mode,delay)=>{const c=await newCtx(phone);c.__f={css:0,font:0};
  await c.route(/^https:\/\/fonts\.googleapis\.com\//,async r=>{c.__f.css++;if(mode==='fail')return r.abort();if(mode==='hang')return; /* 대답 없음 */ await wait(delay||0);r.fulfill({contentType:'text/css',body:FCSS})});
  await c.route(/^https:\/\/fonts\.gstatic\.com\//,async r=>{c.__f.font++;await wait(120);r.fulfill({contentType:'font/ttf',headers:{'access-control-allow-origin':'*'},body:TINY})});return c};
 const fstate=(pg,t)=>pg.evaluate(t=>{const fs=[...document.fonts].filter(f=>/Noto Sans KR/.test(f.family));return {declared:fs.length,loaded:fs.filter(f=>f.status==='loaded').length,c400:document.fonts.check("400 24px 'Noto Sans KR'",t),c500:document.fonts.check("500 24px 'Noto Sans KR'",t),c700:document.fonts.check("700 40px 'Noto Sans KR'",t),st:window.__hfFont.st,links:[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>/fonts\.googleapis/.test(l.href)).length}},t);
 const DOCTXT="홍길동 경기도 남양주시 진접읍 재직증명서 Home 2026";
 {const c=await fontCtx(true,'ok',1500);p=await open(c,'admin');await wait(800);
  let f0=await fstate(p,DOCTXT);ok("폰 · 글꼴(늦은 시트): 처음엔 시트 요청 없음 · 선언 0개 (이때 fonts.check 는 믿을 수 없음)",c.__f.css===0&&f0.declared===0&&f0.links===0,f0);
  let r=await p.evaluate(async t=>{const t0=performance.now();await window.__hfT.cvFonts(t);return Math.round(performance.now()-t0)},DOCTXT);let f1=await fstate(p,DOCTXT);
  ok("폰 · 글꼴(늦은 시트): cvFonts 가 시트가 올 때까지 기다림 ("+r+"ms)",r>=1300&&r<6000,r);
  ok("폰 · 글꼴(늦은 시트): cvFonts 직후 글꼴이 선언된 상태 · 400/500/700 모두 준비됨 · 그릴 글자(한글 묶음)까지",f1.declared===6&&f1.loaded===6&&f1.c400&&f1.c500&&f1.c700&&f1.st==='ok',f1);
  ok("폰 · 글꼴(늦은 시트): 시트 요청은 한 번 · 글꼴 파일 6개 받음",c.__f.css===1&&c.__f.font===6,c.__f);
  r=await p.evaluate(async t=>{const t0=performance.now();await window.__hfT.cvFonts(t);return Math.round(performance.now()-t0)},DOCTXT);ok("폰 · 글꼴: 두 번째부터는 기다리지 않음 ("+r+"ms) · 다시 받지 않음",r<300&&c.__f.css===1&&c.__f.font===6,[r,c.__f]);
  await p.close();await c.close()}
 {const c=await fontCtx(true,'ok',1200);p=await open(c,'admin');await wait(800); // 급여명세서를 실제로 만듦 (첫 캔버스 서류)
  let r=await p.evaluate(async()=>{const st=window.__hfT.S().staff.find(s=>s.name==='정진혁');const fills=[];const o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t){fills.push([String(t),this.font,document.fonts.check(this.font,String(t)),[...document.fonts].length]);return o.apply(this,arguments)};
   let end='';const t0=performance.now();try{await Promise.race([window.__hfT.payslip(st,{},'2026-12').then(()=>{end='끝'}),new Promise(r=>setTimeout(()=>r(end='시간 초과'),15000))])}catch(e){end='오류 '+String(e&&e.message||e).slice(0,80)}CanvasRenderingContext2D.prototype.fillText=o;
   return {end,ms:Math.round(performance.now()-t0),n:fills.length,bad:fills.filter(f=>!f[2]||!f[3]).slice(0,5),kr:fills.filter(f=>/[가-힣]/.test(f[0])).length}});
  ok("폰 · 급여명세서(늦은 시트): 끝까지 만들어짐 · 글자 "+r.n+"번 그림(한글 "+r.kr+")",/끝|오류/.test(r.end)&&r.n>10&&r.kr>5,r);
  ok("폰 · 급여명세서(늦은 시트): 그린 글자 전부가 글꼴이 선언·준비된 뒤에 그려짐",r.n>10&&r.bad.length===0,r.bad);await p.close();await c.close()}
 {const c=await fontCtx(true,'ok',1200);p=await open(c,'admin');await wait(800); // 인쇄: 글꼴을 받은 뒤 인쇄 창
  let r=await p.evaluate(async()=>{const log=[];window.print=()=>{const fs=[...document.fonts];log.push({at:Math.round(performance.now()-t0),declared:fs.length,ok:document.fonts.check("400 24px 'Noto Sans KR'","인쇄글자 확인 Print")&&document.fonts.check("700 24px 'Noto Sans KR'","인쇄글자 확인 Print"),root:!!document.getElementById('printRoot'),page:(document.getElementById('printPage')||{}).textContent||''});window.dispatchEvent(new Event('beforeprint'))};
   const t0=performance.now();const ret=window.__hfT.printHTML('<h1>인쇄글자 확인</h1><p>Print</p>','body{font-family:"Noto Sans KR"}','인쇄 시험',()=>log.push('fail'),'A4 landscape;margin:10mm');const sync=log.length;await new Promise(r=>setTimeout(r,3500));return {ret,sync,log}});
  ok("폰 · 인쇄(늦은 시트): 글꼴을 받은 뒤 인쇄 창을 띄움 (한 번)",r.ret===true&&r.sync===0&&r.log.length===1&&r.log[0].declared===6&&r.log[0].ok===true&&r.log[0].at>=1000&&r.log[0].at<3200,r);
  ok("폰 · 인쇄: 인쇄 흐름 그대로 (화면 안 printRoot · @page 인자 그대로)",r.log[0]&&r.log[0].root&&/size:A4 landscape;margin:10mm/.test(r.log[0].page),r.log[0]);
  let r2=await p.evaluate(()=>{let n=0;window.print=()=>{n++;window.dispatchEvent(new Event('beforeprint'))};const ret=window.__hfT.printHTML('<h1>인쇄글자 확인</h1><p>Print</p>','','인쇄 시험 2');return {ret,n}});ok("폰 · 인쇄: 글꼴이 준비된 뒤에는 누르자마자 인쇄 (기다림 없음)",r2.ret===true&&r2.n===1,r2);await p.close();await c.close()}
 {const c=await fontCtx(true,'fail');p=await open(c,'admin');await wait(800); // 시트를 못 받음(오프라인)
  let r=await p.evaluate(async()=>{const st=window.__hfT.S().staff.find(s=>s.name==='정진혁');const t0=performance.now();await window.__hfT.cvFonts('홍길동');const cv=Math.round(performance.now()-t0);let end='',n=0;const o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(){n++;return o.apply(this,arguments)};
   try{await Promise.race([window.__hfT.payslip(st,{},'2026-12').then(()=>{end='끝'}),new Promise(r=>setTimeout(()=>r(end='시간 초과'),15000))])}catch(e){end='오류 '+String(e&&e.message||e).slice(0,80)}CanvasRenderingContext2D.prototype.fillText=o;
   let pn=0;window.print=()=>{pn++;window.dispatchEvent(new Event('beforeprint'))};const ret=window.__hfT.printHTML('<p>인쇄</p>','','t');return {cv,end,n,ms:Math.round(performance.now()-t0),st:window.__hfFont.st,ret,pn,declared:[...document.fonts].length}});
  ok("폰 · 글꼴 시트 실패: 멈추지 않고 바로 진행 (cvFonts "+r.cv+"ms) · 서류가 기기 글꼴로 끝까지 만들어짐",r.cv<1500&&/끝|오류/.test(r.end)&&r.n>10&&r.st==='fail'&&r.declared===0,r);
  ok("폰 · 글꼴 시트 실패: 인쇄도 기다리지 않고 바로",r.ret===true&&r.pn===1,r);await p.close();await c.close()}
 {const c=await fontCtx(true,'hang');p=await open(c,'admin');await wait(800); // 시트가 대답이 없음 → 시간 제한
  let r=await p.evaluate(async()=>{const t0=performance.now();await window.__hfT.cvFonts('홍길동');const cv=Math.round(performance.now()-t0);let pn=0,pat=0;window.print=()=>{pn++;pat=Math.round(performance.now()-t1);window.dispatchEvent(new Event('beforeprint'))};const t1=performance.now();
   const h=window.__hfFont;const P2=new Promise(()=>{});window.__hfFont=Object.assign(()=>P2,{st:'wait'});const ret=window.__hfT.printHTML('<p>인쇄</p>','','t');await new Promise(r=>setTimeout(r,3200));window.__hfFont=h;return {cv,ret,pn,pat}});
  ok("폰 · 글꼴 시트 무응답: cvFonts 는 6초쯤에서 포기하고 진행 ("+r.cv+"ms)",r.cv>=5500&&r.cv<7500,r);ok("폰 · 글꼴 시트 무응답: 인쇄는 2.5초 뒤 그대로 진행 ("+r.pat+"ms)",r.ret===true&&r.pn===1&&r.pat>=2300&&r.pat<3100,r);await p.close();await c.close()}
 {const c=await fontCtx(false,'ok',300);p=await open(c,'admin');await wait(1500); // PC: 시작하면서 받음(그리기 안 막음) · 인쇄
  let f=await fstate(p,"가");ok("PC · 글꼴: 화면을 열면서 시트를 받음 (선언 6개) · head 를 막는 link 태그 없음",c.__f.css===1&&f.declared===6&&f.st==='ok'&&!/<link[^>]+rel="stylesheet"[^>]+fonts\.googleapis/.test(HTML),f);
  let r=await p.evaluate(async()=>{let n=0;window.print=()=>{n++;window.dispatchEvent(new Event('beforeprint'))};const ret=window.__hfT.printHTML('<p>뷁 드문글자</p>','','t');await new Promise(r=>setTimeout(r,1500));const a=n;const ret2=window.__hfT.printHTML('<p>뷁 드문글자</p>','','t');return {ret,a,ret2,sync2:n-a}});
  ok("PC · 인쇄: 처음 보는 글자는 받고 나서 · 그 뒤는 바로",r.ret===true&&r.a===1&&r.ret2===true&&r.sync2===1,r);await p.close();await c.close()}
 // 실제 구글 글꼴(받을 수 있는 망일 때만 한 번 · 못 받으면 건너뜀 — 통과/실패에 넣지 않음)
 if(process.env.HTTPS_PROXY&&!process.env.NO_REAL_FONT){let b2=null;try{b2=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY}});const c=await b2.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:UA,ignoreHTTPSErrors:true,timezoneId:'Asia/Seoul',locale:'ko-KR'});
   await c.route('http://hf.test/**',r=>{const u=r.request().url();if(u.includes('seed'))return r.fulfill({contentType:'text/html',body:'<html></html>'});if(/_blob|favicon/.test(u))return r.fulfill({status:404,body:''});r.fulfill({contentType:'text/html',body:HTML})});
   await c.route(/^https?:\/\/(?!hf\.test|fonts\.googleapis\.com|fonts\.gstatic\.com)/,r=>r.abort());
   const s=await c.newPage();await s.goto('http://hf.test/seed');await s.evaluate(([d,r,dev])=>{localStorage.setItem('mockdb',JSON.stringify(d));localStorage.setItem('mockrules',JSON.stringify(r));localStorage.setItem('hf-dev-id',dev)},[seed(),RULES,DEV]);
   const pg=await open(c,'admin');await wait(800);const ms=await pg.evaluate(async t=>{const t0=performance.now();await window.__hfT.cvFonts(t);return Math.round(performance.now()-t0)},DOCTXT);const f=await fstate(pg,DOCTXT);
   if(f.declared>0)ok("폰 · 실제 구글 글꼴: cvFonts 직후 선언 "+f.declared+"개 · 그릴 글자 400/500/700 준비됨 ("+ms+"ms)",f.c400&&f.c500&&f.c700&&f.loaded>0,f);else console.log("건너뜀 실제 구글 글꼴을 받을 수 없는 망 ("+ms+"ms · "+f.st+")");
  }catch(e){console.log("건너뜀 실제 구글 글꼴 시험: "+String(e.message||e).slice(0,120))}finally{if(b2)await b2.close().catch(()=>{})}}

 ok("막힌 대화상자(alert·confirm·prompt) 없음",dialogs.length===0,dialogs);ok("화면 오류 없음",errs.length===0,errs.slice(0,5));
 console.log("\n합계 "+R.length+"건 · 통과 "+(R.length-FAIL)+" · 실패 "+FAIL);await b.close();process.exit(FAIL?1:0)})().catch(e=>{console.error(e);process.exit(1)});
