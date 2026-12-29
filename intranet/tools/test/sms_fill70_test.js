// 문자 보내기 '채워진 글이 먼저 보임' 시험 (대표 지시 2026-12-29, v0.99-70): node intranet/tools/test/sms_fill70_test.js [index.html]
// 대표·정진혁·이봄이·채진아 × 문자 명함 없음/있음 × 받는 사람 1명/여러 명/없음 · 가짜 드라이브(실제 문자 안 나감) · 실제 접근 규칙 흉내(mock.js)
// 시험 자료의 고객 이름·전화는 모두 지어낸 것 (실제 고객 아님)
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
// 접근 규칙·가짜 드라이브는 v4sms_test.js 것을 그대로 가져옴 (같은 규칙으로 시험)
const V4SRC=fs.readFileSync(__dirname+'/v4sms_test.js','utf8');
const RULES=eval(/const RULES=(\[[\s\S]*?\);)\n/.exec(V4SRC)[1].replace(/;$/,''));
const FAKEMCP=eval(/const FAKEMCP=(`[\s\S]*?`);/.exec(V4SRC)[1]);
const T0="2026-11-01T00:00:00Z";
const cu=(code,name,mgr)=>({code,name,mgr,status:"진행중",steps:[1,2],stage:"1-상담영업",inq:"2026-11-01",tel:"",addr:"",createdAt:T0,updatedAt:T0,__at:T0});
const pj=(no,title,custCode,custName,mgr)=>({no,title,custName,custCode,stage:"상담",mgr,contractAmt:"0",cat:"주거",inq:"2026-11-01",updatedAt:T0});
// 인사 명단 직위는 실제 명단과 같은 모양 (대표이사·실장·차장)
const BASE={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표이사"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "hr/st_jjh":{phone:"010-7777-7777",rrn:"900101-1",pay:"3000000",acct:"111-222"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "config/company":{name:"주식회사 홈퍼니싱",brand:"아르띠꼬 스튜디오",tel:"1566-0000"},
 "customers/c1":cu("C-2612-901","시험가","정진혁"),"cpriv/c1":{tel:"010-0000-0001",addr:"",updatedAt:T0},
 "customers/c2":cu("C-2612-902","시험나","정진혁"),"cpriv/c2":{tel:"010-0000-0002",addr:"",updatedAt:T0},
 "customers/c3":cu("C-2612-903","시험다","이봄이"),"cpriv/c3":{tel:"010-0000-0003",addr:"",updatedAt:T0},
 "customers/c4":cu("C-2612-904","시험라","이봄이"),"cpriv/c4":{tel:"010-0000-0004",addr:"",updatedAt:T0},
 "projects/p1":pj("P-2612-901","시험아파트 1동","C-2612-901","시험가","정진혁"),"projects/p2":pj("P-2612-902","시험아파트 2동","C-2612-902","시험나","정진혁"),
 "projects/p3":pj("P-2612-903","시험아파트 3동","C-2612-903","시험다","이봄이"),"projects/p4":pj("P-2612-904","시험아파트 4동","C-2612-904","시험라","이봄이")};
// 명함 없음 = 실제 저장 상태와 같은 모양 (config/sms 회사명·링크 저장 안 됨 · 직원 명함 없음)
const SEEDS={
 "명함 없음":Object.assign({},BASE,{"config/sms":{test:true,who:"team",optout:"",tpls:{},coName:"",estLink:"",at:T0,by:"u_boss"}}),
 "명함 있음":Object.assign({},BASE,{"acct/u_boss/sms/my":{cardPos:"대표",cardTel:"010-1000-0001"},"acct/u_jjh/sms/my":{cardPos:"",cardTel:"010-1000-0002"},"acct/u_bom/sms/my":{cardPos:"팀장",cardTel:"010-1000-0003"},"acct/u_cja/sms/my":{cardPos:"차장",cardTel:"010-1000-0004"}})};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
// 사람별 기대값: [이름, 명함 없음 직함, 명함 있음 직함, 명함 있음 연락처, 고객 2명]
const WHO={admin:["최윤수","대표이사","대표","010-1000-0001",["c1","c3"]],jjh:["정진혁","실장","실장","010-1000-0002",["c1","c2"]],bom:["이봄이","실장","팀장","010-1000-0003",["c3","c4"]],cja:["채진아","차장","차장","010-1000-0004",["c1","c3"]]};
const NAME={c1:"시험가",c2:"시험나",c3:"시험다",c4:"시험라"},SITE={c1:"시험아파트 1동",c2:"시험아파트 2동",c3:"시험아파트 3동",c4:"시험아파트 4동"};
const COTEL="1566-0000"; /* 지어낸 회사 대표번호 (config/company tel) */
const CO="아르띠꼬스튜디오",BLOG="https://blog.naver.com/artico_studio",HOME="https://soo-cpu.github.io/card/site/",YT="https://www.youtube.com/channel/UCB1J5nJuUoEYwXYvhJD82ew";
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v||x===undefined?"":String(x).slice(0,400))};
const noBrace=s=>!/[{}]/.test(s);
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[];
 // ── 0 코드 점검
 ok('코드: APP_VER v0.99-70 설명이 (새 버전 설명 뒤에) 그대로 · v0.99-69 설명 그대로 뒤에',/const APP_VER="(v0\.99-7[1-9] \([^"]*?\) · )*v0\.99-70 \(대표 지시 2026-12-29: 문자 보내기[^"]*?\) · v0\.99-69 \(직원 요청\(이봄이\) 2026-12-28/.test(HTML));
 ok('코드: {회사명} 기본값 아르띠꼬스튜디오 · 블로그·홈페이지·유튜브 기본 링크는 그대로',HTML.includes('const SMS_V4={coName:"아르띠꼬스튜디오",')&&HTML.includes('blogLink:"'+BLOG+'",homeLink:"'+HOME+'",ytLink:"'+YT+'"'));
 const sm=HTML.slice(HTML.indexOf('const SMS_DIR='),HTML.indexOf('// ===== AI 견적 초안'));
 ok('코드: 문자 부분에 alert/confirm/prompt·window.open·iframe 없음',!/\b(alert|confirm|prompt)\s*\(|window\.open|<iframe/.test(sm));
 ok('코드: 승인본 6종 문구 글자 그대로 (v4sms_test 의 기대 문구와 같음)',(()=>{const V4=eval('('+/const V4=(\{[\s\S]*?\});\nconst LINKS/.exec(V4SRC)[1]+')');return Object.values(V4).every(([n,t])=>HTML.includes('"'+n+'",'+JSON.stringify(t)))})());
 for(const [sn,SEED] of Object.entries(SEEDS)){const has=sn==="명함 있음",tag=sn+' ';
  const ctx=await b.newContext({timezoneId:'Asia/Seoul',viewport:{width:1280,height:900}});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r));localStorage.setItem('mockdrive','{}')},[SEED,RULES]);
  const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const F=async()=>Object.values(JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdrive'))));
  const open=async(who)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(sn+' '+who+': '+e.message));p.on('dialog',d=>{dialogs.push(who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};`+FAKEMCP+MOCK);await p.goto('http://hf.test/');await wait(7000);return p};
  const sOpen=async(P,ids,tpl)=>{await P.evaluate(([ids,tpl])=>{const L=ids.map(i=>window.__hfT.S().customers.find(c=>c.id===i)).filter(Boolean);window.__hfT.smsOpen({targets:L,tpl})},[ids,tpl]);await wait(1200)};
  const pick=async(P,n)=>{await P.locator('#smsTpl').selectOption(n);await wait(300)};
  const st1=async P=>Object.assign(await st1x(P),{rawSeen:await P.locator('#smsText').isVisible()});
  const st1x=P=>P.evaluate(()=>{const g=i=>document.getElementById(i);return {filled:(g('smsFilled')||{}).innerText||'',raw:(g('smsText')||{}).value||'',rawOpen:!!(g('smsRaw')&&g('smsRaw').open),note:(g('smsFilledNote')||{}).innerText||'',miss:(g('smsMiss')||{}).innerText||'',mgr:(g('smsMgr')||{}).value,mgrLabel:(document.querySelector('label[for="smsMgr"]')||{}).innerText||'',to:(g('smsTo')||{}).innerText||''}});
  const prev=async P=>{await P.locator('#smsVeil [data-smsact="preview"]').click();await wait(400)};
  const back=async P=>{await P.locator('#smsVeil [data-smsact="back"]').click();await wait(300)};
  const st2=P=>P.evaluate(()=>{const t=document.getElementById('smsFinal'),b=document.querySelector('#smsVeil [data-smsact="send"]');return {msgs:t?[t.value]:[...document.querySelectorAll('#smsPrev pre')].map(x=>x.textContent),off:!b||b.disabled,blk:(document.getElementById('smsBlk')||{}).innerText||''}});
  const close=async P=>{await P.evaluate(()=>{const b=document.querySelector('#smsVeil [data-smsact="close"]');b&&b.click()});await wait(200)};
  const A=await open('admin');await wait(9000); /* 대표 화면: 직원 사본 + 문자 명함 사본 올림 */
  const PG={admin:A,jjh:await open('jjh'),bom:await open('bom'),cja:await open('cja')};await wait(2000);
  const before=JSON.stringify(await D());
  for(const [w,[nm,pos0,pos1,tel1,ids]] of Object.entries(WHO)){const P=PG[w],pos=has?pos1:pos0,tel=has?tel1:COTEL,own=has,sig=CO+' '+nm+' '+pos+(tel?' '+tel:''),c0=ids[0],T=tag+nm+': ';
   // ── 받는 사람 1명
   await sOpen(P,[c0],'상담 후 1차');let s=await st1(P);
   ok(T+'1명 · 창을 열면 채워진 글이 먼저 보임 — 중괄호 없음 · 고객명·현장명·회사명·내 이름·직함'+(own?'·연락처':'·연락처(명함 없음 → 회사 대표번호)'),noBrace(s.filled)&&s.filled.startsWith(NAME[c0]+'님, 안녕하세요. 오늘 '+SITE[c0]+' 상담에')&&s.filled.trim().endsWith('\n'+sig)&&!/ {2,}| \n|없음/.test(s.filled),s.filled);
   ok(T+'1명 · 보내는 사람 기본값 = 로그인한 나 · 원문(자리 표시)은 ‘문구 고치기’에 접혀 있고 글자는 그대로',s.mgr==='st_'+(w==='admin'?'boss':w)&&!s.rawOpen&&!s.rawSeen&&s.raw.includes('{고객명}님')&&s.raw.endsWith('{회사명} {담당자명} {담당자직함} {담당자연락처}')&&/보내는 사람/.test(s.mgrLabel),JSON.stringify([s.mgr,s.rawOpen,s.rawSeen,s.mgrLabel]));
   await pick(P,'상담 후 2차');s=await st1(P);
   ok(T+'1명 · 상담 후 2차: 블로그·홈페이지·유튜브 회사 링크가 들어감 · 중괄호 없음',noBrace(s.filled)&&s.filled.includes('안녕하세요. '+CO+' '+nm+'입니다.')&&s.filled.includes('\n블로그 '+BLOG+'\n홈페이지 '+HOME+'\n유튜브 '+YT+'\n')&&s.filled.trim().endsWith('\n'+nm+' '+pos+(tel?' '+tel:'')),s.filled);
   await prev(P);let p=await st2(P);
   ok(T+'1명 · 미리보기 최종 문구 = 창에서 본 글 · 보낼 수 있음'+(own?'':' (명함 연락처가 없으면 회사 대표번호 · 막지 않고 알려만 줌)'),p.msgs[0]===s.filled.trim()&&noBrace(p.msgs[0])&&!p.off&&(own?!/대표번호로 들어가요|그 자리를 빼고/.test(p.blk):/연락처는 회사 대표번호로 들어가요 \(/.test(p.blk)&&!/그 자리를 빼고/.test(p.blk)),p.msgs[0]+' | '+p.blk+' | off='+p.off);
   await back(P);
   // 보내는 사람을 다른 직원으로 바꿈
   const o=w==='jjh'?['st_bom','이봄이',has?'팀장':'실장',has?'010-1000-0003':COTEL]:['st_jjh','정진혁','실장',has?'010-1000-0002':COTEL];
   await pick(P,'견적 후 1차');await P.locator('#smsMgr').selectOption(o[0]);await wait(400);s=await st1(P);
   ok(T+'1명 · 보내는 사람을 '+o[1]+'(으)로 바꾸면 이름·직함'+(o[3]?'·연락처':'')+'가 그 사람 것으로 바뀜',noBrace(s.filled)&&s.filled.includes(CO+' '+o[1]+'입니다.')&&s.filled.trim().endsWith('\n'+o[1]+' '+o[2]+(o[3]?' '+o[3]:''))&&!s.filled.includes(nm+' '+pos),s.filled);
   // 원문을 고치면 위 글이 바로 바뀜 (기존 고쳐 보내기 유지)
   await P.locator('#smsRaw > summary').click();await wait(200);await P.locator('#smsText').fill('{고객명}님, {회사명} {담당자명} {담당자직함}입니다. 연락 {담당자연락처}');await wait(300);s=await st1(P);
   ok(T+'1명 · ‘문구 고치기’를 열어 원문을 고치면 채워진 글이 바로 바뀜 (명함 연락처가 없으면 회사 대표번호)',s.rawOpen&&s.filled===NAME[c0]+'님, '+CO+' '+o[1]+' '+o[2]+'입니다. 연락'+(o[3]?' '+o[3]:''),s.filled);
   await pick(P,'직접 쓰기');s=await st1(P);ok(T+'직접 쓰기: 원문 칸이 열려 있어 바로 적을 수 있음',s.rawOpen&&s.rawSeen&&s.raw==='',JSON.stringify([s.rawOpen,s.rawSeen,s.raw]));
   await pick(P,'상담 후 안내');s=await st1(P);ok(T+'옛 문구(상담 후 안내)도 채워진 글 · 중괄호 없음',noBrace(s.filled)&&s.filled.includes(NAME[c0]+' 고객님')&&s.filled.includes('[아르띠꼬 스튜디오]'),s.filled);
   await close(P);
   // ── 받는 사람 여러 명
   await sOpen(P,ids,'상담 후 1차');s=await st1(P);
   ok(T+'여러 명 · 창에는 첫 번째 받는 사람 기준 채워진 글 + 안내 · 중괄호 없음',noBrace(s.filled)&&s.filled.startsWith(NAME[ids[0]]+'님')&&/첫 번째 받는 사람/.test(s.note)&&s.mgr==='__cust',s.note+' | '+s.filled);
   await prev(P);p=await st2(P);
   ok(T+'여러 명 · 미리보기: 각자 이름·현장으로 채워짐 · 중괄호 없음 · 보낼 수 있음',p.msgs.length===2&&ids.every((id,i)=>p.msgs[i].startsWith(NAME[id]+'님, 안녕하세요. 오늘 '+SITE[id]+' 상담에')&&noBrace(p.msgs[i])&&p.msgs[i].includes('\n'+CO+' '))&&(!p.off||!/비어 있는|없어요/.test(p.blk.replace(/오전 8시[^\n]*/,''))),JSON.stringify(p));
   await close(P);
   // ── 받는 사람 없음
   await sOpen(P,[],'상담 후 2차');s=await st1(P);
   ok(T+'받는 사람 없음 · 채워진 글에 중괄호 없음 (고객 이름은 ‘고객’) · 회사명·내 이름·링크는 채워짐',noBrace(s.filled)&&s.filled.startsWith('고객님, 안녕하세요. '+CO+' '+nm+'입니다.')&&s.filled.includes('블로그 '+BLOG)&&/받는 사람이 없어/.test(s.note),s.filled);
   await close(P);
   ok(T+'가로 넘침 없음',await P.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2))}
  // ── 저장 칸: 문자 창을 열고 고르고 미리보기만 한 동안 바뀐 문서 없음 (읽기만)
  await wait(1500);const after=JSON.stringify(await D());ok(tag+'문자 창을 열고·고르고·미리보기만 한 동안 저장 칸이 하나도 바뀌지 않음 (읽기만)',before===after);
  // ── 정진혁: 시험 발송 → 요청 파일의 글이 채워진 글과 같고 중괄호 없음
  const J=PG.jjh;await sOpen(J,['c1'],'상담 후 2차');const sj=await st1(J);await J.evaluate(()=>{const t=document.getElementById('smsTest');if(t&&!t.checked)t.click()});await prev(J);await J.locator('#smsVeil [data-smsact="send"]').click();await wait(3000);
  const req=(await F()).filter(f=>/^sms_req_/.test(f.title)).map(f=>JSON.parse(f.text))[0]||{items:[]};
  ok(tag+'정진혁: 시험 발송 요청 파일의 글 = 창에서 본 채워진 글 · 중괄호 없음 · 시험 표시',req.test===true&&req.items.length===1&&req.items[0].msg===sj.filled.trim()&&noBrace(req.items[0].msg)&&req.by==='정진혁',JSON.stringify(req).slice(0,400));
  const d=await D();ok(tag+'발송 뒤: 고객 카드에 문자 기록만 더해짐 · 설정(config/sms)·인사(hr)는 그대로',JSON.stringify(d['config/sms'])===JSON.stringify(SEED['config/sms'])&&JSON.stringify(d['hr/st_jjh'])===JSON.stringify(SEED['hr/st_jjh'])&&Object.keys(SEED).every(k=>k in d));
  await close(J);
  if(has){// 대표가 저장한 회사명·지운 링크가 이김
   await seed.evaluate(()=>{const d=JSON.parse(localStorage.getItem('mockdb'));d['config/sms']={test:true,who:'team',optout:'',tpls:{},coName:'저장한 회사명',estLink:'',homeLink:'',at:'2026-12-01T00:00:00Z',by:'u_boss'};localStorage.setItem('mockdb',JSON.stringify(d))});
   const A2=await open('admin');await wait(3000);await sOpen(A2,['c1'],'상담 후 2차');const s=await st1(A2);
   ok(tag+'대표: 설정에 저장한 회사명이 있으면 그 값이 이김 · 지운 링크(홈페이지)는 그 줄만 빠짐 · 중괄호 없음',noBrace(s.filled)&&s.filled.includes('안녕하세요. 저장한 회사명 최윤수입니다.')&&!s.filled.includes('홈페이지')&&s.filled.includes('블로그 '+BLOG+'\n유튜브 '+YT),s.filled);await close(A2)}
  // 직원 화면에 인사 민감 값이 새지 않음
  for(const w of ['jjh','bom','cja']){const t=await PG[w].evaluate(()=>document.documentElement.innerText);ok(tag+WHO[w][0]+': 화면에 인사 전화·주민번호·급여·계좌 글자 없음',!/010-7777-7777|900101-1|3000000|111-222/.test(t))}
  await ctx.close()}
 ok('화면 오류·브라우저 대화상자 0',!errs.length&&!dialogs.length,errs.slice(0,3).join(' | ')+dialogs.join(','));
 await b.close();const f=R.filter(r=>r[0]==="실패").length;console.log(`\n합계 ${R.length} · 통과 ${R.length-f} · 실패 ${f}`);process.exit(f?1:0)})();
