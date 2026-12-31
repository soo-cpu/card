// 현장소통 v12 더한 것 시험: 같은 프로젝트 현장 두 번 안 만들기 · 이미 있으면 그 현장 열기 · 빈 확인 번호만 채우기 · 옛/새 서버와 화면 짝
//   LANG=C.UTF-8 node intranet/tools/test/fsdup12_test.js      (자료는 모두 지어낸 것 · 실제 서버·시트 안 건드림)
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');const {chromium}=require('playwright');const makeServer=require('./gs_field_harness.js');
const ROOT=path.join(__dirname,'../../..');const git=(c,f)=>execFileSync('git',['-C',ROOT,'show',c+':'+f],{encoding:'utf8',maxBuffer:1e8});
const V11='dac4fcf',V12A='7151fa5';// 옛 판: v11 · 이번 고침 전 v12
const FIELD=fs.readFileSync(path.join(ROOT,'field/index.html'),'utf8');
const dir=fs.mkdtempSync(path.join(process.env.TMPDIR||os.tmpdir(),'fsdup12-'));const GSF=c=>{const f=path.join(dir,'Code_'+c+'.gs');fs.writeFileSync(f,git(c,'intranet/field-script/Code.gs'));return f};
const F11=GSF(V11),F12A=GSF(V12A),FIELD11=git(V11,'field/index.html');
const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?'통과':'실패',n,v||x===undefined?'':JSON.stringify(x).slice(0,400))};const wait=ms=>new Promise(r=>setTimeout(r,ms));
const KEY='k_test_key_value_0123456789abcdef',PW='owner-pw-for-test',PJ='P-2611-901',PJ2='P-2611-902';
const mk=file=>{const S=makeServer({file,props:{FIELD_STAFF_KEY:KEY}});S.setPw(PW);S.T='T:'+S.post({a:'ticket',k:S.ticket(KEY,{who:'정진혁'})}).token;return S};
const rowOf=(S,c)=>S.rowsOf('현장').find(r=>r[0]===c)||[];
// 잠금을 얻기 바로 전에 다른 사람의 요청이 먼저 끝난 경우를 흉내
const race=(S,other,mine)=>{const L=S.ctx.LockService.getScriptLock;let first=true,o=null;S.ctx.LockService.getScriptLock=()=>{const l=L();return {waitLock(n){if(first){first=false;o=S.post(other)}l.waitLock(n)},releaseLock(){l.releaseLock()}}};const m=S.post(mine);S.ctx.LockService.getScriptLock=L;return [o,m]};
function server(){
 {const S=mk(),a=S.post({a:'addSite',pw:S.T,name:'가 현장',proj:PJ,pin:'1234',cust:'시험고객'}),snap=JSON.stringify(S.rowsOf('현장'));
  const b=S.post({a:'addSite',pw:S.T,name:'다른 이름',proj:PJ,pin:'9999',cust:'다른고객',folder:'folderxxxxxx',dup:1}),c=S.post({a:'addSite',pw:S.T,name:'다른 이름',proj:PJ,pin:'9999'});
  ok('서버 1: 같은 번호로 또 만들기(새 화면) → 있는 현장을 돌려줌 · 현장 줄은 한 글자도 안 바뀜',a.ok&&!a.exist&&b.ok&&b.exist===true&&b.code===a.code&&b.name==='가 현장'&&JSON.stringify(S.rowsOf('현장'))===snap,[a,b]);
  ok('서버 2: 옛 화면(dup 없음) → 쉬운 말 안내로 거절 · 안 만듦',c.ok===false&&/이미 있어요 \(가 현장\)/.test(c.error)&&!/비밀번호|잠겼|입장권/.test(c.error)&&JSON.stringify(S.rowsOf('현장'))===snap,c);
  ok('서버 3: 응답에 확인 번호·고객 이름 없음 · 잠금 풀림 · 기록 한 줄',!/1234|시험고객/.test(JSON.stringify([b,c]))&&S.st.locks===0&&S.rowsOf('기록').some(r=>r[1]==='현장 추가 안 함'&&r[3]==='정진혁'));
  const n1=S.post({a:'addSite',pw:S.T,name:'번호 없는 현장'}),n2=S.post({a:'addSite',pw:S.T,name:'번호 없는 현장',dup:1});
  ok('서버 4: 프로젝트 번호 없이 만들면 예전처럼 매번 새로',n1.ok&&n2.ok&&!n2.exist&&n1.code!==n2.code&&S.rowsOf('현장').length===3);
  ok('서버 5: 출입증·비밀번호 없으면 있는지도 알려 주지 않음',(x=>x.ok===false&&!x.code&&!/이미/.test(x.error))(S.post({a:'addSite',name:'x',proj:PJ,dup:1})));
  S.st.sheets['현장'].rows[1][13]='Y';const h=S.post({a:'addSite',pw:S.T,name:'다시',proj:PJ,dup:1});
  ok('서버 6: 지운(숨긴) 현장만 있으면 새로 만들고 알려 줌 · 숨긴 줄은 그대로',h.ok&&!h.exist&&h.hid===true&&h.code!==a.code&&rowOf(S,a.code)[13]==='Y'&&rowOf(S,a.code)[16]==='1234')}
 for(const [n,f] of [['새 서버'],['고치기 전 서버',F12A]]){const S=mk(f),q=w=>({a:'addSite',pw:S.T,name:w,proj:PJ,dup:1});const [o,m]=race(S,q('먼저'),q('나중')),k=S.rowsOf('현장').length;
  if(f)ok('대조: 고치기 전 서버는 동시에 만들면 현장이 둘',k===2,k);else ok('동시 1: 두 사람이 동시에 현장 추가 → 하나만 · 나중 사람은 먼저 만든 현장을 받음',k===1&&o.ok&&m.exist&&m.code===o.code&&S.st.locks===0,[o,m,k])}
 {const S=mk();const [o,m]=race(S,{a:'projSite',pw:S.T,proj:PJ,name:'자동'},{a:'addSite',pw:S.T,name:'손으로',proj:PJ,dup:1});ok('동시 2: 자동 생성과 현장 추가가 겹쳐도 하나',S.rowsOf('현장').length===1&&m.code===o.code,[o,m]);
  const S2=mk(),[o2,m2]=race(S2,{a:'addSite',pw:S2.T,name:'손으로',proj:PJ},{a:'projSite',pw:S2.T,proj:PJ,name:'자동',pin:'1234'});ok('동시 3: 거꾸로 겹쳐도 하나',S2.rowsOf('현장').length===1&&m2.code===o2.code&&!m2.created,[o2,m2]);
  const S3=mk();S3.post({a:'projSite',pw:S3.T,proj:PJ,name:'가'});const p=x=>({a:'projSite',pw:S3.T,proj:PJ,pin:x}),[o3,m3]=race(S3,p('1111'),p('2222'));ok('동시 4: 빈 번호를 둘이 동시에 채우면 먼저 온 것만',o3.pinSet===true&&m3.pinSet===false&&S3.rowsOf('현장')[0][16]==='1111',[o3,m3])}
 {const S=mk(),ev=[];const L=S.ctx.LockService.getScriptLock,fl=S.ctx.SpreadsheetApp.flush;S.ctx.LockService.getScriptLock=()=>{const l=L();return {waitLock(n){ev.push('잠금');l.waitLock(n)},releaseLock(){ev.push('풀림');l.releaseLock()}}};S.ctx.SpreadsheetApp.flush=()=>{ev.push('쓰기 끝');fl()};
  S.post({a:'addSite',pw:S.T,name:'가',proj:PJ});const e1=ev.splice(0).slice(0,3).join();S.post({a:'projSite',pw:S.T,proj:PJ2});const e2=ev.splice(0).slice(0,3).join();ok('동시 5: 잠금을 풀기 전에 시트 쓰기를 끝냄 (다음 사람이 바로 봄)',e1==='잠금,쓰기 끝,풀림'&&e2===e1,[e1,e2])}
 {const S=mk(),a=S.post({a:'projSite',pw:S.T,proj:PJ,name:'가'}),before=rowOf(S,a.code).slice(),cu=()=>S.post({a:'site',s:a.code});const open0=cu().ok;
  const bad=S.post({a:'projSite',pw:S.T,proj:PJ,pin:'12345'}),emp=S.post({a:'projSite',pw:S.T,proj:PJ});
  ok('번호 1: 4자리가 아니거나 안 오면 그대로 빈칸',!bad.pinSet&&!emp.pinSet&&!bad.pinOn&&rowOf(S,a.code)[16]==='');
  const no=S.post({a:'projSite',proj:PJ,pin:'0123'});const b=S.post({a:'projSite',pw:S.T,proj:PJ,pin:'0123',cust:'시험고객'}),r=rowOf(S,a.code);
  ok('번호 2: 빈칸이면 나중에 온 4자리로 채움(앞 0 유지) · 번호·고객 이름 칸 말고는 그대로 · 로그인 없는 요청은 거절',open0&&no.ok===false&&b.pinSet&&b.pinOn&&r[16]==='0123'&&r[17]==='시험고객'&&r.every((v,i)=>i===16||i===17||String(v)===String(before[i]||'')||i>17),[before,r]);
  ok('번호 3: 채운 뒤 고객은 번호를 넣어야 열림',/^PIN:/.test(cu().error||'')&&S.post({a:'site',s:a.code,pin:'0123'}).ok);
  const c=S.post({a:'projSite',pw:S.T,proj:PJ,pin:'7777'}),d=S.post({a:'projSite',pw:PW,s:a.code,proj:PJ,pin:'8888'});ok('번호 4: 값이 있으면 직원·대표 누구도, 코드로 와도 안 바뀜',!c.pinSet&&!d.pinSet&&c.pinOn&&rowOf(S,a.code)[16]==='0123');
  const o=S.post({a:'projSite',pw:S.T,proj:PJ2,name:'나'}),x=S.post({a:'projSite',pw:S.T,s:o.code,proj:PJ,pin:'5555'});ok('번호 5: 다른 프로젝트 번호의 현장에는 안 채움 · 응답도 번호 없음으로',x.ok&&!x.pinSet&&x.pinOn===false&&rowOf(S,o.code)[16]==='',x);
  const h=S.post({a:'addSite',pw:S.T,name:'손으로 만든 현장'}),y=S.post({a:'projSite',pw:S.T,s:h.code,proj:'P-2611-903',pin:'5555'});ok('번호 6: 프로젝트 번호 없이 만든 현장을 인트라넷에서 연결해 열면 빈칸 채움',y.pinSet&&rowOf(S,h.code)[16]==='5555');
  ok('번호 7: 기록·옛 값 탭에 번호 자체는 없음',!/0123|5555/.test(JSON.stringify([S.rowsOf('기록').map(r=>r.slice(1)),S.rowsOf('옛 값').map(r=>r.slice(1))]).replace(new RegExp([a,o,h].map(q=>q.code).join('|'),'g'),''))&&S.rowsOf('기록').some(r=>/확인 번호\(빈 칸 채움\)/.test(r[4])))}
}
(async()=>{server();
 const b=await chromium.launch(),errs=[];const enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
 const NEW={v:1,m:'new',proj:PJ,name:'욕실 현장',mgr:'정진혁 실장',start:'2026-11-05',end:'2026-12-20',sch:[{n:'철거',a:'2026-11-05',b:'2026-11-07'}]};
 const open=async(S,html,url,before)=>{const ctx=await b.newContext({viewport:{width:400,height:820}});const posts=[];
  await ctx.route('http://f.test/field/**',r=>{const u=r.request().url();return /config\.js/.test(u)?r.fulfill({contentType:'application/javascript',body:'window.FIELD_API='+JSON.stringify(S?'http://api.test/exec':'')+';'}):/\/field\/(\?|#|$)/.test(u)?r.fulfill({contentType:'text/html',body:html}):r.abort()});await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  if(S)await ctx.route('http://api.test/**',r=>{const d=r.request().postData()||'{}';posts.push(JSON.parse(d));r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(S.post(d))})});
  await ctx.addInitScript(`try{localStorage.setItem('field_pw','${PW}')}catch(e){}`);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog '+d.message());d.dismiss()});
  await p.goto(url);await wait(1600);const st=async()=>p.evaluate(()=>({url:location.href,form:!!document.getElementById('fN'),name:(document.getElementById('fN')||{}).value,err:(document.getElementById('fErr')||{}).innerText||'',modal:(document.querySelector('.modal')||{}).innerText||'',toast:[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('|'),body:document.body.innerText,wide:document.documentElement.scrollWidth>innerWidth+1}));return {p,st,posts,ctx}};
 const U='http://f.test/field/?admin',H=o=>U+'#d='+enc(o);
 for(const [n,f] of [['새 서버',undefined],['옛 v11 서버',F11],['고치기 전 v12 서버',F12A]]){
  {const S=mk(f),a=S.post({a:'projSite',pw:PW,proj:PJ,name:'욕실 현장',stages:[{n:'철거',a:'2026-11-05',b:'2026-11-06'}]});const W=await open(S,FIELD,H(NEW)),s=await W.st();
   ok('화면('+n+'): 같은 프로젝트 현장이 있으면 추가 창 없이 그 현장이 열리고 공정 날짜가 맞춰짐',!s.form&&s.url===U+'&s='+a.code&&S.rowsOf('현장').length===1&&JSON.parse(rowOf(S,a.code)[7])[0].b==='2026-11-07'&&/맞췄어요/.test(s.toast)&&!s.wide,s);
   ok('화면('+n+'): 옛 공정은 옛 값 탭에 남음 · 번호 칸은 그대로 빈칸',S.rowsOf('옛 값').length===1&&rowOf(S,a.code)[16]==='');await W.ctx.close()}
  {const S=mk(f);S.post({a:'addSite',pw:PW,name:'남의 현장',proj:PJ2});const W=await open(S,FIELD,H(NEW));let s=await W.st();ok('화면('+n+'): 없으면 예전처럼 채워진 추가 창',s.form&&s.name==='욕실 현장',s);
   await W.p.fill('#fPin','4321');await W.p.click('#fGo');await wait(1200);s=await W.st();ok('화면('+n+'): 만들기 → 현장 하나 · 고객 주소 창',S.rowsOf('현장').length===2&&/현장을 만들었어요/.test(s.modal)&&S.rowsOf('현장')[1][16]==='4321',s);await W.ctx.close()}}
 {const S=mk(),W=await open(S,FIELD,H(NEW));const a=S.post({a:'addSite',pw:S.T,name:'먼저 만든 <b>현장</b>',proj:PJ,pin:'1111'});await W.p.fill('#fPin','4321');await W.p.click('#fGo');await wait(900);let s=await W.st();
  ok('화면: 창을 연 사이 다른 사람이 만들었으면 새로 안 만들고 쉬운 말 안내 · 적은 내용 그대로 · 버튼 다시 눌림',S.rowsOf('현장').length===1&&rowOf(S,a.code)[16]==='1111'&&/이미 있어서 새로 만들지 않았어요 · 먼저 만든 <b>현장<\/b>/.test(s.err)&&s.name==='욕실 현장'&&!(await W.p.isDisabled('#fGo'))&&!s.wide,s);
  if(process.env.SHOT){await W.p.locator('#fOld').scrollIntoViewIfNeeded();await W.p.screenshot({path:process.env.SHOT})}
  await W.p.click('#fOld');await wait(1500);s=await W.st();ok('화면: [그 현장 열기] → 그 현장',s.url===U+'&s='+a.code&&/먼저 만든/.test(s.body),s.url);await W.ctx.close()}
 {const S=mk();const a=S.post({a:'projSite',pw:PW,proj:PJ,name:'욕실 현장'}),b2=S.post({a:'addSite',pw:PW,name:'나'});S.st.sheets['현장'].rows[1][13]='Y';const W=await open(S,FIELD,H(NEW));await W.p.click('#fGo');await wait(1200);const s=await W.st();ok('화면: 지운 현장만 있던 프로젝트 → 새로 만들고 알림',/예전에 지운 현장/.test(s.toast)&&S.rowsOf('현장').length===3&&rowOf(S,a.code)[13]==='Y'&&b2.ok,s);await W.ctx.close()}
 {const S=mk();S.post({a:'projSite',pw:PW,proj:PJ,name:'욕실 현장'});const W=await open(S,FIELD,H(Object.assign({},NEW,{m:'auto',pin:'4321',cust:'시험고객'}))),s=await W.st();ok('화면: 정상으로 다시 열면 빈 확인 번호가 채워지고 알림',S.rowsOf('현장')[0][16]==='4321'&&/확인 번호를 넣었어요/.test(s.toast)&&!/4321/.test(s.toast),s.toast);await W.ctx.close()}
 // 현장 정보 창을 열어 둔 사이 번호가 채워져도, 저장이 그 번호를 지우지 않음 (번호를 직접 지우거나 바꾸는 것은 됨)
 {const S=mk(),a=S.post({a:'projSite',pw:PW,proj:PJ,name:'욕실 현장'});const W=await open(S,FIELD,U+'&s='+a.code);const ed=async()=>{await W.p.evaluate(()=>siteForm(D.site));await wait(200)};await ed();S.post({a:'projSite',pw:S.T,proj:PJ,pin:'4321'});await W.p.fill('#fN','새 이름');await W.p.click('#fGo');await wait(1200);const r=rowOf(S,a.code);ok('화면: 정보 창을 연 사이 채워진 번호를 저장이 지우지 않음',r[1]==='새 이름'&&r[16]==='4321',r.slice(0,2).concat(r[16]));
  await ed();await W.p.fill('#fPin','');await W.p.click('#fGo');await wait(1000);ok('화면: 직접 지우면 예전처럼 지워짐',rowOf(S,a.code)[16]==='');await W.ctx.close()}
 for(const [n,html] of [['옛 v11 화면',FIELD11],['고치기 전 v12 화면',git(V12A,'field/index.html')]]){const S=mk(),a=S.post({a:'projSite',pw:PW,proj:PJ,name:'욕실 현장'});let W=await open(S,html,H(NEW));await W.p.click('#fGo');await wait(900);let s=await W.st();ok(n+' + 새 서버: 또 만들기 → 창 안에 안내, 안 만듦, 다시 누를 수 있음',S.rowsOf('현장').length===1&&/이미 있어요/.test(s.err)&&s.form&&!(await W.p.isDisabled('#fGo')),s);await W.ctx.close();
  W=await open(S,html,H(Object.assign({},NEW,{m:'auto',pin:'4321'})));s=await W.st();ok(n+' + 새 서버: 정상으로 열기 그대로 · 번호 채워짐',s.url===U+'&s='+a.code&&rowOf(S,a.code)[16]==='4321',s.url);await W.ctx.close()}
 {const W=await open(null,FIELD,U);const r=await W.p.evaluate(async P=>{const pw='0000',c=(a,d)=>Local.call(a,Object.assign({pw},d));const a=await c('projSite',{proj:P,name:'가'}),x=await c('addSite',{name:'나',proj:P}),y=await c('projSite',{proj:P,pin:'1234'}),z=await c('projSite',{proj:P,pin:'9999'}),n=await c('addSite',{name:'다'});return [x.exist&&x.code===a.code,y.pinSet,z.pinSet,!!n.code&&!n.exist]},PJ).catch(e=>[e.message]);ok('미리보기(서버 없음)도 같은 규칙',JSON.stringify(r)==='[true,true,false,true]',r);await W.ctx.close()}
 const cnt=(s,re)=>(s.match(re)||[]).length;ok('화면: 새 alert/confirm/prompt/window.open/iframe 없음 · 오류·대화상자 0',[/\balert\(/g,/\bconfirm\(/g,/\bprompt\(/g,/window\.open/g,/<iframe/g].every(re=>cnt(FIELD,re)<=cnt(git(V12A,'field/index.html'),re))&&!errs.length,errs);
 await b.close();fs.rmSync(dir,{recursive:true,force:true});console.log('결과: 통과 '+R.filter(Boolean).length+' / 실패 '+R.filter(x=>!x).length);process.exit(R.every(Boolean)?0:1)})().catch(e=>{console.log('실패 실행',e.stack);process.exit(1)});
