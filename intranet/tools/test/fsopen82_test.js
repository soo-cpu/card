// 직원 요청 femy6lb19plreh 시험 (v0.99-82): ‘고객 공유 페이지 열기’를 어떤 방법으로 열어도 그 프로젝트로 이어짐
//   LANG=C.UTF-8 node intranet/tools/test/fsopen82_test.js [인트라넷 html]   (자료는 fsauto_test.js 머리의 지어낸 것 + 전화 없는 프로젝트)
// 여는 방법마다 ‘실제로 열리는 주소’를 얻고, 그 주소를 현장소통 화면(field/index.html + Code.gs 틀)에서 열어 무엇이 나오는지 표로 찍음. 옛 판을 주면 고치기 전 표가 나옴
const fs=require('fs');
const head=fs.readFileSync(__dirname+'/fsauto_test.js','utf8').split('function part1()')[0];
const E=new Function('require','__dirname','process',head+';return {HTML,MOCK,FIELD,RULES,SEED,USERS,KEY,BASE,MONEY,FULLTEL,ok,R,wait,hashOf,dec,sigOk,chromium,makeServer}')(require,__dirname,process);
const {HTML,MOCK,FIELD,RULES,SEED,USERS,KEY,BASE,MONEY,FULLTEL,ok,R,wait,hashOf,dec,sigOk,chromium,makeServer}=E;
const T0='2026-11-01T00:00:00Z',errs=[],PWT='pw-test-77';
const DB=Object.assign({},SEED,{
 'customers/c8':{code:'C-2611-908',name:'김전무',tel:'',addr:'',mgr:'',status:'진행중',steps:[1],inq:'2026-07-01',createdAt:T0,updatedAt:T0},
 'projects/p8':{no:'P-2607-908',title:'시험 아파트 102-2502',custName:'김전무',custCode:'C-2611-908',stage:'사후관리',mgr:'',cat:'주거',inq:'2026-07-01',start:'2026-08-25',end:'2026-09-23',updatedAt:T0},
 'projects/p7':{no:'P-2607-907',title:'김전무 고객 욕실',custName:'김전무',custCode:'C-2611-908',stage:'시공',mgr:'',cat:'주거',inq:'2026-07-01',updatedAt:T0},
 'projects/p6':{no:'P-2607-906',title:'가'.repeat(80),custName:'홍길동',custCode:'C-2611-901',stage:'시공',mgr:'정진혁',cat:'주거',inq:'2026-07-01',updatedAt:T0,start:'2026-08-25',end:'2026-09-23',
  sched:Array.from({length:40},(_,i)=>({proc:('공정'+i+'가'.repeat(60)),start:'2026-08-25',end:'2026-09-23'})),
  // 자재 확정본도 가장 큰 꼴 (200줄 · 파일 20개)
  matLog:[{id:'mv1',t:'ver',ver:1,at:T0,title:'가'.repeat(80),items:Array.from({length:200},()=>({space:'가'.repeat(40),item:'나'.repeat(40),prod:'다'.repeat(80)})),files:Array.from({length:20},(_,i)=>({nm:'라'.repeat(80)+i,url:'https://drive.google.com/file/d/'+'a'.repeat(33)+'/view'}))},{id:'mo1',t:'ok',ver:1,vid:'mv1',at:T0}]}});
(async()=>{const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1100,height:900},timezoneId:'Asia/Seoul'});
 // 여는 주소는 새 탭 요청에서 바로 잡음 (# 뒤는 요청에 안 실리므로 새 탭의 location 으로)
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());await ctx.route(/github\.io/,r=>r.fulfill({contentType:'text/html',body:'<title>x</title>'}));
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[DB,RULES]);
 // claude.ai 틀 흉내: 인트라넷보다 먼저 등록된 capture 처리기가 주소를 읽어 따로 엶 (__early: ''=끔, 숫자=그만큼 늦게 읽음)
 const EARLY=`window.__early='';window.__got='';for(const ev of ['click','auxclick'])window.addEventListener(ev,e=>{const a=e.target.closest&&e.target.closest('a[data-fadm]');if(!a||window.__early==='')return;e.preventDefault();if(window.__stop)e.stopImmediatePropagation();const ms=+window.__early;if(ms)setTimeout(()=>{window.__got=a.href},ms);else window.__got=a.href},true);`;
 const open=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' dialog');d.dismiss()});await p.addInitScript(`window.__SUBPOLL=2500;window.__MOCKUSER=${JSON.stringify(USERS[who])};`+EARLY+MOCK);await p.goto('http://hf.test/');await wait(ms);return p};
 const sheet=async(P,id)=>{await P.mouse.move(2,2);await P.evaluate(()=>window.__hfT.closeSheet());await wait(250);await P.evaluate(()=>{location.hash='#projects'});await wait(400);await P.evaluate(i=>window.__hfT.open('projects',i),id);await wait(1100);return P.locator('#pjHub .hubshare a[data-fsp]').first()};
 const AD=await open('admin',11000);const P=await open('bom',7000);
 const popup=async(act)=>{const w=ctx.waitForEvent('page',{timeout:6000}).catch(()=>null);await act();const n=await w;if(!n)return '';await wait(400);const u=n.url();await n.close();await P.bringToFront();return u};
 const early=async(ms,stop,act)=>{await P.evaluate(([m,s])=>{window.__early=m;window.__stop=s;window.__got=''},[String(ms),stop]);await act();await wait(ms+250);const u=await P.evaluate(()=>{const g=window.__got;window.__early='';return g});return u};
 const WAYS=[['보통 누르기',a=>popup(()=>a.click())],['Ctrl+누르기',a=>popup(()=>a.click({modifiers:['Control']}))],['Shift+누르기',a=>popup(()=>a.click({modifiers:['Shift']}))],['가운데 단추',a=>popup(()=>a.click({button:'middle'}))],['키보드 Enter',a=>popup(async()=>{await a.focus();await P.keyboard.press('Enter')})],
  ['오른쪽 클릭 메뉴',async a=>{await a.click({button:'right'});const h=await a.evaluate(x=>x.href);await P.keyboard.press('Escape');return h}],
  ['틀이 먼저 가로챔(누르기)',a=>early(0,true,()=>a.click())],['틀이 먼저 가로챔(Enter)',a=>early(0,true,async()=>{await a.focus();await P.keyboard.press('Enter')})],['틀이 먼저 가로챔(가운데)',a=>early(0,true,()=>a.click({button:'middle'}))],
  ['틀이 먼저 가로챔(보조 도구·프로그램 클릭)',a=>early(0,true,()=>a.evaluate(x=>x.click()))],
  ['확인 창 뒤 1초 늦게 엶',a=>early(1000,false,()=>a.click())],['확인 창 뒤 10초 늦게 엶',a=>early(10000,false,()=>a.click())],
  ['끌어다 놓기',async a=>a.evaluate(x=>{const t=new DataTransfer();t.setData('text/uri-list',x.href);x.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:t}));return t.getData('text/uri-list')})],
  ['주소 그대로 읽기(가만히 있을 때)',a=>a.evaluate(x=>x.href)]];
 // 현장소통: 이미 들어와 있는 기기 (요청자 화면과 같음)
 let S=null;const fc=await b.newContext({viewport:{width:420,height:820}});await fc.route('http://f.test/field/**',r=>{const u=r.request().url();return /config\.js/.test(u)?r.fulfill({contentType:'application/javascript',body:'window.FIELD_API="http://api.test/exec";'}):/\/field\/(\?|#|$)/.test(u)?r.fulfill({contentType:'text/html',body:FIELD}):r.abort()});await fc.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 await fc.route('http://api.test/**',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(S.post(r.request().postData()||'{}'))}));await fc.addInitScript(`try{localStorage.setItem('field_pw','${PWT}')}catch(e){}`);
 const land=async(u,no)=>{S=makeServer({props:{FIELD_STAFF_KEY:KEY}});S.setPw(PWT);S.post({a:'addSite',pw:PWT,name:'다른 현장',pin:'2468'});const f=await fc.newPage();f.on('pageerror',e=>errs.push('현장소통 '+e.message));await f.goto(u.replace(BASE,'http://f.test/field/'));await wait(1500);
  const row=S.rowsOf('현장').filter(r=>String(r[14]).includes(no))[0],nm=await f.evaluate(()=>{const x=document.getElementById('fN');return x?x.value:null}),t=await f.evaluate(()=>document.body.innerText);await f.close();
  return row?(row[16]?'현장 생김(확인 번호 있음)':'현장 생김(확인 번호 없음)'):nm!==null?(nm?'채워진 현장 추가 창':'이름 빈 현장 추가 창'):/현장 목록/.test(t)?'목록만':'기타: '+t.slice(0,60)};
 const T={};for(const [id,no] of [['p8','P-2607-908'],['p1','P-2611-901']]){T[id]={};for(const [n,go] of WAYS){const a=await sheet(P,id);const u=await go(a),H=hashOf(u||'#'),D=dec(H.d||'');T[id][n]={u,D,k:sigOk(KEY,H.k),r:u?await land(u,no):'안 열림'}}}
 console.log('\n| 여는 방법 | 전화 없는 프로젝트 | 전화 있는 프로젝트 | 입장권 |\n|---|---|---|---|');for(const [n] of WAYS)console.log('| '+n+' | '+T.p8[n].r+' | '+T.p1[n].r+' | '+(T.p1[n].k?'있음':'없음')+' |');console.log('');
 for(const [n] of WAYS){ok('전화 없는 프로젝트 · '+n+': 현장이 자동으로 생김',/^현장 생김/.test(T.p8[n].r),T.p8[n].r);
  ok('전화 있는 프로젝트 · '+n+': 목록만 나오지 않고, 확인 번호 없는 현장을 만들지 않음',/확인 번호 있음|채워진 현장 추가 창/.test(T.p1[n].r),T.p1[n].r)}
 for(const n of WAYS.map(w=>w[0]).slice(0,9))ok('전화 있는 프로젝트 · '+n+': 현장이 확인 번호와 함께 바로 생김',T.p1[n].r==='현장 생김(확인 번호 있음)',T.p1[n].r);
 const PRIV=/홍길동|5678|김전무/;for(const id of ['p8','p1'])for(const n of ['끌어다 놓기','주소 그대로 읽기(가만히 있을 때)','확인 창 뒤 10초 늦게 엶']){const x=T[id][n];ok(id+' '+n+': 고객 이름·번호·입장권·금액 없음 · 정해진 칸만',!!x.D&&!/k=/.test(x.u.split('#')[1]||'')&&!PRIV.test(JSON.stringify(x.D))&&!MONEY.test(JSON.stringify(x.D))&&!FULLTEL.test(JSON.stringify(x.D))&&Object.keys(x.D).every(k=>['v','m','proj','name','mgr','start','end','sch'].includes(k)),JSON.stringify(x.D))}
 ok('오른쪽 클릭: 입장권 없음',!T.p1['오른쪽 클릭 메뉴'].k&&!T.p8['오른쪽 클릭 메뉴'].k);
 {const a=await sheet(P,'p7'),D=dec(hashOf(await a.getAttribute('href')).d||'')||{};ok('현장명에 고객 이름이 든 프로젝트: 늘 붙는 값에서 현장명을 빼고, 자동 생성 대신 현장 추가 창',D.m==='new'&&!D.name&&D.proj==='P-2607-907'&&!PRIV.test(JSON.stringify(D)),JSON.stringify(D))}
 {await sheet(P,'p8');ok('전화 없는 프로젝트: 안내 한 줄',await P.locator('#pjHub .fsnotel').count()===1);await sheet(P,'p1');ok('전화 있는 프로젝트: 안내 없음',await P.locator('#pjHub .fsnotel').count()===0)}
 {const a=await sheet(P,'p2');const h=await a.getAttribute('href'),D=dec(hashOf(h).d||'')||{};ok('이미 연결된 현장: 늘 그 현장 코드 + 공정 날짜 · 고객 정보 없음',h.split('#')[0]===BASE+'?admin&s=AbCdEfGhIjKlMnOpQrStUv12'&&D.m==='sch'&&!PRIV.test(JSON.stringify(D)),h)}
 {const n=await P.evaluate(async()=>{const T=window.__hfT;const x=T.fsData('p6','auto'),s=T.fsData('p6','auto',true);return [x.length,s.length,JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))).mat?'자재 들어감':'자재 빠짐']});ok('아주 긴 현장명·공정 40줄·자재 200줄이어도 20000자 아래',n[0]>4000&&n[0]<20000&&n[1]<20000,n.join('/'))}
 // 두 번 이어 누르면 입장권은 매번 새것 (한 번만 쓸 수 있음)
 {const a=await sheet(P,'p1');const u1=await early(0,true,()=>a.click()),u2=await early(0,true,()=>a.click());ok('두 번 누르면 입장권이 서로 다름',sigOk(KEY,hashOf(u1).k)&&sigOk(KEY,hashOf(u2).k)&&hashOf(u1).k!==hashOf(u2).k)}
 // 창이 열린 채 값이 바뀌면 늘 붙는 값도 바뀜 (전화번호가 들어오면 자동 생성 → 현장 추가 창)
 {const a=await sheet(P,'p8');const b0=dec(hashOf(await a.getAttribute('href')).d);await AD.evaluate(async()=>{const db=await window.claude.use('db');await db.doc('cpriv/c8').set({tel:'010-9999-4321',addr:'',updatedAt:new Date().toISOString()});await db.doc('projects/p8').update({title:'바뀐 현장명',updatedAt:new Date().toISOString()})});await wait(12000);const h=await a.getAttribute('href'),D=dec(hashOf(h).d)||{};ok('창이 열린 채 다른 사람이 값을 바꾸면 저절로 새 값으로 (전화가 생기면 번호 없는 자동 생성으로 두지 않음)',b0.m==='auto'&&D.m==='new'&&D.name==='바뀐 현장명'&&!/4321/.test(JSON.stringify(D)),JSON.stringify([b0,D]))}
 {const r=await P.evaluate(()=>window.__hfT.hubShareHTML({id:'p8',no:'P-2607-908',stage:'시공',title:'가린'},{__masked:true}));ok('가린 줄: 아무것도 없음',r==='')}
 // 먼저 번호 없이 만들어진 현장을 나중에 정상으로 누르면 (서버 확인 · 고치지 않음): 고객 이름은 채워지고 확인 번호는 채워지지 않음
 {S=makeServer({props:{FIELD_STAFF_KEY:KEY}});S.setPw(PWT);const x=S.post({a:'projSite',pw:PWT,proj:'P-2607-908',name:'가'}),y=S.post({a:'projSite',pw:PWT,proj:'P-2607-908',name:'가',cust:'김전무',pin:'4321'});const row=S.rowsOf('현장')[0];console.log('서버 확인 — 번호 없이 먼저 만든 뒤 정상으로 열면: 같은 현장 '+(S.rowsOf('현장').length===1)+' · 고객 이름 '+(row[17]?'채워짐':'빈칸')+' · 확인 번호 '+(row[16]?'채워짐':'빈칸(주소만으로 열림)')+' · '+JSON.stringify([x,y]).slice(0,160))}
 ok('화면 오류·대화상자 0',!errs.length,errs.join('|'));
 await b.close();console.log('결과: 통과 '+R.filter(Boolean).length+' / 실패 '+R.filter(x=>!x).length);process.exit(R.every(Boolean)?0:1)})().catch(e=>{console.log('실패 실행',e.stack);process.exit(1)});
