// 공용 캘린더 요일 순서 일~토 시험 (v0.99-69 · 직원요청 이봄이 femy6qixweahq8): node intranet/tools/test/cal_dow_test.js [index.html]
// 이봄이·정진혁·채진아·대표 × PC·폰 390x844: 월간 머리글 일월화수목금토 · 첫 칸이 일요일 · 날짜 칸이 제 요일 줄 · 일정이 제 날짜 칸 · 주간은 일요일부터 · 출력(월간·주간, 가로·세로)도 같은 순서 · 저장 자료 그대로
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=eval(fs.readFileSync(__dirname+'/cal_meeting_test.js','utf8').split('\n').find(l=>l.startsWith('const RULES=')).replace(/^const RULES=/,'').replace(/;\s*$/,'')); // 접근 규칙은 cal_meeting_test 와 같은 것
const T0="2026-11-01T00:00:00Z";const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);const ym=today.slice(0,7);
const dow=s=>new Date(s+'T00:00:00Z').getUTCDay();const add=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const firstOf=w=>{for(let d=8;d<=14;d++){const s=ym+'-'+String(d).padStart(2,'0');if(dow(s)===w)return s}}; // 이번 달 둘째 일요일
const SUN=firstOf(0),MON=add(SUN,1),SAT=add(SUN,6); // 같은 주(일~토)의 일·월·토
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "cal/e_sun":{kind:"외근·현장",title:"일요일시험",start:SUN,end:SUN,name:"최윤수",createdAt:T0,updatedAt:T0},
 "cal/e_mon":{kind:"미팅",title:"월요일시험",start:MON,end:MON,name:"이봄이",createdAt:T0,updatedAt:T0},
 "cal/e_sat":{kind:"기타",title:"토요일시험",start:SAT,end:SAT,name:"정진혁",createdAt:T0,updatedAt:T0},
 "cal/e_span":{kind:"휴가",title:"",start:add(SUN,-1),end:SUN,name:"채진아",createdAt:T0,updatedAt:T0}, // 토~일: 주 경계를 넘는 일정
 "fin/x":{secret:"원가비밀값"},"ppriv/p1":{estCost:98765432}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?"통과":"실패",n,x===undefined?"":String(x).replace(/\s+/g," ").slice(0,300))};
const PR=`window.__printed=[];window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'));setTimeout(()=>window.dispatchEvent(new Event('afterprint')),10)};window.open=function(){window.__opened=(window.__opened||0)+1;return null};`;
const WD='일월화수목금토';
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [vn,vopt] of [['PC',{viewport:{width:1280,height:900}}],['폰390',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},vopt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const calDocs=async()=>{const d=JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));return JSON.stringify(Object.keys(d).filter(k=>/^cal\//.test(k)).sort().map(k=>[k,d[k]]))};
  const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));p.on('dialog',d=>{errs.push(vn+' '+who+': 막히는 창 '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};`+MOCK+PR);await p.goto('http://hf.test/');await wait(7000);return p};
  const A=await open('admin');await wait(3000);const C0=await calDocs();
  const month=P=>P.evaluate(()=>({hd:[...document.querySelectorAll('#view .calgrid .calhd')].map(x=>x.textContent).join(''),cells:[...document.querySelectorAll('#view .calgrid .calcell')].map(c=>({d:c.querySelector('[data-calday]').dataset.calday,x:Math.round(c.getBoundingClientRect().left),t:c.innerText,out:c.classList.contains('calout'),td:c.classList.contains('caltoday')})),hx:[...document.querySelectorAll('#view .calgrid .calhd')].map(x=>Math.round(x.getBoundingClientRect().left)),h2:(document.querySelector('#view h2')||{}).textContent||''}));
  const week=P=>P.evaluate(()=>[...document.querySelectorAll('#view .calweek .calwd')].map(s=>({h:s.querySelector('h3').innerText.trim(),d:s.querySelector('[data-calday]').dataset.calday,t:s.innerText,td:s.classList.contains('caltoday')})));
  const print=async P=>{await P.evaluate(()=>{window.__printed=[]});await P.locator('#view [data-calprint]').first().click();await wait(900);return P.evaluate(()=>{const t=document.createElement('div');t.innerHTML=window.__printed[window.__printed.length-1]||'';return {th:[...t.querySelectorAll('table.grid thead th')].map(x=>[x.textContent.trim(),x.classList.contains('we')]),rowTh:[...t.querySelectorAll('table.grid.wkp tbody th')].map(x=>[x.textContent.replace(/\s+/g,''),x.classList.contains('we')]),rows:[...t.querySelectorAll('table.grid tbody tr')].map(r=>[...r.children].map(c=>c.textContent.replace(/\s+/g,' ').trim())),h1:(t.querySelector('h1')||{}).textContent||''}})};
  for(const [who,nm] of [['bom','이봄이'],['jjh','정진혁'],['cja','채진아'],['admin','최윤수']]){const t=vn+' '+nm+': ';const P=who==='admin'?A:await open(who);
   await P.evaluate(()=>{location.hash='#calendar'});await wait(1500);await P.locator('[data-calview="month"]').first().click();await wait(500);
   for(const mv of [0,1,-1,-1]){ // 이번 달 → 다음 달 → 이번 달 → 지난 달
    if(mv){await P.locator(`#view [data-calmove="${mv}"]`).first().click();await wait(400)}
    const M=await month(P);const lab=t+'월간 '+M.h2+' ';const c=M.cells;
    ok(lab+'머리글 일월화수목금토',M.hd===WD,M.hd);
    ok(lab+'42칸 · 첫 칸은 일요일 · 날짜가 하루씩 이어짐',c.length===42&&dow(c[0].d)===0&&c.every((x,i)=>x.d===add(c[0].d,i)),c[0]&&c[0].d);
    ok(lab+'날짜 칸이 제 요일 머리글 바로 아래 줄',c.every((x,i)=>dow(x.d)===i%7&&Math.abs(x.x-M.hx[i%7])<=2));
    const m1=c.find(x=>!x.out&&x.d.slice(8)==='01');ok(lab+'그 달 1일이 첫 줄에 있음 · 달 밖 칸만 흐림',!!m1&&c.indexOf(m1)<7&&c.every(x=>x.out===(x.d.slice(0,7)!==m1.d.slice(0,7))));
    if(c.some(x=>x.d===SUN&&!x.out)){const g=d=>(c.find(x=>x.d===d)||{t:''}).t;
     ok(lab+'일정이 제 날짜 칸에 (일·월·토)',/일요일시험/.test(g(SUN))&&/월요일시험/.test(g(MON))&&/토요일시험/.test(g(SAT))&&!/일요일시험/.test(g(MON))&&!/월요일시험/.test(g(SUN)));
     ok(lab+'토~일 일정이 토요일(앞 줄 끝)·일요일(다음 줄 처음) 두 칸에',/채진아 휴가/.test(g(add(SUN,-1)))&&/채진아 휴가/.test(g(SUN))&&c.findIndex(x=>x.d===SUN)%7===0&&c.findIndex(x=>x.d===add(SUN,-1))%7===6);
     ok(lab+'오늘 칸 표시는 오늘 날짜 하나',c.filter(x=>x.td).length===(c.some(x=>x.d===today)?1:0)&&c.filter(x=>x.td).every(x=>x.d===today))}
    if(mv===0){const p=await print(P);ok(lab+'출력 머리글 일~토 · 주말 색은 일·토',p.th.map(x=>x[0]).join('')===WD&&p.th.map(x=>x[1]?1:0).join('')==='1000001',JSON.stringify(p.th));
     const sunRow=p.rows.find(r=>r.some(x=>/일요일시험/.test(x)))||[];ok(lab+'출력: 줄마다 7칸 · 첫 줄 첫 칸 = 화면 첫 칸 날짜 · 일요일 일정은 첫 칸, 월요일 둘째 칸, 토요일 끝 칸',p.rows.every(r=>r.length===7)&&parseInt(p.rows[0][0])===+c[0].d.slice(8)&&/일요일시험/.test(sunRow[0]||'')&&/토요일시험/.test(sunRow[6]||'')&&/월요일시험/.test(sunRow[1]||''),JSON.stringify(sunRow).slice(0,200))}}
   await P.locator('#view [data-calmove="0"]').first().click();await wait(300);
   // 주간
   await P.locator('[data-calview="week"]').first().click();await wait(500);let W=await week(P);const s0=add(today,-dow(today));
   ok(t+'주간: 7일 · 일요일부터 토요일까지 · 오늘이 든 주',W.length===7&&W.map(x=>x.h[0]).join('')===WD&&W[0].d===s0&&W.every((x,i)=>x.d===add(s0,i)&&dow(x.d)===i)&&W.filter(x=>x.td).length===1&&W.find(x=>x.td).d===today,W.map(x=>x.h).join(' | '));
   for(const or of ['land','port']){await P.selectOption('#calOri',or);await wait(200);const p=await print(P);
    if(or==='land')ok(t+'주간 출력(가로): 머리글 일~토 날짜 · 주말 색은 일·토',p.th.length===7&&p.th.every((x,i)=>x[0]===WD[i]+' '+add(s0,i).slice(5))&&p.th.map(x=>x[1]?1:0).join('')==='1000001',JSON.stringify(p.th));
    else ok(t+'주간 출력(세로): 줄 순서 일~토 · 주말 색은 일·토',p.rowTh.length===7&&p.rowTh.every((x,i)=>x[0]===WD[i]+add(s0,i).slice(5))&&p.rowTh.map(x=>x[1]?1:0).join('')==='1000001',JSON.stringify(p.rowTh));
    ok(t+'주간 출력('+or+') 제목 = 일요일 ~ 토요일',p.h1.includes(s0+' ~ '+add(s0,6).slice(5)),p.h1)}
   await P.selectOption('#calOri','land');
   const n=Math.round((Date.parse(s0)-Date.parse(SUN))/6048e5);for(let i=0;i<Math.abs(n);i++){await P.locator(`#view [data-calmove="${n>0?-1:1}"]`).first().click();await wait(250)}
   W=await week(P);ok(t+'주간 이동은 7일씩 · 일요일 일정은 첫 칸, 월요일 둘째 칸, 토요일 끝 칸 · 토~일 휴가는 이 주에선 일요일만',W[0].d===SUN&&/일요일시험/.test(W[0].t)&&/채진아 휴가/.test(W[0].t)&&/월요일시험/.test(W[1].t)&&/토요일시험/.test(W[6].t)&&!/채진아 휴가/.test(W[6].t),W.map(x=>x.d.slice(5)).join(','));
   await P.locator('#view [data-calmove="0"]').first().click();await wait(250);
   await P.locator('[data-calview="month"]').first().click();await wait(400);await P.locator(`#view .calcell [data-calday="${SUN}"]`).first().click();await wait(500);
   ok(t+'월간에서 일요일 날짜를 누르면 그 날 보기',(await P.evaluate(()=>document.querySelector('#view').innerText)).includes(SUN));
   await P.locator('[data-calview="month"]').first().click();await wait(300);await P.locator('#view [data-calmove="0"]').first().click();await wait(300);
   if(vn!=='PC'){const ov=await P.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));ok(t+'폰: 월간 가로 넘침 없음',ov.sw<=ov.cw+1,JSON.stringify(ov))}
   const txt=await P.evaluate(()=>document.body.innerText);if(who!=='admin')ok(t+'직원 화면에 원가·성과금 글자 없음',!/원가비밀값|98765432|성과금/.test(txt));
   await P.evaluate(()=>{location.hash='#home'});await wait(900);ok(t+'홈으로 가도 화면 오류 없음',errs.length===0,errs.join(' | '));
   if(who!=='admin')await P.close()}
  ok(vn+' 저장 자료(cal) 한 글자도 안 바뀜',await calDocs()===C0);await ctx.close()}
 ok('화면 오류·막히는 창 0',!errs.length,errs.slice(0,3).join(' | '));
 await b.close();const f=R.filter(x=>!x).length;console.log(`\n결과: 통과 ${R.length-f} / 실패 ${f}`);process.exit(f?1:0)})().catch(e=>{console.error(e);process.exit(1)});
