// 직원 요청 44번 시험 (v0.99-74): ‘고객 공유 페이지 열기’를 오른쪽 클릭·길게 눌러 열어도 프로젝트 값이 붙어 현장이 자동으로 생김
//   LANG=C.UTF-8 node intranet/tools/test/fsctx44_test.js [인트라넷 html]   (자료는 fsauto_test.js 머리의 지어낸 것 그대로)
const fs=require('fs');
const head=fs.readFileSync(__dirname+'/fsauto_test.js','utf8').split('function part1()')[0];
const E=new Function('require','__dirname','process',head+';return {HTML,MOCK,FIELD,RULES,SEED,USERS,KEY,BASE,MONEY,FULLTEL,ok,R,wait,hashOf,dec,sigOk,chromium,makeServer}')(require,__dirname,process);
const {HTML,MOCK,FIELD,RULES,SEED,USERS,KEY,BASE,MONEY,FULLTEL,ok,R,wait,hashOf,dec,sigOk,chromium,makeServer}=E;
const errs=[];
(async()=>{const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:412,height:900},hasTouch:true,timezoneId:'Asia/Seoul'});
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg|github\.io/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const open=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' dialog');d.dismiss()});await p.addInitScript(`window.__SUBPOLL=2500;window.__MOCKUSER=${JSON.stringify(USERS[who])};`+MOCK);await p.goto('http://hf.test/');await wait(ms);await p.evaluate(()=>{window.__hrefs=[];document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-fadm]');if(a){window.__hrefs.push(a.href);e.preventDefault()}})});return p};
 const sheet=async(P,id)=>{await P.evaluate(()=>window.__hfT.closeSheet());await wait(250);await P.evaluate(()=>{location.hash='#projects'});await wait(400);await P.evaluate(i=>window.__hfT.open('projects',i),id);await wait(1200);return P.locator('#pjHub .hubshare a[data-fsp]').first()};
 await open('admin',11000);const P=await open('bom',7000);
 let a=await sheet(P,'p1');const plain=await a.getAttribute('href');
 await a.evaluate(e=>e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})));const h1=await a.getAttribute('href'),H1=hashOf(h1),D1=dec(H1.d||'');
 ok('1 이봄이 오른쪽 클릭: 메뉴가 뜨는 순간 프로젝트 값(번호·현장명)이 붙음',plain.split('#')[0]===BASE+'?admin'&&!/홍길동|5678/.test(JSON.stringify(dec(hashOf(plain).d||'')))&&h1.split('#')[0]===BASE+'?admin'&&D1&&D1.m==='auto'&&D1.proj==='P-2611-901'&&D1.name==='시험 현장 욕실',h1.slice(0,70));
 ok('2 이 길에는 직원 입장권(k=) 없음 · 금액·전체 전화 없음 · 쿼리는 admin 뿐',!H1.k&&!MONEY.test(JSON.stringify(D1))&&!FULLTEL.test(JSON.stringify(D1)));
 await wait(8500);ok('3 잠시 뒤 늘 붙는 값(고객 정보 없음)으로 돌아감',await a.getAttribute('href')===plain);
 const touch=(t)=>a.evaluate((e,t)=>{const o=new Touch({identifier:1,target:e,clientX:60,clientY:300});e.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[o],changedTouches:[o]}))},t);
 await touch('touchstart');await wait(100);await touch('touchend');await wait(400);ok('4 짧게 톡: 길게 누르기로 치지 않음',await a.getAttribute('href')===plain);
 await touch('touchstart');await wait(450);const h2=await a.getAttribute('href');await touch('touchend');ok('5 길게 누르기: 프로젝트 값이 붙음',(dec(hashOf(h2).d||'')||{}).proj==='P-2611-901');
 await a.click();await wait(300);const hc=await P.evaluate(()=>window.__hrefs.pop()||''),HC=hashOf(hc);ok('6 그냥 누르기는 예전 그대로: 입장권 + 프로젝트 값 한 번씩',sigOk(KEY,HC.k)&&(dec(HC.d||'')||{}).proj==='P-2611-901'&&(hc.match(/#/g)||[]).length===1&&(hc.match(/d=/g)||[]).length===1,hc.slice(0,60));
 a=await sheet(P,'p2');await a.evaluate(e=>e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true})));const h3=await a.getAttribute('href');ok('7 이미 연결된 현장: 그 현장 코드 주소 그대로 + 공정 날짜 값',/\?admin&s=AbCdEfGhIjKlMnOpQrStUv12#d=/.test(h3)&&(dec(hashOf(h3).d||'')||{}).m==='sch',h3.slice(0,90));
 await ctx.close();
 // 현장소통: 오른쪽 클릭으로 얻은 주소를 이 기기를 기억한 직원 / 번호로 들어가는 직원이 열었을 때
 const S=makeServer({props:{FIELD_STAFF_KEY:KEY}});S.setPw('pw-test-77');S.post({a:'addSite',pw:'pw-test-77',name:'다른 현장',pin:'2468'});
 const fc=await b.newContext({viewport:{width:420,height:820}});await fc.route('http://f.test/field/**',r=>{const u=r.request().url();return /config\.js/.test(u)?r.fulfill({contentType:'application/javascript',body:'window.FIELD_API="http://api.test/exec";'}):/\/field\/(\?|#|$)/.test(u)?r.fulfill({contentType:'text/html',body:FIELD}):r.abort()});await fc.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 await fc.route('http://api.test/**',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(S.post(r.request().postData()||'{}'))}));
 const made=()=>S.rowsOf('현장').filter(r=>/P-2611-901/.test(r[14]));const f=await fc.newPage();f.on('pageerror',e=>errs.push('현장소통 '+e.message));const url=h=>'http://f.test/field/?admin#'+h.split('#')[1];
 await f.goto(url(h1));await wait(1200);const before=made().length;await f.fill('#lp','pw-test-77');await f.click('#lf button');await wait(2200);
 ok('8 입장권 없이 열려도 들어간 뒤 프로젝트 현장이 자동으로 생기고 바로 열림 (목록 아님)',before===0&&made().length===1&&f.url()==='http://f.test/field/?admin&s='+made()[0][0]&&/시험 현장 욕실/.test(await f.evaluate(()=>document.body.innerText)),f.url());
 await f.close();const g=await fc.newPage();await g.goto(url(h1));await wait(2200);ok('9 이미 들어와 있는 기기: 같은 현장이 바로 열림 · 두 개로 안 늘어남',made().length===1&&g.url()==='http://f.test/field/?admin&s='+made()[0][0],g.url());
 const c=await fc.newPage();await c.goto('http://f.test/field/?admin');await wait(1500);ok('10 (전에 겪은 증상) 값 없이 열면 현장 목록만 나옴',/현장 목록/.test(await c.evaluate(()=>document.body.innerText)));
 ok('화면 오류·대화상자 0',!errs.length,errs.join('|'));
 await b.close();console.log('결과: 통과 '+R.filter(Boolean).length+' / 실패 '+R.filter(x=>!x).length);process.exit(R.every(Boolean)?0:1)})().catch(e=>{console.log('실패 실행',e.stack);process.exit(1)});
