// 현장 사진 원본 → 드라이브 현장 폴더 시험 (대표 지시 2026-12-30 · 인트라넷 v0.99-80 · 현장소통 Code.gs·화면 v12)
//   LANG=C.UTF-8 node intranet/tools/test/photo_drive_test.js [index.html]
// 자료는 모두 지어낸 것 · 실제 드라이브·시트·저장소는 건드리지 않음
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');const makeServer=require('./gs_field_harness.js');
const ROOT=path.join(__dirname,'../../..');const HTML=fs.readFileSync(process.argv[2]||path.join(ROOT,'intranet/index.html'),'utf8'),MOCK=fs.readFileSync(__dirname+'/mock.js','utf8'),FIELD=fs.readFileSync(path.join(ROOT,'field/index.html'),'utf8'),GS=fs.readFileSync(path.join(ROOT,'intranet/field-script/Code.gs'),'utf8');
const pt=fs.readFileSync(__dirname+'/photo_test.js','utf8'),RULES=eval(/const RULES=(\[\[[\s\S]*?\}\)\));/.exec(pt)[1]);
const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?'통과':'실패',n,v||x===undefined?'':JSON.stringify(x).slice(0,500))};const wait=ms=>new Promise(r=>setTimeout(r,ms));
const DR='0AJ-UqRUzUqsGUk9PVA',ATT='1P0Rh3vBB1ApsUcpVXZsDrzr1mdVUWOor',KEY='k_test_key_value_0123456789abcdef',PW='owner-pw-for-test';
const F=(id,name,parent)=>({id,name,parent});
// 드라이브 나무: 현장관리 › 2026년 › 11월 › 현장들
const TREE=[F(DR,'현장관리',''),F(ATT,'인트라넷 첨부',DR),F('year2026xxxx','2026년',DR),F('month11xxxxx','11월','year2026xxxx'),F('contract2026','2026년 계약 및 실행내역',DR),F('contractsub1','가 현장','contract2026'),
 F('siteAxxxxxxx','2026-11 가 현장','month11xxxxx'),F('siteAphotoxx','01. 사진','siteAxxxxxxx'),F('siteAphoto2x','현장사진','siteAxxxxxxx'),F('siteAquotexx','02. 견적서','siteAxxxxxxx'),F('siteAotherxx','방화판설치사진','siteAxxxxxxx'),
 F('siteBxxxxxxx','2026-11 나 현장','month11xxxxx'),F('siteBphotoxx','사진'.normalize('NFD'),'siteBxxxxxxx'),F('siteCxxxxxxx','2026-11 다 현장','month11xxxxx'),F('siteCdocsxxx','계약서','siteCxxxxxxx'),
 F('siteDxxxxxxx','라 현장(년 바로 아래)','year2026xxxx'),F('siteDphotoxx','01.사진','siteDxxxxxxx'),F('siteTrashxxx','지운 현장','month11xxxxx'),F('myDriveRootx','내 드라이브',''),F('mydrvsitexxx','2026-11 가 현장','myDriveRootx'),F('mydrvphotoxx','01. 사진','mydrvsitexxx')];
const px='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,1,2,3]).toString('base64'),big=n=>'data:image/jpeg;base64,'+Buffer.alloc(n,7).toString('base64');

function boot(){const S=makeServer({props:{ADMIN_PW:PW,FIELD_STAFF_KEY:KEY}});TREE.forEach(x=>S.st.drive.items[x.id]={kind:'folder',name:x.name,parent:x.parent});S.st.drive.items.siteTrashxxx.trashed=true;S.tok=w=>'T:'+S.post({a:'ticket',k:S.ticket(KEY,{who:w})}).token;return S}
function part1(){console.log('--- 1부 서버 v12 ---');
  const S=boot(),it=S.st.drive.items,T=S.tok('정진혁'),site=c=>S.rowsOf('현장').find(r=>r[0]===c),hist=()=>S.rowsOf('옛 값').filter(r=>r[2]==='원본 폴더ID'),logs=()=>S.rowsOf('기록').map(r=>r[1]+' '+r[4]).join('\n');
  const up=(c,name,n,ta)=>{const u=S.post({a:'upload',pw:T,s:c,data:px,taken:ta||Date.parse('2026-11-03T09:15:00+09:00')});const o=S.post({a:'uploadOrig',pw:T,s:c,id:u.fileId,data:big(n||5000),name:name||'IMG 1.jpg'});return {u,o,f:it[o.origId]}};
  const open=(proj,folder,x)=>S.post(Object.assign({a:'projSite',pw:T,proj,name:'시험 '+proj,cust:'시험고객',pin:'4821',folder},x||{}));
  const a=open('P-2611-901','siteAxxxxxxx');ok('서버 1: 인트라넷에서 열면 현장 만들고 폴더 연결(set)',a.ok&&a.created&&a.dir==='set'&&site(a.code)[18]==='siteAxxxxxxx'&&site(a.code)[19]==='현장 폴더',a);
  const p=up(a.code);ok('서버 2: 원본이 현장 폴더의 01. 사진으로 (현장사진·방화판설치사진 아님)',p.o.site===true&&p.f.parent==='siteAphotoxx'&&p.f.size===5000&&p.f.name==='20261103_091500_IMG_1.jpg',[p.o,p.f]);
  ok('서버 3: 화면용은 현장 폴더에 안 들어감',!/^siteA/.test(it[p.u.fileId].parent));
  const p2=up(a.code);ok('서버 4: 같은 사진 두 번 → 드라이브 파일은 하나, 사진 줄은 둘 다 있음',p2.o.origId===p.o.origId&&Object.values(it).filter(x=>x.parent==='siteAphotoxx').length===1&&S.rowsOf('사진').length===2);
  const p3=up(a.code,'IMG 1.jpg',6000);ok('서버 5: 이름이 같아도 크기가 다르면 따로 저장(덮어쓰기 없음)',p3.o.origId!==p.o.origId&&it[p.o.origId].size===5000);
  const ag=open('','siteBxxxxxxx',{s:a.code});ok('서버 6: 다른 현장 폴더가 오면 안 바꾸고 diff 만',ag.dir==='diff'&&site(a.code)[18]==='siteAxxxxxxx'&&!hist().length,ag);
  const same=open('P-2611-901','siteAxxxxxxx');ok('서버 7: 같은 폴더 다시 = same · 새 현장 안 만듦',same.dir==='same'&&!same.created&&same.code===a.code);
  const ch=open('P-2611-901','siteBxxxxxxx',{folderChange:true}),p4=up(a.code,'b.jpg');ok('서버 8: 직원 확인 뒤 바꿈 → 옛 값 탭에 전 폴더 · 새 사진은 새 폴더(이름이 NFD ‘사진’)',ch.dir==='set'&&hist().length===1&&hist()[0][3]==='siteAxxxxxxx'&&p4.f.parent==='siteBphotoxx',[ch,p4.f]);
  ok('서버 9: 바꿔도 전 폴더 사진은 그대로',it[p.o.origId].parent==='siteAphotoxx');
  const c=open('P-2611-902','siteCxxxxxxx'),q=up(c.code),q2=up(c.code,'c2.jpg');const nf=Object.entries(it).filter(([k,x])=>x.parent==='siteCxxxxxxx'&&x.name==='01. 사진');ok('서버 10: 사진 폴더 없음 → 01. 사진 하나만 만듦 (연결할 때는 안 만들고 첫 사진 때)',nf.length===1&&q.f.parent===nf[0][0]&&q2.f.parent===nf[0][0],nf);
  const d=open('P-2611-903','siteDxxxxxxx');ok('서버 11: 년 폴더 바로 아래 현장 · ‘01.사진’(띄어쓰기 없음)',d.dir==='set'&&up(d.code).f.parent==='siteDphotoxx',d);
  const e=open('P-2611-904','siteAphotoxx');ok('서버 12: 사진 폴더 주소를 바로 넣어도 됨',e.dir==='set'&&up(e.code,'e.jpg').f.parent==='siteAphotoxx');
  let i=910;for(const [n,id] of [['드라이브 맨 위',DR],['년 폴더','year2026xxxx'],['월 폴더','month11xxxxx'],['인트라넷 첨부',ATT],['계약 및 실행내역 안','contractsub1'],['내 드라이브의 같은 이름 폴더','mydrvsitexxx'],['견적서 하위 폴더','siteAquotexx'],['휴지통','siteTrashxxx'],['없는 번호','nosuchfolder1'],['주소 모양 아님','https://x/y']]){
    const r=open('P-2611-'+(i++),id),g=up(r.code,'bad.jpg');ok('서버 13: 잘못된 링크('+n+') → 연결 안 함, 사진은 사진 폴더에 안전하게',r.ok&&r.dir==='bad'&&!!r.dirWhy&&!site(r.code)[19]&&g.o.ok&&g.f&&g.f.parent!==id&&!['siteAphotoxx','siteAxxxxxxx','month11xxxxx','year2026xxxx','mydrvphotoxx'].includes(g.f.parent),[r,g.f])}
  // 링크가 없다가 나중에 생김
  const l=open('P-2611-930',''),l1=up(l.code),auto=site(l.code)[18];const l2=open('P-2611-930','siteBxxxxxxx'),l3=up(l.code,'l3.jpg');
  ok('서버 14: 링크 없음 → 예전 자리, 나중에 링크가 생기면 연결(옛 값 남김) · 전 사진 그대로',l.dir===''&&auto&&l1.f.parent===auto&&l2.dir==='set'&&hist().some(h=>h[3]===auto)&&l3.f.parent==='siteBphotoxx'&&it[l1.o.origId].parent===auto,[l2,l3.f]);
  // 권한 없음
  S.st.cache={};const T2=S.tok('이봄이');S.st.drive.fail.file=id=>id==='siteBphotoxx';const u=S.post({a:'upload',pw:T2,s:l.code,data:px}),o=S.post({a:'uploadOrig',pw:T2,s:l.code,id:u.fileId,data:big(100),name:'x.jpg'});S.st.drive.fail.file=null;
  ok('서버 15: 쓰기 권한 없음 → 사진 폴더에 저장 · 까닭을 기록 탭에 · 연결 칸 그대로',o.ok&&o.site===false&&!!o.why&&it[o.origId]&&/원본을 사진 폴더에 저장/.test(logs())&&site(l.code)[18]==='siteBxxxxxxx'&&S.rowsOf('사진').find(r=>r[0]===u.fileId)[6]===o.origId,o);
  S.st.cache={};const T3=S.tok('채진아');S.st.drive.fail.open=id=>id==='siteBxxxxxxx';const u2=S.post({a:'upload',pw:T3,s:l.code,data:px}),o2=S.post({a:'uploadOrig',pw:T3,s:l.code,id:u2.fileId,data:big(100),name:'y.jpg'});S.st.drive.fail.open=null;ok('서버 16: 현장 폴더를 못 열어도 사진은 남음 · 칸은 안 바뀜',o2.ok&&o2.site===false&&site(l.code)[18]==='siteBxxxxxxx',o2);
  // 고객
  const n0=JSON.stringify(S.rowsOf('현장'));const bad=[S.post({a:'projSite',s:l.code,pin:'4821',folder:'siteAxxxxxxx',folderChange:true}),S.post({a:'projSite',pw:'T:'+'a'.repeat(64),s:l.code,folder:'siteAxxxxxxx'}),S.post({a:'addSite',pin:'4821',name:'x',folder:'siteAxxxxxxx'}),S.post({a:'uploadOrig',s:l.code,pin:'4821',id:u.fileId,data:px})];
  ok('서버 17: 고객(확인 번호)·가짜 출입증은 폴더를 못 바꿈',bad.every(x=>!x.ok)&&JSON.stringify(S.rowsOf('현장'))===n0,bad);S.st.cache={};
  const T4=S.tok('정진혁');const cs=JSON.stringify([S.post({a:'site',s:l.code,pin:'4821'}),S.post({a:'prog',s:l.code,pin:'4821'}),S.post({a:'updateSite',pw:T4,s:l.code,fields:{folder:'siteAxxxxxxx',18:'siteAxxxxxxx'}})]);
  ok('서버 18: 고객 응답에 폴더 번호·연결 여부 없음',!/siteB|siteA|dirOn|dirWhy|현장 폴더|folder/.test(cs),cs);ok('서버 19: updateSite 로는 폴더가 안 바뀜',site(l.code)[18]==='siteBxxxxxxx');
  const as=S.post({a:'adminSite',pw:T4,s:l.code}),asj=JSON.stringify(as)+JSON.stringify(S.post({a:'sites',pw:T4}));ok('서버 20: 직원 응답 = 연결 여부만(dirOn) · 폴더 번호 없음 · v12',as.dirOn===true&&as.v===12&&!/siteBxxxxxxx|siteBphotoxx/.test(asj),as.dirOn);
  const w=S.post({a:'projSite',pw:T4,s:l.code,proj:'P-2611-999',folder:'siteAxxxxxxx',folderChange:true});ok('서버 21: 다른 프로젝트 번호로 등록된 현장에는 연결 안 함',w.dir==='bad'&&site(l.code)[18]==='siteBxxxxxxx',w);
  const ad=S.post({a:'addSite',pw:T4,name:'추가 현장',proj:'P-2611-940',folder:'siteDxxxxxxx'});ok('서버 22: 현장 추가 창(계약 전)으로 만들어도 연결',ad.dir==='set'&&site(ad.code)[18]==='siteDxxxxxxx',ad);
  const tooBig=S.post({a:'upload',pw:T4,s:l.code,data:px}),tb=S.post({a:'uploadOrig',pw:T4,s:l.code,id:tooBig.fileId,data:big(26*1024*1024),name:'z.jpg'}),b16=S.post({a:'uploadOrig',pw:T4,s:l.code,id:tooBig.fileId,data:big(16*1024*1024),name:'z.jpg'});ok('서버 23: 16MB 원본은 됨 · 25MB 넘으면 거절(화면용은 남음)',!tb.ok&&b16.ok&&b16.site&&it[tooBig.fileId]);
  ok('서버 24: 지우거나 옮기는 코드 없음',!/setTrashed|moveTo\(|removeFile|removeFolder|addFile\(|deleteRows?\(|clearContents?\(/.test(GS));
  const op=S.post({a:'upload',s:l.code,pin:'4821',data:px});ok('서버 25(사실 확인): 고객 사진은 화면용만 사진 폴더에, 원본 없음',op.ok&&!S.rowsOf('사진').find(r=>r[0]===op.fileId)[6]&&!/^site/.test(it[op.fileId].parent));}

const T0='2026-11-10T00:00:00Z',fu=id=>'https://drive.google.com/drive/folders/'+id+'?usp=sharing';
const pj=(n,drive,x)=>Object.assign({no:'P-2611-'+n,title:'시험 현장 '+n,custName:'홍길동',stage:'시공',mgr:'이봄이',contractAmt:'33000000',inq:'2026-11-01',drive,updatedAt:T0},x||{});
const SEED={'staff/st_boss':{name:'최윤수',uid:'u_boss',level:'관리자',state:'재직',pos:'대표'},'staff/st_jjh':{name:'정진혁',uid:'u_jjh',level:'실무 팀',state:'재직',pos:'실장'},'staff/st_bom':{name:'이봄이',uid:'u_bom',level:'실무 팀',state:'재직',pos:'실장'},'staff/st_cja':{name:'채진아',uid:'u_cja',level:'전체 담당',state:'재직',pos:'차장'},
 'members/u_jjh':{active:true,staffId:'st_jjh',name:'정진혁'},'members/u_bom':{active:true,staffId:'st_bom',name:'이봄이'},'members/u_cja':{active:true,staffId:'st_cja',name:'채진아'},
 'projects/p1':pj('901',fu('siteAxxxxxxx'),{photos:[{id:'phold1',fid:'oldasset1',name:'옛사진.jpg',type:'image/jpeg',size:9,d:'2026-11-01',at:T0,by:'u_bom',byName:'이봄이',from:'프로젝트'}]}),'ppriv/p1':{estCost:'20202020',updatedAt:T0},'projects/p2':pj('902',''),'projects/p3':pj('903','https://drive.google.com/file/d/1abcdefghijklmnop/view'),'projects/p4':pj('904',fu('month11xxxxx')),'projects/p5':pj('905',fu('siteCxxxxxxx')),'projects/p6':pj('906',fu('siteAxxxxxxx')),'projects/p7':pj('907',''),'projects/p8':pj('908',fu('mydrvsitexxx')),
 'sites/s6':{pno:'P-2611-906',name:'다름',mgr:'이봄이',status:'공사 중',drive:fu('siteBxxxxxxx'),logs:[],updatedAt:T0},'sites/s7':{pno:'P-2611-907',name:'현장에만',mgr:'이봄이',status:'공사 중',drive:fu('siteBxxxxxxx'),logs:[],updatedAt:T0},
 'customers/c1':{code:'C-2611-901',name:'홍길동',tel:'',addr:'',mgr:'이봄이',status:'진행중',steps:[1],stage:'1-상담영업',updatedAt:T0},'config/fstaff':{key:KEY,at:T0,hist:[]}};
const USERS={admin:{id:'u_boss',name:'최윤수',email:'boss@test',isOwner:true},jjh:{id:'u_jjh',name:'정진혁',email:'jjh@test',isOwner:false},bom:{id:'u_bom',name:'이봄이',email:'bom@test',isOwner:false},cja:{id:'u_cja',name:'채진아',email:'cja@test',isOwner:false}};
const DRIVE=`window.__MOCKMCP={callTool:async(sv,tool,inp)=>{if(window.__SLOW)await new Promise(r=>setTimeout(r,window.__SLOW));const D=JSON.parse(localStorage.getItem('mockdrive')||'{}');const J=o=>({content:[{type:'text',text:JSON.stringify(o)}]}),E=t=>({isError:true,content:[{type:'text',text:t}]});const out=f=>({id:f.id,title:f.title,parentId:f.parentId,mimeType:f.mime,trashed:!!f.trashed,fileSize:f.size?String(f.size):undefined,viewUrl:'https://drive.google.com/file/d/'+f.id+'/view'});
 if(window.__DRVFAIL)return E('권한 없음');
 if(tool==='create_file'){if((window.__DENY||[]).includes(inp.parentId))return E('권한 없음');const id='drv'+Math.random().toString(36).slice(2,12)+'x';const b=inp.base64Content||'';D[id]={id,title:inp.title,parentId:inp.parentId,mime:inp.contentMimeType,b64:b.length<300000?b:'',size:b?b.length*3/4-(b.endsWith('==')?2:b.endsWith('=')?1:0):0};localStorage.setItem('mockdrive',JSON.stringify(D));return J({id,viewUrl:'https://drive.google.com/file/d/'+id+'/view'})}
 if(tool==='download_file_content'){const f=D[inp.fileId];return f?J({content:f.b64,mimeType:f.mime}):E('없음')}
 if(tool==='search_files'){const q=String(inp.query||''),m=/title contains '([^']+)'/.exec(q),eq=/title = '([^']+)'/.exec(q),pm=/parentId = '([^']+)'/.exec(q);return J({files:Object.values(D).filter(f=>!f.trashed&&(!m||f.title.includes(m[1]))&&(!eq||f.title===eq[1])&&(!pm||f.parentId===pm[1])&&(!/folder/.test(q)||/folder/.test(f.mime))).map(out)})}
 if(tool==='get_file_metadata'){const f=D[inp.fileId];return f?J(out(f)):E('없음')}return J({})}};window.__toasts=[];new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('toast'))window.__toasts.push(n.textContent)}))).observe(document,{childList:true,subtree:true});`;
async function part2(b){console.log('--- 2부 인트라넷 ---');
  const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Seoul'});await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');const D0={};TREE.forEach(x=>D0[x.id]={id:x.id,title:x.name,parentId:x.parent,mime:'application/vnd.google-apps.folder'});
  await seed.evaluate(([s,r,d])=>{localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r));localStorage.setItem('mockdrive',JSON.stringify(d))},[SEED,RULES,D0]);
  const errs=[],dg=[];const open=async w=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(w+': '+e.message));p.on('dialog',d=>{dg.push(d.type());d.dismiss()});await p.addInitScript(`window.__SUBPOLL=2500;window.__MOCKUSER=${JSON.stringify(USERS[w])};`+DRIVE+MOCK);await p.goto('http://hf.test/');await wait(9000);
    await p.evaluate(()=>{window.mk=async(name,size,lm)=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,300,200);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));const parts=[b];if(size&&size>b.size)parts.push(new Uint8Array(size-b.size));return new File(parts,name,{type:'image/jpeg',lastModified:lm||Date.parse('2026-11-12T10:00:00+09:00')})};
      window.up=async(id,f)=>{window.__toasts.length=0;await window.__hfT.phUpload(id,Array.isArray(f)?f:[f],'현장 관리');await new Promise(r=>setTimeout(r,300));const p=window.__hfT.S().projects.find(x=>x.id===id),e=(p.photos||[]).slice(-1)[0],D=JSON.parse(localStorage.getItem('mockdrive'));const o=e&&e.drive&&D[e.drive.id],v=e&&/^dv_/.test(e.fid)&&D[e.fid.slice(3)],pa=x=>x&&D[x.parentId];return {n:(p.photos||[]).length,e,oDir:o&&o.parentId,oName:o&&o.title,oSize:o&&o.size,oDirName:pa(o)&&pa(o).title,oUp:pa(o)&&pa(o).parentId,vDirName:pa(v)&&pa(v).title,vUp:pa(v)&&pa(v).parentId,t:window.__toasts.join(' / ')}}});return p};
  const A=await open('admin'),J=await open('jjh'),B=await open('bom'),C=await open('cja');
  const r1=await J.evaluate(async()=>up('p1',await mk('IMG 1.jpg')));ok('인트라넷 1: 링크 있음 → 원본은 현장 폴더 01. 사진 (촬영시각_이름)',r1.oDir==='siteAphotoxx'&&r1.oName==='20261112_100000_IMG_1.jpg',r1);
  ok('인트라넷 2: 보기용은 인트라넷 첨부 › 프로젝트 번호 (01. 사진 어지럽히지 않음)',/^P-2611-901/.test(r1.vDirName)&&r1.vUp===ATT&&/현장 폴더에/.test(r1.t),r1);
  ok('인트라넷 3: 사진 폴더를 첨부 폴더로 착각하지 않음',await J.evaluate(()=>window.__hfT.attKnown('P-2611-901'))!=='siteAphotoxx'&&!r1.e.drive.folder);
  const dup=await J.evaluate(async()=>{const x=await up('p1',await mk('IMG 1.jpg')),D=JSON.parse(localStorage.getItem('mockdrive'));return {n:x.n,c:Object.values(D).filter(f=>f.parentId==='siteAphotoxx').length}});ok('인트라넷 4: 같은 사진 두 번 → 현장 폴더 파일은 하나',dup.c===1&&dup.n===3,dup);
  const f2=async(P,id)=>P.evaluate(async id=>up(id,await mk('a.jpg')),id),leg=(r,no)=>r.oDirName&&r.oDirName.startsWith('P-2611-'+no)&&r.oUp===ATT;
  const r2=await f2(B,'p2');ok('인트라넷 5: 링크 없음 → 인트라넷 첨부 + ‘폴더 링크를 넣으면 현장 폴더로’ 안내',leg(r2,'902')&&/폴더 링크.*현장 폴더로 모여요/.test(r2.t),r2);
  const r3=await f2(B,'p3');ok('인트라넷 6: 파일 주소 → 인트라넷 첨부 + 까닭',leg(r3,'903')&&/폴더 주소가 아니에요/.test(r3.t),r3);
  const r4=await f2(B,'p4');ok('인트라넷 7: 월 폴더 링크 → 안 넣음',leg(r4,'904')&&/년·월 폴더/.test(r4.t),r4);
  const r8=await f2(B,'p8');ok('인트라넷 8: 현장관리 밖(내 드라이브 같은 이름) → 안 넣음',leg(r8,'908')&&/현장관리/.test(r8.t),r8);
  const r6=await f2(B,'p6');ok('인트라넷 9: 프로젝트·현장 카드 링크가 서로 다름 → 안 넣고 알림',leg(r6,'906')&&/서로 달라요/.test(r6.t),r6);
  const r7=await f2(B,'p7');ok('인트라넷 10: 현장 카드에만 링크 → 그 현장 폴더(NFD ‘사진’)',r7.oDir==='siteBphotoxx',r7);
  const r5=await C.evaluate(async()=>{await up('p5',[await mk('c1.jpg'),await mk('c2.jpg')]);const D=Object.values(JSON.parse(localStorage.getItem('mockdrive')));const f=D.filter(x=>x.parentId==='siteCxxxxxxx'&&x.title==='01. 사진');return {n:f.length,k:f[0]&&D.filter(x=>x.parentId===f[0].id).length}});ok('인트라넷 11: 사진 폴더 없음 → 01. 사진 하나만 만들고 두 장 다',r5.n===1&&r5.k===2,r5);
  const rd=await C.evaluate(async()=>{window.__DENY=['siteAphotoxx'];const x=await up('p1',await mk('deny.jpg'));window.__DENY=[];return x});ok('인트라넷 12: 쓰기 권한 없음 → 인트라넷 첨부에 + 까닭',leg(rd,'901')&&/저장하지 못했어요/.test(rd.t),rd);
  await wait(3500);
  const bg=await J.evaluate(async()=>up('p1',await mk('big.jpg',16*1024*1024)));ok('인트라넷 13: 16MB 원본 → 화면용은 저장 · 원본 없음 표시 + 까닭',!bg.e.drive&&bg.e.noOrig===1&&bg.e.osize===16*1024*1024&&/15MB/.test(bg.t),bg);
  const nf=await J.evaluate(async()=>{window.__DRVFAIL=true;const x=await up('p1',await mk('못보냄.jpg'));window.__DRVFAIL=false;return x});ok('인트라넷 14: 드라이브 막힘 → 화면용은 저장소(xf_) · 원본 없음 표시 · 크게 안내',/^xf_/.test(nf.e.fid)&&nf.e.noOrig===1&&/못 갔어요.*지우지 말고/.test(nf.t),nf);
  await J.evaluate(()=>window.__hfT.open('projects','p1'));await wait(2500);
  const ui=await J.evaluate(()=>{const b=document.getElementById('phBox');return {place:(document.getElementById('phPlace')||{}).textContent,btn:b.querySelectorAll('[data-phorig]').length,old:!!b.querySelector('[data-phid="phold1"]'),oldBtn:!!b.querySelector('[data-phid="phold1"] [data-phorig]')}});
  ok('인트라넷 15: 사진 칸에 모이는 곳·원본 없는 장수·‘원본 보내기’ (전부터 있던 사진에는 안 붙음)',/현장 폴더/.test(ui.place)&&/2장/.test(ui.place)&&ui.btn===2&&ui.old&&!ui.oldBtn,ui);
  const wr=await J.evaluate(async id=>{window.__toasts.length=0;await window.__hfT.phResend('p1',id,await mk('다른.jpg',5000));return window.__toasts.join()},nf.e.id);ok('인트라넷 16: 다른 사진을 고르면 안 보냄',/다른 사진/.test(wr),wr);
  const rs=await J.evaluate(async id=>{document.querySelector('[data-phorig="'+id+'"]').click();await new Promise(r=>setTimeout(r,2500));const p=window.__hfT.S().projects.find(x=>x.id==='p1'),L=window.__hfT.phList(p),e=L.find(x=>x.id===id),D=JSON.parse(localStorage.getItem('mockdrive'));return {n:p.photos.length,acts:(p.phAct||[]).length,dir:e.drive&&D[e.drive.id].parentId,btn:!!document.querySelector('[data-phorig="'+id+'"]'),fid:e.fid}},nf.e.id);
  ok('인트라넷 17: ‘원본 보내기’ → 현장 폴더로 · 사진 줄 그대로, 덧붙이기만',rs.dir==='siteAphotoxx'&&rs.acts===1&&!rs.btn&&rs.fid===nf.e.fid,rs);
  const sl=await J.evaluate(async()=>{window.__SLOW=700;const x=await up('p7',await mk('slow.jpg'));window.__SLOW=0;return x});ok('인트라넷 18: 느린 신호에서도 현장 폴더로',sl.oDir==='siteBphotoxx',sl);
  await wait(9000);
  for(const [P,w] of [[J,'정진혁'],[B,'이봄이'],[C,'채진아'],[A,'대표']]){const v=await P.evaluate(async()=>{window.__hfT.open('projects','p1');await new Promise(r=>setTimeout(r,1500));const L=window.__hfT.phList(window.__hfT.S().projects.find(x=>x.id==='p1'));let k=0;for(const e of L)if(/^(dv|xf)_/.test(e.fid))try{await window.__hfT.phSrc(e.fid);k++}catch(x){}return {n:L.length,k,btn:document.querySelectorAll('#phBox [data-phorig]').length,t:document.body.innerText}});
    ok('인트라넷 19: '+w+' — 사진 다 열림 · 원본 없는 1장만 표시'+(w==='정진혁'||w==='이봄이'?' · 원가 안 보임':''),v.n===6&&v.k===5&&v.btn===1&&(w==='채진아'||w==='대표'||!/20202020/.test(v.t)),[v.n,v.k,v.btn])}
  const fd=await B.evaluate(()=>{const dec=s=>s?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))):null;return ['p1','p2','p3','p6'].map(i=>dec(window.__hfT.fsData(i,'auto'))).concat(dec(window.__hfT.fsData('p1','sch')),window.__hfT.fsData('p2','sch')||null)});
  ok('인트라넷 20: 현장소통으로 넘기는 값에 폴더 번호(맞는 링크만) · 금액·원가 없음',fd[0].fd==='siteAxxxxxxx'&&!fd[1].fd&&!fd[2].fd&&!fd[3].fd&&fd[4].fd==='siteAxxxxxxx'&&fd[4].m==='sch'&&fd[5]===null&&!/33000000|20202020/.test(JSON.stringify(fd)),fd);
  const hc=await B.evaluate(()=>[...document.querySelectorAll('.hubshare a,.hubshare button')].map(x=>(x.getAttribute('href')||'')+(x.dataset.fcopy||'')).join());ok('인트라넷 21: 고객 주소·버튼에 폴더 번호 없음',!/siteA/.test(hc),hc);
  const gone=await seed.evaluate(t=>{const D=JSON.parse(localStorage.getItem('mockdrive'));return t.filter(x=>!D[x.id]||D[x.id].parentId!==x.parent).length},TREE);ok('인트라넷 22: 있던 폴더는 하나도 안 옮기고 안 지움',gone===0);
  ok('인트라넷: 화면 오류 0 · 대화상자 0',!errs.length&&!dg.length,[errs.slice(0,3),dg]);const dv=fd[0];await ctx.close();return dv}

async function part3(b,d0){console.log('--- 3부 현장소통 화면 v12 ---');const S=boot(),errs=[];const api='https://script.google.com/macros/s/TEST/exec';
  const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul'});await c.route('https://f.test/**',r=>/config\.js/.test(r.request().url())?r.fulfill({contentType:'application/javascript',body:'window.FIELD_API="'+api+'"'}):r.fulfill({contentType:'text/html; charset=utf-8',body:FIELD}));await c.route(api,r=>{const o=S.post(r.request().postData());c.log.push(JSON.stringify(o));r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)})});await c.route(/fonts\.|cdnjs/,r=>r.abort());c.log=[];const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog');d.dismiss()});return {c,p}};
  const enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),go=(p,o,s)=>p.goto('https://f.test/?admin'+(s?'&s='+s:'')+'&z='+Math.random()+'#k='+S.ticket(KEY,{who:'정진혁'})+'&d='+enc(o)).then(()=>wait(1800));
  const {c,p}=await mk();await go(p,d0);const row=()=>S.rowsOf('현장').find(r=>/P-2611-901/.test(r[14]));
  ok('현장소통 1: 인트라넷에서 열면 폴더 연결 · 주소에서 값 지워짐',row()&&row()[18]==='siteAxxxxxxx'&&!/#|siteA/.test(p.url()),p.url());await p.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.remove()));
  const ln=await p.evaluate(()=>({t:(document.getElementById('dirLn')||{}).textContent,h:document.documentElement.outerHTML}));ok('현장소통 2: 직원 화면에 ‘현장 폴더에 모여요’ · 폴더 번호는 안 보임',/현장 폴더.*모여요/.test(ln.t)&&!/siteAxxxxxxx/.test(ln.h),ln.t);
  await p.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=50;cv.height=50;const b=await new Promise(r=>cv.toBlob(r,'image/jpeg'));const st=document.createElement('div');window.__r=await uploadAll([{url:await compress(new File([b],'a.jpg',{type:'image/jpeg'})),file:new File([b],'a.jpg',{type:'image/jpeg'}),t:Date.now()}],st,true)});
  ok('현장소통 3: 직원 올리기 → 원본이 01. 사진에',Object.values(S.st.drive.items).filter(x=>x.parent==='siteAphotoxx'&&x.kind==='file').length===1);
  await go(p,{v:1,m:'sch',proj:'P-2611-901',fd:'siteBxxxxxxx'},row()[0]);const ask=await p.evaluate(()=>!!document.getElementById('dcGo'));ok('현장소통 4: 다른 폴더 → 묻기만 하고 그대로',ask&&row()[18]==='siteAxxxxxxx');
  await p.evaluate(()=>document.getElementById('dcGo').click());await wait(1200);ok('현장소통 5: 확인하면 바뀌고 옛 값 남음',row()[18]==='siteBxxxxxxx'&&S.rowsOf('옛 값').some(h=>h[3]==='siteAxxxxxxx'));
  await go(p,{v:1,m:'sch',proj:'P-2611-901',fd:'month11xxxxx'},row()[0]);ok('현장소통 6: 잘못된 폴더 → 까닭 알리고 현장은 열림',/년·월 폴더/.test(await p.evaluate(()=>document.body.innerText))&&row()[18]==='siteBxxxxxxx');
  const k=await mk();await k.p.goto('https://f.test/?s='+row()[0]+'#d='+enc({v:1,m:'sch',fd:'siteAxxxxxxx',proj:'P-2611-901'}));await wait(1200);const seen0=await k.p.evaluate(()=>document.body.innerText);await k.p.evaluate(()=>{PIN='홍길동'});
  if(row()[16])await k.p.evaluate(p=>{PIN=p;return openSite()},row()[16]);else await k.p.evaluate(()=>openSite());await wait(1200);const cu=await k.p.evaluate(()=>({h:document.getElementById('app').outerHTML+location.href,ln:!!document.getElementById('dirLn'),ok:!!D&&!!D.site}));
  ok('현장소통 7: 고객 화면 — 열리고, 폴더 번호·연결 안내 없음, 주소에 값을 넣어도 안 바뀜',cu.ok&&!cu.ln&&!/siteA|siteB|dirOn/.test(cu.h+seen0+k.c.log.join())&&row()[18]==='siteBxxxxxxx',k.c.log.join().slice(0,300));
  ok('현장소통: 화면 오류·대화상자 0',!errs.length,errs)}
(async()=>{try{part1()}catch(e){ok('1부 실행',false,e.stack)}const b=await chromium.launch();let d=null;try{d=await part2(b)}catch(e){ok('2부 실행',false,e.stack)}try{await part3(b,d||{v:1,m:'auto',proj:'P-2611-901',name:'시험',fd:'siteAxxxxxxx'})}catch(e){ok('3부 실행',false,e.stack)}await b.close();const f=R.filter(x=>!x).length;console.log(`\n결과: 통과 ${R.length-f} / 실패 ${f}`);process.exit(f?1:0)})();
