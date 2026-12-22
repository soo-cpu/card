// 업무 보고 입력 시험 (2026-12-22, v0.99-67 · 직원 요청 femxx1js93qlg0): node intranet/tools/test/report_input_test.js [index.html]
// '이번 주 목표 / 오늘 실제 완료' 칸에 안내·예시가 있는지, 글자를 쳐도 조용히 사라지지 않는지, 입력 중 다른 사람 저장이 와도 값·커서가 그대로인지
// 가짜 공용 저장소(mock.js)만 씀 — 실제 운영 데이터에는 아무것도 만들지 않음
const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');const OUT=process.env.OUT||'/tmp';
// 접근 규칙·시험 자료는 자동 저장 시험과 같은 것을 씀 (한 곳만 고치면 되게)
const AS=fs.readFileSync(__dirname+'/autosave_test.js','utf8').split('\n');const pick=n=>{const i=AS.findIndex(l=>l.startsWith('const '+n+'='));let j=i,s='';do{s+=AS[j]+'\n';j++}while(!/;\s*$/.test(AS[j-1]));return new Function(s+';return '+n)()};
const RULES=pick('RULES'),SEED=pick('SEED');
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n,x||""]);console.log(v?"통과":"실패",n,v?"":(x||""))};
// 저장 왕복 300ms 흉내: 쓰기(set/update/add)가 300ms 뒤에 끝남
const LAG=`(()=>{const u=window.claude.use;window.claude.use=async n=>{const d=await u(n);if(n!=="db"||d.__lag)return d;d.__lag=1;const c0=d.collection.bind(d);d.collection=p=>{const c=c0(p);const d0=c.doc.bind(c);c.doc=i=>{const x=d0(i);["set","update"].forEach(k=>{if(x[k]){const f=x[k].bind(x);x[k]=(...a)=>new Promise(r=>setTimeout(r,300)).then(()=>f(...a))}});return x};return c};return d}})();`;
const GK=['fillGoal','scanGoal','fillDone','scanDone'];
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[];
 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['폰',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},opt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
  const open=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));p.on('dialog',d=>{dialogs.push(vn+' '+who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK+LAG);await p.goto('http://hf.test/');await wait(ms||7000);return p};
  const fld=(p,k)=>p.locator('#sheetForm [data-k="'+k+'"]').first();
  const val=(p,k)=>p.evaluate(k=>{const e=document.querySelector('#sheetForm [data-k="'+k+'"]');return e?e.value:null},k);
  const act=p=>p.evaluate(()=>{const a=document.activeElement;return a&&a.dataset?(a.dataset.k||a.dataset.c||a.id||a.tagName):''});
  const slow=async(p,k,txt)=>{const f=fld(p,k);await f.scrollIntoViewIfNeeded();await f.click();await f.pressSequentially(txt,{delay:140})};
  const A0=await open('admin',11000); // 대표 화면이 먼저 떠 있어야 직원 사본이 만들어짐
  for(const who of ['bom','jjh']){const U=USERS[who],tag=vn+' '+U.name+': ';const P=await open(who);
   await P.evaluate(()=>{location.hash='#reports'});await wait(900);await P.locator('[data-new="reports"]').first().click();await wait(900);
   ok(tag+'업무 보고 쓰기 창이 열림',await P.evaluate(()=>{const s=window.__hfT.sheet();return !!s&&s.col==='reports'}));
   await P.evaluate(()=>{const f=document.getElementById('sheetForm');f.__mark=1});
   // ── 1. 안내·예시: 네 칸마다 무엇을 쓰는지 한 줄 + 예시
   const info=await P.evaluate(GK=>GK.map(k=>{const e=document.querySelector('#sheetForm [data-k="'+k+'"]');if(!e)return null;const f=e.closest('.f');return {k,type:e.type,im:e.getAttribute('inputmode')||'',ph:e.getAttribute('placeholder')||'',lab:(f.querySelector('label')||{}).innerText||'',hint:[...f.querySelectorAll('.hint')].map(x=>x.innerText).join(' ')}}),GK);
   ok(tag+'목표·완료 네 칸이 다 있음',info.every(Boolean),JSON.stringify(info));
   for(const x of info.filter(Boolean)){ok(tag+x.k+' 칸에 예시(placeholder)가 있음',/예: ?\d/.test(x.ph),x.ph);ok(tag+x.k+' 칸에 무엇을 쓰는지 안내 한 줄',x.hint.replace(/\s/g,'').length>=15&&/숫자/.test(x.hint),x.hint)}
   const guide=await P.evaluate(()=>{const e=document.getElementById('rpGoalGuide');return e?e.innerText.replace(/\s+/g,' '):''});
   ok(tag+'네 칸 위에 묶음 설명 (빈칸 채우기·스캔이 무엇인지)',/빈칸/.test(guide)&&/스캔/.test(guide)&&/숫자/.test(guide)&&guide.length>=40,guide);
   ok(tag+'안내에 돈·대표 전용 정보 없음',!/채움률|원가|마진|성과금|급여|\d{1,3}(,\d{3})+원/.test(guide+info.map(x=>x&&x.hint+x.ph+x.lab).join(' ')),guide);
   await P.screenshot({path:OUT+'/rpin_'+(vn==='PC'?'pc':'m')+'_'+who+'_form.png',fullPage:false});
   // ── 2. 글 칸에 한글을 천천히 — 그 사이 대표 화면이 다른 자료를 저장(구독이 와도 값·커서 그대로)
   const bg=(async()=>{for(let i=0;i<6;i++){await A0.evaluate(i=>window.__hfT.put('projects','p1',Object.assign({},window.__hfT.S().projects.find(x=>x.id==='p1'),{id:undefined,work:'욕실 '+i,updatedAt:new Date().toISOString()})).catch(()=>{}),i);await wait(350)}})();
   const T1='오늘 현장 실측 2건, 견적 발송 1건';await slow(P,'issue',T1);await bg;await wait(500);
   ok(tag+'특이사항 칸: 한글을 천천히 쳐도 글자 그대로 (다른 사람 저장이 오는 중)',(await val(P,'issue'))===T1,String(await val(P,'issue')));
   ok(tag+'치는 동안 커서가 그 칸에 그대로',(await act(P))==='issue',await act(P));
   ok(tag+'치는 동안 입력 창이 다시 그려지지 않음',await P.evaluate(()=>document.getElementById('sheetForm').__mark===1));
   const T2='내일 자재 발주 확인';await slow(P,'tomorrow',T2);ok(tag+'내일 할 일 칸: 글자 그대로',(await val(P,'tomorrow'))===T2,String(await val(P,'tomorrow')));
   // ── 3. 목표·완료 칸: 숫자는 그대로, 글자를 쳐도 조용히 사라지지 않고 이유를 알려 줌
   await slow(P,'fillGoal','10');ok(tag+'이번 주 빈칸 목표: 숫자 10 입력',(await val(P,'fillGoal'))==='10',String(await val(P,'fillGoal')));
   await slow(P,'fillDone','3건');await wait(200);
   ok(tag+'오늘 완료 칸: "3건"처럼 써도 숫자 3 은 남음',(await val(P,'fillDone'))==='3',String(await val(P,'fillDone')));
   await slow(P,'scanGoal','견적서 정리');await wait(250);
   const w1=await P.evaluate(()=>{const e=document.querySelector('#sheetForm [data-k="scanGoal"]');const f=e.closest('.f');const w=f.querySelector('.rpnumwarn');return {v:e.value,warn:w&&getComputedStyle(w).display!=='none'?w.innerText:'',focus:document.activeElement===e}});
   ok(tag+'숫자 칸에 글을 치면: 칸 아래에 "숫자만" 안내가 보임 (조용히 안 먹히지 않음)',/숫자만/.test(w1.warn)&&w1.focus,JSON.stringify(w1));
   ok(tag+'안내가 글은 어디에 쓰는지도 알려 줌',/내일 할 일|특이사항/.test(w1.warn),w1.warn);
   await slow(P,'scanGoal','5');await wait(200);
   const w2=await P.evaluate(()=>{const e=document.querySelector('#sheetForm [data-k="scanGoal"]');const w=e.closest('.f').querySelector('.rpnumwarn');return {v:e.value,warn:w&&getComputedStyle(w).display!=='none'}});
   ok(tag+'숫자를 치면 안내가 사라지고 값이 들어감',w2.v==='5'&&!w2.warn,JSON.stringify(w2));
   // 한글 자판(조합 입력)으로 숫자 칸에 글을 칠 때: 조합 중에는 글자를 건드리지 않고 안내, 조합이 끝나면 숫자만 남김 · 글 칸은 조합이 끊기지 않음
   {const cdp=await ctx.newCDPSession(P);const ime=async(k,steps,fin)=>{const f=fld(P,k);await f.scrollIntoViewIfNeeded();await f.click();for(const t of steps){await cdp.send('Input.imeSetComposition',{text:t,selectionStart:t.length,selectionEnd:t.length});await wait(120)}const mid=await P.evaluate(k=>{const e=document.querySelector('#sheetForm [data-k="'+k+'"]');const w=e.closest('.f').querySelector('.rpnumwarn');return {v:e.value,warn:!!w&&getComputedStyle(w).display!=='none'}},k);await cdp.send('Input.insertText',{text:fin});await wait(200);return mid};
    await fld(P,'scanDone').fill('');const m1=await ime('scanDone',['ㄷ','두','둑'],'두건');const a1=await P.evaluate(()=>{const e=document.querySelector('#sheetForm [data-k="scanDone"]');const w=e.closest('.f').querySelector('.rpnumwarn');return {v:e.value,warn:getComputedStyle(w).display!=='none',focus:document.activeElement===e}});
    ok(tag+'한글 조합 입력(숫자 칸): 조합 중 글자를 지우지 않고 안내만 → 끝나면 비우고 안내 유지·커서 그대로',m1.warn&&a1.v===''&&a1.warn&&a1.focus,JSON.stringify([m1,a1]));
    const v0=await val(P,'tomorrow');await fld(P,'tomorrow').press('End');const m2=await ime('tomorrow',['ㅎ','하','한'],'한글');ok(tag+'한글 조합 입력(글 칸): 조합이 끊기지 않고 그대로 들어감',m2.v===v0+'한'&&(await val(P,'tomorrow'))===v0+'한글',JSON.stringify(m2)+' / '+await val(P,'tomorrow'));
    await fld(P,'tomorrow').fill(T2);await cdp.detach().catch(()=>{})}
   await slow(P,'scanDone','2');
   // ── 4. 줄 칸(현장·상담·디자인 줄)도 천천히 쳐서 그대로
   const rowIn=P.locator('#sheetForm .rows input[data-c="text"]').first();if(await rowIn.count()){await rowIn.scrollIntoViewIfNeeded();await rowIn.click();await rowIn.pressSequentially('도면 수정 진행',{delay:140});ok(tag+'줄 칸: 한글 그대로',(await rowIn.inputValue())==='도면 수정 진행',await rowIn.inputValue())}
   // ── 5. 자동 저장(임시본)에 숫자 칸도 들어감 → 가로 넘침 없음 → 저장하면 필드 이름·값 그대로
   await wait(3000);const dr=await P.evaluate(u=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hf_draft_'+u+'_reports_new')&&!/__x$/.test(k));return k?localStorage.getItem(k):''},U.id);
   ok(tag+'자동 저장 임시본에 글·숫자 칸이 들어 있음',dr.includes(T1)&&/자동 저장됨 \d\d:\d\d/.test(await P.evaluate(()=>{const e=document.getElementById('drStat');return e?e.innerText:''})),dr.slice(0,200));
   ok(tag+'가로 넘침 없음',await P.evaluate(()=>{const s=document.querySelector('#veil .sheet');return document.documentElement.scrollWidth<=window.innerWidth+2&&!!s&&s.scrollWidth<=s.clientWidth+2}));
   await P.screenshot({path:OUT+'/rpin_'+(vn==='PC'?'pc':'m')+'_'+who+'_typed.png'});
   const d0=await D();await P.locator('#saveSheet').click();await P.waitForFunction(()=>!window.__hfT.sheet(),null,{timeout:15000}).catch(()=>{});await wait(1500);const d1=await D();
   const mk=Object.keys(d1).filter(k=>k.startsWith('mine/'+U.id+'/reports/')&&!d0[k]);const made=mk.map(k=>d1[k]);const r=made[0]||{};
   ok(tag+'저장됨: 필드 이름·값 그대로 (숫자 칸은 예전처럼 숫자로: fillGoal 10 · fillDone 3 · scanGoal 5 · scanDone 2 · 글 칸)',made.length===1&&r.fillGoal===10&&r.fillDone===3&&r.scanGoal===5&&r.scanDone===2&&r.issue===T1&&r.tomorrow===T2&&r.who===U.name,JSON.stringify(r).slice(0,400));
   // ── 6. 다시 열어 고치기: 옛 값이 그대로 보이고, 치는 중 대표 화면이 다른 자료를 저장해도 치던 글이 남음
   const rid=mk[0]?mk[0].split('/').pop():'';if(rid){await P.evaluate(i=>window.__hfT.open('reports',i),rid);await wait(900);
    ok(tag+'다시 열면 숫자 칸에 저장한 값',(await val(P,'fillGoal'))==='10'&&(await val(P,'scanDone'))==='2',(await val(P,'fillGoal'))+'/'+(await val(P,'scanDone')));
    const f=fld(P,'tomorrow');await f.click();await f.press('End');const bg2=(async()=>{for(let i=0;i<4;i++){await wait(300);await A0.evaluate(i=>window.__hfT.put('projects','p1',Object.assign({},window.__hfT.S().projects.find(x=>x.id==='p1'),{id:undefined,work:'주방 '+i,updatedAt:new Date().toISOString()})).catch(()=>{}),i)}})();
    await f.pressSequentially(' 그리고 실측 준비',{delay:140});await bg2;await wait(800);
    ok(tag+'고치는 중 다른 저장이 와도 치던 글·커서 그대로',(await val(P,'tomorrow'))===T2+' 그리고 실측 준비'&&(await act(P))==='tomorrow',String(await val(P,'tomorrow'))+' / '+await act(P));
    await P.evaluate(()=>window.__hfT.closeSheet())}
   await P.close()}
  await ctx.close()}
 ok('페이지 오류 0',errs.length===0,errs.slice(0,5).join(' | '));ok('alert/confirm/prompt 0',dialogs.length===0,dialogs.join(','));
 await b.close();const f=R.filter(x=>x[0]==='실패').length;console.log('\n합계 '+R.length+' · 통과 '+(R.length-f)+' · 실패 '+f);process.exit(f?1:0)})();
