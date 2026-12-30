(()=>{const U=window.__MOCKUSER;const BC=new BroadcastChannel("mockdb");const LK="mockdb";
const RULES=JSON.parse(localStorage.getItem("mockrules")||"[]");
const lv={view:1,interact:2,admin:3,owner:4};const myLv=U.isOwner?4:2;
const ld=()=>{try{return JSON.parse(localStorage.getItem(LK)||"{}")}catch(e){return {}}};
const sv=o=>localStorage.setItem(LK,JSON.stringify(o));
function rule(path,op){const seg=path.split("/");let best=null,bl=-1;RULES.forEach(r=>{const rs=r.path.split("/");if(rs.length>seg.length)return;for(let i=0;i<rs.length;i++){if(rs[i]==="{self}"){if(seg[i]!==U.id)return}else if(rs[i]!==seg[i])return}if(rs.length>bl){bl=rs.length;best=r}});const need=best?best[op]:(op==="read"?"view":"interact");return myLv>=lv[need]}
window.__mockDenied=[];
// 읽기 실패 흉내 (2026-11-13 깜빡임 시험): 그 경로로 시작하는 구독의 오류 콜백을 한 번 부름
window.__mockFireErr=(pre,code)=>{let n=0;listeners.forEach(l=>{if(l.path.startsWith(pre)&&l.err){n++;try{l.err(Object.assign(new Error("mock error"),{code:code||"internal"}))}catch(e){}}});return n};
const listeners=[];
// 실제 저장소처럼: 화면 하나에 실시간 구독 64개까지 (2026-11-12, v0.99-25). 65번째부터는 오류 콜백으로 resource_exhausted. window.__MOCKNOCAP=true 로 끔
window.__mockCapHit=0;const capFull=()=>{if(window.__MOCKNOCAP)return false;if(listeners.length>=64){window.__mockCapHit++;return true}return false};window.__mockSubs=()=>listeners.length;
function snapCol(path){const D=ld(),n=path.split("/").length+1;const docs=Object.keys(D).filter(k=>k.startsWith(path+"/")&&k.split("/").length===n).map(k=>({id:k.split("/").pop(),exists:true,data:()=>JSON.parse(JSON.stringify(D[k]))}));return {docs,size:docs.length,empty:!docs.length}}
function snapDoc(path){const D=ld();const v=D[path];return {id:path.split("/").pop(),exists:v!==undefined,data:()=>v===undefined?undefined:JSON.parse(JSON.stringify(v))}}
// window.__MOCKEXACT=true (2026-11-13): 실제 저장소처럼 바뀐 문서를 보는 구독만 부름 (끄면 예전처럼 쓸 때마다 모든 구독을 부름 — 그러면 '다른 칸이 바뀌어야만 다시 읽는' 버그가 가려짐)
function fire(p){listeners.forEach(l=>{if(window.__MOCKEXACT&&typeof p==="string"&&!(l.kind==="d"?l.path===p:(p.startsWith(l.path+"/")&&p.split("/").length===l.path.split("/").length+1)))return;try{l.cb(l.kind==="c"?snapCol(l.path):snapDoc(l.path))}catch(e){console.error(e)}})}
BC.onmessage=e=>fire(e&&e.data);
// 저장 실패 흉내 (2026-11-28 자동 저장 시험): window.__MOCKFAIL={"경로 앞부분":{code,message}} 로 그 경로 쓰기를 거절
function write(path,val){{const F=window.__MOCKFAIL;if(F){for(const k of Object.keys(F)){if(path.startsWith(k)){const e=new Error(F[k].message||"mock fail");if(F[k].code)e.code=F[k].code;return Promise.reject(e)}}}}if(!rule(path,"write")){window.__mockDenied.push(path);return Promise.reject(new Error("permission denied "+path))}if(val!==undefined&&JSON.stringify(val).length>262144){const e=new Error("document too large");e.code="invalid_argument";return Promise.reject(e)}const D=ld();if(val===undefined)delete D[path];else D[path]=JSON.parse(JSON.stringify(val));sv(D);setTimeout(()=>{fire(path);BC.postMessage(path)},0);return Promise.resolve()}
// 저장이 느린 망 흉내 (2026-12-30 결재 회수 시험): window.__MOCKSLOW={"경로 앞부분":밀리초} 로 그 경로 쓰기만 늦게 들어가게 (읽기와 쓰기 사이에 다른 화면이 끼어드는 경우)
{const w0=write;write=function(path,val){const F=window.__MOCKSLOW;if(F)for(const k of Object.keys(F))if(path.startsWith(k))return new Promise(r=>setTimeout(r,F[k])).then(()=>w0(path,val));return w0(path,val)}}
// 잠깐 맡기 흉내 (2026-12-30): 실제 저장소의 acquire — 다른 사람이 맡고 있으면 {acquired:false}, 시간이 지나면 풀림, 문서 내용은 그대로. window.__MOCKNOLEASE=true 면 없는 것처럼
function acquire(path,o){if(window.__MOCKNOLEASE)return Promise.reject(Object.assign(new Error("removed"),{code:"capability_removed"}));if(!rule(path,"write"))return Promise.reject(Object.assign(new Error("denied"),{code:"invalid_argument"}));
 const L=JSON.parse(localStorage.getItem("mocklease")||"{}"),c=L[path],now=Date.now();if(c&&c.until>now&&c.holder!==o.holder)return Promise.resolve({acquired:false,expiresAt:new Date(c.until).toISOString()});
 const until=now+Math.max(1000,Math.min(600000,o.ttlMs||30000));L[path]={holder:o.holder,until};localStorage.setItem("mocklease",JSON.stringify(L));return Promise.resolve({acquired:true,version:1,holder:o.holder,expiresAt:new Date(until).toISOString()})}
function docRef(path){return {acquire:o=>acquire(path,o),id:path.split("/").pop(),path,set:v=>write(path,v),update:v=>write(path,Object.assign({},ld()[path]||{},v)),delete:()=>write(path,undefined),get:()=>rule(path,"read")?Promise.resolve(snapDoc(path)):Promise.reject(new Error("denied")),
 onSnapshot:(cb,err)=>{if(!rule(path,"read")){err&&setTimeout(()=>err(new Error("denied")),0);return ()=>{}}if(capFull()){err&&setTimeout(()=>err(Object.assign(new Error("subscription cap"),{code:"resource_exhausted"})),0);return ()=>{}}const l={kind:"d",path,cb,err};listeners.push(l);setTimeout(()=>cb(snapDoc(path)),0);return ()=>{const i=listeners.indexOf(l);if(i>=0)listeners.splice(i,1)}},collection:c=>colRef(path+"/"+c)}}
// 2026-12-18 (폰 속도 시험): orderBy·limit·where 를 실제 저장소처럼 — 한 칸으로 정렬(그 칸이 없는 문서는 맨 뒤), limit 는 앞에서 n개, where 는 ==·!=·<·<=·>·>=·in·not-in·array-contains. 정렬이 없으면 문서 번호순
function qApply(s,q){if(!q)return s;let docs=s.docs.slice();const val=(d,f)=>(d.data()||{})[f];
 (q.where||[]).forEach(([f,op,v])=>{docs=docs.filter(d=>{const x=val(d,f);return op==="=="?x===v:op==="!="?x!==v:op==="<"?x<v:op==="<="?x<=v:op===">"?x>v:op===">="?x>=v:op==="in"?(v||[]).includes(x):op==="not-in"?!(v||[]).includes(x):op==="array-contains"?Array.isArray(x)&&x.includes(v):true})});
 if(q.order){const [f,dir]=q.order,sg=dir==="desc"?-1:1;docs.sort((a,b)=>{const x=val(a,f),y=val(b,f),nx=x===undefined||x===null,ny=y===undefined||y===null;if(nx||ny)return nx&&ny?(a.id<b.id?-1:a.id>b.id?1:0):nx?1:-1;return (x<y?-1:x>y?1:0)*sg||(a.id<b.id?-1:a.id>b.id?1:0)})}else docs.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 if(q.limit)docs=docs.slice(0,q.limit);return {docs,size:docs.length,empty:!docs.length}}
function colRef(path,q){const Q=x=>colRef(path,Object.assign({},q||{},x));const c={path,doc:id=>docRef(path+"/"+(id||Math.random().toString(36).slice(2))),add:v=>{const id=Math.random().toString(36).slice(2);return write(path+"/"+id,v).then(()=>docRef(path+"/"+id))},orderBy:(f,dir)=>Q({order:[f,dir||"asc"]}),limit:n=>Q({limit:+n||0}),where:(f,op,v)=>Q({where:((q&&q.where)||[]).concat([[f,op,v]])}),
 get:()=>rule(path,"read")?Promise.resolve(qApply(snapCol(path),q)):Promise.reject(new Error("denied")),
 onSnapshot:(cb,err)=>{if(!rule(path,"read")){err&&setTimeout(()=>err(new Error("denied")),0);return ()=>{}}if(capFull()){err&&setTimeout(()=>err(Object.assign(new Error("subscription cap"),{code:"resource_exhausted"})),0);return ()=>{}}const l={kind:"c",path,cb:q?(s=>cb(qApply(s,q))):cb,err};listeners.push(l);setTimeout(()=>l.cb(snapCol(path)),0);return ()=>{const i=listeners.indexOf(l);if(i>=0)listeners.splice(i,1)}}};return c}
const db={collection:p=>colRef(p),doc:p=>docRef(p)};
const user={me:async()=>({id:U.id,name:U.name,email:U.email,isOwner:U.isOwner,canEdit:true,avatarUrl:""})};
// 파일 저장소 흉내 (2026-11-12 첨부 시험용): window.__MOCKASSETS=false 로 끄면 실제처럼 없음
const assets={upload:async(blob,o)=>{if(window.__MOCKPDFDENY&&((o&&o.type)||blob.type)==="application/pdf"){const e=new Error("invalid");e.code="invalid_argument";throw e}const id="as_"+Math.random().toString(36).slice(2,10);(window.__mockUploads=window.__mockUploads||[]).push({id,name:blob.name||"",size:blob.size,type:(o&&o.type)||blob.type});return {id,url:"/_blob/"+id,sizeBytes:blob.size,contentType:(o&&o.type)||blob.type}}};
// 구글 드라이브 커넥터 흉내 (2026-11-12 문자 시험용): window.__MOCKMCP 를 넣은 시험에서만 있음
window.claude={use:async n=>{if(n==="db")return db;if(n==="mcp"&&window.__MOCKMCP)return window.__MOCKMCP;if(n==="user")return user;if(n==="assets"&&window.__MOCKASSETS!==false)return assets;if(n==="sample"&&window.__MOCKSAMPLE)return window.__MOCKSAMPLE;if(n==="dictation")return window.__MOCKDICT||null;/* 받아쓰기 흉내 (2026-11-21 퇴근 음성 일지 시험): 시험이 window.__MOCKDICT 를 넣지 않으면 실제의 '쓸 수 없는 화면'처럼 null */throw new Error("no "+n)}};
})();
