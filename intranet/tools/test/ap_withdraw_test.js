// 전자결재 회수 시험 (대표 결정 2026-11-25, v0.99-75): node intranet/tools/test/ap_withdraw_test.js [index.html]
// 가짜 공용 저장소(mock.js)에서만 · 지어낸 자료만
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||__dirname+'/../../index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');const SHOT=process.env.HF_SHOT||'';
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-10T00:00:00Z",T1="2026-12-28T01:00:00.000Z";
const NM={u_jjh:"정진혁",u_bom:"이봄이",u_cja:"채진아",u_boss:"최윤수"};
const FIX=[["검토","채진아"],["결재","최윤수"],["최종결재","신혜현"]];
const line=by=>FIX.filter((x,i)=>i===2||x[1]!==NM[by]).map(x=>({role:x[0],name:x[1]}));
const h=(name,result)=>({at:"2026-12-28T02:00:00.000Z",by:name==="채진아"?"u_cja":"u_boss",name,result,note:""});
const ap=(by,title,x)=>Object.assign({kind:"기안품의서 (현장)",title,status:"결재 대기",step:0,pno:"P-2611-901",ref:"시험 현장",amount:150000,vendor:"시험상사",body:"시험 내용",createdBy:by,createdAt:T1,updatedAt:T1,docNo:"26-12-77",approver:"신혜현",reviewer:"",aline:line(by),history:[],files:[{id:"as_x",name:"시험.txt",type:"text/plain",size:3}]},x||{});
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",joined:"2023-02-20",annual:15},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장",joined:"2023-12-01",annual:15},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",joined:"2020-06-15",annual:15},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "projects/p1":{no:"P-2611-901",title:"시험 현장",custName:"홍길동",custCode:"C-2611-901",stage:"시공",mgr:"정진혁",contractAmt:"33000000",cat:"주거",inq:"2026-11-01",work:"욕실",files:[],updatedAt:T0,__at:T0},
 "notify/n1":{to:["최윤수"],kind:"결재 차례",name:"시험 회수 채진아",work:"기안 채진아",apId:"w_cja",by:"u_cja",at:T1,readBy:{}},
 "approvals/w_cja":ap("u_cja","시험 회수 채진아"),
 "approvals/w_jjh":ap("u_jjh","시험 회수 정진혁"),
 "approvals/w_bom":ap("u_bom","시험 회수 이봄이 휴가",{kind:"휴가신청서",leave:"연차",from:"2026-12-31",to:"2026-12-31",days:1,pno:"",amount:"",docNo:""}),
 "approvals/w_boss":ap("u_boss","시험 회수 대표기안"),
 "approvals/w_sal":ap("u_boss","시험 급여 총액",{kind:"기안품의서 (본사)",pno:"본사",hqlines:[{item:"급여",amount:1000}],amount:1000}),
 "approvals/d_rev":ap("u_jjh","시험 검토끝",{status:"결재 진행",step:1,history:[h("채진아","승인")]}),
 "approvals/d_skip":ap("u_jjh","시험 건너뜀",{status:"결재 진행",step:1,history:[h("채진아","건너뜀")]}),
 "approvals/d_ok":ap("u_jjh","시험 승인끝",{status:"승인",step:2,pcSynced:T1,cfSynced:T1,history:[h("채진아","승인"),h("최윤수","승인"),h("신혜현","승인")]}),
 "approvals/d_no":ap("u_jjh","시험 반려됨",{status:"반려",step:1,history:[h("채진아","승인"),h("최윤수","반려")]}),
 "approvals/d_re":ap("u_jjh","시험 반려뒤 다시올림",{history:[h("채진아","승인"),h("최윤수","반려"),{at:T1,by:"u_jjh",name:"정진혁",result:"다시 올림",note:""}]}),
 "approvals/r1":ap("u_cja","시험 동시 하나"),"approvals/r2":ap("u_cja","시험 동시 둘"),"approvals/r3":ap("u_cja","시험 동시 셋"),"approvals/r4":ap("u_cja","시험 동시 넷"),"approvals/r5":ap("u_cja","시험 옛화면"),"approvals/r6":ap("u_jjh","시험 저장실패"),"approvals/r7":ap("u_cja","시험 다시올린 옛창",{pno:"본사",ref:""}),"approvals/ok1":ap("u_cja","시험 보통 승인")};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x)))};
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));
 // claude.ai 처럼 window.confirm 은 바로 false → okAsk 의 화면 안 확인창
 async function open(who,ms,vp){const p=await ctx.newPage();if(vp)await p.setViewportSize(vp);p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자 '+d.type());d.dismiss()});await p.addInitScript(`window.confirm=()=>false;window.__T=[];window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK);await p.goto('http://hf.test/');await wait(ms||8000);return p}
 const go=async(p,x,ms)=>{await p.evaluate(v=>{location.hash=v},x);await wait(ms||900)};
 const openAp=async(p,id)=>{await p.evaluate(i=>{window.__hfT.closeSheet();window.__hfT.open('approvals',i)},id);await wait(700)};
 const info=p=>p.evaluate(()=>{const f=document.getElementById('apInline'),L=document.getElementById('layer');return {open:!!document.querySelector('#layer .sheet'),wd:document.querySelectorAll('#layer [data-apwd]').length,dec:document.querySelectorAll('#layer [data-decide]').length,save:(document.getElementById('saveSheet')||{}).textContent||'',text:L?L.innerText:'',flowOn:document.querySelectorAll('#layer .flow .on,#layer .flow .done').length,paper:f?(f.__apHtml||''):''}});
 const toastT=p=>p.evaluate(()=>[...document.querySelectorAll('#toast,.toast,[class*=toast]')].map(x=>x.textContent).join(' | '));
 const wdAsk=async p=>{await p.locator('#layer [data-apwd]').click();await wait(250)};const yes=p=>p.locator('.okask [data-ok="1"]').click();
 const rows=(p)=>p.evaluate(()=>[...document.querySelectorAll('#view .tablebox tbody tr')].map(x=>x.innerText.replace(/\s+/g,' ')));
 const same=(a,b,ks)=>ks.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));const KEEP=["kind","title","step","pno","ref","amount","vendor","body","createdBy","createdAt","docNo","approver","reviewer","aline","files","from","to","days","leave"];
 const BEFORE=await D();const A=await open('admin',12000);let d;
 const n0=(await A.evaluate(()=>[...document.querySelectorAll('.nav a[href="#approvals"] .cnt')].map(x=>+x.textContent)[0]));
 ok('대표 홈: 회수 전에는 결재 차례 알림이 보임',await A.evaluate(()=>document.body.innerText.includes('시험 회수 채진아')));
 const P={};for(const w of ['jjh','bom','cja'])P[w]=await open(w,8000);
 const OWN={jjh:'w_jjh',bom:'w_bom',cja:'w_cja'};
 // 남의 문서 · 이미 결재된 문서
 for(const [w,ids] of [['jjh',['d_rev','d_skip','d_ok','d_no']],['cja',['w_jjh','w_bom','d_rev','d_ok','d_no']]]){for(const id of ids){await openAp(P[w],id);const s=await info(P[w]);ok(`${USERS[w].name}: ${id} 에 회수 버튼 없음`,s.open&&s.wd===0,s.wd)}}
 for(const id of ['w_jjh','w_cja','d_rev']){await openAp(A,id);const s=await info(A);ok(`대표: 남이 올린 ${id} 에 회수 버튼 없음 · 결재 버튼은 그대로`,s.open&&s.wd===0&&s.dec>0,s)}
 for(const w of ['jjh','bom'])for(const id of ['w_cja','w_sal']){await openAp(P[w],id);ok(`${USERS[w].name}: 남의 서류 ${id} 는 열리지 않음 (권한 그대로)`,!(await info(P[w])).open)}
 await openAp(P.cja,'w_sal');ok('채진아: 대표가 올린 급여 결재 보기 규칙 그대로 (회수 버튼 없음)',(await info(P.cja)).wd===0);
 await openAp(P.jjh,'d_re');ok('정진혁: 반려 뒤 다시 올려 아직 아무도 안 본 서류는 회수 가능',(await info(P.jjh)).wd===1);
 // 취소하면 그대로
 await openAp(P.jjh,'w_jjh');await wdAsk(P.jjh);ok('확인창은 화면 안에 뜸 · ‘지우지 않고’ 안내',/지우지 않고/.test(await P.jjh.locator('.okask').innerText()));await P.jjh.locator('.okask [data-ok="0"]').click();await wait(400);ok('취소하면 저장 없음',JSON.stringify((await D())['approvals/w_jjh'])===JSON.stringify(SEED['approvals/w_jjh']));
 // 회수
 for(const w of ['jjh','bom','cja']){const id=OWN[w];await openAp(P[w],id);let s=await info(P[w]);ok(`${USERS[w].name}: 결재 전 내 서류에 회수 버튼`,s.wd===1);await wdAsk(P[w]);await yes(P[w]);await wait(1300);d=await D();const n=d['approvals/'+id],o=BEFORE['approvals/'+id],hh=n.history[n.history.length-1];
  ok(`${USERS[w].name}: 상태만 ‘회수’ · 누가·언제 기록 · 번호·내용·결재선·첨부 그대로`,n.status==='회수'&&n.history.length===1&&hh.result==='회수'&&hh.by===USERS[w].id&&hh.name===USERS[w].name&&!isNaN(Date.parse(hh.at))&&same(n,o,KEEP)&&Object.keys(o).every(k=>k in n),n);
  s=await info(P[w]);ok(`${USERS[w].name}: 회수 뒤 창 — 회수 버튼 없음 · ‘고쳐서 다시 올리기’ · 보관 안내`,s.wd===0&&s.save==='고쳐서 다시 올리기'&&/지우지 않고 보관/.test(s.text),s.save);
  ok(`${USERS[w].name}: 종이에 결재 도장·이름·대결 글자 없음 (기안 칸만)`,s.paper.length>500&&!/대결|alt="[^"]* 사인"/.test(s.paper)&&['최윤수','신혜현'].every(x=>!s.paper.includes(x))&&(s.paper.match(/<td class="sg"><\/td>/g)||[]).length===3,s.paper.length);
  await P[w].evaluate(()=>window.__hfT.closeSheet());await go(P[w],'#approvals',1200);ok(`${USERS[w].name}: 올린 사람 목록에 ‘회수’로 보임`,(await rows(P[w])).some(x=>x.includes(o.title)&&x.includes('회수')));}
 // 대표 쪽
 await A.evaluate(()=>window.__hfT.closeSheet());await go(A,'#home',1500);
 ok('대표: 메뉴 건수가 3건 줄어듦',(await A.evaluate(()=>+document.querySelector('.nav a[href="#approvals"] .cnt').textContent))===n0-3,n0);
 ok('대표 홈: 회수된 서류의 대기·알림 줄 없음',await A.evaluate(()=>!/시험 회수 (채진아|정진혁|이봄이)/.test([...document.querySelectorAll('#view section,.redbar')].filter(x=>!/최근 활동/.test(x.innerText.slice(0,30))).map(x=>x.innerText).join(' '))));
 await go(A,'#approvals',1200);ok('대표: 전체 목록에 회수 서류가 보임',(await rows(A)).filter(x=>/시험 회수 (채진아|정진혁|이봄이)/.test(x)&&x.includes('회수')).length===3);
 await A.locator('[data-filter="__mine"]').click();await wait(600);ok('대표: ‘내가 결재할 것’에 회수 서류 없음',!(await rows(A)).some(x=>/시험 회수 (채진아|정진혁|이봄이)/.test(x)));
 await A.locator('[data-filter="회수"]').click();await wait(600);ok('대표: ‘회수’ 고르기 3건',(await rows(A)).length===3);await A.locator('[data-filter=""]').first().click();
 await openAp(A,'w_cja');{const s=await info(A);ok('대표: 회수 서류 열림 · 승인·반려·회수 버튼 없음 · 고치기 잠김',s.open&&s.dec===0&&s.wd===0&&s.save==='',s)}
 // 후속 처리 없음
 for(const x of ['#cal','#home','#approvals'])await go(A,x,3500);d=await D();
 ok('후속 처리 없음: 연차 캘린더·원가(ppriv)·결재 원본 표시 없음',!Object.keys(d).some(k=>k.startsWith('cal/')&&d[k].lvAp==='w_bom')&&!((((d['ppriv/p1']||{}).pc||{}).post)||[]).some(r=>/^w_/.test(r.apId||''))&&['w_cja','w_jjh','w_bom'].every(i=>!d['approvals/'+i].pcSynced&&!d['approvals/'+i].cfSynced));
 {const m=await A.evaluate(()=>{const S=window.__hfT.S(),{pjMoney,leaveInfo}=window.__hfT;return {b:pjMoney(S.projects.find(p=>p.no==='P-2611-901')).build,want:S.approvals.filter(x=>x.pno==='P-2611-901'&&!['반려','회수'].includes(x.status)).reduce((t,x)=>t+Number(x.amount),0),lv:leaveInfo('이봄이').wait}});ok('회수 서류는 공사 원가 합계·연차 결재 중 일수에서 빠짐',m.b===m.want&&m.b>0&&!m.lv,m)}
 ok('백업 묶음에 회수 서류가 들어감',await A.evaluate(()=>window.__hfT.S().approvals.filter(a=>a.status==='회수').length===3)&&/cols=\["projects","customers","quotes","sites","approvals"/.test(HTML));
 // 대표 본인 기안
 await openAp(A,'w_boss');ok('대표: 본인이 올린 결재 전 서류엔 회수 버튼',(await info(A)).wd===1);await wdAsk(A);await yes(A);await wait(1200);ok('대표: 본인 서류 회수됨',(await D())['approvals/w_boss'].status==='회수');
 // 창을 열어 둔 채 회수됨
 await openAp(A,'r1');ok('대표가 r1 을 열어 둠 (승인 버튼 있음)',(await info(A)).dec===2);await openAp(P.cja,'r1');await wdAsk(P.cja);await yes(P.cja);await wait(1500);ok('열려 있던 대표 창의 승인 버튼이 사라짐',(await info(A)).dec===0);
 // 옛 목록을 띄운 대표 화면 (실시간 소식이 끊김) → 승인 막힘
 {const B2=await ctx.newPage();B2.on('pageerror',e=>errs.push('old: '+e.message));await B2.addInitScript(`window.confirm=()=>false;window.BroadcastChannel=class{postMessage(){}close(){}};window.__MOCKUSER=${JSON.stringify(USERS.admin)};window.__MOCKEXACT=true;`+MOCK);await B2.goto('http://hf.test/');await wait(9000);await openAp(B2,'r5');
  await openAp(P.cja,'r5');await wdAsk(P.cja);await yes(P.cja);await wait(1200);const w1=JSON.stringify((await D())['approvals/r5']);ok('옛 화면: 회수 뒤에도 승인 버튼이 남아 있음 (시험 조건)',(await info(B2)).dec===2);
  await B2.locator('[data-decide="승인"]').click();await wait(1500);ok('옛 화면에서 승인을 눌러도 막히고 서류는 회수 그대로',JSON.stringify((await D())['approvals/r5'])===w1&&w1.includes('회수'));ok('옛 화면: 안내 + 회수된 모습으로 바뀜',/회수한 서류라/.test(await toastT(B2))&&(await info(B2)).dec===0,await toastT(B2));
  // 회수 → 고쳐 다시 올림 → 옛 창의 승인: 바뀐 내용을 다시 보게
  await openAp(B2,'r7');await openAp(P.cja,'r7');await wdAsk(P.cja);await yes(P.cja);await wait(1200);await P.cja.fill('#sheetForm [data-k="title"]','시험 고친 제목');await P.cja.locator('#saveSheet').click();await wait(1500);d=await D();let n=d['approvals/r7'];
  ok('회수 → 고쳐서 다시 올리기: 결재 대기 · 같은 서류·번호 · 기록 이어짐',n.status==='결재 대기'&&n.step===0&&n.title==='시험 고친 제목'&&n.docNo==='26-12-77'&&n.history.map(x=>x.result).join()==='회수,다시 올림',n);
  await B2.locator('[data-decide="승인"]').click();await wait(1500);ok('옛 내용을 보던 창의 승인은 멈추고 다시 확인하게 함',(await D())['approvals/r7'].status==='결재 대기'&&/바뀌었어요/.test(await toastT(B2)),await toastT(B2));
  await B2.locator('[data-decide="승인"]').click();await wait(1500);n=(await D())['approvals/r7'];ok('다시 확인한 뒤에는 정상 승인',n.status==='승인'&&n.title==='시험 고친 제목',n.status);await B2.close()}
 // 동시 누름 ① 대표가 먼저 승인, 직원 화면은 옛 모습
 {const C2=await ctx.newPage();C2.on('pageerror',e=>errs.push('oldc: '+e.message));await C2.addInitScript(`window.confirm=()=>false;window.BroadcastChannel=class{postMessage(){}close(){}};window.__MOCKUSER=${JSON.stringify(USERS.cja)};window.__MOCKEXACT=true;`+MOCK);await C2.goto('http://hf.test/');await wait(8000);await openAp(C2,'r2');ok('채진아 옛 화면: 회수 버튼 있음 (시험 조건)',(await info(C2)).wd===1);
  await openAp(A,'r2');await A.locator('[data-decide="승인"]').click();await wait(1300);const w2=JSON.stringify((await D())['approvals/r2']);await wdAsk(C2);await yes(C2);await wait(9500);ok('이미 승인된 서류는 회수되지 않고 승인 그대로',(x=>x.status==='승인'&&JSON.stringify(x.history)===JSON.stringify(JSON.parse(w2).history)&&x.history.length===2)((await D())['approvals/r2']));ok('회수 막힘을 알려 줌 · 버튼 사라짐',/결재가 시작돼서|이미 결재/.test(await toastT(C2))||(await info(C2)).wd===0);await C2.close()}
 // 동시 누름 ② 같은 순간, 저장이 1.5초 걸리는 망에서 (읽기와 쓰기 사이에 끼어듦)
 for(const [id,first] of [['r3','wd'],['r4','ok']]){await openAp(A,id);await openAp(P.cja,id);await wdAsk(P.cja);for(const p of [A,P.cja])await p.evaluate(()=>{window.__MOCKSLOW={"approvals/":1500}});
  const X=[()=>yes(P.cja),()=>A.locator('[data-decide="승인"]').click()];if(first==='ok')X.reverse();await X[0]();await wait(120);await X[1]().catch(()=>{});await wait(13000);for(const p of [A,P.cja])await p.evaluate(()=>{window.__MOCKSLOW=null});
  const n=(await D())['approvals/'+id],rs=n.history.map(x=>x.result).join();ok(`같은 순간(${first==='wd'?'회수':'승인'} 먼저): 먼저 누른 쪽 하나만 남음`,first==='wd'?(n.status==='회수'&&rs==='회수'):(n.status==='승인'&&rs==='승인,승인'),[n.status,rs])}
 // 보통 승인 그대로 · 맡기 기능이 없는 환경에서도
 await A.evaluate(()=>{window.__MOCKNOLEASE=true});await openAp(A,'ok1');await A.locator('[data-decide="승인"]').click();await wait(1500);{const n=(await D())['approvals/ok1'];ok('회수와 상관없는 서류는 예전처럼 승인 한 번에 두 칸',n.status==='승인'&&n.history.length===2,n)}await A.evaluate(()=>{window.__MOCKNOLEASE=false});
 // 저장 실패
 await openAp(P.jjh,'r6');await P.jjh.evaluate(()=>{window.__MOCKFAIL={"approvals/":{code:"unavailable",message:"x"}}});await wdAsk(P.jjh);await yes(P.jjh);await wait(1200);{const s=await info(P.jjh);ok('회수 저장 실패: 알려 주고 창·버튼 그대로 · 서류 그대로',s.wd===1&&/회수하지 못했어요/.test(await toastT(P.jjh))&&(await D())['approvals/r6'].status==='결재 대기',await toastT(P.jjh))}await P.jjh.evaluate(()=>{window.__MOCKFAIL=null});
 // 390px
 {const M=await open('jjh',8000,{width:390,height:844});await openAp(M,'r6');const g=await M.evaluate(()=>{const e=document.querySelector('[data-apwd]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),s=document.querySelector('#layer .sheet');return {l:r.left,r:r.right,h:r.height,w:r.width,over:s.scrollWidth-s.clientWidth,doc:document.documentElement.scrollWidth,hit:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===e}});ok('390px: 회수 버튼이 화면 안에 있고 눌림 · 가로 넘침 없음',!!g&&g.l>=0&&g.r<=390&&g.h>=40&&g.over<=1&&g.doc<=391&&g.hit,g);if(SHOT)await M.screenshot({path:SHOT+'/wd390a.png'});
  await wdAsk(M);if(SHOT)await M.screenshot({path:SHOT+'/wd390b.png'});await yes(M);await wait(1300);await M.evaluate(()=>{const e=document.getElementById('apWdNote');e&&e.scrollIntoView({block:'center'})});if(SHOT)await M.screenshot({path:SHOT+'/wd390c.png'});ok('390px: 회수됨',(await D())['approvals/r6'].status==='회수'&&await M.evaluate(()=>document.documentElement.scrollWidth<=391));await M.close()}
 d=await D();ok('결재 문서 수 그대로 · 처음 있던 문서 하나도 안 지워짐',Object.keys(d).filter(k=>k.startsWith('approvals/')).length===Object.keys(BEFORE).filter(k=>k.startsWith('approvals/')).length&&Object.keys(BEFORE).every(k=>k in d));
 ok('결재 기록은 앞줄 그대로 뒤에만 더해짐',Object.keys(BEFORE).filter(k=>k.startsWith('approvals/')).every(k=>JSON.stringify(d[k].history.slice(0,BEFORE[k].history.length))===JSON.stringify(BEFORE[k].history)));
 const den=[];for(const p of Object.values(P))den.push(...await p.evaluate(()=>window.__mockDenied.filter(x=>x.startsWith('approvals'))));ok('직원 회수가 접근 규칙에 막히지 않음',den.length===0,den);
 ok('막히는 대화상자·화면 오류 없음',errs.length===0,errs);
 await b.close();const bad=R.filter(r=>r[0]==='실패');console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad.length} · 실패 ${bad.length}`);process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(2)});
