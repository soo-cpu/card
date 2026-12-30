// 업무 보고 '금일 업무 상세' 칸 시험 (2026-12-30, v0.99-73 · 직원 요청 41번): node intranet/tools/test/report_detail_test.js [index.html]
// 새 글 칸이 있고 길게 써지는지, 지표 네 칸은 그대로인지, 옛 보고가 바뀌지 않는지, 자동 저장·이어 쓰기, 목록·대표 화면·찾기에 보이는지, 누가 누구 보고를 보는지는 그대로인지
// 가짜 공용 저장소(mock.js)만 씀 — 실제 운영 데이터에는 아무것도 만들지 않음. 자료는 모두 지어낸 것
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');const OUT=process.env.OUT||'/tmp';
const AS=fs.readFileSync(__dirname+'/autosave_test.js','utf8').split('\n');const pick=n=>{const i=AS.findIndex(l=>l.startsWith('const '+n+'='));let j=i,s='';do{s+=AS[j]+'\n';j++}while(!/;\s*$/.test(AS[j-1]));return new Function(s+';return '+n)()};
const RULES=pick('RULES'),SEED0=pick('SEED');
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
// 옛 보고(새 칸이 없던 때 저장된 것) — 직원마다 한 건씩
const OLD=(u,n)=>({d:'2026-11-20',who:n,rk:'영업·상담',sales:[{pno:'P-2611-901',act:'상담',text:'옛 상담 줄 '+n}],fillGoal:7,scanGoal:4,fillDone:2,scanDone:1,issue:'옛 특이사항 '+n,tomorrow:'옛 내일 할 일 '+n,ask:'',askState:'요청 없음',files:[],createdBy:u,createdAt:'2026-11-20T09:00:00Z',updatedAt:'2026-11-20T09:00:00Z'});
const OLD2=(u,n)=>({d:'2026-11-19',who:n,rk:'기타',issue:'줄 없는 옛 보고 '+n,tomorrow:'',ask:'',askState:'요청 없음',files:[],createdBy:u,createdAt:'2026-11-19T09:00:00Z',updatedAt:'2026-11-19T09:00:00Z'});
const SEED=Object.assign({},SEED0);for(const k of ['jjh','bom','cja']){const U=USERS[k];SEED['reports/old_'+k]=OLD(U.id,U.name);SEED['reports/old2_'+k]=OLD2(U.id,U.name)} // 원본(대표 저장소)에 넣음 — 직원 사본은 대표 화면이 만들어 줌 (실제와 같은 길)
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n,x||""]);console.log(v?"통과":"실패",n,v?"":(x||""))};
const GK=['fillGoal','scanGoal','fillDone','scanDone'];const K='todayDetail';
const VIS={};
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[],popups=[];
 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['폰',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},opt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
  const open=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));p.on('dialog',d=>{dialogs.push(vn+' '+who+' '+d.type());d.dismiss()});p.on('popup',()=>popups.push(vn+' '+who));await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK);await p.goto('http://hf.test/');await wait(ms||7000);return p};
  const fld=(p,k)=>p.locator('#sheetForm [data-k="'+k+'"]').first();
  const val=(p,k)=>p.evaluate(k=>{const e=document.querySelector('#sheetForm [data-k="'+k+'"]');return e?e.value:null},k);
  const listTxt=async p=>{await p.evaluate(()=>{location.hash='#home'});await wait(400);await p.evaluate(()=>{location.hash='#reports'});await wait(1000);return p.evaluate(()=>(document.querySelector('main')||document.body).textContent)} // 폰에서는 ‘오늘 한 일’ 칸이 원래 가려져 있어 textContent 로 읽음;
  const noOver=p=>p.evaluate(()=>{const s=document.querySelector('#veil .sheet');return document.documentElement.scrollWidth<=window.innerWidth+2&&(!s||s.scrollWidth<=s.clientWidth+2)});
  const A0=await open('admin',11000); // 대표 화면이 먼저 떠 있어야 직원 사본이 만들어짐
  const TXT={};
  for(const who of ['bom','jjh','cja']){const U=USERS[who],tag=vn+' '+U.name+': ';const P=await open(who);
   // ── 0. 옛 보고: 목록 글은 예전 그대로, 열면 새 칸은 빈칸·오류 없음, 다른 칸 값 그대로
   const l0=await listTxt(P);
   ok(tag+'옛 보고가 목록에 그대로 (줄 있는 보고: 줄 요약 · 줄 없는 보고: 특이사항)',l0.includes('P-2611-901 상담')&&l0.includes('줄 없는 옛 보고 '+U.name),l0.slice(0,300));
   ok(tag+'옛 보고 목록 줄에 빈 덧붙임(" · ") 없음',!/P-2611-901 상담 ·\s*(\n|$)/.test(l0)&&!l0.includes('undefined')&&!l0.includes('null'));
   const dA=await D();
   await P.evaluate(i=>window.__hfT.open('reports',i),'old_'+who);await wait(900);
   const o1=await P.evaluate(([K,GK])=>{const q=k=>{const e=document.querySelector('#sheetForm [data-k="'+k+'"]');return e?e.value:null};return {det:q(K),tag:(document.querySelector('#sheetForm [data-k="'+K+'"]')||{}).tagName,g:GK.map(q),issue:q('issue'),tom:q('tomorrow'),col:(window.__hfT.sheet()||{}).col}},[K,GK]);
   ok(tag+'옛 보고를 열면: 새 칸은 빈칸(여러 줄 칸), 지표·글 칸은 저장된 값 그대로',o1.col==='reports'&&o1.det===''&&o1.tag==='TEXTAREA'&&o1.g.join()==='7,4,2,1'&&o1.issue==='옛 특이사항 '+U.name&&o1.tom==='옛 내일 할 일 '+U.name,JSON.stringify(o1));
   await P.evaluate(()=>window.__hfT.closeSheet());await wait(500);const dB=await D();
   ok(tag+'옛 보고를 열었다 닫기만 하면 저장소 문서가 한 글자도 안 바뀜',['old_','old2_'].every(x=>JSON.stringify(dA['reports/'+x+who])===JSON.stringify(dB['reports/'+x+who])&&JSON.stringify(dA['mine/'+U.id+'/reports/'+x+who])===JSON.stringify(dB['mine/'+U.id+'/reports/'+x+who])));
   // ── 1. 새 보고: 새 칸이 있고(여러 줄 글 칸), 지표 네 칸은 그대로
   await P.locator('[data-new="reports"]').first().click();await wait(900);
   ok(tag+'업무 보고 쓰기 창이 열림',await P.evaluate(()=>{const s=window.__hfT.sheet();return !!s&&s.col==='reports'&&!s.id}));
   const f1=await P.evaluate(([K,GK])=>{const e=document.querySelector('#sheetForm [data-k="'+K+'"]');if(!e)return null;const f=e.closest('.f');const ks=[...document.querySelectorAll('#sheetForm [data-k]')].map(x=>x.dataset.k);const r=e.getBoundingClientRect();return {tag:e.tagName,lab:(f.querySelector('label')||{}).innerText||'',ph:e.placeholder||'',hint:[...f.querySelectorAll('.hint')].map(x=>x.innerText).join(' '),h:r.height,w:r.width,right:r.right,vw:window.innerWidth,n:document.querySelectorAll('#sheetForm [data-k="'+K+'"]').length,ks,goal:GK.map(k=>{const g=document.querySelector('#sheetForm [data-k="'+k+'"]');return g?[g.type,g.getAttribute('inputmode'),g.dataset.num,g.placeholder,(g.closest('.f').querySelector('label')||{}).innerText].join('|'):null}),guide:!!document.getElementById('rpGoalGuide')}},[K,GK]);
   ok(tag+'‘금일 업무 상세’ 칸이 하나 있음 (여러 줄 글 칸)',!!f1&&f1.n===1&&f1.tag==='TEXTAREA'&&/금일 업무 상세/.test(f1.lab),JSON.stringify(f1));
   if(!f1){await P.close();continue}
   ok(tag+'새 칸: 예시·안내가 있고 길게 쓸 수 있는 높이(160px 이상)',/예:/.test(f1.ph)&&f1.hint.replace(/\s/g,'').length>=10&&f1.h>=160,JSON.stringify([f1.ph,f1.hint,f1.h]));
   ok(tag+'새 칸이 화면 폭을 넘지 않음',f1.right<=f1.vw+1&&f1.w>100,JSON.stringify([f1.w,f1.right,f1.vw]));
   ok(tag+'새 칸 안내에 돈·대표 전용 정보 없음',!/원가|마진|성과금|급여|\d{1,3}(,\d{3})+원/.test(f1.lab+f1.ph+f1.hint));
   ok(tag+'지표 네 칸 그대로 (숫자 칸 · 예시 · 이름 · 묶음 설명)',f1.guide&&f1.goal.join(';')==='text|numeric|1|예: 10|이번 주 빈칸 채우기 목표 (건 · 주 1회 적으면 돼요);text|numeric|1|예: 5|이번 주 스캔 목표 (건);text|numeric|1|예: 3|오늘 실제 완료 · 빈칸 (건);text|numeric|1|예: 2|오늘 실제 완료 · 스캔 (건)',f1.goal.join(';'));
   ok(tag+'칸 순서: 새 칸은 지표·특이사항·내일 할 일 앞, 다른 칸 순서 그대로',(()=>{const i=k=>f1.ks.indexOf(k);return i(K)>i('rk')&&i(K)<i('fillGoal')&&i('fillGoal')<i('scanGoal')&&i('scanGoal')<i('fillDone')&&i('fillDone')<i('scanDone')&&i('scanDone')<i('issue')&&i('issue')<i('tomorrow')&&i('tomorrow')<i('ask')})(),f1.ks.join(','));
   // ── 2. 길게 여러 줄 쓰기 + 자동 저장
   const T='오전: 시험동 현장 실측, 도면 치수 확인 ('+U.name+')\n오후: 견적서 고쳐서 고객에게 보냄\n\n자재 업체 통화 — 입고 날짜 확인 <b>&"따옴표"</b>\n'+'긴 글 시험 '.repeat(40).trim();TXT[who]=T;
   await P.evaluate(()=>{document.getElementById('sheetForm').__mark=1});
   const f=fld(P,K);await f.scrollIntoViewIfNeeded();await f.click();await f.pressSequentially('천천히 치는 글',{delay:120});
   ok(tag+'한글을 천천히 쳐도 글자 그대로 · 커서 그대로 · 창이 다시 그려지지 않음',(await val(P,K))==='천천히 치는 글'&&await P.evaluate(K=>document.activeElement&&document.activeElement.dataset.k===K&&document.getElementById('sheetForm').__mark===1,K),String(await val(P,K)));
   await f.fill(T);await P.evaluate(K=>{const e=document.querySelector('#sheetForm [data-k="'+K+'"]');e.setSelectionRange(e.value.length,e.value.length)},K);await f.pressSequentially(' 끝',{delay:60});const T2=T+' 끝';TXT[who]=T2;
   await fld(P,'fillDone').fill('3');await fld(P,'tomorrow').fill('내일 할 일 시험 '+U.name);
   await wait(3200);
   const dr=await P.evaluate(u=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hf_draft_'+u+'_reports_new')&&!/__x$/.test(k));return k?localStorage.getItem(k):''},U.id);
   const stat=await P.evaluate(()=>{const e=document.getElementById('drStat');return e?e.innerText:''});
   ok(tag+'자동 저장: 입력 멈춘 뒤 임시본에 새 칸 글이 들어감 + “자동 저장됨 시각” 표시',dr.includes('견적서 고쳐서 고객에게 보냄')&&dr.includes('긴 글 시험')&&/자동 저장됨 \d\d:\d\d/.test(stat),stat+' / '+dr.slice(0,160));
   ok(tag+'가로 넘침 없음 (긴 글 넣은 뒤)',await noOver(P));
   await P.screenshot({path:OUT+'/rpdt_'+(vn==='PC'?'pc':'m')+'_'+who+'_typed.png'});
   // ── 3. 저장하지 않고 닫았다 다시 열면: 이어 쓰기
   const dC=await D();await P.evaluate(()=>window.__hfT.closeSheet());await wait(600);
   await P.locator('[data-new="reports"]').first().click();await wait(900);
   const bar=await P.evaluate(()=>{const e=document.getElementById('draftBar');return e?e.innerText:''});
   ok(tag+'닫았다 다시 열면 “작성 중이던 내용이 있습니다. 이어서 쓰시겠어요?”',/작성 중이던 내용이 있습니다\. 이어서 쓰시겠어요\?/.test(bar),bar);
   if(await P.locator('#draftBar [data-draft="use"]').count()){await P.locator('#draftBar [data-draft="use"]').click();await wait(700)}
   ok(tag+'[이어서 쓰기] → 새 칸 글(줄 바꿈 포함)이 그대로 돌아옴',(await val(P,K))===T2,String(await val(P,K)).slice(0,120));
   ok(tag+'저장 전에는 저장소에 보고가 생기지 않음',Object.keys(await D()).filter(k=>k.includes('/reports/')).length===Object.keys(dC).filter(k=>k.includes('/reports/')).length);
   // ── 4. 저장: 새 필드로만 저장, 다른 필드는 예전과 같음, 옛 보고는 그대로
   const d0=await D();await P.locator('#saveSheet').click();await P.waitForFunction(()=>!window.__hfT.sheet(),null,{timeout:15000}).catch(()=>{});await wait(1500);const d1=await D();
   const mk=Object.keys(d1).filter(k=>k.startsWith('mine/'+U.id+'/reports/')&&!d0[k]&&d1[k].__by===U.id);const r=d1[mk[0]]||{};
   ok(tag+'저장됨: todayDetail 에 쓴 글 그대로(줄 바꿈 포함) · 지표·글 칸은 예전 필드 그대로',mk.length===1&&r[K]===T2&&r.fillDone===3&&r.tomorrow==='내일 할 일 시험 '+U.name&&r.who===U.name&&r.createdBy===U.id,JSON.stringify(r).slice(0,300));
   ok(tag+'새 글이 다른 필드로 새지 않음 (issue·tomorrow·ask 에 없음)',!String(r.issue||'').includes('견적서 고쳐서')&&!String(r.tomorrow||'').includes('견적서 고쳐서')&&!String(r.ask||'').includes('견적서 고쳐서'));
   ok(tag+'새 보고를 저장해도 옛 보고 두 건은 한 글자도 안 바뀜',['old_','old2_'].every(x=>JSON.stringify(d0['reports/'+x+who])===JSON.stringify(d1['reports/'+x+who])&&JSON.stringify(d1['reports/'+x+who])===JSON.stringify((x==='old_'?OLD:OLD2)(U.id,U.name))));
   ok(tag+'저장 성공 뒤 임시본 정리',!(await P.evaluate(u=>Object.keys(localStorage).some(k=>k.startsWith('hf_draft_'+u+'_reports_new')&&!/__x$/.test(k)),U.id)));
   // ── 5. 목록·다시 열기
   const l1=await listTxt(P);
   ok(tag+'목록 ‘오늘 한 일’에 새 칸 글 앞부분이 보임',l1.includes('오전: 시험동 현장 실측'),l1.slice(0,300));
   ok(tag+'목록: 옛 보고 줄은 예전 글 그대로',l1.includes('P-2611-901 상담')&&l1.includes('줄 없는 옛 보고 '+U.name));
   ok(tag+'목록 가로 넘침 없음',await P.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
   ok(tag+'목록에 꺾쇠 글이 태그로 풀리지 않음',(await P.evaluate(()=>document.querySelectorAll('td small b').length))===0);
   const rid=mk[0]?mk[0].split('/').pop():'';
   if(rid){await P.evaluate(i=>window.__hfT.open('reports',i),rid);await wait(900);
    ok(tag+'다시 열면 새 칸에 저장한 글 그대로',(await val(P,K))===T2,String(await val(P,K)).slice(0,100));
    await fld(P,K).click();await P.evaluate(K=>{const e=document.querySelector('#sheetForm [data-k="'+K+'"]');e.setSelectionRange(e.value.length,e.value.length)},K);await fld(P,K).pressSequentially('\n덧붙임',{delay:60});await P.locator('#saveSheet').click();await P.waitForFunction(()=>!window.__hfT.sheet(),null,{timeout:15000}).catch(()=>{});await wait(1200);
    const d2=await D();ok(tag+'고쳐서 저장: 새 칸만 바뀌고 다른 칸 값 그대로',d2[mk[0]][K]===T2+'\n덧붙임'&&d2[mk[0]].fillDone===3&&d2[mk[0]].tomorrow===r.tomorrow&&d2[mk[0]].createdAt===r.createdAt,JSON.stringify(d2[mk[0]]).slice(0,200));TXT[who]=T2+'\n덧붙임'}
   // ── 6. 누구 보고가 보이는지 (예전과 같아야 함 — 기준판과 견줄 값)
   const vis=await P.evaluate(()=>({all:window.__hfT.S().reports.map(r=>r.who+'|'+r.d).sort()}));const l2=await listTxt(P);
   VIS[vn+' '+who]={n:vis.all.length,who:[...new Set(vis.all.map(x=>x.split('|')[0]))].sort().join(','),list:['정진혁','이봄이','채진아'].filter(n=>l2.includes('줄 없는 옛 보고 '+n)).join(',')};
   if(who!=='cja')ok(tag+'다른 직원 보고는 목록에 안 보임 (내 것만)',VIS[vn+' '+who].list===U.name,JSON.stringify(VIS[vn+' '+who]));
   ok(tag+'직원 화면 보고 목록에 돈 정보 없음',!/원가|마진|성과금|급여/.test(l2));
   await P.close()}
  // ── 7. 대표 화면: 직원 보고의 새 칸이 목록·열기·찾기에 보임
  await wait(6000);const tag=vn+' 대표: ';
  const la=await listTxt(A0);
  ok(tag+'목록에 직원 3명 새 칸 글이 보임',(la.match(/오전: 시험동 현장 실측/g)||[]).length>=3,la.slice(0,400));
  ok(tag+'목록: 옛 보고 6건은 예전 글 그대로',['정진혁','이봄이','채진아'].every(n=>la.includes('줄 없는 옛 보고 '+n))&&(la.match(/P-2611-901 상담/g)||[]).length>=3);
  ok(tag+'목록 가로 넘침 없음',await A0.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
  await A0.screenshot({path:OUT+'/rpdt_'+(vn==='PC'?'pc':'m')+'_boss_list.png'});
  for(const who of ['bom','jjh','cja']){const U=USERS[who];const id=await A0.evaluate(([u,T])=>{const r=window.__hfT.S().reports.find(r=>r.createdBy===u&&r.d!=='2026-11-20'&&r.d!=='2026-11-19');return r?r.id:''},[U.id]);
   if(!id){ok(tag+U.name+' 보고가 대표 화면에 옴',false);continue}
   await A0.evaluate(i=>window.__hfT.open('reports',i),id);await wait(900);
   ok(tag+U.name+' 보고를 열면 ‘금일 업무 상세’ 글이 그대로 보임',(await val(A0,K))===TXT[who],String(await val(A0,K)).slice(0,100));
   ok(tag+U.name+' 보고 창 가로 넘침 없음',await noOver(A0));
   if(who==='bom')await A0.screenshot({path:OUT+'/rpdt_'+(vn==='PC'?'pc':'m')+'_boss_open.png'});
   await A0.evaluate(()=>window.__hfT.closeSheet());await wait(400)}
  await A0.evaluate(i=>window.__hfT.open('reports',i),'old_bom');await wait(900);
  ok(tag+'옛 보고(이봄이)를 열면 새 칸 빈칸 · 지표 값 그대로',(await val(A0,K))===''&&(await val(A0,'fillGoal'))==='7'&&(await val(A0,'issue'))==='옛 특이사항 이봄이',String(await val(A0,K)));
  await A0.evaluate(()=>window.__hfT.closeSheet());await wait(400);
  const dz=await D();ok(tag+'끝까지 옛 보고 6건은 처음 넣은 그대로 (저장소)',['jjh','bom','cja'].every(k=>JSON.stringify(dz['reports/old_'+k])===JSON.stringify(OLD(USERS[k].id,USERS[k].name))&&JSON.stringify(dz['reports/old2_'+k])===JSON.stringify(OLD2(USERS[k].id,USERS[k].name))));
  ok(tag+'원본 보고 문서 수: 옛 6 + 새 3 = 9 (지워진 것 없음 · 직원이 쓴 새 보고가 원본에 새 칸까지 올라옴)',Object.keys(dz).filter(k=>/^reports\//.test(k)).length===9&&Object.keys(dz).filter(k=>/^reports\//.test(k)&&dz[k].todayDetail&&dz[k].todayDetail.includes('덧붙임')).length===3,String(Object.keys(dz).filter(k=>/reports\//.test(k))));
  await A0.close();await ctx.close()}
 ok('페이지 오류 0',errs.length===0,errs.slice(0,5).join(' | '));ok('alert/confirm/prompt 0',dialogs.length===0,dialogs.join(','));ok('새 창 0',popups.length===0,popups.join(','));
 console.log('VIS '+JSON.stringify(VIS));
 await b.close();const f=R.filter(x=>x[0]==='실패').length;console.log('\n합계 '+R.length+' · 통과 '+(R.length-f)+' · 실패 '+f);process.exit(f?1:0)})();
