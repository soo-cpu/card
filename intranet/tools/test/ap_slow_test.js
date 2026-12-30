// 느린 망에서 결재·삭제 시험 (2026-12-30 검토 반려 고침, v0.99-75): node intranet/tools/test/ap_slow_test.js [index.html]
// 결재 문서로 가는 호출마다 지연을 넣고 고치기 전 라이브(v0.99-74 = 867f1da)와 승인 시간을 비교 · 읽기 응답 없음 · 저장 9초에서 승인·삭제가 엇갈려도 승인이 남는지 · 가짜 저장소·지어낸 자료만
const {chromium}=require('playwright');const fs=require('fs'),cp=require('child_process');
const HTML=fs.readFileSync(process.argv[2]||__dirname+'/../../index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const OLD=cp.execSync('git show '+(process.env.OLD_REV||'867f1da')+':intranet/index.html',{cwd:__dirname+'/../../..',maxBuffer:1e8}).toString();
const src=fs.readFileSync(__dirname+'/ap_delete_test.js','utf8').split('\n');const {RULES,SEED,USERS,ap,h}=new Function(src.slice(src.findIndex(l=>l.startsWith('const RULES')),src.findIndex(l=>l.startsWith('const wait='))).join('\n')+';return {RULES,SEED,USERS,ap,h}')();
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?'통과':'실패',n,v?'':JSON.stringify(x))};
// window.__Q={d:호출당 지연, s:저장만 지연, hang:읽기 응답 없음, cache:늘 fromCache}
const WRAP=`(()=>{const o=window.claude.use;window.__log=[];window.__Q={};const Z=ms=>new Promise(r=>setTimeout(r,ms||0));
const W=r=>/^approvals\\//.test(r.path)?new Proxy(r,{get(t,k){const Q=window.__Q;
 if(k==='acquire')return x=>{window.__log.push('acq');return new Promise(()=>{})};
 if(k==='get')return async()=>{window.__log.push('get '+r.path);if(Q.hang)return new Promise(()=>{});await Z(Q.d);const g=await t.get();return Q.cache?Object.assign({},g,{metadata:{fromCache:true}}):g};
 if(k==='set'||k==='update')return async v=>{window.__log.push(k+' '+r.path);v=JSON.parse(JSON.stringify(v));await Z(Q.s||Q.d);return t[k](v)};return t[k]}}):r;
window.claude.use=async n=>{const d=await o(n);if(n!=='db')return d;return {doc:p=>W(d.doc(p)),collection:p=>{const c=d.collection(p);return new Proxy(c,{get:(t,k)=>k==='doc'?i=>W(t.doc(i)):k==='onSnapshot'&&p==='approvals'&&window.__NOLIST?(cb,er)=>{if(window.__NOLIST==='err')setTimeout(()=>er&&er({code:'internal'}),300);return ()=>{}}:t[k]})}}}})();`;
(async()=>{const b=await chromium.launch();const errs=[];
 async function boot(html,extra,whos){const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':html}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[Object.assign({},SEED,extra),RULES]);
  const P={};for(const w of whos){const p=P[w]=await ctx.newPage();p.on('pageerror',e=>errs.push(w+': '+e.message));await p.addInitScript(`window.confirm=()=>false;window.__MOCKUSER=${JSON.stringify(USERS[w])};window.__MOCKEXACT=true;`+MOCK+WRAP);await p.goto('http://hf.test/#approvals')}await wait(10000);
  return {ctx,P,doc:async id=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')))['approvals/'+id]}}
 const openAp=async(p,id,Q)=>{await p.evaluate(([i,q])=>{window.__Q=q;window.__log=[];window.__hfT.closeSheet();window.__hfT.open('approvals',i)},[id,Q||{}]);await wait(600)};
 const press=(p,act)=>p.evaluate(async act=>{const t=Date.now(),bt=document.querySelector('[data-decide="'+act+'"]');if(!bt)return {no:1};bt.click();const lab=(document.querySelector('[data-decide="'+act+'"]')||{}).textContent,react=Date.now()-t;while(document.querySelector('#layer .sheet')&&[...document.querySelectorAll('[data-decide]')].some(x=>x.disabled)&&Date.now()-t<30000)await new Promise(r=>setTimeout(r,10));return {ms:Date.now()-t,react,lab,toast:[...document.querySelectorAll('#toast,.toast')].map(x=>x.textContent).join('|')}},act);
 const mid={status:'결재 진행',step:1,history:[h('채진아','승인')]};
 const T=[0,300,1000,2100,3000],C=[...T.map(d=>({n:'지연 '+d,q:{d},act:'승인',d})),{n:'읽기 응답 없음',q:{hang:1},act:'승인',nw:1},{n:'읽기가 늘 캐시',q:{cache:1},act:'승인',nw:1},{n:'반려 3초',q:{d:3000},act:'반려'},{n:'검토 건너뜀 3초',q:{d:3000},act:'건너뜀',x:{}}];
 const ex={};C.forEach((c,i)=>{ex['approvals/x'+i]=ap('u_jjh','느림 '+i,c.x||mid)});['e1','e2','e3','e4'].forEach(i=>{ex['approvals/'+i]=ap('u_cja','엇갈림 '+i)});ex['approvals/k1']=ap('u_jjh','검토 느림');ex['approvals/k2']=ap('u_jjh','검토 무응답');ex['approvals/h1']=ap('u_cja','삭제 무응답');
 const [N,O]=await Promise.all([boot(HTML,ex,['admin','cja']),boot(OLD,ex,['admin'])]);
 const run=async B=>{const out=[];for(let i=0;i<C.length;i++){const c=C[i];if(B===O&&c.nw){out.push(null);continue}await openAp(B.P.admin,'x'+i,c.q);const r=await press(B.P.admin,c.act);r.log=await B.P.admin.evaluate(i=>window.__log.filter(x=>x.endsWith('/x'+i)).map(x=>x.split(' ')[0]).slice(0,3).join(),i);await wait(200);r.st=(await B.doc('x'+i)).status;out.push(r)}return out};
 const [n,o]=await Promise.all([run(N),run(O)]);
 console.log('| 호출당 지연 | 라이브 | 새 판 | 새 판 호출 |');C.forEach((c,i)=>console.log(`| ${c.n} | ${o[i]?o[i].ms+'ms':'-'} | ${n[i].ms}ms | ${n[i].log} |`));
 C.forEach((c,i)=>ok(`${c.n}: ${c.act} 됨 · 누르자마자 ‘처리 중…’ · 읽기 1번+저장 1번 · 맡기 없음`,n[i].st===(c.act==='승인'?'승인':c.act==='반려'?'반려':'결재 진행')&&n[i].lab==='처리 중…'&&n[i].react<250&&n[i].log==='get,set'&&!/인터넷|못했어요/.test(n[i].toast),n[i]));
 C.forEach((c,i)=>{if(o[i])ok(`${c.n}: 라이브보다 더 걸린 시간이 min(지연,1.5초) 안`,n[i].ms-o[i].ms<=Math.min(c.q.d||0,1500)+350,[n[i].ms,o[i].ms])});
 ok('읽기 응답이 없어도 1.5초 남짓에 승인',n[5].ms<2200,n[5]);
 // 채진아 검토
 for(const [id,q] of [['k1',{d:3000}],['k2',{hang:1}]]){await openAp(N.P.cja,id,q);const r=await press(N.P.cja,'승인');await wait(200);const x=await N.doc(id);ok(`채진아 검토 (${q.hang?'읽기 응답 없음':'3초'}): 됨`,x.status==='결재 진행'&&x.step===1&&r.ms<5000,[r,x.status])}
 // 저장 9초: [승인 저장, 삭제 저장, 누가 먼저 누름]
 for(const [id,sa,sd,first] of [['e1',0,9000,'del'],['e2',9000,0,'ok'],['e3',9000,0,'del0'],['e4',9000,8000,'ok']]){const A=N.P.admin,K=N.P.cja;await openAp(A,id,{d:200,s:sa||200});await openAp(K,id,{d:200,s:sd||200});await K.evaluate(()=>{window.__TT='';if(!window.__TO){window.__TO=new MutationObserver(()=>{window.__TT+=' '+[...document.querySelectorAll('#toast,.toast')].map(x=>x.textContent).join(' ')});window.__TO.observe(document.body,{childList:true,subtree:true,characterData:true})}document.querySelector('[data-apdel]').click()});await wait(300);
  const del=()=>K.evaluate(()=>document.querySelector('.okask [data-ok="1"]').click()),app=()=>A.evaluate(()=>{const x=document.querySelector('[data-decide="승인"]');if(x)x.click()});
  if(first==='ok'){await app();await wait(600);await del()}else{await del();await wait(first==='del0'?50:600);await app()}await wait(12000);
  const x=await N.doc(id),t=await K.evaluate(()=>window.__TT),list=await K.evaluate(i=>window.__hfT.S().approvals.some(a=>a.id===i&&a.status==='승인'),id);
  ok(`저장 9초 · 승인 저장 ${sa||200}ms·삭제 저장 ${sd||200}ms·${first==='ok'?'승인':'삭제'} 먼저 누름: 승인이 남고 직원 목록에도 보임 · 직원에게 알림`,x.status==='승인'&&x.history.length===2&&list&&/결재가 시작돼 삭제되지 않았어요/.test(t),[x.status,x.history.length,x.authorDel,list,t.slice(-200)])}
 // 삭제: 못 읽으면 하지 않음 · '인터넷 끊김' 이라고 하지 않음
 {const K=N.P.cja;await openAp(K,'h1',{hang:1});await K.evaluate(()=>document.querySelector('[data-apdel]').click());await wait(300);await K.evaluate(()=>document.querySelector('.okask [data-ok="1"]').click());await wait(10700);const t=await K.evaluate(()=>[...document.querySelectorAll('#toast,.toast')].map(x=>x.textContent).join('|')),x=await N.doc('h1');ok('삭제 전 읽기 응답이 없으면 삭제하지 않음 · 버튼 다시 눌림 · ‘인터넷’ 문구 없음',!x.authorDel&&/확인하지 못해 삭제하지 않았어요/.test(t)&&!/인터넷/.test(t)&&await K.evaluate(()=>!document.querySelector('[data-apdel]').disabled),t)
  await openAp(K,'h1',{d:3000});await K.evaluate(()=>document.querySelector('[data-apdel]').click());await wait(300);const t0=Date.now();await K.evaluate(()=>document.querySelector('.okask [data-ok="1"]').click());await K.waitForFunction(()=>!document.querySelector('#layer .sheet'),null,{timeout:20000});console.log('참고: 호출당 3초에서 삭제 '+(Date.now()-t0)+'ms');ok('호출당 3초에서도 삭제됨',((await N.doc('h1')).authorDel||{}).on===true)}
 // 결재 목록이 끝내 안 오거나 오류여도 결재 알림은 뜸
 for(const m of ['err','never']){const p=await N.ctx.newPage();await p.addInitScript(`window.confirm=()=>false;window.__NOLIST='${m}';window.__TT='';setInterval(()=>{document.querySelectorAll('#toast,.toast').forEach(x=>{if(!window.__TT.includes(x.textContent))window.__TT+='|'+x.textContent})},60);window.__MOCKUSER=${JSON.stringify(USERS.admin)};window.__MOCKEXACT=true;`+MOCK+WRAP);await p.goto('http://hf.test/');await wait(6000);const a=await p.evaluate(()=>window.__TT);if(m==='never')await wait(14000);const z=await p.evaluate(()=>window.__TT);ok(m==='err'?'결재 목록이 오류면 결재 알림을 바로 띄움':'결재 목록이 안 오면 15초 뒤 결재 알림을 띄움',z.includes('시험 삭제 채진아')&&(m==='err')===a.includes('시험 삭제 채진아'),[a,z]);await p.close()}
 // 없는 문서의 부분 저장은 거절 (문서가 새로 생기지 않음)
 {const r=await N.P.cja.evaluate(async()=>{const db=await window.claude.use('db');try{await db.doc('approvals/none').update({a:1});return 'made'}catch(e){return e.code}});ok('없는 서류에 표시를 더하면 거절되고 새로 생기지 않음',r==='invalid_argument'&&!(await N.doc('none')),r)}
 ok('화면 오류 없음',errs.length===0,errs);await b.close();const bad=R.filter(x=>!x).length;console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad} · 실패 ${bad}`);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
