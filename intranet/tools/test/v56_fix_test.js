// v0.99-56 확인 묶음 시험: node intranet/tools/test/v56_fix_test.js [index.html]
// a 급여 결재는 요약 줄(프로젝트 기록·현황판 알림)에 제목·금액 없이 '급여 결재'로만 · 직원 기록에는 줄째로 없음
// b 전체 일정: 가린 프로젝트(직원 화면의 가린 목록 줄)의 현장명·공정명·담당자가 표·담당자 목록에 안 나옴
// c 타임라인 받아쓰기: 프로젝트 창을 닫을 때·퇴근 일지를 열 때 멈춤
// d 프로젝트 손익: 27.95% 는 화면에 28% 로 보여도 기준(28%) 밑 빨강
// e 현황판 집계: 지운 표시(__deleted) 줄은 세지 않음 · 저장된 집계 숫자가 0건이 아님
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../index.html'),'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const FAKEDICT=`(()=>{const H={p:[],f:[],s:[]};let st='idle';const set=(s,reason)=>{st=s;H.s.forEach(h=>h(reason?{state:s,reason}:{state:s}))};
window.__dict={mode:'ok',starts:0,stops:0,gesture:[],tail:'',lang:'',state:()=>st,say:(t,partial)=>{if(st!=='listening')return false;if(partial)H.p.forEach(h=>h({text:t}));else{H.p.forEach(h=>h({text:''}));H.f.forEach(h=>h({text:t}))}return true}};
window.__MOCKDICT={onPartial:h=>{H.p.push(h);return()=>{}},onFinal:h=>{H.f.push(h);return()=>{}},onState:h=>{H.s.push(h);return()=>{}},active:()=>st!=='idle',
 start:o=>{const D=window.__dict;D.starts++;D.lang=(o&&o.language)||'';const g=!!(navigator.userActivation&&navigator.userActivation.isActive);D.gesture.push(g);if(!g)return Promise.reject({code:'no_gesture',message:'x'});
  if(st==='listening')return Promise.resolve();set('starting');return new Promise((res,rej)=>setTimeout(()=>{if(D.mode==='deny'){set('idle','not_granted');rej({code:'not_granted',message:'x'})}else{set('listening');res()}},80))},
 stop:()=>{const D=window.__dict;D.stops++;if(st==='idle')return Promise.resolve();set('finishing');return new Promise(res=>setTimeout(()=>{if(D.tail){const t=D.tail;D.tail='';H.f.forEach(h=>h({text:t}))}set('idle','stopped');res()},60))}}})();`;
const T0="2026-11-01T00:00:00Z",OLD="2026-11-20T00:00:00Z",T=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const SEED={"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",email:"jjh@test"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",email:"bom@test"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",email:"cja@test"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "customers/c1":{code:"C-2611-901",name:"홍길동",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1],stage:"1-상담영업",updatedAt:T0},"cpriv/c1":{tel:"010-0000-0000",addr:"시험시 시험구",updatedAt:T0},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"10000000",cat:"주거",inq:"2026-11-01",sched:[{proc:"타일",start:"2026-11-01",end:"2027-01-30"}],updatedAt:T0},
 "projects/pd":{no:"P-2611-909",title:"지운 표시 현장",custName:"김지움",stage:"시공",mgr:"정진혁",contractAmt:"5000000",cat:"주거",inq:"2026-11-01",__deleted:true,updatedAt:T0},
 "ppriv/p1":{pc:{lines:[{name:"타일",est:7205000}],post:[]}},
 "approvals/a1":{kind:"기안품의서 (본사)",pno:"본사",title:"11월 급여 지급 비밀제목",hqlines:[{item:"급여",amt:"3210000"}],lines:[{pno:"P-2611-901",amount:"3210000"}],amount:"3210000",status:"결재 대기",approver:"최윤수",aline:[{name:"최윤수",role:"결재"},{name:"신혜현",role:"최종 결재"}],step:0,createdBy:"u_cja",createdAt:OLD,history:[{at:OLD,act:"기안"}],updatedAt:OLD},
 "approvals/a2":{kind:"지출결의서",pno:"P-2611-901",title:"타일 자재 구입",amount:"500000",status:"결재 대기",reviewer:"채진아",approver:"최윤수",aline:[{name:"채진아",role:"검토"},{name:"최윤수",role:"결재"},{name:"신혜현",role:"최종 결재"}],step:1,createdBy:"u_jjh",createdAt:OLD,history:[{at:OLD,act:"기안"}],updatedAt:OLD},
 // 정진혁 직원 사본 · 가린 목록 (대표 화면이 열리기 전 상태): p9 는 내 담당이 아니라 가린 줄
 "mine/u_jjh/projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"10000000",cat:"주거",inq:"2026-11-01",sched:[{proc:"타일",start:"2026-11-01",end:"2027-01-30"}],__by:"admin",__at:T0,updatedAt:T0},
 "mine/u_jjh/idx/projects":{rows:[{id:"p9",no:"P-2611-999",stage:"시공",mgr:"이봄이",title:"숨김○○",custName:"김○○",__masked:1}],at:T0}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false}};
let pass=0,fail=0;const ok=(t,c,x)=>{c?pass++:fail++;console.log((c?'통과':'실패')+' · '+t+(c||x===undefined?'':' → '+x))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const errs=[];const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자 '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__SUBPOLL=1500;`+FAKEDICT+MOCK);await p.goto('http://hf.test/');return p};
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const go=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await wait(ms||1500)};const view=p=>p.evaluate(()=>(document.getElementById('view')||{}).innerText||'');
 // ── 직원(정진혁) 먼저: 대표 화면이 열리기 전 (가린 줄이 남아 있는 상태)
 {const J=await open('jjh');await wait(7000);
  /* 가린 줄을 직원 화면 자료에 직접 넣음 (가린 목록이 내려온 상태 흉내 · 공정 이름까지 들어 있는 최악의 경우) */const pushHid=()=>J.evaluate(()=>{window.__hfT.S().projects.push({id:'p9',no:'P-2611-999',stage:'시공',mgr:'이봄이',title:'숨김○○',custName:'김○○',__masked:1,sched:[{proc:'비밀공정',start:'2026-11-01',end:'2027-01-30'}]});location.hash='#home';location.hash='#allsched'});await go(J,'#allsched',1500);await pushHid();await wait(150);const t=await view(J);const h=await J.evaluate(()=>(document.getElementById('view')||{}).innerHTML||'');
  ok('b 정진혁 전체 일정: 가린 현장 이름·고객·번호·담당(이봄이) 안 나옴',!/숨김|P-2611-999|이봄이|비밀공정/.test(h),(h.match(/숨김|P-2611-999|이봄이|비밀공정/g)||[]).join(','));
  ok('b 정진혁 전체 일정: 내 현장은 그대로 · 가린 곳 수만 안내',/시험 현장/.test(t)&&/가린 진행 중 현장 1곳/.test(t),t.slice(0,200).replace(/\n/g,' '));
  await J.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1500);const tl=await J.evaluate(()=>(document.getElementById('tlDyn')||{}).innerText||'');
  ok('a 정진혁 프로젝트 기록: 급여 결재 줄 없음 (제목·금액·급여 글자 모두)',!/급여|비밀제목|3,210,000/.test(tl),tl.slice(0,200));
  ok('a 정진혁 프로젝트 기록이 그려짐',/프로젝트 기록/.test(await J.evaluate(()=>(document.querySelector('.sheet')||document.body).innerText)));await J.close()}
 // ── 대표
 const A=await open('admin');await wait(12000);
 await A.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1800);
 {const tl=await A.evaluate(()=>(document.getElementById('tlDyn')||{}).innerText||'');
  ok('a 대표 프로젝트 기록: 급여 결재는 "급여 결재"로만 (제목·금액 없음)',/급여 결재/.test(tl)&&!/비밀제목|3,210,000|3,21/.test(tl),tl.slice(0,300).replace(/\n/g,' '));
  ok('a 대표 프로젝트 기록: 일반 결재는 제목·금액 그대로',/타일 자재 구입/.test(tl)&&/500,000/.test(tl),tl.slice(0,300).replace(/\n/g,' '))}
 // c 받아쓰기: 말하기 → 창 닫기 → 멈춤
 {const m=A.locator('[data-tlmic]');ok('c 대표 프로젝트 창: 말하기 버튼 보임',await m.count()===1&&await m.isVisible());
  await m.click();await wait(400);ok('c 말하기 누르면 듣는 중',await A.evaluate(()=>window.__dict.state())==='listening',await A.evaluate(()=>window.__dict.state()));
  await A.evaluate(()=>{window.__hfT.closeSheet()});await wait(500);
  ok('c 프로젝트 창을 닫으면 받아쓰기 멈춤',await A.evaluate(()=>window.__dict.state())==='idle'&&await A.evaluate(()=>window.__dict.stops)>=1,JSON.stringify(await A.evaluate(()=>({s:window.__dict.state(),n:window.__dict.stops}))));
  await A.evaluate(()=>{window.__hfT.open('projects','p1')});await wait(1500);await A.locator('[data-tlmic]').click();await wait(400);
  ok('c (다시) 듣는 중',await A.evaluate(()=>window.__dict.state())==='listening');
  await A.evaluate(()=>window.__hfT.as.redraw());await wait(400);ok('c 같은 창을 다시 그리면 계속 들음',await A.evaluate(()=>window.__dict.state())==='listening');
  await A.evaluate(()=>{try{window.__hfT.as.vlOpen()}catch(e){}});await wait(600);
  ok('c 퇴근 일지를 열면 타임라인 받아쓰기 멈춤',await A.evaluate(()=>window.__dict.state())==='idle',await A.evaluate(()=>window.__dict.state()));
  await A.evaluate(()=>window.__dict.say('늦게 온 글'));await wait(200);
  ok('c 멈춘 뒤 늦게 온 글이 퇴근 일지 칸에 안 들어감',!/늦게 온 글/.test(await A.evaluate(()=>{const t=document.getElementById('vlText');return t?t.value:''})));
  await A.keyboard.press('Escape').catch(()=>{});await A.evaluate(()=>{window.__hfT.closeSheet()});await wait(300)}
 // d 손익
 await A.reload();await wait(10000);await go(A,'#pnl',2000);
 {const r=await A.evaluate(()=>{const tr=document.querySelector('tr[data-v11pj="p1"]');return tr?{bad:tr.classList.contains('rw-bad'),t:tr.innerText}:null});
  ok('d 27.95%: 화면 28% · 기준 밑 빨강',!!r&&r.bad&&/28%/.test(r.t),JSON.stringify(r));
  ok('d 기준 미달 1건',/기준 미달\s*1건/.test(await view(A)))}
 // a·e 현황판
 await go(A,'#boss',6000);
 {const t=await view(A),h=await A.evaluate(()=>document.body.innerHTML);
  ok('a 현황판 알림: 급여 결재는 "급여 결재"로만 · 제목·금액 없음 (화면 전체)',/급여 결재/.test(t)&&!/비밀제목/.test(h),(h.match(/.{30}비밀제목.{10}/)||[''])[0]);
  ok('a 현황판 알림: 일반 결재 제목은 그대로',/타일 자재 구입/.test(t));
  const d=await D(),k=Object.keys(d).filter(x=>x.startsWith('acct/_dash/snap/'));const s=k.length?d[k[k.length-1]]:null;
  ok('e 현황판 집계 저장됨 · 진행 중 현장 수가 0이 아님',!!s&&s.data&&s.data.parts.주거.n===1,JSON.stringify(s&&s.data&&s.data.parts.주거.n));
  ok('e 지운 표시 줄은 세지 않음 (진행 중 1곳 · 지운 현장 이름 없음)',!!s&&!JSON.stringify(s).includes('지운 표시 현장'),'');
  ok('a 현황판 집계에 급여 결재 제목·금액 없음',!!s&&!/비밀제목|3210000/.test(JSON.stringify(s)))}
 ok('원본 결재·프로젝트 그대로 (지운 줄 없음)',await D().then(d=>d['approvals/a1'].title==="11월 급여 지급 비밀제목"&&d['projects/pd']&&d['projects/p1'].contractAmt==="10000000"));
 ok('화면 오류·대화상자 0',!errs.length,errs.slice(0,3).join(' | '));
 console.log('\n결과: 통과 '+pass+' / 실패 '+fail);await b.close();process.exit(fail?1:0)})();
