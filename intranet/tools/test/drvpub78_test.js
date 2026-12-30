// 드라이브 현장 목록 공용 한 벌 시험 (2026-12-30, v0.99-78): node intranet/tools/test/drvpub78_test.js [새 index.html] [옛 index.html(비교용)]
// 가짜 공용 저장소(mock.js)만 씀
const {chromium}=require('playwright');const fs=require('fs');
const NEW=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8'),OLD=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):null;
const MOCK0=fs.readFileSync(__dirname+'/mock.js','utf8'),MOCK=MOCK0.replace('function write(path,val){','window.__w=[];function write(path,val){window.__w.push(path);');if(MOCK===MOCK0)throw new Error('mock 모양이 바뀜');
const RULES=eval(fs.readFileSync(__dirname+'/perm1113_test.js','utf8').match(/const RULES=(\[\[[\s\S]*?\}\)\));/)[1]);
const T='2026-11-16T09:00:00Z',PUB='cgrant/drvsite/d/';
const it=(id,o)=>Object.assign({id,t:id+'.pdf',m:'application/pdf',mod:'2026-11-14',pno:'',proj:'2026-11 시험 현장',path:'2026년 / 11월 / 2026-11 시험 현장 / 도면'},o||{});
const SECRET=[it('X1',{proj:'2026년 계약 및 실행내역',path:'2026년 계약 및 실행내역 / 손익'}),it('X2',{proj:'단가표',path:'단가표'}),it('X3',{proj:'인트라넷 첨부',path:'인트라넷 첨부 / 11월'})];
const MASTER={c0:{at:T,src:'목록',items:[it('A1'),it('A2'),SECRET[0]]},c1:{at:'2026-11-17T09:00:00Z',src:'목록',items:[SECRET[1],it('B1',{proj:'2026-10 둘째 현장',path:'2026 년 / 10 월 / 2026-10 둘째 현장'}),it('B2',{pno:'P-2611-901',path:''})]},c2:{at:T,src:'목록',items:[SECRET[2]]}};
const OPEN={c0:['A1','A2'],c1:['B1','B2'],c2:[]};const strip=()=>Object.fromEntries(Object.entries(MASTER).map(([k,d])=>[k,Object.assign({},d,{items:d.items.filter(x=>OPEN[k].includes(x.id))})]));
const BASE={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",inq:"2026-11-01",updatedAt:T},"customers/c1":{code:"C-2611-901",name:"홍길동",mgr:"정진혁",status:"진행중",stage:"1-상담영업",inq:"2026-11-01",tel:"",addr:"",updatedAt:T}};
const seedOf=(who)=>{const S=JSON.parse(JSON.stringify(BASE));Object.entries(MASTER).forEach(([k,v])=>S['acct/_drv/site/'+k]=v);who.forEach(u=>Object.entries(strip()).forEach(([k,v])=>S['acct/u_'+u+'/drvsite/'+k]=v));return S};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false}},ST=['jjh','bom','cja'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));let bad=0,cnt=0;const ok=(n,v,x)=>{cnt++;if(!v)bad++;console.log(v?'통과':'실패',n,v?'':String(x===undefined?'':x).slice(0,400))},J=JSON.stringify,sj=v=>J(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort()):x);
const errs=[];
(async()=>{const b=await chromium.launch();
 const world=async(html,seed)=>{const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':html}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg|googleapis|gstatic/,r=>r.abort());
  const s=await ctx.newPage();await s.goto('http://hf.test/seed');await s.evaluate(([a,r])=>{localStorage.setItem('mockdb',JSON.stringify(a));localStorage.setItem('mockrules',JSON.stringify(r))},[seed,RULES]);
  const D=async()=>JSON.parse(await s.evaluate(()=>localStorage.getItem('mockdb')));const edit=async f=>{const d=await D();f(d);await s.evaluate(x=>{localStorage.setItem('mockdb',x);new BroadcastChannel('mockdb').postMessage(null)},J(d))};
  const open=async(who,ms,extra)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));await p.addInitScript(`window.__MOCKUSER=${J(USERS[who])};`+MOCK+(extra||''));await p.goto('http://hf.test/');await wait(ms||7000);return p};
  return {ctx,D,edit,open}};
 const see=async p=>{await p.evaluate(()=>{location.hash='#home'});await wait(300);await p.evaluate(()=>{location.hash='#sitedocs'});await wait(1500);const o={};const keys=await p.evaluate(()=>[...document.querySelectorAll('[data-dsopen]')].map(x=>x.dataset.dsopen+'|'+x.innerText.replace(/\s+/g,' ')));
  for(const k of keys){const id=k.split('|')[0];await p.evaluate(i=>{const t=[...document.querySelectorAll('[data-dsopen]')].find(x=>x.dataset.dsopen===i);if(t.getAttribute('aria-expanded')!=='true')t.click()},id);await wait(250);o[k]=await p.evaluate(()=>[...document.querySelectorAll('[data-dpv]')].map(a=>a.dataset.dpv+':'+a.textContent).sort())}
  o.hint=await p.evaluate(()=>((document.body.innerText.match(/목록 갱신 [^\n]*/)||[])[0]||''));o.menu=await p.evaluate(()=>!!document.querySelector('a[href="#sitedocs"]'));return o};
 const core=v=>J(Object.entries(v).map(([k,x])=>[k.split('|')[0],x]).sort());/* 묶음 이름표는 프로젝트 목록이 온 뒤 붙으므로 빼고 비교 */const until=async(f,ms)=>{const e=Date.now()+(ms||60000);while(Date.now()<e){if(await f())return true;await wait(500)}return false};
 const files=v=>Object.entries(v).filter(([k])=>k.includes('|')).flatMap(([,x])=>x).length;
 const pubW=p=>p.evaluate(()=>window.__w.filter(x=>x.startsWith('cgrant/drvsite')));const ownW=p=>p.evaluate(()=>window.__w.filter(x=>/^acct\/[^/]+\/drvsite/.test(x)));
 const legacySame=async(W,S)=>{const d=await W.D(),f=o=>sj(Object.fromEntries(Object.entries(o).filter(([k])=>/^acct\/u_[^/]+\/drvsite/.test(k))));return f(d)===f(S)};

 // ① 공용 칸이 빈 채로 직원이 먼저 열기 → 옛 사본으로 보임
 const S1=seedOf(['jjh','cja','bom']);const W=await world(NEW,S1);const P={},V0={};
 for(const w of ST){P[w]=await W.open(w);V0[w]=await see(P[w]);ok(`① ${w}: 공용 칸이 비었을 때 옛 사본으로 4개 보임`,files(V0[w])===4,J(V0[w]))}
 // ② 대표가 열면 공용 한 벌 → 열려 있던 직원 화면도 그대로
 const A=await W.open('admin',12000);let d=await W.D();const pk=Object.keys(d).filter(k=>k.startsWith(PUB)).sort();
 ok('② 공용 칸에 묶음 3개 + 완료 표시, 계약·단가표·첨부 묶음 없음',J(pk)===J([PUB+'_ok',PUB+'c0',PUB+'c1',PUB+'c2'])&&!/X1|X2|X3/.test(J(pk.map(k=>d[k]))),J(pk));
 ok('② 공용 내용 = 옛 직원 사본 내용과 같음',Object.keys(MASTER).every(c=>sj(d[PUB+c])===sj(S1['acct/u_jjh/drvsite/'+c])));
 ok('② 대표 화면이 직원별 사본을 쓰지 않음 · 옛 사본 그대로',(await ownW(A)).length===0&&await legacySame(W,S1));ok('② 공용 쓰기는 문서마다 한 번(4번)',(await pubW(A)).length===4,J(await pubW(A)));
 const adminSee=await see(A);ok('② 대표 화면은 전체 7개 그대로',files(adminSee)===7,J(adminSee));
 for(const w of ST)ok(`② ${w}: 공용으로 바뀐 뒤에도 같은 내용`,core(await see(P[w]))===core(V0[w]));
 // ③ 직원은 공용 칸에 못 씀
 for(const w of ST){const r=await P[w].evaluate(async()=>{const db=await window.claude.use('db'),o=[];for(const f of [()=>db.doc('cgrant/drvsite/d/c0').set({items:[]}),()=>db.doc('cgrant/drvsite/d/new').set({items:[]}),()=>db.doc('cgrant/drvsite/d/c0').update({at:'x'}),()=>db.doc('cgrant/drvsite/d/c0').delete(),()=>db.doc('cgrant/drvsite').set({a:1})])o.push(await f().then(()=>'됨',()=>'거절'));return o.join(',')});ok(`③ ${w}: 공용 칸 쓰기·고치기·지우기 5가지 모두 거절`,r==='거절,거절,거절,거절,거절',r)}
 ok('③ 거절 뒤 공용 내용 그대로',sj((await W.D())[PUB+'c0'])===sj(d[PUB+'c0']));
 // ④ 대표가 다시 열어도 쓰기 0
 await A.close();let A2=await W.open('admin',12000);ok('④ 대표가 두 번째 열어도 공용 쓰기 0',(await pubW(A2)).length===0&&(await ownW(A2)).length===0,J(await pubW(A2)));
 // ⑤ 한 묶음만 바뀜 → 1번, 새 파일이 직원에게 보임
 await W.edit(x=>{x['acct/_drv/site/c0'].items.push(it('A3'))});await until(async()=>(await pubW(A2)).length>0);await wait(6000);ok('⑤ 한 묶음만 바뀌면 그 문서 한 번만 씀',J(await pubW(A2))===J([PUB+'c0']),J(await pubW(A2)));ok('⑤ 새 파일이 직원 화면에 보임',files(await see(P.bom))===5);
 // ⑥ 대표 목록에서 묶음이 없어짐 → 공용은 그대로 (전과 같은 처리)
 await W.edit(x=>{delete x['acct/_drv/site/c1']});await wait(20000);d=await W.D();ok('⑥ 대표 목록에서 없어진 묶음: 공용에서 지우지 않고 쓰기도 없음',!!d[PUB+'c1']&&(await pubW(A2)).length===1,J(await pubW(A2)));await A2.close();
 // ⑦ 옛 사본을 모두 치워도 그대로 보임
 await W.edit(x=>Object.keys(x).forEach(k=>{if(/^acct\/u_[^/]+\/drvsite/.test(k))delete x[k]}));for(const w of ST){await P[w].reload();await wait(6000);const v=await see(P[w]);ok(`⑦ ${w}: 옛 사본이 없어도 공용으로 5개 보임`,files(v)===5&&v.hint===V0[w].hint,J(v))}
 A2=await W.open('admin',11000);ok('⑦ 옛 사본을 치운 뒤 대표가 열어도 다시 만들지 않음',!Object.keys(await W.D()).some(k=>/^acct\/u_[^/]+\/drvsite/.test(k)));
 await W.ctx.close();

 // ⑨ 저장 공간이 가득 차 공용을 다 못 씀 → 직원은 옛 사본 그대로, 원인 안내
 const S9=seedOf(['jjh','cja']),W9=await world(NEW,S9);const FULL=p=>`window.__MOCKFAIL={${J(p)}:{code:"quota_exceeded",message:"database size cap"}};window.__ts=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.className==="toast")window.__ts.push(n.textContent)}))).observe(document,{childList:true,subtree:true});`;
 const A9=await W9.open('admin',12000,FULL(PUB+'c1'));d=await W9.D();ok('⑨ 한 문서라도 못 쓰면 완료 표시를 남기지 않음',!!d[PUB+'c0']&&!d[PUB+'c1']&&!d[PUB+'_ok']);ok('⑨ 대표 화면에 저장 공간 안내',(await A9.evaluate(()=>window.__ts)).some(x=>/저장 공간이 가득 찼어요/.test(x)),J(await A9.evaluate(()=>window.__ts)));
 const J9=await W9.open('jjh',7000,FULL('mine/u_jjh/reports'));ok('⑨ 직원은 옛 사본 4개 그대로 (덜 찬 공용으로 바뀌지 않음)',files(await see(J9))===4);
 const B9=await W9.open('bom');ok('⑨ 옛 사본이 없는 직원은 채워진 만큼이라도 보임',files(await see(B9))===2);
 // ⑩ 직원이 저장할 때 가득 참
 await J9.evaluate(()=>window.__hfT.open('reports'));await wait(700);await J9.locator('#sheetForm [data-k="issue"]').first().fill('시험 글');await J9.locator('#saveSheet').click();await wait(2500);
 const n10=await J9.evaluate(()=>({n:(document.getElementById('saveNote')||{}).innerText||'',t:window.__ts}));ok('⑩ 직원 저장 실패: “저장 공간이 가득 찼어요. 대표님께 알려 주세요” (‘너무 커요’ 아님)',/저장 공간이 가득 찼어요\. 대표님께 알려 주세요/.test(n10.n)&&!/너무 커요/.test(n10.n+n10.t.join()),J(n10));
 await W9.ctx.close();

 // ⑪ 옛 버전과 비교
 if(OLD){const vs={};for(const [tag,h] of [['old',OLD],['new',NEW]]){const X=await world(h,seedOf(['jjh','cja']));const a=await X.open('admin',12000);vs[tag]={admin:await see(a)};for(const w of ST){const p=await X.open(w);vs[tag][w]=await see(p);await p.close()}await X.ctx.close()}
  for(const w of ['admin',...ST])ok(`⑪ ${w}: 옛 버전과 묶음·파일·갱신 시각·메뉴가 똑같음 (${files(vs.new[w])}개)`,J(vs.old[w])===J(vs.new[w])&&files(vs.new[w])===(w==='admin'?7:4),J(vs.old[w])+' / '+J(vs.new[w]))}
 ok('화면 오류 없음',!errs.length,errs.slice(0,5).join(' | '));await b.close();console.log(bad?`실패 ${bad}/${cnt}`:`모두 통과 ${cnt}`);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
