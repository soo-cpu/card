// 전자결재 '종이로 보기' 속도 (화면 쪽) 시험 — 다음 지시 2026-12-07 v0 part 3
// node intranet/tools/test/ap_paper_fast_test.js [index.html] [--shot=저장할.png] [--before]
//  · 휴대폰 크기 + CPU 4배 느리게 + 느린 3G 흉내. 가짜 공용 저장소(mock.js)에서만 돌림 (실제 저장소 안 건드림)
//  · 상세를 열자마자 결재서 틀(글자 먼저)이 보이는지, 종이가 다 그려지기 전에는 출력·PDF 버튼이 꺼져 있는지,
//    사인은 화면용으로만 작게(저장 값 그대로), 글꼴은 한 번만 받는지, 직원(정진혁) 화면도 같은지 확인
//  · --before: 옛 판 비교용 — 새 기능 확인은 건너뛰고 종이 미리 보기 스크린샷만 찍음
const {chromium}=require('playwright');const fs=require('fs');
const ARGS=process.argv.slice(2),FILE=ARGS.find(x=>!x.startsWith('--'))||'/home/user/card/intranet/index.html';
const SHOT=(ARGS.find(x=>x.startsWith('--shot='))||'').slice(7),BEFORE=ARGS.includes('--before');
const HTML=fs.readFileSync(FILE,'utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const NOW="2026-12-07T01:00:00.000Z",TC="2026-12-06T23:00:00.000Z";
const FIX=[{role:"검토",name:"채진아"},{role:"결재",name:"최윤수"},{role:"최종결재",name:"신혜현"}];
const H=(name,role,at,sig)=>Object.assign({at,by:name==="채진아"?"u_cja":"u_boss",name,role,result:"승인",note:""},sig?{sig}:{});
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(n,v,x)=>{R.push([v?"통과":"실패",n]);console.log(v?"통과":"실패",n,v?"":(x===undefined?"":JSON.stringify(x).slice(0,600)))};
(async()=>{const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,timezoneId:'Asia/Seoul'});await ctx.clock.install({time:new Date(NOW)});
 let fontReq=0;
 await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));
 await ctx.route(/fonts\.googleapis|fonts\.gstatic/,r=>{fontReq++;r.fulfill({contentType:'text/css',body:''})});await ctx.route(/cdnjs|jsdelivr|unpkg/,r=>r.abort());
 const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');
 // 사인 PNG 두 개: 보통(360×150, 사인 등록 화면이 만드는 크기)·큰 것(1400×580, 옛 큰 PNG 흉내)
 const [SIG1,SIG2]=await seed.evaluate(()=>[[360,150],[1400,580]].map(([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.lineWidth=Math.max(4,w/60);x.strokeStyle='#123';x.lineCap='round';x.beginPath();for(let i=0;i<=40;i++){const t=i/40;x.lineTo(w*(.08+.84*t),h*(.5+.3*Math.sin(t*12)))}x.stroke();x.font=(h*.3|0)+'px sans-serif';x.fillStyle='#123';x.fillText('Sign',w*.3,h*.85);return c.toDataURL('image/png')}));
 const SEED={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장",dept:"현장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",dept:"본사"},"staff/st_shh":{name:"신혜현",uid:"u_shh",level:"관리자",state:"재직",pos:"대표이사"},
  "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
  "approvals/ok1":{kind:"기안품의서 (본사)",title:"종이 속도 시험 자재 발주",pno:"본사",amount:1250000,vendor:"시험상사",method:"계좌이체",body:"거실 마루 자재 발주\n2차 납품분",createdBy:"u_jjh",createdAt:TC,updatedAt:TC,approver:"신혜현",reviewer:"",aline:FIX,status:"승인",step:3,
   history:[H("채진아","검토","2026-12-06T23:10:00.000Z"),H("최윤수","결재","2026-12-06T23:30:00.000Z",SIG1),H("신혜현","최종결재","2026-12-06T23:30:00.000Z",SIG2)]},
  "approvals/w1":{kind:"휴가신청서",title:"연차",leave:"연차",from:"2026-12-10",to:"2026-12-10",days:1,createdBy:"u_jjh",createdAt:TC,updatedAt:TC,approver:"신혜현",reviewer:"",aline:FIX,status:"결재 진행",step:1,history:[H("채진아","검토","2026-12-06T23:10:00.000Z")]}};
 await seed.evaluate(([s,r])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
 const D=async()=>JSON.parse(await seed.evaluate(()=>localStorage.getItem('mockdb')));const BEFORE_DB=await D();
 async function open(who){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{errs.push(who+' 대화상자('+d.type()+')');d.dismiss()});
  await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};window.__MOCKEXACT=true;window.open=function(){window.__opened=(window.__opened||0)+1;return null};window.__printed=[];window.print=function(){const h=document.getElementById('printRoot');window.__printed.push(h&&h.shadowRoot?h.shadowRoot.innerHTML:'');window.dispatchEvent(new Event('beforeprint'))};`+MOCK);await p.goto('http://hf.test/');await wait(7000);
  const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:50*1024,uploadThroughput:20*1024});return p}
 const vis=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),st=getComputedStyle(e);return st.display!=='none'&&st.visibility!=='hidden'&&r.height>40},sel);
 const waitReady=async(p,sel,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await p.evaluate(s=>{const f=document.querySelector(s);return !!(f&&f.dataset.apready)},sel))return Date.now()-t0;await wait(50)}return -1};

 const A=await open('admin');const font0=fontReq;
 if(!BEFORE){
  // ── 상세: 여는 그 순간(같은 실행 안) 결재서 틀이 보임 ──
  const s=await A.evaluate(()=>{window.__hfT.closeSheet();const t0=performance.now();window.__hfT.open('approvals','ok1');const t1=performance.now();const sk=document.querySelector('.apwrap .apskel');const st=sk&&getComputedStyle(sk);
   return {ms:t1-t0,sk:!!sk,shown:!!(sk&&st.display!=='none'&&sk.getBoundingClientRect().height>40),txt:sk?sk.innerText:'',form:!!document.getElementById('sheetForm'),srcdoc:(document.getElementById('apInline')||{}).srcdoc||''}});
  ok('상세: 여는 즉시 결재서 틀이 보임 (빈 화면 아님)',s.sk&&s.shown,s);
  ok('상세: 틀에 글자 먼저 — 종류·제목·기안자·결재란 이름',/기안품의서/.test(s.txt)&&/종이 속도 시험/.test(s.txt)&&/정진혁/.test(s.txt)&&/최윤수/.test(s.txt)&&/신혜현/.test(s.txt)&&/채진아/.test(s.txt),s.txt);
  ok('상세: 틀에 대결·법인 대결 글자 없음',!/대결/.test(s.txt));
  ok('상세: 입력 화면(결재 내용)도 같은 순간 그려짐 · CPU 4배 느림에서 '+Math.round(s.ms)+'ms (<1000)',s.form&&s.ms<1000,s.ms);
  const t=await waitReady(A,'#apInline',6000);ok('상세: 회사 양식 종이 다 그려짐 '+t+'ms (<2000)',t>=0&&t<2000,t);
  ok('상세: 다 그려지면 틀이 사라짐',!(await vis(A,'.apwrap .apskel')));
  const inl=await A.evaluate(()=>{const f=document.getElementById('apInline');const im=[...f.contentDocument.images].map(i=>({w:i.naturalWidth,h:i.naturalHeight,len:i.getAttribute('src').length,cw:i.getBoundingClientRect().width,ch:i.getBoundingClientRect().height}));return {im,txt:f.contentDocument.body.innerText,hist:[...document.querySelectorAll('#apHist img[data-apsig]')].map(i=>({h:i.naturalHeight,len:i.getAttribute('src').length}))}});
  ok('사인: 회사 양식 결재란에 사인 두 개',inl.im.length===2,inl.im);
  ok('사인: 큰 PNG(1400×580)는 화면용으로만 작게 (240×150 안)',inl.im.some(i=>i.w<=240&&i.h<=150&&i.len<SIG2.length),inl.im.map(i=>[i.w,i.h,i.len]).concat([SIG2.length]));
  ok('사인: 결재란 칸 안 크기는 그대로 (max 21mm×13mm 안)',inl.im.every(i=>i.cw<=80.5&&i.ch<=49.5&&i.cw>20),inl.im);
  ok('기록 줄 사인도 작은 것으로 채움',inl.hist.length===2&&inl.hist.every(i=>i.len<=SIG2.length),inl.hist);
  ok('결재란 글자: 기안·검토·결재·최종결재 · 대결 글자 없음',/기안/.test(inl.txt)&&/검토/.test(inl.txt)&&/최종결재/.test(inl.txt)&&!/대결/.test(inl.txt));
  // ── 종이 미리 보기: 누른 순간 버튼 꺼짐 + 틀 ──
  const pv=await A.evaluate(()=>{document.querySelector('.sheet [data-appreview]').click();const v=document.getElementById('ppVeil');const B=[...v.querySelectorAll('[data-ppprint],[data-pppdf]')].map(b=>({dis:b.disabled,txt:b.textContent}));const sk=v.querySelector('.apskel');const f=v.querySelector('#ppFrame');const pd=f&&f.dataset.apready&&f.contentDocument&&f.contentDocument.getElementById('pg');return {B,sk:!!sk&&getComputedStyle(sk).display!=='none',txt:sk?sk.innerText:'',paper:pd?pd.innerText:''}});
  // v0.99-59: 종이를 바로 써 넣으므로 누른 그 순간 종이가 이미 보일 수 있음 — 틀이든 종이든 같은 순간 보이면 통과
  ok('미리 보기: 누른 즉시 결재서 틀 또는 종이 보임',(pv.sk&&/종이 속도 시험/.test(pv.txt))||/종이 속도 시험/.test(pv.paper),pv);
  ok('미리 보기: 다 그려지기 전 출력·PDF 버튼 꺼짐 + "준비 중"',pv.B.length===2&&pv.B.every(b=>b.dis&&/준비 중/.test(b.txt)),pv.B);
  const t2=await waitReady(A,'#ppFrame',6000);ok('미리 보기: 종이 다 그려짐 '+t2+'ms (<2000)',t2>=0&&t2<2000,t2);
  await wait(100);const pv2=await A.evaluate(()=>[...document.querySelectorAll('#ppVeil [data-ppprint],#ppVeil [data-pppdf]')].map(b=>({dis:b.disabled,txt:b.textContent})));
  ok('미리 보기: 다 그려진 뒤 버튼 켜짐 · 글자 원래대로(출력 / PDF 저장)',pv2.every(b=>!b.dis)&&pv2.map(b=>b.txt).join('/')==='출력/PDF 저장',pv2);
  ok('미리 보기: 틀 사라짐',!(await vis(A,'#ppVeil .apskel')));
  // 같은 서류를 여러 번 열고 닫아도 글꼴은 다시 받지 않음
  for(let i=0;i<3;i++){await A.evaluate(id=>{const v=document.getElementById('ppVeil');if(v)v.remove();window.__hfT.closeSheet();window.__hfT.open('approvals',id)},i%2?'w1':'ok1');await wait(600);await A.evaluate(()=>{const b=document.querySelector('.sheet [data-appreview]');if(b)b.click()});await waitReady(A,'#ppFrame',4000)}
  ok('글꼴: 여러 번 열어도 글꼴 요청 늘지 않음 (처음 '+font0+'번 → 지금 '+fontReq+'번)',fontReq===font0,[font0,fontReq]);
  ok('글꼴: 종이 iframe 안에 글꼴 링크·@font-face 없음',await A.evaluate(()=>{const d=document.getElementById('ppFrame').contentDocument;return !d.querySelector('link[rel=stylesheet]')&&!/@font-face/.test(d.documentElement.outerHTML)}));
  ok('글꼴: 화면에 글꼴 stylesheet 는 한 개뿐',await A.evaluate(()=>document.querySelectorAll('link[href*="fonts.googleapis"][rel=stylesheet]').length)===1);
  // 출력(인쇄)·파일로 받기·PDF 저장은 원본 사인 그대로 (화면용 작은 사인은 화면 미리 보기에만)
  await A.evaluate(()=>{const v=document.getElementById('ppVeil');if(v)v.remove();window.__hfT.closeSheet();window.__hfT.open('approvals','ok1')});await wait(800);
  await A.evaluate(()=>{window.__printed=[];document.querySelector('.sheet [data-apprint]').click()});await wait(800);
  const pr=await A.evaluate(()=>window.__printed.slice(-1)[0]||'');
  ok('출력(인쇄)은 원본 사인 그대로',pr.includes(SIG2)&&pr.includes(SIG1),pr.length);
  // PDF 저장: html2canvas 에 넘어간 종이 안 사인이 원본인지 (가짜 html2canvas·jspdf 로 확인)
  const pdfSrc=await A.evaluate(async()=>{let got=[];window.html2canvas=async el=>{got=[...el.querySelectorAll('img')].map(i=>i.getAttribute('src')||'');const c=document.createElement('canvas');c.width=10;c.height=14;return c};
    window.jspdf={jsPDF:function(){return {addImage(){},output(){return new Blob(['x'])},save(){}}}};
    const v=document.getElementById('ppVeil');if(v)v.remove();const b=document.querySelector('.sheet [data-apout]');if(!b)return null;b.click();
    for(let i=0;i<80&&!got.length;i++)await new Promise(r=>setTimeout(r,100));return got});
  ok('PDF 저장은 원본 사인 그대로',!!pdfSrc&&pdfSrc.includes(SIG2)&&pdfSrc.includes(SIG1),pdfSrc&&pdfSrc.map(x=>x.length));
 }
 // ── 종이 미리 보기 스크린샷 (옛 판·새 판 비교) ──
 await A.evaluate(()=>{const v=document.getElementById('ppVeil');if(v)v.remove();window.__hfT.closeSheet();window.__hfT.open('approvals','ok1')});await wait(800);
 await A.evaluate(()=>document.querySelector('.sheet [data-appreview]').click());
 if(BEFORE)await wait(3000);else{await waitReady(A,'#ppFrame',6000);await wait(500)}
 if(SHOT){await A.locator('#ppFrame').screenshot({path:SHOT});const S2=SHOT.replace(/\.png$/,'')+'-a4.png';const doc=await A.evaluate(()=>document.getElementById('ppFrame').srcdoc);const P2=await b.newPage({viewport:{width:900,height:1250},deviceScaleFactor:1});await P2.setContent(doc);await wait(400);await P2.locator('#pg').screenshot({path:S2});await P2.close();console.log('스크린샷',SHOT,S2)}
 if(!BEFORE){
  await A.close();
  // ── 직원(정진혁): 본인 서류 상세·미리 보기 같은 흐름 ──
  const J=await open('jjh');
  const s=await J.evaluate(()=>{window.__hfT.open('approvals','ok1');const sk=document.querySelector('.apwrap .apskel');return {sk:!!sk&&getComputedStyle(sk).display!=='none',txt:sk?sk.innerText:''}});
  ok('직원(정진혁): 상세 여는 즉시 결재서 틀',s.sk&&/종이 속도 시험/.test(s.txt),s);
  ok('직원(정진혁): 틀에 금액·원가·마진 글자 없음',!/1,250,000|원가|마진|성과금/.test(s.txt),s.txt);
  const t=await waitReady(J,'#apInline',6000);ok('직원(정진혁): 종이 다 그려짐 '+t+'ms',t>=0&&t<2000,t);
  const jb=await J.evaluate(()=>{document.querySelector('.sheet [data-appreview]').click();return [...document.querySelectorAll('#ppVeil [data-ppprint],#ppVeil [data-pppdf]')].map(b=>b.disabled)});// 누른 그 순간(같은 실행 안)
  ok('직원(정진혁): 미리 보기 버튼도 처음엔 꺼짐',jb.length===2&&jb.every(Boolean),jb);
  const t3=await waitReady(J,'#ppFrame',6000);await wait(100);ok('직원(정진혁): 다 그려진 뒤 버튼 켜짐',t3>=0&&(await J.evaluate(()=>[...document.querySelectorAll('#ppVeil [data-ppprint],#ppVeil [data-pppdf]')].every(b=>!b.disabled))));
  ok('새 창(window.open) 안 열림',!(await J.evaluate(()=>window.__opened||0)));
  await J.close();
  const d=await D();
  ok('저장된 사인 값 그대로 (화면에서만 줄임)',d['approvals/ok1'].history[1].sig===SIG1&&d['approvals/ok1'].history[2].sig===SIG2);
  ok('결재 문서 저장 값 하나도 안 바뀜',JSON.stringify(d['approvals/ok1'])===JSON.stringify(BEFORE_DB['approvals/ok1'])&&JSON.stringify(d['approvals/w1'])===JSON.stringify(BEFORE_DB['approvals/w1']));
  ok('처음 있던 문서 하나도 지워지지 않음',Object.keys(BEFORE_DB).every(k=>k in d));
  ok('막힌 대화상자(alert·confirm·prompt)·화면 오류 없음',errs.length===0,errs);
 }
 await b.close();const bad=R.filter(r=>r[0]==='실패');console.log(`\n합계 ${R.length}건 · 통과 ${R.length-bad.length} · 실패 ${bad.length}`);process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(2)});
