// 결재 지급 줄 공정 고르기 목록 시험 (직원 요청 채진아 2026-12-10, v0.99-60): node intranet/tools/test/ap_proc_test.js [index.html]
// 가짜 공용 저장소(mock.js)에서만 돌림 — 지급 줄 '공정' 칸에 '도어 하드웨어'·'실리콘' 고르기 목록 · 저장된 값이 종이 양식에 글자로 나옴
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["access","owner","owner"],["access/{self}","interact","interact"],["members","owner","owner"],["members/{self}","interact","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T1="2026-12-10T01:00:00Z";
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},
 "members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},"members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",stage:"시공",mgr:"정진혁",cat:"주거",files:[],updatedAt:T1,__at:T1},
 "approvals/a1":{kind:"기안품의서 (현장)",title:"도어 하드웨어 실리콘 지급",status:"결재 대기",step:0,pno:"P-2611-901",amount:150000,createdBy:"u_cja",createdAt:T1,updatedAt:T1,approver:"신혜현",reviewer:"",aline:[{role:"결재",name:"최윤수"},{role:"최종결재",name:"신혜현"}],history:[],
  lines:[{pno:"P-2611-901",proc:"도어 하드웨어",costCat:"자재비",use:"공사",method:"계좌이체",vendor:"시험철물",amount:100000},{pno:"P-2611-901",proc:"실리콘",costCat:"자재비",use:"공사",method:"계좌이체",vendor:"시험실리콘",amount:50000}]}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));let fail=0;const ok=(n,v,x)=>{if(!v)fail++;console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x)))};
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 async function open(who){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자 '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK);await p.goto('http://hf.test/');await wait(7000);return p}
 const info=p=>p.evaluate(()=>{const dl=document.getElementById('dl_lines_proc');const ins=[...document.querySelectorAll('#rows_lines input[data-c="proc"]')];const fr=document.getElementById('apInline');
   return {dl:dl?[...dl.options].map(o=>o.value):null,list:ins.map(i=>i.getAttribute('list')),vals:ins.map(i=>i.value),paper:fr?(fr.__apHtml||fr.srcdoc||''):'',hq:!!document.getElementById('dl_hqlines_item')}});
 for(const who of ["cja","admin"]){const p=await open(who);
  await p.evaluate(()=>{window.__hfT.closeSheet();window.__hfT.open('approvals','a1')});await wait(1500);
  let r=await info(p);
  ok(who+': 지급 줄 공정 고르기 목록에 도어 하드웨어·실리콘 (기존 공정 그대로 앞에)',r.dl&&r.dl.includes("도어 하드웨어")&&r.dl.includes("실리콘")&&r.dl[0]==="철거"&&r.dl.indexOf("청소")<r.dl.indexOf("도어 하드웨어"),r.dl);
  ok(who+': 공정 칸이 목록에 연결되고 저장된 값 그대로',r.list.length===2&&r.list.every(x=>x==="dl_lines_proc")&&r.vals[0]==="도어 하드웨어"&&r.vals[1]==="실리콘",r);
  ok(who+': 본사 지급 항목 등 다른 줄에는 목록 안 붙음',!r.hq);
  ok(who+': 종이 양식에 도어 하드웨어·실리콘 글자로',/도어 하드웨어/.test(r.paper)&&/실리콘/.test(r.paper),r.paper.length);
  const btn=await p.$('[data-addrow="lines"]');if(btn){await btn.click();await wait(300);r=await info(p);ok(who+': 새 줄에도 목록 연결 · 목록 한 번만',r.list.length===3&&r.list[2]==="dl_lines_proc"&&(await p.evaluate(()=>document.querySelectorAll('#dl_lines_proc').length))===1,r.list)}
  await p.close()}
 ok('오류·대화상자 없음',!errs.length,errs);
 await b.close();console.log(fail?"실패 "+fail:"모두 통과");process.exit(fail?1:0)})();
