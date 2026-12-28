// 공용 캘린더 종류 '미팅' 시험 (v0.99-68 · 직원요청 이봄이 femxy1gb38xz4y): node intranet/tools/test/cal_meeting_test.js [index.html]
// 이봄이·정진혁·채진아·대표 × PC·폰 390x844: 등록 '종류'에 미팅 → 저장 → 월간·주간·오늘·종류로 보기·범례·출력에 청록으로 · 기존 종류·색·권한·문서 그대로
const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-01T00:00:00Z";
const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);const ym=today.slice(0,7);
// 이번 달 첫 토요일 (주말 연차는 화면에 안 보임 → 출력에도 없어야 함)
const sat=(()=>{for(let d=1;d<=7;d++){const s=ym+'-'+String(d).padStart(2,'0');if(new Date(s+'T00:00:00Z').getUTCDay()===6)return s}})();
const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_bom":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_bom":{active:true,staffId:"st_bom",name:"이봄이"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "cal/gjoff1":{kind:"공정표",title:"숨긴공정시험",start:today,end:today,name:"최윤수",gjPid:"p9",gjSite:"숨김현장",gjOff:true,createdAt:T0,updatedAt:T0},
 "cal/v1":{kind:"외근·현장",title:"보이는일정시험",start:today,end:today,name:"최윤수",site:"시험현장",createdAt:T0,updatedAt:T0},
 "cal/v2":{kind:"오늘 계획",title:"봄이계획시험",start:today,end:today,name:"이봄이",createdAt:T0,updatedAt:T0},
 "cal/wk1":{kind:"연차",title:"",start:sat,end:sat,name:"정진혁",createdAt:T0,updatedAt:T0},
 "fin/x":{secret:"원가비밀값"},"ppriv/p1":{estCost:98765432}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,x===undefined?"":String(x).replace(/\s+/g," ").slice(0,300))};
const PR=`window.__printed=[];window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'));setTimeout(()=>window.dispatchEvent(new Event('afterprint')),10)};window.open=function(){window.__opened=(window.__opened||0)+1;return null};`;
const OLD=["연차","반차","휴가","외근·현장","오늘 계획","공정표","기타"];const TEAL='rgb(0, 131, 143)';
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [vn,vopt] of [['PC',{viewport:{width:1280,height:900}}],['폰390',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){const tag=vn+' ';
  const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},vopt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const D0=await D();
  const open=async who=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(vn+' '+who+': '+e.message));p.on('dialog',d=>{errs.push(vn+' '+who+': 막히는 창 '+d.type());d.dismiss()});await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};`+MOCK+PR);await p.goto('http://hf.test/');await wait(7000);return p};
  const A=await open('admin');await wait(3000);const made=[];
  for(const [who,nm] of [['bom','이봄이'],['jjh','정진혁'],['cja','채진아'],['admin','최윤수']]){const t=tag+nm+': ';const P=who==='admin'?A:await open(who);const title='미팅시험_'+who;
   await P.evaluate(()=>{location.hash='#calendar'});await wait(1500);await P.locator('[data-calview="month"]').first().click();await wait(500);
   // 등록 화면
   await P.locator('#view [data-calnew]').first().click();await wait(500);
   const opts=await P.evaluate(()=>[...document.querySelectorAll('#calVeil [data-cf="kind"] option')].map(o=>o.textContent));
   ok(t+"등록 '종류'에 미팅 있음 (한 번만)",opts.filter(x=>x==='미팅').length===1,opts.join(','));
   ok(t+'기존 종류 7개 그대로·순서 그대로',JSON.stringify(opts.filter(x=>x!=='미팅'))===JSON.stringify(OLD)&&opts.length===8,opts.join(','));
   ok(t+'처음 고른 값은 예전대로 오늘 계획',await P.inputValue('#calVeil [data-cf="kind"]')==='오늘 계획');
   if(vn!=='PC'){const ov=await P.evaluate(()=>{const s=document.querySelector('#calVeil .sheet').getBoundingClientRect();return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,r:Math.round(s.right),w:window.innerWidth}});ok(t+'폰: 등록 창 가로 넘침 없음',ov.sw<=ov.cw+1&&ov.r<=ov.w+1,JSON.stringify(ov))}
   await P.selectOption('#calVeil [data-cf="kind"]','미팅');
   const n0=Object.keys(await D()).filter(k=>/^cal\//.test(k)).length;
   await P.locator('#calVeil [data-calsave]').click();await wait(500);
   ok(t+'미팅은 제목 없으면 저장 안 됨(다른 종류와 같음 · 자동 제목 아님)',await P.locator('#calVeil').count()===1&&Object.keys(await D()).filter(k=>/^cal\//.test(k)).length===n0);
   await P.fill('#calVeil [data-cf="title"]',title);await P.fill('#calVeil [data-cf="site"]','미팅현장_'+who);
   await P.locator('#calVeil [data-calsave]').click();await wait(900);
   const d=await D();const key=Object.keys(d).find(k=>/^cal\//.test(k)&&d[k].title===title);const doc=key?d[key]:null;made.push([key,title,nm]);
   ok(t+'저장됨: kind=미팅 · 제목 그대로 · 등록자 본인',!!doc&&doc.kind==='미팅'&&doc.name===nm&&doc.by===USERS[who].id&&doc.start===today,JSON.stringify(doc));
   ok(t+'저장 칸은 예전과 같은 칸만',!!doc&&Object.keys(doc).sort().join(',')===["allDay","by","createdAt","end","ini","kind","memo","name","site","start","time","title","updatedAt","updatedBy"].sort().join(','),doc&&Object.keys(doc).sort().join(','));
   // 달력(월간)
   const chip=async()=>await P.evaluate(tt=>{const e=[...document.querySelectorAll('#view .calchip')].find(x=>x.textContent.includes(tt));if(!e)return null;const i=e.querySelector('.calini');return {bl:getComputedStyle(e).borderLeftColor,ini:i?getComputedStyle(i).backgroundColor:'',txt:e.textContent}},title);
   await P.selectOption('#calWho',nm);await wait(500);let c=await chip();await P.selectOption('#calWho','');await wait(500);ok(t+'월간(직원='+nm+'): 미팅 일정 보임 · 청록색',!!c&&c.bl===TEAL&&c.ini===TEAL,JSON.stringify(c));
   await P.locator('[data-calview="week"]').first().click();await wait(500);
   const oc=await P.evaluate(()=>{const f=tt=>{const e=[...document.querySelectorAll('#view .calchip')].find(x=>x.textContent.includes(tt));return e?getComputedStyle(e).borderLeftColor:''};return [f('보이는일정시험'),f('봄이계획시험')]});
   ok(t+'기존 종류 색 그대로(외근·현장 파랑, 오늘 계획 초록)',oc[0]==='rgb(21, 101, 192)'&&oc[1]==='rgb(46, 125, 50)',oc.join(' | '));
   const leg=await P.evaluate(()=>[...document.querySelectorAll('#view .calleg .pill')].map(e=>[e.textContent,getComputedStyle(e).borderLeftColor]));
   ok(t+'색 안내(범례)에 미팅 · 청록',leg.some(x=>x[0]==='미팅'&&x[1]===TEAL)&&OLD.every(k=>leg.some(x=>x[0]===k)),leg.map(x=>x[0]).join(','));
   if(vn!=='PC'){const ov=await P.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));ok(t+'폰: 달력 화면 가로 넘침 없음',ov.sw<=ov.cw+1,JSON.stringify(ov))}
   // 주간·오늘
   c=await chip();ok(t+'주간: 미팅 보임 · 청록',!!c&&c.bl===TEAL);
   await P.locator('[data-calview="today"]').first().click();await wait(500);const tv=await P.evaluate(()=>document.getElementById('view').innerText);ok(t+'오늘 보기: 미팅 보임',tv.includes(title));
   await P.locator('[data-calview="month"]').first().click();await wait(500);
   // 종류로 보기
   const fo=await P.evaluate(()=>[...document.querySelectorAll('#calKind option')].map(o=>o.textContent));ok(t+"'종류로 보기'에 미팅",fo.filter(x=>x==='미팅').length===1&&fo.length===9,fo.join(','));
   await P.selectOption('#calKind','미팅');await wait(500);await P.locator('[data-calview="week"]').first().click();await wait(500);
   let scr=await P.evaluate(()=>[...document.querySelectorAll('#view .calchip')].map(e=>e.textContent));
   ok(t+'종류=미팅: 미팅만 보임',scr.length>0&&scr.every(x=>x.includes('미팅시험_'))&&scr.some(x=>x.includes(title)),scr.join(' / '));
   await P.locator('#view [data-calprint]').click();await wait(600);let pm=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');
   ok(t+'출력(종류=미팅): 미팅만 · 종류 표시',pm.includes(title)&&pm.includes('종류: 미팅')&&!pm.includes('보이는일정시험')&&!pm.includes('봄이계획시험'));
   await P.selectOption('#calKind','외근·현장');await wait(500);scr=await P.evaluate(()=>[...document.querySelectorAll('#view .calchip')].map(e=>e.textContent));
   ok(t+'종류=외근·현장: 예전대로(미팅 안 섞임)',scr.some(x=>x.includes('보이는일정시험'))&&!scr.some(x=>x.includes('미팅시험_')),scr.join(' / '));
   await P.selectOption('#calKind','');await wait(500);await P.locator('[data-calview="month"]').first().click();await wait(500);
   // 출력 (전체)
   await P.locator('#view [data-calprint]').click();await wait(600);pm=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');
   ok(t+'월간 출력: 미팅 + 기존 일정 함께 · 미팅 줄 청록',pm.includes(title)&&pm.includes('미팅현장_'+who)&&pm.includes('보이는일정시험')&&pm.includes('봄이계획시험')&&new RegExp('border-left-color:#00838F"><b>[^<]*</b> '+title).test(pm),(pm.match(new RegExp('<div class="ev"[^>]*><b>[^<]*</b> '+title))||[''])[0]);
   ok(t+'출력: 숨긴 공정·돈 값 없음',!pm.includes('숨긴공정시험')&&!pm.includes('원가비밀값')&&!pm.includes('98765432')&&!/원가|마진|성과금/.test(pm));
   await P.locator('[data-calview="week"]').first().click();await wait(400);await P.locator('#view [data-calprint]').click();await wait(500);pm=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');ok(t+'주간 출력: 미팅 들어감',pm.includes('(주간)')&&pm.includes(title));
   await P.locator('[data-calview="today"]').first().click();await wait(400);await P.locator('#view [data-calprint]').click();await wait(500);pm=await P.evaluate(()=>window.__printed.slice(-1)[0]||'');ok(t+'오늘 출력: 미팅 들어감',pm.includes('공용 캘린더 '+today)&&pm.includes(title));
   await P.locator('[data-calview="week"]').first().click();await wait(400);
   // 다시 열기 (주간 화면에서 — 월간은 하루 3건까지만 보임): 종류가 미팅으로 골라져 있음 · 본인 것은 수정 가능
   await P.evaluate(tt=>{[...document.querySelectorAll('#view .calchip')].find(x=>x.textContent.includes(tt)).click()},title);await wait(500);
   ok(t+'다시 열면 종류=미팅 · 본인 것 저장 버튼 있음',await P.inputValue('#calVeil [data-cf="kind"]')==='미팅'&&await P.locator('#calVeil [data-calsave]').count()===1);
   ok(t+'삭제 버튼은 대표만(예전 그대로)',(await P.locator('#calVeil [data-caldel]').count())===(who==='admin'?1:0));
   await P.locator('#calVeil [data-calclose]').click();await wait(300);
   // 남이 올린 미팅: 직원은 수정 못 함(예전 권한 그대로) · 대표는 가능
   const other=made.find(m=>m[2]!==nm);
   if(other){await P.evaluate(tt=>{const e=[...document.querySelectorAll('#view .calchip')].find(x=>x.textContent.includes(tt));if(e)e.click()},other[1]);await wait(500);
    const st={v:await P.locator('#calVeil').count(),dis:await P.evaluate(()=>{const s=document.querySelector('#calVeil [data-cf="kind"]');return s?s.disabled:null}),sv:await P.locator('#calVeil [data-calsave]').count(),k:await P.inputValue('#calVeil [data-cf="kind"]').catch(()=>'')};
    ok(t+'남이 올린 미팅('+other[2]+'): '+(who==='admin'?'대표는 수정 가능':'보기만(수정 불가)'),st.v===1&&st.k==='미팅'&&(who==='admin'?(st.dis===false&&st.sv===1):(st.dis===true&&st.sv===0)),JSON.stringify(st));
    await P.locator('#calVeil [data-calclose]').click();await wait(300)}
   await P.locator('[data-calview="month"]').first().click();await wait(400);
   const tx=await P.evaluate(()=>document.getElementById('view').innerText);
   ok(t+'달력 화면에 돈·비밀 값 없음',!tx.includes('원가비밀값')&&!tx.includes('98765432'));
   const den=await P.evaluate(()=>window.__mockDenied.filter(x=>!/^(activity|access|knock)/.test(x)));if(who!=='admin')ok(t+'권한 밖 쓰기 0',!den.length,den.join(','));
   const op=await P.evaluate(()=>window.__opened||0);ok(t+'새 창 안 씀',op===0,op);
   if(who!=='admin')await P.close()}
  const d1=await D();const k0=Object.keys(D0),k1=Object.keys(d1);
  ok(tag+'기존 문서 지워진 것 0 · 기존 cal 문서 내용 그대로',k0.every(k=>k in d1)&&k0.filter(k=>/^cal\//.test(k)).every(k=>JSON.stringify(D0[k])===JSON.stringify(d1[k])));
  ok(tag+'새 cal 문서 = 등록한 미팅 4건뿐',k1.filter(k=>/^cal\//.test(k)&&!(k in D0)).length===4&&k1.filter(k=>/^cal\//.test(k)&&!(k in D0)).every(k=>d1[k].kind==='미팅'));
  await ctx.close()}
 ok('코드: 종류 목록에 미팅 한 줄 · 기존 7종·색 그대로',HTML.includes('const CAL_KINDS=[["연차","#C62828"],["반차","#EF6C00"],["휴가","#AD1457"],["외근·현장","#1565C0"],["미팅","#00838F"],["오늘 계획","#2E7D32"],["공정표","#6A1B9A"],["기타","#546E7A"]];'));
 ok('코드: 자동 제목 종류(연차·반차·휴가)는 그대로',HTML.includes('const CAL_AUTO=["연차","반차","휴가"];'));
 ok('코드: 버전 내역에 v0.99-68 (그 뒤 버전이 앞에 붙어도 됨)',/const APP_VER="[^\n]*v0\.99-68 \(/.test(HTML));
 ok('화면 오류·막히는 창 0',!errs.length,errs.slice(0,3).join(' | '));
 await b.close();const f=R.filter(x=>x[0]==="실패").length;console.log(`\n합계 ${R.length} · 통과 ${R.length-f} · 실패 ${f}`);process.exit(f?1:0)})();
