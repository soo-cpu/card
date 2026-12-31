// 전자결재 작성자 삭제 시험 (대표 지시 2026-12-30, v0.99-75): node intranet/tools/test/ap_delete_test.js [index.html]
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
 "notify/n1":{to:["최윤수"],kind:"결재 차례",name:"시험 삭제 채진아",work:"기안 채진아",apId:"w_cja",by:"u_cja",at:T1,readBy:{}},
 "approvals/w_cja":ap("u_cja","시험 삭제 채진아"),
 "approvals/w_jjh":ap("u_jjh","시험 삭제 정진혁"),
 "approvals/w_bom":ap("u_bom","시험 삭제 이봄이 휴가",{kind:"휴가신청서",leave:"연차",from:"2026-12-31",to:"2026-12-31",days:1,pno:"",amount:"",docNo:""}),
 "approvals/w_boss":ap("u_boss","시험 삭제 대표기안"),
 "approvals/w_sal":ap("u_boss","시험 급여 총액",{kind:"기안품의서 (본사)",pno:"본사",hqlines:[{item:"급여",amount:1000}],amount:1000}),
 "approvals/d_rev":ap("u_jjh","시험 검토끝",{status:"결재 진행",step:1,history:[h("채진아","승인")]}),
 "approvals/d_skip":ap("u_jjh","시험 건너뜀",{status:"결재 진행",step:1,history:[h("채진아","건너뜀")]}),
 "approvals/d_ok":ap("u_jjh","시험 승인끝",{status:"승인",step:2,pcSynced:T1,cfSynced:T1,history:[h("채진아","승인"),h("최윤수","승인"),h("신혜현","승인")]}),
 "approvals/d_no":ap("u_jjh","시험 반려됨",{status:"반려",step:1,history:[h("채진아","승인"),h("최윤수","반려")]}),
 "approvals/d_re":ap("u_jjh","시험 반려뒤 다시올림",{history:[h("채진아","승인"),h("최윤수","반려"),{at:T1,by:"u_jjh",name:"정진혁",result:"다시 올림",note:""}]}),
 "approvals/r1":ap("u_cja","시험 동시 하나"),"approvals/r2":ap("u_cja","시험 동시 둘"),"approvals/r3":ap("u_cja","시험 동시 셋"),"approvals/r4":ap("u_cja","시험 동시 넷"),"approvals/r5":ap("u_cja","시험 옛화면"),"approvals/r6":ap("u_jjh","시험 저장실패"),"approvals/r7":ap("u_cja","시험 다시올린 옛창",{pno:"본사",ref:""}),"approvals/v1":ap("u_cja","시험 옛저장 하나",{pno:"본사",ref:""}),"approvals/v2":ap("u_cja","시험 옛저장 둘",{pno:"본사",ref:""}),"approvals/ok1":ap("u_cja","시험 보통 승인"),
 "approvals/n1":ap("u_jjh","시험 번호 앞",{docNo:"",createdAt:"2026-12-28T03:00:00.000Z"}),"approvals/n2":ap("u_jjh","시험 번호 뒤",{docNo:"",createdAt:"2026-12-28T04:00:00.000Z"}),
 "approvals/s1":ap("u_jjh","시험 옛창 저장",{pno:"본사",ref:""}),
 "mine/u_jjh/delreq/approvals__w_jjh":{col:"approvals",id:"w_jjh",title:"시험 삭제 정진혁",reason:"시험",at:T1,by:"u_jjh",byName:"정진혁",status:"대기"},
 "acct/_trash/t/approvals__t_old":{col:"approvals",id:"t_old",data:ap("u_jjh","시험 예전 휴지통"),at:"2026-10-01T00:00:00Z",by:"u_boss",byName:"최윤수",grp:"",title:"시험 예전 휴지통"}};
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
 const info=p=>p.evaluate(()=>{const f=document.getElementById('apInline'),L=document.getElementById('layer');return {open:!!document.querySelector('#layer .sheet'),del:document.querySelectorAll('#layer [data-apdel]').length,req:document.querySelectorAll('#layer [data-delreq]').length,old:document.querySelectorAll('#layer #delAsk').length,dec:document.querySelectorAll('#layer [data-decide]').length,save:(document.getElementById('saveSheet')||{}).textContent||'',text:L?L.innerText:'',flowOn:document.querySelectorAll('#layer .flow .on,#layer .flow .done').length,paper:f?(f.__apHtml||''):''}});
 const toastT=p=>p.evaluate(()=>[...document.querySelectorAll('#toast,.toast,[class*=toast]')].map(x=>x.textContent).join(' | '));
 const delAsk=async p=>{await p.locator('#layer [data-apdel]').click();await wait(250)};const yes=p=>p.locator('.okask [data-ok="1"]').click();
 const rows=(p)=>p.evaluate(()=>[...document.querySelectorAll('#view .tablebox tbody tr')].map(x=>x.innerText.replace(/\s+/g,' ')));
 const same=(a,b,ks)=>ks.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));const KEEP=["kind","title","step","pno","ref","amount","vendor","body","createdBy","createdAt","docNo","approver","reviewer","aline","files","from","to","days","leave"];
 const gone=n=>!!(n&&n.authorDel&&n.authorDel.on===true);const noDel=o=>{const x=Object.assign({},o);delete x.authorDel;return x};
 const BEFORE=await D();const A=await open('admin',12000);let d;
 const cntA=()=>A.evaluate(()=>+((document.querySelector('.nav a[href="#approvals"] .cnt')||{}).textContent||0));const n0=await cntA();
 const DELRE=/시험 삭제 (채진아|정진혁|이봄이)/;
 ok('대표 홈: 삭제 전에는 결재 차례 알림이 보임',await A.evaluate(()=>document.body.innerText.includes('시험 삭제 채진아')));
 const P={};for(const w of ['jjh','bom','cja'])P[w]=await open(w,8000);
 const OWN={jjh:'w_jjh',bom:'w_bom',cja:'w_cja'};
 // 남의 문서 · 이미 결재된 문서
 for(const id of ['d_rev','d_skip','d_ok','d_no']){await openAp(P.jjh,id);const s=await info(P.jjh);ok(`정진혁: 결재가 시작된 ${id} 에 삭제 버튼 없음 · 예전 ‘삭제 요청’ 그대로`,s.open&&s.del===0&&s.old===0&&s.req===1,s)}
 for(const id of ['w_jjh','w_bom','d_rev','d_ok','d_no']){await openAp(P.cja,id);const s=await info(P.cja);ok(`채진아: 남의 서류 ${id} 에 삭제 버튼 없음`,s.open&&s.del===0&&s.old===0,s)}
 for(const id of ['w_jjh','w_cja','d_rev','w_boss']){await openAp(A,id);const s=await info(A);ok(`대표: ${id} 는 예전 삭제(휴지통)·결재 버튼 그대로, 작성자 삭제 버튼 없음`,s.open&&s.del===0&&s.old===1&&s.dec>0,s)}
 for(const w of ['jjh','bom'])for(const id of ['w_cja','w_sal']){await openAp(P[w],id);ok(`${USERS[w].name}: 남의 서류 ${id} 는 열리지 않음 (권한 그대로)`,!(await info(P[w])).open)}
 await openAp(P.jjh,'d_re');ok('정진혁: 반려 뒤 다시 올려 아직 아무도 안 본 서류는 삭제 가능',(await info(P.jjh)).del===1);
 // 직원이 화면을 거치지 않고 눌러도(버튼을 만들어도) 결재 시작된 서류는 안 됨
 await openAp(P.jjh,'d_rev');await P.jjh.evaluate(()=>{const b=document.createElement('button');b.dataset.apdel='d_rev';document.querySelector('#layer .sheet').appendChild(b);b.click()});await wait(700);ok('버튼을 억지로 만들어 눌러도 결재 시작된 서류는 그대로',JSON.stringify((await D())['approvals/d_rev'])===JSON.stringify(SEED['approvals/d_rev']));
 // 취소하면 그대로
 await openAp(P.jjh,'w_jjh');await delAsk(P.jjh);{const t=await P.jjh.locator('.okask').innerText();ok('확인창은 화면 안에 뜸 · 휴지통 보관·고치는 길 안내',/삭제할까요/.test(t)&&/대표 휴지통/.test(t)&&/\[저장\]/.test(t)&&!/회수/.test(t),t)}
 await P.jjh.locator('.okask [data-ok="0"]').click();await wait(400);ok('취소하면 저장 없음',JSON.stringify((await D())['approvals/w_jjh'])===JSON.stringify(SEED['approvals/w_jjh']));
 // 삭제
 for(const w of ['jjh','bom','cja']){const id=OWN[w];await go(P[w],'#approvals',1200);await openAp(P[w],id);let s=await info(P[w]);ok(`${USERS[w].name}: 결재 전 내 서류에 ‘삭제’ 버튼 (‘삭제 요청’은 겹쳐 보이지 않음)`,s.del===1&&s.req===0&&s.old===0,s);await delAsk(P[w]);await yes(P[w]);await wait(1300);d=await D();const n=d['approvals/'+id],o=BEFORE['approvals/'+id],hh=n&&n.authorDel&&n.authorDel.log[0];
  ok(`${USERS[w].name}: 원본 문서는 남음 · 누가·언제 표시만 더해지고 상태·결재선·이력·내용은 글자 하나까지 그대로`,gone(n)&&JSON.stringify(noDel(n))===JSON.stringify(o)&&hh.what==='작성자 삭제'&&hh.by===USERS[w].id&&hh.name===USERS[w].name&&!isNaN(Date.parse(hh.at))&&same(n,o,KEEP)&&Object.keys(o).every(k=>k in n),n);
  s=await info(P[w]);ok(`${USERS[w].name}: 창이 닫히고 안내가 뜸`,!s.open&&/삭제했어요/.test(await toastT(P[w])),await toastT(P[w]));
  ok(`${USERS[w].name}: 목록에서 바로 사라짐 · ‘회수’·‘작성자 삭제’ 글자도 없음`,await P[w].evaluate(t=>{const v=document.getElementById('view').innerText;return !v.includes(t)&&!/회수|작성자 삭제/.test(v)},o.title));
  await P[w].evaluate(i=>window.__hfT.open('approvals',i),id);await wait(500);ok(`${USERS[w].name}: 번호로 열려 해도 안 열림 (빈 창도 안 뜸)`,!(await info(P[w])).open);
  await go(P[w],'#home',900);ok(`${USERS[w].name}: 홈에도 없음`,await P[w].evaluate(t=>!document.getElementById('view').innerText.includes(t),o.title))}
 ok('보내 둔 삭제 요청은 끝난 것으로 정리됨',(await D())['mine/u_jjh/delreq/approvals__w_jjh'].status==='삭제함');
 await go(P.cja,'#approvals',900);ok('채진아: 전체 목록에 남이 삭제한 서류 없음',!(await rows(P.cja)).some(x=>DELRE.test(x)));
 // 대표 쪽
 await A.evaluate(()=>window.__hfT.closeSheet());await go(A,'#home',1500);
 ok('대표: 메뉴 건수가 3건 줄어듦',(await cntA())===n0-3,[n0,await cntA()]);
 ok('대표 홈: 삭제된 서류의 대기·알림 줄 없음 (화면 어디에도)',await A.evaluate(()=>!/시험 삭제 (채진아|정진혁|이봄이)/.test(document.body.innerText)));
 await go(A,'#approvals',1200);ok('대표: 전체 목록에 없음',!(await rows(A)).some(x=>DELRE.test(x)));ok('고르기 칸에 ‘회수’·‘작성자 삭제’ 없음',await A.evaluate(()=>![...document.querySelectorAll('[data-filter]')].some(x=>/회수|작성자/.test(x.textContent))));
 await A.locator('[data-filter="__mine"]').click();await wait(600);ok('대표: ‘내가 결재할 것’에 없음',!(await rows(A)).some(x=>DELRE.test(x)));await A.locator('[data-filter=""]').first().click();
 // 후속 처리 없음
 for(const x of ['#cal','#home','#approvals'])await go(A,x,3500);d=await D();
 ok('후속 처리 없음: 연차 캘린더·원가(ppriv)·결재 원본 표시 없음',!Object.keys(d).some(k=>k.startsWith('cal/')&&d[k].lvAp==='w_bom')&&!((((d['ppriv/p1']||{}).pc||{}).post)||[]).some(r=>/^w_/.test(r.apId||''))&&['w_cja','w_jjh','w_bom'].every(i=>!d['approvals/'+i].pcSynced&&!d['approvals/'+i].cfSynced));
 {const live=Object.keys(d).filter(k=>k.startsWith('approvals/')&&d[k].pno==='P-2611-901'&&d[k].status!=='반려'&&!gone(d[k])).reduce((t,k)=>t+Number(d[k].amount),0);const m=await A.evaluate(()=>{const S=window.__hfT.S(),{pjMoney,leaveInfo}=window.__hfT;return {b:pjMoney(S.projects.find(p=>p.no==='P-2611-901')).build,lv:leaveInfo('이봄이').wait}});ok('삭제한 서류는 공사 원가 합계·연차 결재 중 일수에서 빠짐',m.b===live&&m.b>0&&!m.lv,[m,live])}
 // 휴지통
 const trash=async()=>{await A.evaluate(()=>{const v=document.getElementById('trashVeil');if(v)v.remove();document.querySelector('#nav [data-trash]').click()});await wait(1000);return A.evaluate(()=>[...document.querySelectorAll('#trashVeil tbody tr')].map(x=>x.innerText.replace(/\s+/g,' ')))};
 {const L=await trash(),m=L.filter(x=>DELRE.test(x));ok('대표 휴지통에 3건 · 지운 사람·영구 보관 표시 · 완전삭제 버튼 없음 · 예전 휴지통 줄도 그대로',m.length===3&&['채진아','정진혁','이봄이'].every(n=>m.some(x=>x.includes('시험 삭제 '+n)&&x.split(n).length>=3))&&m.every(x=>/영구 보관/.test(x)&&/작성자가 결재 전에 삭제/.test(x)&&/2026|20\d\d-/.test(x))&&L.some(x=>x.includes('시험 예전 휴지통'))&&await A.evaluate(()=>document.querySelectorAll('#trashVeil [data-trashpurge]').length)===0,L);if(SHOT)await A.screenshot({path:SHOT+'/del_trash.png'})}
 const bd=(await D())['approvals/w_bom'];await A.locator('#trashVeil tr',{hasText:'시험 삭제 이봄이'}).locator('[data-trashrestore]').click();await wait(300);await yes(A);await wait(1500);
 {const n=(await D())['approvals/w_bom'];ok('되살리기: 결재 대기로 · 내용·번호·결재선 그대로 · 기록 이어짐',n.status==='결재 대기'&&n.step===0&&same(n,BEFORE['approvals/w_bom'],KEEP)&&!gone(n)&&n.history.length===0&&n.authorDel.log.map(x=>x.what+x.name).join()==='작성자 삭제이봄이,되살림최윤수'&&JSON.stringify(n.authorDel.log[0])===JSON.stringify(bd.authorDel.log[0]),n);
  ok('되살린 뒤 휴지통에서 빠짐 · 대표가 결재할 것에 다시 나옴',!(await trash()).some(x=>x.includes('시험 삭제 이봄이'))&&(await cntA())===n0-2,await cntA())}
 await A.locator('#trashVeil tr',{hasText:'시험 삭제 채진아'}).locator('[data-trsel]').check();await A.locator('[data-trmulti]').click();await wait(300);await yes(A);await wait(1500);ok('선택한 것 되살리기로도 돌아옴',!gone((await D())['approvals/w_cja']));
 {const L=await trash();ok('예전 휴지통 결재도 예전처럼 되살아남',L.some(x=>x.includes('시험 예전 휴지통')));await A.locator('#trashVeil tr',{hasText:'시험 예전 휴지통'}).locator('[data-trashrestore]').click();await wait(300);await yes(A);await wait(1200);const x=await D();ok('예전 휴지통 결재 복구 확인',!!x['approvals/t_old']&&!x['acct/_trash/t/approvals__t_old'])}
 await A.evaluate(()=>{const v=document.getElementById('trashVeil');if(v)v.remove()});
 await go(P.bom,'#approvals',900);ok('이봄이: 되살린 서류가 내 목록에 결재 대기로 다시 보임',(await rows(P.bom)).some(x=>x.includes('시험 삭제 이봄이')&&x.includes('결재 대기')));await openAp(P.bom,'w_bom');{const s=await info(P.bom);ok('되살린 서류: 다시 열림 · 종이에 삭제·되살림·대결 글자 없음 · 다시 삭제 가능',s.open&&s.del===1&&s.paper.length>500&&!/작성자 삭제|되살림|대결/.test(s.paper),[s.open,s.del,s.paper.length])}
 ok('직원 화면에는 휴지통이 없음',await P.jjh.evaluate(()=>!document.querySelector('[data-trash]')));
 // 번호: 삭제해도 뒤 서류 번호가 당겨지지 않음
 {const f=()=>A.evaluate(()=>window.__hfT.docNo('n2')),b0=await f();await openAp(P.jjh,'n1');await delAsk(P.jjh);await yes(P.jjh);await wait(1300);const b1=await f();ok('앞 서류를 삭제해도 뒤 서류의 번호는 그대로 (번호 다시 안 씀)',!!b0&&b0===b1,[b0,b1])}
 // 창을 열어 둔 채 삭제됨
 await openAp(A,'r1');ok('대표가 r1 을 열어 둠 (승인 버튼 있음)',(await info(A)).dec===2);await openAp(P.cja,'r1');await delAsk(P.cja);await yes(P.cja);await wait(1500);ok('열려 있던 대표 창이 닫히고 이유를 알려 줌',!(await info(A)).open&&/삭제한 서류/.test(await toastT(A)),await toastT(A));
 const OLD=async(who,ms)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push('old '+who+': '+e.message));await p.addInitScript(`window.confirm=()=>false;window.BroadcastChannel=class{postMessage(){}close(){}};window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;`+MOCK);await p.goto('http://hf.test/');await wait(ms);return p};
 // 옛 목록을 띄운 대표 화면 (실시간 소식이 끊김) → 승인 막힘
 {const B2=await OLD('admin',9000);await openAp(B2,'r5');
  await openAp(P.cja,'r5');await delAsk(P.cja);await yes(P.cja);await wait(1200);const w1=JSON.stringify((await D())['approvals/r5']);ok('옛 화면: 삭제 뒤에도 승인 버튼이 남아 있음 (시험 조건)',(await info(B2)).dec===2);
  await B2.locator('[data-decide="승인"]').click();await wait(1500);ok('옛 화면에서 승인을 눌러도 막히고 서류는 삭제 그대로',JSON.stringify((await D())['approvals/r5'])===w1&&w1.includes('authorDel'));ok('옛 화면: 안내 + 창 닫힘',/삭제한 서류라/.test(await toastT(B2))&&!(await info(B2)).open,await toastT(B2));
  // 창을 연 뒤 내용이 바뀐 서류의 승인은 멈춤
  await openAp(B2,'r7');await openAp(P.cja,'r7');await P.cja.fill('#sheetForm [data-k="title"]','시험 고친 제목');await P.cja.locator('#saveSheet').click();await wait(1800);ok('결재 전 서류는 삭제하지 않고 고쳐 저장할 수 있음 (안내한 길)',(await D())['approvals/r7'].title==='시험 고친 제목'&&(await D())['approvals/r7'].status==='결재 대기');
  await B2.locator('[data-decide="승인"]').click();await wait(1500);ok('옛 내용을 보던 창의 승인은 멈추고 다시 확인하게 함',(await D())['approvals/r7'].status==='결재 대기'&&/바뀌었어요/.test(await toastT(B2)),await toastT(B2));
  await B2.locator('[data-decide="승인"]').click();await wait(1500);ok('다시 확인한 뒤에는 정상 승인',(await D())['approvals/r7'].status==='승인');await B2.close()}
 // 같은 직원의 옛 창에서 저장 → 삭제한 서류가 되살아나지 않음
 {const J2=await OLD('jjh',8000);await openAp(J2,'s1');await J2.fill('#sheetForm [data-k="title"]','옛 창에서 고침');await openAp(P.jjh,'s1');await delAsk(P.jjh);await yes(P.jjh);await wait(1200);const w=JSON.stringify((await D())['approvals/s1']);await J2.locator('#saveSheet').click();await wait(1800);ok('삭제한 서류를 옛 창에서 저장해도 되돌아오지 않음 · 알려 줌',JSON.stringify((await D())['approvals/s1'])===w&&w.includes('authorDel')&&/저장하지 않았어요/.test(await toastT(J2))&&!(await info(J2)).open,await toastT(J2));await J2.close()}
 // 동시 누름 ① 대표가 먼저 승인, 직원 화면은 옛 모습
 {const C2=await OLD('cja',8000);await openAp(C2,'r2');ok('채진아 옛 화면: 삭제 버튼 있음 (시험 조건)',(await info(C2)).del===1);
  await openAp(A,'r2');await A.locator('[data-decide="승인"]').click();await wait(1300);const w2=JSON.stringify((await D())['approvals/r2']);await delAsk(C2);await yes(C2);await wait(700);{const t=await toastT(C2);await wait(8000);ok('이미 승인된 서류는 삭제되지 않고 승인 그대로',(x=>x.status==='승인'&&JSON.stringify(x.history)===JSON.stringify(JSON.parse(w2).history)&&x.history.length===2)((await D())['approvals/r2']));ok('삭제 막힘을 알려 줌 · 버튼 사라지고 ‘삭제 요청’으로',/결재가 시작돼 삭제되지 않았어요/.test(t)&&(await info(C2)).del===0&&(await info(C2)).req===1,[t,await info(C2)])}await C2.close()}
 // 열어 둔 직원 창에서 결재가 시작되면 버튼이 바뀜
 await openAp(P.cja,'ok1');ok('채진아가 ok1 을 열어 둠',(await info(P.cja)).del===1);
 await openAp(A,'ok1');await A.locator('[data-decide="승인"]').click();await wait(1500);{const n=(await D())['approvals/ok1'];ok('삭제와 상관없는 서류는 예전처럼 승인 한 번에 두 칸',n.status==='승인'&&n.history.length===2,n);const s=await info(P.cja);ok('열어 둔 직원 창: 삭제 → 삭제 요청으로 바뀜',s.del===0&&s.req===1,s)}
 // 동시 누름 ② 같은 순간, 저장이 1.5초 걸리는 망에서: 어느 쪽을 먼저 눌러도 결재가 남음
 for(const [id,first] of [['r3','del'],['r4','ok']]){await openAp(A,id);await openAp(P.cja,id);await delAsk(P.cja);for(const p of [A,P.cja])await p.evaluate(()=>{window.__MOCKSLOW={"approvals/":1500}});
  const X=[()=>yes(P.cja),()=>A.locator('[data-decide="승인"]').click()];if(first==='ok')X.reverse();await X[0]();await wait(120);await X[1]().catch(()=>{});await wait(5000);for(const p of [A,P.cja])await p.evaluate(()=>{window.__MOCKSLOW=null});
  const n=(await D())['approvals/'+id],rs=n.history.map(x=>x.result).join();ok(`같은 순간(${first==='del'?'삭제':'승인'} 먼저): 승인이 남음`,n.status==='승인'&&rs==='승인,승인',[n.status,rs]);await go(P.cja,'#approvals',700);ok('　직원 목록에 승인된 서류로 보임',(await rows(P.cja)).some(x=>x.includes(id==='r3'?'시험 동시 셋':'시험 동시 넷')&&x.includes('승인')))}
 // 예전에 무시된 삭제 표시가 '반려 → 다시 올림' 뒤 되살아나지 않음 · 다시 올린 뒤에는 새로 삭제 가능
 {await seed.evaluate(()=>{const s=JSON.parse(localStorage.getItem('mockdb'));s['approvals/d_no'].pno='본사';s['approvals/d_no'].ref='';s['approvals/d_no'].authorDel={on:true,n:0,at:'2026-12-28T01:30:00.000Z',by:'u_jjh',name:'정진혁',log:[]};localStorage.setItem('mockdb',JSON.stringify(s))});const J=await OLD('jjh',8000);await openAp(J,'d_no');ok('무시된 삭제 표시가 있는 반려 서류는 그대로 보임',(await info(J)).open);await J.locator('#saveSheet').click();await wait(1800);const n=(await D())['approvals/d_no'];await go(J,'#approvals',900);ok('반려 서류를 다시 올려도 예전 삭제 표시 때문에 사라지지 않음',n.status==='결재 대기'&&n.history.slice(-1)[0].result==='다시 올림'&&(await rows(J)).some(x=>x.includes('시험 반려됨')),n);
  await openAp(J,'d_no');await delAsk(J);await yes(J);await wait(1500);const m=(await D())['approvals/d_no'];ok('다시 올린 서류를 새로 삭제',gone(m)&&m.authorDel.n===1&&!(await info(J)).open,m.authorDel);await J.close()}
 // 옛 창에서 [저장]: 결재가 시작됐으면 멈춤 · 저장이 늦게 도착해도 결재 기록을 덮지 않음
 {const C3=await OLD('cja',8000);await openAp(C3,'v1');await C3.fill('#sheetForm [data-k="title"]','옛 창 저장');await openAp(A,'v1');await A.locator('[data-decide="승인"]').click();await wait(1500);const w=JSON.stringify((await D())['approvals/v1']);await C3.locator('#saveSheet').click();await wait(1500);ok('결재가 시작된 서류를 옛 창에서 저장하면 멈춤 · 결재 그대로',JSON.stringify((await D())['approvals/v1'])===w&&JSON.parse(w).status==='승인'&&/이미 결재가 진행돼 고칠 수 없어요/.test(await C3.evaluate(()=>(document.getElementById("saveNote")||{}).innerText||"")),await toastT(C3));
  await openAp(C3,'v2');await C3.fill('#sheetForm [data-k="title"]','늦은 저장');await C3.evaluate(()=>{window.__MOCKSLOW={"approvals/":3000}});await openAp(A,'v2');await C3.locator('#saveSheet').click();await wait(500);await A.locator('[data-decide="승인"]').click();await wait(4500);const n=(await D())['approvals/v2'];ok('고친 저장이 승인보다 늦게 도착해도 승인·결재 기록이 남음',n.status==='승인'&&n.history.length===2,[n.status,n.history.length]);await C3.close()}
 // 저장 실패
 await openAp(P.jjh,'r6');await P.jjh.evaluate(()=>{window.__MOCKFAIL={"approvals/":{code:"unavailable",message:"x"}}});await delAsk(P.jjh);await yes(P.jjh);await wait(1200);{const s=await info(P.jjh);ok('삭제 저장 실패: 알려 주고 창·버튼 그대로 · 서류 그대로',s.del===1&&/삭제하지 못했어요/.test(await toastT(P.jjh))&&!gone((await D())['approvals/r6']),await toastT(P.jjh))}await P.jjh.evaluate(()=>{window.__MOCKFAIL=null});
 // 대표 본인 서류는 원래 있던 삭제(휴지통)
 await openAp(A,'w_boss');await A.locator('#delAsk').click();await wait(400);await A.locator('#delYes').click();await wait(1500);d=await D();ok('대표: 원래 삭제 → 휴지통 칸으로 (예전 그대로)',!d['approvals/w_boss']&&!!d['acct/_trash/t/approvals__w_boss']);
 // 미리 보기 390px
 {const M=await open('jjh',8000,{width:390,height:844});await openAp(M,'r6');const g=await M.evaluate(()=>{const e=document.querySelector('[data-apdel]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),s=document.querySelector('#layer .sheet');return {l:r.left,r:r.right,h:r.height,w:r.width,over:s.scrollWidth-s.clientWidth,doc:document.documentElement.scrollWidth,hit:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===e}});ok('390px: 삭제 버튼이 화면 안에 있고 눌림 · 가로 넘침 없음',!!g&&g.l>=0&&g.r<=390&&g.h>=40&&g.over<=1&&g.doc<=391&&g.hit,g);if(SHOT)await M.screenshot({path:SHOT+'/del390a.png'});
  await delAsk(M);if(SHOT)await M.screenshot({path:SHOT+'/del390b.png'});await yes(M);await wait(1300);await go(M,'#approvals',1200);if(SHOT)await M.screenshot({path:SHOT+'/del390c.png'});ok('390px: 삭제됨 · 목록에 없음 · 넘침 없음',gone((await D())['approvals/r6'])&&await M.evaluate(()=>document.documentElement.scrollWidth<=391&&!document.getElementById('view').innerText.includes('시험 저장실패')));await wait(1500);ok('폰에 남긴 목록에도 삭제한 서류 없음',await M.evaluate(()=>!JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('hf-apc'))).includes('r6')));await M.close()}
 // 새로 연 화면 (알림 뜸·건수)
 {const N=await ctx.newPage();await N.addInitScript(`window.__BK=[];window.__MOCKMCP={callTool:async(s,t,a)=>{window.__BK.push(a||{});return {content:[{text:'{"id":"x"}'}]}}};window.confirm=()=>false;window.__SEEN='';new MutationObserver(()=>{window.__SEEN+=' '+[...document.querySelectorAll('#toast,.toast,[class*=toast]')].map(x=>x.textContent).join(' ')}).observe(document,{childList:true,subtree:true,characterData:true});window.__MOCKUSER=${JSON.stringify(USERS.admin)};window.__MOCKEXACT=true;`+MOCK);await seed.evaluate(()=>{const s=JSON.parse(localStorage.getItem('mockdb'));s['notify/n2']={to:['최윤수'],kind:'결재 차례',name:'시험 삭제 정진혁',work:'기안 정진혁',apId:'w_jjh',by:'u_jjh',at:'2026-12-28T01:00:00.000Z',readBy:{}};localStorage.setItem('mockdb',JSON.stringify(s))});await N.goto('http://hf.test/');await wait(9000);const s=await N.evaluate(()=>[window.__SEEN,document.body.innerText]);ok('새로 연 대표 화면: 삭제한 서류의 알림이 잠깐도 안 뜸 · 살아 있는 서류 알림은 뜸',!s[0].includes('시험 삭제 정진혁')&&!s[1].includes('시험 삭제 정진혁')&&s[0].includes('시험 삭제 채진아'),s[0].slice(0,400));
  /* 매일 백업 (backupDaily): 드라이브로 보내는 글을 잡아 봄 */await wait(3000);const t=await N.evaluate(()=>(window.__BK.find(x=>/^인트라넷 백업 /.test(x.title||''))||{}).textContent||'');let j={};try{j=JSON.parse(t)}catch(e){}const L=((j.data||{}).approvals)||[],D1=await D(),del=Object.keys(D1).filter(k=>k.startsWith('approvals/')&&gone(D1[k])).map(k=>k.slice(10)),all=Object.keys(D1).filter(k=>k.startsWith('approvals/')).length;
  ok('매일 백업 묶음에 삭제한 서류가 모두 들어감 ('+del.length+'건) · 결재 '+all+'건 전부',del.length>=5&&del.every(i=>L.some(a=>a.id===i&&gone(a)))&&L.length===all,[t.length,L.length,all,del.length]);await N.close()}
 d=await D();ok('처음 있던 결재 문서가 하나도 없어지지 않음 (대표가 휴지통에 넣은 1건은 휴지통에)',Object.keys(BEFORE).filter(k=>k.startsWith('approvals/')).every(k=>k in d||(k==='approvals/w_boss'&&'acct/_trash/t/approvals__w_boss' in d)));
 ok('결재 기록은 앞줄 그대로 뒤에만 더해짐',Object.keys(BEFORE).filter(k=>k.startsWith('approvals/')&&k in d).every(k=>JSON.stringify(d[k].history.slice(0,BEFORE[k].history.length))===JSON.stringify(BEFORE[k].history)));
 const den=[];for(const p of Object.values(P))den.push(...await p.evaluate(()=>window.__mockDenied.filter(x=>/^approvals|_trash/.test(x))));ok('직원 삭제가 접근 규칙에 막히지 않음 · 대표 휴지통 칸은 건드리지 않음',den.length===0,den);
 ok('막히는 대화상자·화면 오류 없음',errs.length===0,errs);
 await b.close();const bad=R.filter(r=>r[0]==='실패');console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad.length} · 실패 ${bad.length}`);process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(2)});
