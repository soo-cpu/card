// 첨부를 1GB 파일 칸에서 먼저 열기 시험 (2026-12-31, v0.99-83): node intranet/tools/test/xfbig83_test.js [index.html]  — 가짜 공용 저장소(mock.js)만 씀
const {chromium}=require('playwright');const fs=require('fs');
const RAW=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8'),HTML=RAW.replace('async function xfBlob(xid){','window.__xf=(...a)=>xfBlob(...a);\nasync function xfBlob(xid){');if(HTML===RAW)throw new Error('화면 코드 모양이 바뀜');
const MOCK0=fs.readFileSync(__dirname+'/mock.js','utf8'),MOCK=MOCK0.replace('function write(path,val){','window.__w=[];function write(path,val){window.__w.push([path,val===undefined?"지움":"씀"]);');if(MOCK===MOCK0)throw new Error('mock 모양이 바뀜');
const RULES=eval(fs.readFileSync(__dirname+'/perm1113_test.js','utf8').match(/const RULES=(\[\[[\s\S]*?\}\)\));/)[1]);
const wait=ms=>new Promise(r=>setTimeout(r,ms));let bad=0,cnt=0;const ok=(n,v,x)=>{cnt++;if(!v)bad++;console.log(v?'통과':'실패',n,v?'':String(x===undefined?'':x).slice(0,400))};
const id32=c=>c.repeat(32),buf=(n,s)=>Buffer.from(Array.from({length:n},(_,i)=>(i*7+s)%256));
const F={ok1:buf(300,1),two:buf(900,2),noa:buf(200,3),miss:buf(210,4),size:buf(220,5),moved:buf(230,6),gone:buf(240,7),evil:buf(250,8),slow:buf(260,9)};
const head=(k,n,a,type)=>Object.assign({name:k+'.pdf',type:type||'application/pdf',size:F[k].length,n,by:'u_cja',at:'2026-11-09T00:00:00Z'},a?{a}:{});
const seed={"staff/st_boss":{name:"최윤수",uid:"u_boss",level:"관리자",state:"재직",pos:"대표"},"staff/st_jjh":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st_cja":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장"},
 "members/u_jjh":{active:true,staffId:"st_jjh",name:"정진혁"},"members/u_cja":{active:true,staffId:"st_cja",name:"채진아"},
 "xfile/ok1":head('ok1',1,id32('a')),"xfile/two":head('two',2,id32('b')),"xfile/noa":head('noa',2),"xfile/miss":head('miss',2,id32('c')),"xfile/size":head('size',2,id32('d')),"xfile/moved":head('moved',2,id32('e'),'image/jpeg'),"xfile/gone":head('gone',2,id32('f')),"xfile/evil":head('evil',2,'../../x?y'),"xfile/slow":head('slow',2,id32('9'))};
const cut=(k,n)=>{const b=F[k].toString('base64'),c=Math.ceil(b.length/n);for(let i=0;i<n;i++)seed['xfile/'+k+'_'+i]={data:b.slice(i*c,(i+1)*c),i,of:k}};
cut('ok1',1);['two','noa','miss','size','evil','slow'].forEach(k=>cut(k,2)); // moved·gone = 조각을 정리한 뒤 상태
const BIG={[id32('a')]:F.ok1,[id32('b')]:F.two,[id32('d')]:buf(100,5),[id32('e')]:F.moved};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false}};
(async()=>{const b=await chromium.launch(),errs=[];
 for(const [who,deny] of [['admin',false],['cja',false],['jjh',true]]){const hits=[];const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});
  await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  await ctx.route('http://hf.test/**',r=>{const u=r.request().url(),m=u.match(/\/_blob\/(.*)$/);if(m){hits.push(m[1]);if(m[1]===id32('9'))return r.abort();const f=!deny&&BIG[m[1]];return f?r.fulfill({contentType:'application/octet-stream',body:f}):r.fulfill({status:deny?403:404,body:'no'})}return r.fulfill({contentType:'text/html',body:u.includes('seed')?'<html></html>':HTML})});
  const s=await ctx.newPage();await s.goto('http://hf.test/seed');await s.evaluate(([a,r])=>{localStorage.setItem('mockdb',JSON.stringify(a));localStorage.setItem('mockrules',JSON.stringify(r))},[seed,RULES]);
  const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));await p.addInitScript(`window.__MOCKUSER=${JSON.stringify(USERS[who])};`+MOCK);await p.goto('http://hf.test/');await wait(6000);return p};
  const p=await open();
  const get=k=>p.evaluate(async k=>{try{const x=await window.__xf('xf_'+k);const u=new Uint8Array(await x.blob.arrayBuffer()),v=new Uint8Array(x.buf);return {h:[...u].join(),same:[...v].join()===[...u].join(),name:x.name,type:x.blob.type}}catch(e){return {err:e.message}}},k);
  const good=(r,k)=>!r.err&&r.h===[...F[k]].join()&&r.same&&r.name===k+'.pdf';let r;hits.length=0;
  r=await get('two');ok(who+': 두 조각 파일이 원본 그대로 열림',good(r,'two'),r.err);ok(who+': 1GB 칸을 먼저 봄',hits[0]===id32('b'),hits);
  hits.length=0;r=await get('noa');ok(who+': 번호 없는 파일(엑셀 등)은 예전 조각으로 · 1GB 칸 안 부름',good(r,'noa')&&!hits.length,r.err);
  r=await get('miss');ok(who+': 1GB 칸에 없으면(404) 조각으로',good(r,'miss'),r.err);r=await get('size');ok(who+': 크기가 다르면 버리고 조각으로',good(r,'size'),r.err);r=await get('slow');ok(who+': 연결이 끊겨도 조각으로',good(r,'slow'),r.err);
  hits.length=0;r=await get('evil');ok(who+': 이상한 번호는 주소로 쓰지 않음',good(r,'evil')&&!hits.length,hits);
  r=await get('moved');ok(who+(deny?': 조각을 정리했고 1GB 칸도 막히면 오류(깨진 파일을 주지 않음)':': 조각을 정리해도 1GB 칸에서 열림 · 형식 그대로'),deny?!!r.err:good(r,'moved')&&r.type==='image/jpeg',JSON.stringify(r).slice(0,200));
  r=await get('gone');ok(who+': 양쪽 다 없으면 오류',!!r.err);
  await wait(22000);const log=async q=>q.evaluate(id=>((JSON.parse(localStorage.getItem('mockdb'))['knock/'+id]||{}).log||[]).filter(x=>x.what==='1GB 칸 확인').map(x=>x.target),USERS[who].id);
  let L=await log(p);ok(who+': 확인 기록 한 줄('+(deny?'안 열림':'열림')+')',L.length===1&&(deny?/^안 열림 \(403\)/.test(L[0]):L[0]==='열림'),JSON.stringify(L));
  const p2=await open();await wait(22000);L=await log(p2);ok(who+': 다시 열어도 기록이 늘지 않음',L.length===1,L.length);
  const w=[...await p.evaluate(()=>window.__w),...await p2.evaluate(()=>window.__w)].filter(x=>x[0].startsWith('xfile'));ok(who+': 첨부 저장소에 쓰거나 지운 것 0',w.length===0,JSON.stringify(w));await ctx.close()}
 ok('화면 오류 없음',!errs.length,errs.join(' | '));await b.close();console.log(`합계 ${cnt} · 실패 ${bad}`);process.exit(bad?1:0)})();
