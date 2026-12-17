// 공용 캘린더 출력 시험 (v0.99-61 · 직원요청 이봄이 femxo2jp0pkggf): node intranet/tools/test/cal_print_test.js [index.html]
// (v0.99-63 · 직원요청 이봄이 femxpw0c1jsy89) 가로/세로 고르기: 기본 가로(오늘 포함) · 세로 = A4 portrait · 이 기기에 기억 · 인쇄 창이 막혀 새 창 길로 가도 @page 방향 그대로
// 출력 버튼 있음 · 월간/주간/오늘 출력 = 제목(공용 캘린더 YYYY년 M월) + 화면과 같은 일정 · 숨긴 공정(gjOff) 없음 · 주말 연차 없음 · 직원 고르기 반영 · 저장 0 · 휴대폰 머리줄 넘침 없음
const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-01T00:00:00Z";
const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);const ym=today.slice(0,7);
// 이번 달 첫 토요일 (주말 연차는 화면에 안 보임 → 출력에도 없어야 함)
const sat=(()=>{for(let d=1;d<=7;d++){const s=ym+'-'+String(d).padStart(2,'0');if(new Date(s+'T00:00:00Z').getUTCDay()===6)return s}})();
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "cal/gjoff1":{kind:"공정표",title:"숨긴공정시험",start:today,end:today,name:"최윤수",gjPid:"p9",gjSite:"숨김현장",gjOff:true,createdAt:T0,updatedAt:T0},
 "cal/v1":{kind:"외근·현장",title:"보이는일정시험",start:today,end:today,name:"최윤수",site:"시험현장",createdAt:T0,updatedAt:T0},
 "cal/v2":{kind:"오늘 계획",title:"봄이계획시험",start:today,end:today,name:"이봄이",createdAt:T0,updatedAt:T0},
 "cal/wk1":{kind:"연차",title:"",start:sat,end:sat,name:"정진혁",createdAt:T0,updatedAt:T0},
 "fin/x":{secret:"원가비밀값"},"ppriv/p1":{estCost:98765432}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,x===undefined?"":String(x).replace(/\s+/g," ").slice(0,300))};
const PR=`window.__printed=[];window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'));setTimeout(()=>window.dispatchEvent(new Event('afterprint')),10)};window.open=function(){window.__opened=(window.__opened||0)+1;return null};`;
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [vn,vopt] of [['PC',{viewport:{width:1280,height:900}}],['Pixel 7',Object.assign({},devices['Pixel 7'])]]){const tag=vn+' ';
  const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},vopt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const D=async()=>await seed.evaluate(()=>localStorage.getItem('mockdb'));const D0=await D();
  const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));let dlg=0;p.on('dialog',d=>{dlg++;errs.push(vn+' '+who+': 막히는 창 '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};`+MOCK+PR);await p.goto('http://hf.test/');await wait(7000);return p};
  const A=await open('admin');await wait(3000);
  for(const [who,nm] of [['admin','최윤수'],['bom','이봄이'],['jjh','정진혁'],['cja','채진아']]){const t=tag+nm+': ';const P=who==='admin'?A:await open(who);
   await P.evaluate(()=>{location.hash='#calendar'});await wait(1500);
   await P.locator('[data-calview="month"]').first().click();await wait(500);
   const btn=await P.locator('#view [data-calprint]').count();ok(t+'출력 버튼 있음',btn===1,btn);
   if(vn!=='PC'){const ov=await P.evaluate(()=>{const h=document.querySelector('#view .head');const bt=document.querySelector('#view [data-calprint]').getBoundingClientRect();return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,r:bt.right,w:window.innerWidth}});ok(t+'휴대폰: 가로 넘침 없음 · 버튼이 화면 안',ov.sw<=ov.cw+1&&ov.r<=ov.w,JSON.stringify(ov))}
   await P.locator('#view [data-calprint]').click();await wait(700);
   const pm=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');const pg=await P.evaluate(()=>(document.getElementById('printPage')||{}).textContent||'');
   const title='공용 캘린더 '+today.slice(0,4)+'년 '+Number(today.slice(5,7))+'월';
   ok(t+'월간 출력: 제목·회사 바닥글·맑은 고딕·A4 가로',pm.includes(title)&&pm.includes('ⓒ HOME FURNISHING CO. all rights reserved.')&&/Malgun Gothic/.test(pm)&&/A4 landscape/.test(pg),title);
   ok(t+'월간 출력: 보이는 일정 2건 들어감',pm.includes('보이는일정시험')&&pm.includes('시험현장')&&pm.includes('봄이계획시험'));
   ok(t+'월간 출력: 숨긴 공정(gjOff)·주말 연차 없음',!pm.includes('숨긴공정시험')&&!pm.includes('숨김현장')&&!pm.includes('정진혁 연차'));
   ok(t+'출력에 돈·비밀 값 없음',!pm.includes('원가비밀값')&&!pm.includes('98765432')&&!/원가|마진|성과금/.test(pm));
   const scr=await P.evaluate(()=>[...document.querySelectorAll('#view [data-calopen]')].map(e=>e.dataset.calopen.split('|')[1]));
   ok(t+'화면에 보이는 일정 = 출력 일정 (같은 목록)',scr.includes('v1')&&scr.includes('v2')&&!scr.includes('gjoff1')&&!scr.includes('wk1'),scr.join(','));
   // 직원 고르기 반영 + 주간 + 오늘
   await P.selectOption('#calWho','이봄이');await wait(500);await P.locator('#view [data-calprint]').click();await wait(500);
   const pw=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');ok(t+'직원 고르기(이봄이) 반영: 이봄이 일정만',pw.includes('봄이계획시험')&&!pw.includes('보이는일정시험')&&pw.includes('직원: 이봄이'));
   await P.selectOption('#calWho','');await wait(400);
   await P.locator('[data-calview="week"]').first().click();await wait(500);await P.locator('#view [data-calprint]').click();await wait(500);
   const pk=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');ok(t+'주간 출력: 주간 제목·일정',pk.includes('(주간)')&&pk.includes('보이는일정시험')&&!pk.includes('숨긴공정시험'));
   await P.locator('[data-calview="today"]').first().click();await wait(500);await P.locator('#view [data-calprint]').click();await wait(500);
   const pt=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');const pg2=await P.evaluate(()=>(document.getElementById('printPage')||{}).textContent||'');
   ok(t+'오늘 출력: 날짜 제목·일정·기본 A4 가로',pt.includes('공용 캘린더 '+today)&&pt.includes('보이는일정시험')&&pt.includes('봄이계획시험')&&!pt.includes('숨긴공정시험')&&/size:A4 landscape/.test(pg2),pg2.slice(0,40));
   // 세로 고르기: 오늘·주간·월간 모두 A4 portrait · 월간/주간 세로 맞춤 CSS
   ok(t+'방향 고르기 칸 있음(기본 가로)',await P.locator('#calOri').count()===1&&await P.inputValue('#calOri')==='land');
   await P.selectOption('#calOri','port');await wait(300);
   const pp={};for(const v of ['today','week','month']){await P.locator(`[data-calview="${v}"]`).first().click();await wait(400);await P.locator('#view [data-calprint]').click();await wait(400);
    pp[v]={h:await P.evaluate(()=>window.__printed.slice(-1)[0]||''),g:await P.evaluate(()=>(document.getElementById('printPage')||{}).textContent||'')}}
   ok(t+'세로: 오늘·주간·월간 모두 A4 세로',['today','week','month'].every(v=>/size:A4 portrait/.test(pp[v].g)&&!/landscape/.test(pp[v].g)),Object.values(pp).map(x=>x.g.slice(0,32)).join(' | '));
   ok(t+'세로: 주간은 요일별 줄(wkp)·월간은 작은 글자',pp.week.h.includes('class="grid wkp"')&&pp.week.h.includes('보이는일정시험')&&/td\{font-size:7pt/.test(pp.month.h)&&pp.month.h.includes('보이는일정시험'));
   if(who==='admin'){await P.reload();await wait(7000);await P.evaluate(()=>{location.hash='#calendar'});await wait(1500);
    ok(t+'고른 방향(세로) 이 기기에 기억',await P.inputValue('#calOri')==='port')}
   await P.selectOption('#calOri','land');await wait(300);
   // 새 창 길 (화면 안 인쇄가 막혔을 때): @page 방향이 고른 대로
   await P.evaluate(()=>{window.__fbDoc=[];window.print=function(){};window.open=function(){window.__opened=(window.__opened||0)+1;let buf='';return {focus(){},document:{open(){},write(x){buf+=x},close(){window.__fbDoc.push(buf)}}}}});
   await P.locator('#view [data-calprint]').click();await wait(400);await P.selectOption('#calOri','port');await wait(200);await P.locator('#view [data-calprint]').click();await wait(400);
   const fb=await P.evaluate(()=>window.__fbDoc.slice(-2));
   ok(t+'새 창 길: 가로 → @page A4 landscape, 세로 → A4 portrait',fb.length===2&&/@page\{size:A4 landscape;margin:8mm\}/.test(fb[0])&&/@page\{size:A4 portrait;margin:10mm\}/.test(fb[1])&&!/size:A4;margin:12mm/.test(fb[0]),fb.map(x=>(x.match(/@page\{[^}]*\}/)||[''])[0]).join(' | '));
   await P.evaluate(()=>{window.__opened=0;window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'));setTimeout(()=>window.dispatchEvent(new Event('afterprint')),10)}});
   await P.selectOption('#calOri','land');await wait(200);
   await P.locator('[data-calview="month"]').first().click();await wait(300);
   const st=await P.evaluate(()=>({o:window.__opened||0,root:!!document.getElementById('printRoot')}));await wait(500);
   ok(t+'새 창 안 씀(window.open 0)',st.o===0,JSON.stringify(st));
   const den=await P.evaluate(()=>window.__mockDenied.filter(x=>!/^(activity|access|knock)/.test(x)));if(who!=='admin')ok(t+'권한 밖 쓰기 0',!den.length,den.join(','));
   if(who!=='admin')await P.close()}
  const d1=JSON.parse(await D()),d0=JSON.parse(D0);ok(tag+'출력 시험 동안 cal 문서 바뀐 것 0',Object.keys(d0).filter(k=>/^cal\//.test(k)).every(k=>JSON.stringify(d0[k])===JSON.stringify(d1[k]))&&Object.keys(d1).filter(k=>/^cal\//.test(k)).length===Object.keys(d0).filter(k=>/^cal\//.test(k)).length);
  await ctx.close()}
 ok('코드: 출력은 printHTML(화면 안 인쇄)·목록은 calAll 하나',/function calPrintDoc\(\)\{[^\n]*const L=calAll\(\)/.test(HTML)&&/function calPrint\(\)\{const d=calPrintDoc\(\);printHTML\(/.test(HTML));
 ok('코드: page 인자 없으면 두 길 모두 예전대로 A4;margin:12mm',/pg\.textContent="@page\{size:"\+\(page\|\|"A4;margin:12mm"\)/.test(HTML)&&/<style>@page\{size:\$\{page\|\|"A4;margin:12mm"\}\}\$\{String\(css\|\|""\)\}/.test(HTML));
 ok('화면 오류 0',!errs.length,errs.slice(0,3).join(' | '));
 await b.close();const f=R.filter(x=>x[0]==="실패").length;console.log(`\n합계 ${R.length} · 통과 ${R.length-f} · 실패 ${f}`);process.exit(f?1:0)})();
