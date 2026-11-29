// 직원 사본에 성과금 실적 구분(perf) 안 내려보내기 시험 (v0.99-56, 대표 결정 2026-11-29)
// node intranet/tools/test/perf_copy_test.js [index.html]
// 확인: 직원 사본(mine/{계정}/projects · idx)·공용 칸(work)에 perf 없음 / 이미 내려간 옛 사본도 perf 만 빠짐 / 대표 원본·성과금 화면 그대로 / 직원 저장 뒤 원본 perf 그대로
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../index.html'),'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-01T00:00:00Z";
const P=(o)=>Object.assign({custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"33000000",cat:"주거",inq:"2026-11-01",work:"욕실",memo:"대표 메모",updatedAt:T0},o);
const SEED={"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",email:"jjh@test"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",email:"bom@test"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",email:"cja@test"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":P({no:"P-2611-901",title:"시험 현장 1",perf:"순수 인테리어"}),"projects/p2":P({no:"P-2611-902",title:"시험 현장 2",perf:"제외: 특강·교육",mgr:"이봄이",pays:[{step:"계약금",amt:"10000000",got:"10000000",paid:"2027-03-10"}]}),
 "projects/p3":P({no:"P-2611-903",title:"시험 현장 3",perf:"제외: 조합 영업·납품",cat:"조합영업",pays:[{step:"계약금",amt:"10000000",got:"10000000",paid:"2027-03-10"}]}),"projects/p4":P({no:"P-2611-904",title:"시험 현장 4",mgr:"이봄이"}),
 // 예전 판이 내려보낸 직원 사본 (perf 가 들어 있음) — 원본과 같은 시각이라 그냥 두면 계속 남는 경우
 "mine/u_jjh/projects/p1":P({no:"P-2611-901",title:"시험 현장 1",perf:"순수 인테리어",__by:"admin",__at:T0}),
 "mine/u_cja/projects/p3":P({no:"P-2611-903",title:"시험 현장 3",perf:"제외: 조합 영업·납품",cat:"조합영업",__by:"admin",__at:T0}),
 "mine/u_bom/idx/projects":{rows:[{id:"p1",no:"P-2611-901",perf:"순수 인테리어",__masked:1}],at:T0},
 "customers/c1":{code:"C-2611-901",name:"홍길동",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1],stage:"1-상담영업",updatedAt:T0},"cpriv/c1":{tel:"010-1234-5678",addr:"서울시 시험구 1",updatedAt:T0}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
let pass=0,fail=0;const ok=(t,c,x)=>{c?pass++:fail++;console.log((c?'통과':'실패')+' · '+t+(c||x===undefined?'':' → '+x))};
const hasPerf=v=>JSON.stringify(v).includes('"perf"')||/조합 영업|특강·교육|순수 인테리어/.test(JSON.stringify(v));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const errs=[];const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__SUBPOLL=1500;`+MOCK);await p.goto('http://hf.test/');return p};
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const put=(docs)=>seed.evaluate(docs=>{const d=JSON.parse(localStorage.getItem('mockdb'));Object.keys(docs).forEach(k=>{d[k]=docs[k]});localStorage.setItem('mockdb',JSON.stringify(d));new BroadcastChannel('mockdb').postMessage(1)},docs);
 const A=await open('admin');await wait(12000);let d=await D();
 const mineK=Object.keys(d).filter(k=>k.startsWith('mine/'));
 ok('준비: 대표 화면이 직원 사본을 만듦 (정진혁·이봄이·채진아 프로젝트)',['u_jjh','u_bom','u_cja'].every(u=>mineK.some(k=>k.startsWith('mine/'+u+'/projects/'))),mineK.join(','));
 ok('직원 사본(mine/*/projects/*)에 성과금 실적 구분 없음',mineK.filter(k=>/\/projects\//.test(k)).every(k=>d[k].perf===undefined),mineK.filter(k=>d[k].perf!==undefined).join(','));
 ok('직원 가린 목록(mine/*/idx/projects)에 성과금 실적 구분 없음',mineK.filter(k=>k.endsWith('/idx/projects')).every(k=>!hasPerf(d[k])),mineK.filter(k=>k.endsWith('/idx/projects')&&hasPerf(d[k])).join(','));
 ok('직원 사본 어디에도 성과금 글자(순수 인테리어·제외: …) 없음',mineK.every(k=>!hasPerf(d[k])),mineK.filter(k=>hasPerf(d[k])).join(','));
 ok('이미 내려간 옛 사본은 perf 만 빠지고 나머지 그대로 (정진혁 p1)',d['mine/u_jjh/projects/p1']&&d['mine/u_jjh/projects/p1'].perf===undefined&&d['mine/u_jjh/projects/p1'].title==="시험 현장 1"&&d['mine/u_jjh/projects/p1'].memo==="대표 메모",JSON.stringify(d['mine/u_jjh/projects/p1']));
 ok('이미 내려간 옛 사본 (채진아 p3) perf 빠짐',d['mine/u_cja/projects/p3']&&d['mine/u_cja/projects/p3'].perf===undefined&&d['mine/u_cja/projects/p3'].no==="P-2611-903",JSON.stringify(d['mine/u_cja/projects/p3']));
 ok('공용 칸(work/all/projects)에 성과금 실적 구분 없음',Object.keys(d).filter(k=>k.startsWith('work/all/')).length>0&&Object.keys(d).filter(k=>k.startsWith('work/')).every(k=>!hasPerf(d[k])));
 ok('대표 원본 perf 그대로',d['projects/p1'].perf==="순수 인테리어"&&d['projects/p2'].perf==="제외: 특강·교육"&&d['projects/p3'].perf==="제외: 조합 영업·납품"&&d['projects/p4'].perf===undefined);
 const bossPerf=await A.evaluate(()=>window.__hfT.S().projects.map(p=>[p.id,p.perf||""]).sort().join('|'));
 ok('대표 화면 자료의 성과금 실적 구분 원본 그대로',bossPerf==="p1,순수 인테리어|p2,제외: 특강·교육|p3,제외: 조합 영업·납품|p4,",bossPerf);
 await A.evaluate(()=>{location.hash='#bonus'});await wait(2500);const bt=await A.evaluate(()=>document.body.innerText);
 ok('대표 성과금 화면: 실적 구분으로 빠진 현장 2곳 그대로 (원본 perf 를 읽음)',/빠진 현장 2/.test(bt),bt.slice(-900).replace(/\n/g,' '));
 // 직원 화면 3명: 화면 자료에 perf 없음
 for(const w of ['jjh','bom','cja']){const p=await open(w);await wait(7000);const r=await p.evaluate(()=>{const S=window.__hfT.S();return {n:S.projects.length,perf:S.projects.filter(x=>x.perf!==undefined).map(x=>x.id),txt:/조합 영업·납품|특강·교육/.test(document.body.innerText)}});
  ok(w+' 화면: 프로젝트 자료에 성과금 실적 구분 없음 · 화면 글자에도 없음',r.n>0&&!r.perf.length&&!r.txt,JSON.stringify(r));await p.close()}
 // 직원 저장 뒤에도 원본 perf 그대로
 {d=await D();const r=Object.assign({},d['mine/u_jjh/projects/p1'],{work:"욕실+주방",__by:'u_jjh',__at:new Date().toISOString(),__base:d['projects/p1'].__at||d['projects/p1'].updatedAt});delete r.perf;await put({'mine/u_jjh/projects/p1':r,'work/all/projects/p1':Object.assign({},r)});await wait(10000);d=await D();
  ok('정진혁 저장 반영 · 원본 성과금 실적 구분 그대로',d['projects/p1'].work==="욕실+주방"&&d['projects/p1'].perf==="순수 인테리어",JSON.stringify([d['projects/p1'].work,d['projects/p1'].perf]));
  ok('정진혁 저장 뒤 직원 사본에 perf 다시 안 생김',Object.keys(d).filter(k=>k.startsWith('mine/')||k.startsWith('work/')).every(k=>!hasPerf(d[k])))}
 ok('원본 줄 수 그대로 (지워진 줄 없음)',['p1','p2','p3','p4'].every(i=>d['projects/'+i])&&d['cpriv/c1'].tel==="010-1234-5678");
 ok('화면 오류 0',!errs.length,errs.slice(0,3).join(' | '));
 console.log('\n결과: 통과 '+pass+' / 실패 '+fail);await b.close();process.exit(fail?1:0)})();
