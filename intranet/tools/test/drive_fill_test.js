// 드라이브 폴더 → 프로젝트 자료 불러오기 시험 (v0.99-72, 2026-12-29 · 직원 요청 43번): node intranet/tools/test/drive_fill_test.js [index.html]
// 가짜 드라이브(읽기 도구 3개만 답함)·지어낸 자료만 씀. 대표·정진혁·이봄이·채진아 화면 + 390px 폭
// ① 순수 함수(주소→폴더 번호 · 종류 나누기 · 이름의 날짜/버전 · 최신 판 고르기) ② 미리 보기는 아무것도 쓰지 않음 ③ 추천대로 모두 넣기(빈 프로젝트) ④ 이미 내용이 있는 칸은 그대로 · 사람이 골라야 바뀜(옛 값 남음)
// v0.99-75: ⑨ 마감재 엑셀(회사 서식·한 줄 표) → 확정본 새 버전 · 단가·업체 칸 제외 · 못 읽은 줄 ⑩ 자모 분리(NFD) 이름 ⑪ 견적 줄 빼기·고치기 ⑫ PDF 견적·PDF 마감재(AI) ⑬ 고치던 미리 보기 자동 저장·이어 쓰기 ⑭ 도면 목록(날짜·판)
// ⑤ 권한: 원가 관리를 못 고치는 계정은 견적서를 내려받지도 않음 · 공용 칸(work)에 견적 금액이 안 나감 ⑥ 새 프로젝트: 저장 뒤 이어서 넣음 ⑦ 못 찾음·못 읽음은 빈칸 + 이유 ⑧ 드라이브 쓰기 도구 0번
const {chromium}=require('playwright');const fs=require('fs');
const HTML=fs.readFileSync(process.argv[2]||'/home/user/card/intranet/index.html','utf8');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const RULES=[["hr","owner","owner"],["catalog","view","owner"],["acct","owner","owner"],["acct/{self}","interact","interact"],["config","view","owner"],["knock","owner","owner"],["knock/{self}","interact","interact"],["access","owner","owner"],["access/{self}","interact","interact"],["devok","interact","owner"],["members","owner","owner"],["members/{self}","interact","owner"],["creq","owner","owner"],["creq/{self}","interact","interact"],["cgrant","interact","owner"],["cpriv","owner","owner"],["ppriv","owner","owner"],["cshare","owner","owner"],["cshare/{self}","interact","interact"],["ccost","owner","owner"],["fin","owner","owner"],["fincf","owner","owner"],["customers","owner","owner"],["projects","owner","owner"],["quotes","owner","owner"],["sites","owner","owner"],["reports","owner","owner"],["activity","owner","owner"],["mine","owner","owner"],["mine/{self}","interact","interact"],["seal","owner","owner"],["certs","owner","owner"],["work","interact","interact"]].map(([path,read,write])=>({path,read,write}));
const T0="2026-11-01T00:00:00Z",XT="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",FT="application/vnd.google-apps.folder";
const STAFF={"staff/st-chae":{name:"채진아",uid:"u_cja",level:"전체 담당",state:"재직",pos:"차장",finOk:"허락"},"staff/st-choi":{name:"최윤수",uid:"u_boss",state:"재직",pos:"대표이사"},"staff/st-jung":{name:"정진혁",uid:"u_jjh",level:"실무 팀",state:"재직",pos:"실장"},"staff/st-lee":{name:"이봄이",uid:"u_bom",level:"실무 팀",state:"재직",pos:"실장"},
 "members/u_jjh":{active:true,staffId:"st-jung",name:"정진혁"},"members/u_bom":{active:true,staffId:"st-lee",name:"이봄이"},"members/u_cja":{active:true,staffId:"st-chae",name:"채진아"}};
const USERS={admin:{id:"u_boss",name:"최윤수",email:"boss@test",isOwner:true},jjh:{id:"u_jjh",name:"정진혁",email:"jjh@test",isOwner:false},bom:{id:"u_bom",name:"이봄이",email:"bom@test",isOwner:false},cja:{id:"u_cja",name:"채진아",email:"cja@test",isOwner:false}};
const R=[];const ok=(n,v,x)=>{R.push(!!v);console.log(v?'통과':'실패',n,x===undefined?'':String(x).slice(0,400))};const wait=ms=>new Promise(r=>setTimeout(r,ms));
const wbJ=wb=>Buffer.from(JSON.stringify(wb),'utf8').toString('base64');
// 가짜 견적서 (갑지 양식)
const gap=(direct,ind,total)=>[["갑지"],["견적서 / ESTIMATE"],["NO","명 칭","자 재 비","노 무 비","총액","비고"],["","직 접 공 사 비"]].concat(direct.map(([n,m,l],i)=>[i+1,n,m,l,m+l,""])).concat([["소계","",0,0,direct.reduce((t,d)=>t+d[1]+d[2],0)],["","간 접 공 사 비"]]).concat(ind.map(([n,a],i)=>[i+1,n,"",5,"%",a])).concat([["","총  합 계","","부가세포함","",total]]);
const QA={SheetNames:["갑지"],Sheets:{"갑지":gap([["철거공사",100000,400000],["목공사",1000000,500000]],[["공사진행비",100000]],2100000)}}; // 옛 판 (v1)
const QB={SheetNames:["갑지"],Sheets:{"갑지":gap([["철거공사",200000,800000],["목공사",2000000,1000000],["타일공사",1500000,500000]],[["공사진행비",300000]],6300000)}}; // 최신 판 (v2)
// 가짜 공정표 (날짜 줄 + 색칠한 막대)
const F=rgb=>({patternType:"solid",fgColor:{rgb}}),S_=(v,fill)=>Object.assign({t:"s",v,w:v},fill?{s:F(fill)}:{s:{patternType:"none"}}),Z=fill=>({t:"z",s:F(fill)});
const mkWs=bars=>{const ws={};const col=i=>String.fromCharCode(67+i);ws.A1=S_('예 정 공 정 표');ws.M2=S_('공사기간 : 2026.11.02 ~ 2026.11.13');ws.A3=S_('공  종','D9E1F2');
 for(let i=0;i<12;i++){const d=new Date(Date.UTC(2026,10,2+i));ws[col(i)+'3']=S_((d.getUTCMonth()+1)+'/'+d.getUTCDate(),'D9E1F2')}
 bars.forEach(([name,on],k)=>{const r=4+k;ws['A'+r]={t:'n',v:k+1,w:String(k+1)};ws['B'+r]=S_(name);on.forEach(i=>{ws[col(i)+r]=Z('4472C4')})});ws['!ref']='A1:O12';return ws};
const GA={SheetNames:["공정"],Sheets:{"공정":mkWs([["철거",[0]],["목공",[1,2]]])}};                       // 옛 판
const GB={SheetNames:["공정"],Sheets:{"공정":mkWs([["철거",[0,1]],["목공",[2,3,4]],["타일",[7,8]],["도배",[10]]])}}; // 최신 판
const TREE=[
 {id:"FOLD_main_0001",title:"2026-11 시험동 101호",mimeType:FT,parentId:"ROOT"},
 {id:"Q_old_00000001",title:"시험 견적서 2026-11-01 v1.xlsx",mimeType:XT,parentId:"FOLD_main_0001",mod:"2026-11-01T01:00:00Z",b64:wbJ(QA)},
 {id:"Q_new_00000001",title:"시험 견적서 2026-11-05 v2.xlsx",mimeType:XT,parentId:"FOLD_main_0001",mod:"2026-11-05T01:00:00Z",b64:wbJ(QB)},
 {id:"Q_pdf_00000001",title:"시험 견적서 2026-11-05 v2.pdf",mimeType:"application/pdf",parentId:"FOLD_main_0001",mod:"2026-11-06T01:00:00Z"},
 {id:"X_cost_0000001",title:"실행내역서 2026-11-09.xlsx",mimeType:XT,parentId:"FOLD_main_0001",mod:"2026-11-09T01:00:00Z",b64:wbJ(QB)},
 {id:"M_old_00000001",title:"마감재 리스트 2026-11-03.xlsx",mimeType:XT,parentId:"FOLD_main_0001",mod:"2026-11-03T01:00:00Z"},
 {id:"M_new_00000001",title:"마감재 리스트 2026-11-08.xlsx",mimeType:XT,parentId:"FOLD_main_0001",mod:"2026-11-08T01:00:00Z",get b64(){return wbJ(MT)}},
 {id:"N_memo_0000001",title:"메모.txt",mimeType:"text/plain",parentId:"FOLD_main_0001"},
 {id:"N_tmp_00000001",title:"~$시험 견적서.xlsx",mimeType:XT,parentId:"FOLD_main_0001"},
 {id:"FOLD_sched_001",title:"공정",mimeType:FT,parentId:"FOLD_main_0001"},
 {id:"G_old_00000001",title:"예정공정표 261102.xlsx",mimeType:XT,parentId:"FOLD_sched_001",mod:"2026-11-12T01:00:00Z",b64:wbJ(GA)},
 {id:"G_new_00000001",title:"예정공정표 261110.xlsx",mimeType:XT,parentId:"FOLD_sched_001",mod:"2026-11-10T01:00:00Z",b64:wbJ(GB)},
 {id:"FOLD_draw_0001",title:"도면",mimeType:FT,parentId:"FOLD_main_0001"},
 {id:"D_p1_000000001",title:"평면도 v1.pdf",mimeType:"application/pdf",parentId:"FOLD_draw_0001",mod:"2026-11-02T01:00:00Z"},
 {id:"D_p3_000000001",title:"평면도 v3.pdf",mimeType:"application/pdf",parentId:"FOLD_draw_0001",mod:"2026-11-04T01:00:00Z"},
 {id:"D_dwg_00000001",title:"전기 배치.dwg",mimeType:"application/octet-stream",parentId:"FOLD_draw_0001",mod:"2026-11-04T01:00:00Z"},
 // 자료가 거의 없는 폴더 (도면 하나 + PDF 견적서)
 {id:"FOLD_thin_0001",title:"2026-11 자료 적은 현장",mimeType:FT,parentId:"ROOT"},
 {id:"T_qpdf_0000001",title:"가견적서.pdf",mimeType:"application/pdf",parentId:"FOLD_thin_0001",mod:"2026-11-04T01:00:00Z"},
 {id:"T_dwg_00000001",title:"현황.dwg",mimeType:"application/octet-stream",parentId:"FOLD_thin_0001",mod:"2026-11-04T01:00:00Z"},
 {id:"FOLD_empty_001",title:"빈 폴더",mimeType:FT,parentId:"ROOT"},
 // 검토 반려 1: 업체 견적·돈 자료 이름 (띄어쓰기·영문·폴더 이름) — 하나도 후보가 되면 안 됨. 계약 견적서 하나만 후보
 {id:"FOLD_vend_0001",title:"2026-12 여러 견적 섞인 현장",mimeType:FT,parentId:"ROOT"},
 {id:"V_ok_000000001",title:"시험 견적서 2026-11-05.xlsx",mimeType:XT,parentId:"FOLD_vend_0001",mod:"2026-11-05T01:00:00Z",b64:wbJ(QA)},
 {id:"V_vq_000000001",title:"목공 업체 견적서 2026-12-01.xlsx",mimeType:XT,parentId:"FOLD_vend_0001",mod:"2026-12-01T01:00:00Z",b64:wbJ(QB)},
 {id:"V_sp_000000001",title:"실 행 견적서 2026-12-02.xlsx",mimeType:XT,parentId:"FOLD_vend_0001",mod:"2026-12-02T01:00:00Z",b64:wbJ(QB)},
 {id:"V_en_000000001",title:"Cost Estimate 2026-12-03.xlsx",mimeType:XT,parentId:"FOLD_vend_0001",mod:"2026-12-03T01:00:00Z",b64:wbJ(QB)},
 {id:"FOLD_vq_000001",title:"견적서",mimeType:FT,parentId:"FOLD_vend_0001"},{id:"FOLD_vq_000002",title:"업체 견적",mimeType:FT,parentId:"FOLD_vq_000001"},
 {id:"V_sub_00000001",title:"타일 견적 2026-12-05.xlsx",mimeType:XT,parentId:"FOLD_vq_000002",mod:"2026-12-05T01:00:00Z",b64:wbJ(QB)},
 {id:"FOLD_cost_0001",title:"COST",mimeType:FT,parentId:"FOLD_vend_0001"},{id:"V_cd_000000001",title:"도면 내역.pdf",mimeType:"application/pdf",parentId:"FOLD_cost_0001"},
 // 검토 반려 2(a): 이름이 다른 견적서 2가지 · '계약' 없음
 {id:"FOLD_two_00001",title:"2026-12 견적서 두 가지",mimeType:FT,parentId:"ROOT"},
 {id:"U_a_0000000001",title:"견적서 101동 1203호.xlsx",mimeType:XT,parentId:"FOLD_two_00001",mod:"2026-12-01T01:00:00Z",b64:wbJ(QA)},
 {id:"U_b_0000000001",title:"견적서 102동 301호.xlsx",mimeType:XT,parentId:"FOLD_two_00001",mod:"2026-12-02T01:00:00Z",b64:wbJ(QB)},
 // 검토 반려 2(b): '최종'과 버전이 엇갈림
 {id:"FOLD_fin_00001",title:"2026-12 최종과 버전",mimeType:FT,parentId:"ROOT"},
 {id:"W_a_0000000001",title:"견적서 최종.xlsx",mimeType:XT,parentId:"FOLD_fin_00001",mod:"2026-12-01T01:00:00Z",b64:wbJ(QA)},
 {id:"W_b_0000000001",title:"견적서 v2.xlsx",mimeType:XT,parentId:"FOLD_fin_00001",mod:"2026-12-02T01:00:00Z",b64:wbJ(QB)}];
// ===== v0.99-75 지어낸 자료 =====
const MG=(r1,r2,c)=>({s:{r:r1,c},e:{r:r2,c}});
// 회사 마감재리스트 서식 모양 (마감재 | 시공 위치 | 자재 스펙(이름표+값) | 이미지 | 시공 면적 및 수량 | 업체 | 단가)
const MF={R:[["시험동 101호 마감재리스트"],["마감재","시공 위치","자재 스펙","","이미지","시공 면적 및 수량","업체","단가"],
 ["벽지","벽면","자재명","[가나벽지]\n\nAB-101 시험 아이보리","","현장 체크","비밀상사","35,000"],["","","사이즈","-","","","",""],
 ["","천장","자재명","[가나벽지]\n\nAB-102 시험 화이트 (단가 12,000원)","","","비밀상사","41,000"],["","","사이즈","1,200*600","","","",""],
 ["조명","","시험동 101호"],["마감재","시공 위치","자재 스펙","","이미지","시공 면적 및 수량","업체","단가"],
 ["매입등","현관\n거실","자재명","3인치 시험등","고객 지급","7개","비밀상사","9,900"],["","","사이즈","","","","",""],["","","자재명","","","","",""],["","","","이름표 없는 글자","","","",""]],
 "!merges":[MG(2,5,0),MG(2,3,1),MG(4,5,1),MG(8,9,0),MG(8,9,1)]};
const MW={SheetNames:["마감재","실행 단가"],Sheets:{"마감재":MF,"실행 단가":{R:[["공간","품목","제품명"],["거실","벽지","숨은 시트 제품"]]}}};
const MT={SheetNames:["목록"],Sheets:{"목록":{R:[["공간","품목","제품명","색상","규격","수량","단가","거래처","비고"],["욕실","타일","시험타일","그레이","600*600","12","15000","비밀상사","고객 확인"],["욕실","","",""," ","","99000","비밀상사",""],["","수전","시험수전","무광","","1","88000","","가격 88,000원"],["합계","","","","","","202000","",""]]}}};
// 지어낸 PDF: 글자와 자리만 (한 줄 = [y,[[글자,x,폭],…]])
const pg=rows=>rows.flatMap(([y,c])=>c.map(([str,x,w])=>({str,width:w,height:8,transform:[8,0,0,8,x,y]})));
const PQ=(tot,x)=>[pg([[760,[["견",250,8],["적",280,8],["서",310,8]]],[740,[["합계 금액 (부가세 포함)",200,90],[tot,420,40]]],[700,[["No",50,8],["공 종",90,20],["품",170,8],["명",190,8],["수량",300,16],["단",350,8],["가",370,8],["금",430,8],["액",450,8],["비",500,8],["고",520,8]]],
  [680,[["1",50,4],["철거공사",85,33],["시험 철거",150,40],["2",305,4],["500,000",345,30],["1,000,000",425,38],["실측",467,16]]],[665,[["2",50,4],["목공사",85,25],["시험 가벽",150,40],["1",305,4],["2,000,000",345,38],["2,000,000",425,38]]],[650,[["3",50,4],["도배공사",85,33],["시험 도배",150,40],["1",305,4],["700,318",345,30],["700,318",428,30]]],
  [630,[["소    계",180,30],["3,700,318",425,38]]],[615,[["끝전 정리",180,40],["-318",440,16]]],[600,[["공급가액",180,33],[x||"3,700,000",425,38]]],[585,[["부가가치세 (10%)",180,60],["370,000",428,30]]],[570,[["합 계 (부가세 포함)",180,80],[tot,425,38]]]])];
const PM=[pg([[760,[["시험 마감재리스트",200,80]]],[740,[["마감재",50,24],["시공 위치",110,34],["자재 스펙",200,34]]],[710,[["[다라타일]",200,40]]],[700,[["타일",50,16],["욕실 벽",110,30],["자재명",170,24]]],[690,[["CD-300 시험 그레이 단가 15,000원",200,120]]]])];
const nfd=s=>s.normalize("NFD");
const TREE2=[
 {id:"FOLD_new76_001",title:nfd("2026-12 시험동 새 자료"),mimeType:FT,parentId:"ROOT"},
 {id:"K_q_0000000001",title:nfd("시험 견적서 2026-12-05 v2.pdf"),mimeType:"application/pdf",parentId:"FOLD_new76_001",mod:"2026-12-05T01:00:00Z",b64:wbJ(PQ("4,070,000"))},
 {id:"K_m_0000000001",title:nfd("시험동 마감재리스트.xlsx"),mimeType:XT,parentId:"FOLD_new76_001",mod:"2026-12-05T01:00:00Z",b64:wbJ(MW)},
 {id:"K_m_0000000002",title:nfd("시험동 마감재리스트.pdf"),mimeType:"application/pdf",parentId:"FOLD_new76_001",mod:"2026-12-05T01:00:00Z",b64:wbJ(PM)},
 {id:"FOLD_nfd_00002",title:nfd("도면"),mimeType:FT,parentId:"FOLD_new76_001"},
 {id:"K_d_0000000001",title:nfd("평면도 2026-12-01 v1.pdf"),mimeType:"application/pdf",parentId:"FOLD_nfd_00002",mod:"2026-12-01T01:00:00Z"},
 {id:"K_d_0000000002",title:nfd("평면도 2026-12-04 v2.pdf"),mimeType:"application/pdf",parentId:"FOLD_nfd_00002",mod:"2026-12-04T01:00:00Z"},
 {id:"FOLD_nfd_00003",title:nfd("실행"),mimeType:FT,parentId:"FOLD_new76_001"},{id:"K_x_0000000001",title:"견적서 2026-12-20.xlsx",mimeType:XT,parentId:"FOLD_nfd_00003",mod:"2026-12-20T01:00:00Z",b64:wbJ(QB)},
 {id:"FOLD_pdf76_002",title:"2026-12 PDF만 있는 현장",mimeType:FT,parentId:"ROOT"},
 {id:"L_q_0000000001",title:"견적서.pdf",mimeType:"application/pdf",parentId:"FOLD_pdf76_002",b64:wbJ(PQ("9,900,000","9,000,000"))},
 {id:"L_m_0000000001",title:"마감재리스트.pdf",mimeType:"application/pdf",parentId:"FOLD_pdf76_002",b64:wbJ(PM)},
 {id:"FOLD_rv76_0004",title:"2026-12 반려 재현",mimeType:FT,parentId:"ROOT"},{id:"R_m_0000000001",title:"마감재.xlsx",mimeType:XT,parentId:"FOLD_rv76_0004",get b64(){return wbJ(MR)}},
 {id:"FOLD_rv76_0005",title:"2026-12 AI 엑셀",mimeType:FT,parentId:"ROOT"},{id:"R_a_0000000001",title:"마감재.xlsx",mimeType:XT,parentId:"FOLD_rv76_0005",get b64(){return wbJ(MA)}},
 {id:"FOLD_rv76_0006",title:"2026-12 AI PDF",mimeType:FT,parentId:"ROOT"},{id:"R_p_0000000001",title:"마감재.pdf",mimeType:"application/pdf",parentId:"FOLD_rv76_0006",get b64(){return wbJ(PR)}},
 {id:"FOLD_rv76_0007",title:"2026-12 스캔 마감재",mimeType:FT,parentId:"ROOT"},{id:"R_s_0000000001",title:"마감재.pdf",mimeType:"application/pdf",parentId:"FOLD_rv76_0007",b64:wbJ([[]])},
 {id:"FOLD_rv76_0008",title:"2026-12 답 없는 드라이브",mimeType:FT,parentId:"ROOT"},{id:"R_h_0000000001",title:"마감재.xlsx",mimeType:XT,parentId:"FOLD_rv76_0008",hang:1,get b64(){return wbJ(MR)}},
 {id:"FOLD_scan76_03",title:"2026-12 스캔 현장",mimeType:FT,parentId:"ROOT"},{id:"O_q_0000000001",title:"견적서.pdf",mimeType:"application/pdf",parentId:"FOLD_scan76_03",b64:wbJ([[]])}];
TREE.push(...TREE2);
const PDFSTUB=`window.pdfjsWorker={};window.pdfjsLib={getDocument:({data})=>({promise:(async()=>{const P=JSON.parse(new TextDecoder().decode(data));return {numPages:P.length,getPage:async i=>({getViewport:()=>({width:600,height:800}),getTextContent:async()=>({items:P[i-1]})})}})()})};
 window.__ai=[];window.__MOCKSAMPLE=Object.assign(async()=>({text:''}),{json:async(p,o)=>{window.__ai.push({p,img:((o&&o.images)||[]).length});return {items:[{space:"욕실 벽",item:"타일",prod:"[다라타일] CD-300 시험 그레이",size:"300*600",qty:"",note:"단가 15,000원"},{space:"욕실",item:"수전",prod:"없는 제품",size:"",qty:"1개",note:""}],note:""}}});`;
// ===== 검토 반려(v0.99-76) 재현 자료: 스펙 바로 옆 단가·업체 · 이름표 줄 · 섞인 금액 · AI 로 나가는 글 =====
const MR={SheetNames:["목록"],Sheets:{"목록":{R:[["마감재","시공 위치","자재 스펙","단가","업체"],["벽지","거실","실크 A",9500,"비밀상사"],["바닥","안방","강마루 B",128000,"비밀상사"],["타일","욕실","타일 45000","","비밀상사"],["","","단가","77,700",""],["","","업체","비밀상사",""]]}}};
const MA={SheetNames:["마감 메모","숨김","타일 업체","견적","협력사"],Workbook:{Sheets:[{},{Hidden:1},{},{},{}]},Sheets:{"마감 메모":{R:[["고객 홍길동","010-1234-5678","비밀상사"],["거실 벽지 시험실크","단가",45000],["욕실 타일","","9,500"],["담당","김업체","010-2222-3333"],["시험시 시험구 시험로 12 101동 1203호"],["자재 이름","업체","공급 단가","참고"],["시험조명 AB-7","비밀상사","88,800","현관"],["시험수전","","3만5천원","주방"]]},"숨김":{R:[["거실 숨은제품",77777]]},"타일 업체":{R:[["업체시트 제품"]]},"견적":{R:[["견적시트 제품"]]},"협력사":{R:[["협력시트 제품"]]}}};
const PR=[pg([[760,[["홍길동 고객님 댁 마감재",50,100]]],[745,[["연락처 : 010-1234-5678",50,90]]],[730,[["품목",50,20],["제품명",120,24],["단",330,8],["가",346,8],["업체",430,18],["비고",520,18]]],[715,[["타일",50,16],["시험타일 CD-300",120,60],["15,000",325,28],["비밀상사",425,34],["욕실",520,18]]],[700,[["수전",50,16],["시험수전",120,40],["4.5만",330,20],["다른비밀",425,34],["@9500 무광",505,50]]]])];
const mcpInit=tree=>`window.__mcpLog=[];window.__MOCKMCP=(()=>{const T=${JSON.stringify(tree)};const J=o=>({content:[{type:"text",text:JSON.stringify(o)}]});return {callTool:async(sv,tool,inp)=>{window.__mcpLog.push(tool+'|'+String(inp.fileId||'')+'|'+String(inp.query||inp.title||'').slice(0,40));
 if(tool==="search_files"){const pm=/parentId = '([^']+)'/.exec(inp.query||"");return J({files:T.filter(f=>pm&&f.parentId===pm[1]).map(f=>({id:f.id,title:f.title,mimeType:f.mimeType,parentId:f.parentId,modifiedTime:f.mod||"2026-10-27T01:00:00Z"}))})}
 if(tool==="get_file_metadata"){const f=T.find(x=>x.id===inp.fileId);return f?J({id:f.id,title:f.title,mimeType:f.mimeType}):{isError:true,content:[{text:"not found"}]}}
 if(tool==="download_file_content"){const f=T.find(x=>x.id===inp.fileId);if(f&&f.hang&&!window.__noHang)return new Promise(()=>{});return f&&f.b64?J({id:f.id,title:f.title,content:f.b64}):{isError:true,content:[{text:"no content"}]}}
 return {isError:true,content:[{text:"쓰기 도구는 시험에서 막음: "+tool}]}}}})();`;
const STUB=`window.confirm=()=>false;window.XLSX={read:u=>JSON.parse(new TextDecoder().decode(u)),utils:{sheet_to_json:w=>Array.isArray(w)?w:(w.R||[]),sheet_to_csv:()=>''}};`;
const PJ=(no,title,mgr,x)=>Object.assign({no,title,custName:"홍길동",custCode:"C-2611-901",stage:"상담",mgr,cat:"주거",inq:"2026-11-01",files:[],updatedAt:T0},x||{});
const SEED=Object.assign({},STAFF,{
 "customers/c1":{code:"C-2611-901",name:"홍길동",tel:"",addr:"",mgr:"정진혁",status:"진행중",steps:[1,2],stage:"1-상담영업",inq:"2026-11-01",createdAt:T0,updatedAt:T0},
 "projects/p1":PJ("P-2611-901","시험동 101호","정진혁"),
 "projects/p2":PJ("P-2611-902","이미 적은 현장","정진혁",{sched:[{proc:"옛 철거",start:"2026-10-01",end:"2026-10-02"}],schedFile:"옛 공정표.xlsx",schedAt:T0,drive:"https://drive.google.com/drive/folders/FOLD_other_00001"}),
 "ppriv/p2":{pc:{lines:[{proc:"철거공사",sale:900000,est:500000,act:"",st:"예상",hist:[],lid:"pl1"},{proc:"직접 적은 줄",sale:"",est:300000,act:"",st:"예상",hist:[],lid:"pl2"}],wk:"apt",updatedAt:T0,by:"u_boss"},updatedAt:T0},
 "projects/p3":PJ("P-2611-903","정진혁 담당 현장","정진혁"),
 "projects/p4":PJ("P-2611-904","이봄이 담당 현장","이봄이"),
 "projects/p5":PJ("P-2611-905","자료 적은 현장","정진혁"),
 "projects/p6":PJ("P-2611-906","채진아 시험 현장","정진혁"),
 "projects/p7":PJ("P-2611-907","업체 견적 섞인 현장","정진혁"),"projects/p8":PJ("P-2611-908","견적서 두 가지 현장","정진혁"),"projects/p9":PJ("P-2611-909","최종과 버전 현장","정진혁"),
 "projects/q1":PJ("P-2612-911","새 자료 현장","정진혁"),"projects/q2":PJ("P-2612-912","PDF 현장","정진혁"),"projects/q3":PJ("P-2612-913","스캔 현장","정진혁"),"projects/q4":PJ("P-2612-914","목록 있는 현장","정진혁",{matLog:[{id:"mv0",at:T0,by:"u_bom",name:"이봄이",t:"ver",ver:1,kind:"list",title:"옛 목록",files:[],items:[{space:"거실",item:"벽지",prod:"옛 벽지",vendor:"",note:""}],note:""},{id:"mo0",at:"2026-11-02T00:00:00Z",by:"u_bom",name:"이봄이",t:"ok",ver:1,vid:"mv0"}]}),"projects/q6":PJ("P-2612-916","반려 재현 현장","정진혁"),"projects/q5":PJ("P-2612-915","직원 시험 현장","정진혁"),
 "acct/_drv/site/a":{items:[{id:"DS_1",t:"도면 1층.pdf",m:"application/pdf",mod:"2026-11-14",proj:"2026-11 이봄이 담당 현장",pno:"P-2611-904",path:"2026 년 / 11 월 / 2026-11 이봄이 담당 현장 / 도면"}],at:T0},
 "acct/u_bom/drvsite/a":{items:[{id:"DS_1",t:"도면 1층.pdf",m:"application/pdf",mod:"2026-11-14",proj:"2026-11 이봄이 담당 현장",pno:"P-2611-904",path:"2026 년 / 11 월 / 2026-11 이봄이 담당 현장 / 도면"}],at:T0}});
const URL1="https://drive.google.com/drive/folders/FOLD_main_0001?usp=sharing";
(async()=>{const b=await chromium.launch();const errs=[],dialogs=[];
 const mk=async(opt,init)=>{const ctx=await b.newContext(Object.assign({timezoneId:'Asia/Seoul'},opt));await ctx.route('http://hf.test/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().includes('seed')?'<html></html>':HTML}));
  await ctx.route(/drive\.google\.com/,r=>r.fulfill({contentType:'text/html',body:'<html>stub</html>'}));await ctx.route(/fonts\.|cdnjs|jsdelivr|unpkg|googleapis|gstatic/,r=>r.abort());
  const seed=await ctx.newPage();await seed.goto('http://hf.test/seed');await seed.evaluate(([s,r])=>{localStorage.clear();localStorage.setItem('mockdb',JSON.stringify(s));localStorage.setItem('mockrules',JSON.stringify(r))},[SEED,RULES]);
  const open=async(who,ms,noMcp)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>{dialogs.push(who+' '+d.type());d.dismiss()});await p.addInitScript(`window.__SUBPOLL=2500;window.__MOCKUSER=${JSON.stringify(USERS[who])};`+STUB+PDFSTUB+(noMcp?'':mcpInit(TREE))+MOCK);await p.goto('http://hf.test/');await wait(ms||8000);return p};
  const dbv=()=>seed.evaluate(()=>JSON.parse(localStorage.getItem('mockdb')||'{}'));return {ctx,open,dbv}};
 const df=p=>p.evaluate(()=>window.__hfT.df());
 const openP=async(p,id)=>{await p.evaluate(()=>{location.hash='#projects'});await wait(400);await p.evaluate(i=>window.__hfT.open('projects',i),id);await wait(1200)};
 const setUrl=async(p,u)=>{const el=p.locator('#sheetForm [data-k="drive"]');await p.evaluate(()=>{const e=document.querySelector('#sheetForm [data-k="drive"]');const s=e&&e.closest('.ptsec');if(s&&getComputedStyle(s).display==='none'){document.querySelectorAll('.ptsec').forEach(x=>x.style.display='')}});await el.fill(u);await el.dispatchEvent('input');await el.dispatchEvent('change')};
 const clickOpen=async(p,ms)=>{await p.evaluate(()=>document.querySelector('#sheetForm [data-dfopen]').click());await wait(ms||2500)};
 const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.textContent).join(' | '));
 // 대표 화면이 원래 하는 자동 보관(인트라넷 백업 .json · 버전 보관 .html — 이번 기능과 무관, 예전부터 있음)은 빼고 셈
 const writes=p=>p.evaluate(()=>window.__mcpLog.filter(x=>!/^(search_files|get_file_metadata|download_file_content)\|/.test(x)&&!/^create_file\|\|인트라넷 (백업 \d{4}-\d\d-\d\d\.json|\d{4}-\d\d-\d\d v\d+\.html)$/.test(x)));
 const veilTxt=p=>p.evaluate(()=>{const v=document.getElementById('dfVeil');return v?(v.innerText||'').replace(/\s+/g,' '):''});

 // ===== ① 순수 함수 =====
 {const {open}=await mk({viewport:{width:1280,height:900}});const A=await open('admin',9000);
  const u=await A.evaluate(()=>{const T=window.__hfT,f=x=>T.dfFid(x);return {a:f("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUv?usp=sharing"),b:f("https://drive.google.com/drive/u/0/folders/1AbCdEfGhIjKlMnOpQrStUv"),c:f("https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUv"),d:f("1AbCdEfGhIjKlMnOpQrStUv"),e:f("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view"),f:f("https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUv/edit"),g:f("https://example.com/abc"),h:f(""),i:f("그냥 글자"),j:f("https://example.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUv"),k:f("https://evil.test/?id=1AbCdEfGhIjKlMnOpQrStUv"),l:f("메모 1AbCdEfGhIjKlMnOpQrStUv")}});
  ok('검토 권고: 구글 드라이브가 아닌 주소(…/folders/번호 · ?id=번호 모양이어도)와 글자 섞인 값은 받지 않음',u.j.err==='notdrive'&&u.k.err==='notdrive'&&u.l.err==='bad'&&![u.j,u.k,u.l].some(z=>z.id),JSON.stringify([u.j,u.k,u.l]));
  ok('주소 → 폴더 번호: /folders/…?usp · /u/0/folders/ · open?id= · 번호만',[u.a,u.b,u.c,u.d].every(x=>x.id==="1AbCdEfGhIjKlMnOpQrStUv"&&!x.err),JSON.stringify(u));
  ok('파일 주소·시트 주소·다른 사이트·빈칸·글자는 번호를 안 뽑고 이유를 돌려줌',u.e.err==='file'&&u.f.err==='file'&&u.g.err==='notdrive'&&u.h.err==='empty'&&u.i.err==='bad'&&![u.e,u.f,u.g,u.h,u.i].some(x=>x.id));
  const K=await A.evaluate(()=>{const k=window.__hfT.dfKind;return [k("계약 견적서 2026-11-05.xlsx","",""),k("예정공정표.pdf","application/pdf",""),k("마감재 리스트.xlsx","",""),k("평면도 v3.pdf","",""),k("전기.dwg","",""),k("IMG_0001.jpg","image/jpeg","도면"),k("IMG_0002.jpg","image/jpeg","현장 사진"),k("실행내역서.xlsx","",""),k("견적서.xlsx","","계약 및 실행내역"),k("발주서 견적.xlsx","",""),k("~$견적서.xlsx","",""),k("메모.txt","text/plain",""),k("공사 일정표.xlsx","",""),k("폴더","application/vnd.google-apps.folder","")]});
  ok('종류 나누기: 견적서·공정표·마감재·도면(이름) · dwg(확장자) · 도면 폴더 안 사진(폴더 이름) / 모르는 것·실행·발주·임시 파일·폴더는 빈칸',K.join(',')==='견적서,공정표,마감재,도면,도면,도면,,,,,,,공정표,',K.join(','));
  const NO=await A.evaluate(()=>{const k=window.__hfT.dfKind;return [k("실 행 견적서.xlsx"),k("원 가 견적서.xlsx"),k("execution budget estimate.xlsx"),k("cost estimate.xlsx"),k("Cost_Estimate.xlsx"),k("목공 업체 견적서.xlsx"),k("하도급 견적 비교표.xlsx"),k("외주 견적서.xlsx"),k("매입 견적.xlsx"),k("협력사 견적서.xlsx"),k("견적 비교.xlsx"),k("발 주 견적.xlsx"),k("견적서.xlsx","","실 행"),k("도면 내역.pdf","application/pdf","COST"),k("타일 견적.xlsx","","견적서 / 업체 견적"),k("견적서.xlsx","","자료 / Margin"),k("실-행_내역서.xlsx"),k("PROFIT 견적.xlsx"),k("손.익 견적서.xlsx")].map(z=>z||'-').join('')});
  ok('검토 반려 1: 돈 자료(띄어쓰기·구분 글자·영문·폴더 이름)와 업체·하도급·외주·매입·협력·비교·발주 견적 19가지는 모두 분류 안 함',NO==='-------------------',NO);
  const YES=await A.evaluate(()=>{const k=window.__hfT.dfKind;return [k("계약 견적서.xlsx"),k("견적서 2026-11-05 v2.xlsx","","견적서"),k("업체 미팅 도면.pdf"),k("예정공정표.xlsx","","업체 자료")].join(',')});
  ok('검토 반려 1: 보통 견적서·도면·공정표는 그대로 분류 (업체 낱말은 견적서 후보에만 적용)',YES==='견적서,견적서,도면,공정표',YES);
  const UN=await A.evaluate(()=>{const f=(id,t,mod)=>({id,t,mod:mod||"",path:"",m:""}),S=window.__hfT.dfSort,q=L=>{const o=S(L)["견적서"];return {p:o.pick.id,s:o.sure,w:o.why}},g=L=>{const o=S(L)["공정표"];return {p:o.pick.id,s:o.sure,w:o.why}};
   return {a:q([f("a","견적서 101동 1203호.xlsx"),f("b","견적서 102동 301호.xlsx")]),b:q([f("a","견적서 최종.xlsx"),f("b","견적서 v2.xlsx")]),c:q([f("a","견적서 2026-11-01 v3.xlsx"),f("b","견적서 2026-11-05 v1.xlsx")]),d:g([f("a","A동 공정표.xlsx"),f("b","B동 공정표.xlsx")]),e:q([f("a","계약 견적서 A.xlsx"),f("b","계약 견적서 B.xlsx")]),
    ok1:q([f("a","견적서 2026-11-01 v1.xlsx"),f("b","견적서 2026-11-05 v2.xlsx")]),ok2:q([f("a","가견적서.xlsx"),f("b","계약 견적서.xlsx")]),ok3:q([f("a","견적서.xlsx")]),ok4:q([f("a","견적서 v2.xlsx"),f("b","견적서 v2 최종.xlsx")])}});
  ok('검토 반려 2: 이름이 다른 견적서·공정표 2가지(계약 없음 · 계약이 둘) / ‘최종’과 버전이 엇갈림 / 날짜와 버전이 엇갈림 → ‘확인해 주세요’ · 단정 문구(가장 최신) 없음 · 확실하지 않음 표시',[UN.a,UN.b,UN.c,UN.d,UN.e].every(z=>z.s===false&&/확인해 주세요/.test(z.w)&&!/가장 최신/.test(z.w)),JSON.stringify([UN.a.w,UN.b.w]));
  ok('검토 반려 2: 확실한 경우(날짜·버전이 함께 앞섬 · 계약이 하나 · 파일 하나 · 같은 버전에 최종만 더 붙음)는 그대로 확실',[UN.ok1,UN.ok2,UN.ok3,UN.ok4].every(z=>z.s===true)&&UN.ok1.p==='b'&&UN.ok2.p==='b'&&UN.ok4.p==='b',JSON.stringify([UN.ok1,UN.ok4]));
  const V=await A.evaluate(()=>{const v=window.__hfT.dfVer;return ["견적서 2026-11-05 v2.xlsx","견적서 2026.11.05.xlsx","견적서_20261105.xlsx","견적서 26.11.05.xlsx","공정표 261110.xlsx","평면도 v3.pdf","평면도 ver.12.pdf","견적서 2차.xlsx","견적서 최종 최종.xlsx","견적서 2026-11-01 (수정 2026-11-07).xlsx","P-2611-903 견적서.xlsx","견적서 101동 1203호.xlsx","견적서 2026-13-40.xlsx","Rev2 도면.pdf","river3.pdf"].map(n=>{const x=v(n);return x.d+'/'+x.v+'/'+x.fin})});
  ok('이름의 날짜·버전: 2026-11-05 · 2026.11.05 · 20261105 · 26.11.05 · 261110 / v3 · ver.12 · 2차 · 최종 수 / 여러 날짜면 늦은 것 / 프로젝트 번호·동호수·없는 날짜·낱말 속 글자는 날짜·버전이 아님',V.join(' ')==='2026-11-05/2/0 2026-11-05/-1/0 2026-11-05/-1/0 2026-11-05/-1/0 2026-11-10/-1/0 /3/0 /12/0 /2/0 /-1/2 2026-11-07/-1/0 /-1/0 /-1/0 /-1/0 /2/0 /-1/0',V.join(' '));
  const B=await A.evaluate(()=>{const b=window.__hfT.dfBase;return [b("시험 견적서 2026-11-01 v1.xlsx")===b("시험 견적서 2026-11-05 v2.pdf"),b("평면도 v1.pdf")===b("평면도 v3 최종.pdf"),b("평면도 v1.pdf")!==b("전기 배치 v1.pdf"),b("공정표 261102.xlsx")===b("공정표 261110 (1).xlsx")]});
  ok('같은 자료의 여러 판은 한 묶음 (날짜·버전·최종·(1) 빼고 비교) · 다른 자료는 다른 묶음',B.every(Boolean),B.join(','));
  const So=await A.evaluate(()=>{const f=(id,t,mod,path,m)=>({id,t,mod:mod||"",path:path||"",m:m||""});const s=window.__hfT.dfSort([f("a","견적서 2026-11-01 v1.xlsx"),f("b","견적서 2026-11-05 v2.xlsx"),f("c","견적서 2026-11-05 v2.pdf"),f("d","견적서 2026-11-05 v1.xlsx"),f("e","가견적서 2026-12-01.xlsx"),f("e2","계약 견적서 2026-10-01.xlsx"),f("g1","공정표.xlsx","2026-11-01"),f("g2","공정표 (1).xlsx","2026-11-09"),f("m1","마감재 v1.xlsx"),f("m2","마감재 v2.xlsx"),f("d1","평면도 v1.pdf"),f("d2","평면도 v3.pdf"),f("d3","천장도.pdf"),f("z","실행내역서.xlsx"),f("z2","사진.jpg")]);
   return {q:s["견적서"].pick.id,qw:s["견적서"].why,qg:s["견적서"].groups.map(g=>g.pick.id).join(','),g:s["공정표"].pick.id,gw:s["공정표"].why,m:s["마감재"].groups.map(g=>g.pick.id+':'+g.n).join(','),d:s["도면"].groups.map(g=>g.pick.id+':'+g.n).join(','),none:s.none.map(x=>x.id).join(',')}});
  ok('최신 판 고르기: 견적서 묶음마다 최신(같은 날짜면 높은 버전 · 같은 판이면 엑셀) · 이름에 ‘계약’이 있는 견적서를 추천 · 까닭 표시',So.qg.split(',').sort().join(',')==='b,e,e2'&&So.q==='e2'&&/계약/.test(So.qw),JSON.stringify(So));
  ok('이름에 날짜·버전이 없으면 드라이브에서 고친 날이 늦은 것 + ‘확인해 주세요’ · 마감재 v2 · 평면도 v3 · 천장도는 따로 · 실행내역서·사진은 넣지 않는 쪽',So.g==='g2'&&/확인해 주세요/.test(So.gw)&&So.m==='m2:2'&&So.d.split(',').sort().join(',')==='d2:2,d3:1'&&So.none==='z,z2',So.gw+' / '+So.d);
  // ===== v0.99-75 순수 함수 =====
  const M=await A.evaluate(([a,b])=>{const T=window.__hfT;return [T.dfMatParse(XLSX,a),T.dfMatParse(XLSX,b)]},[MW,MT]),mr=M[0].rows,mt=M[1].rows,js=JSON.stringify(M);
  ok('마감재 회사 서식: 3줄 · 아래로 합쳐진 품목(벽지)을 이어 적음 · 자재명+사이즈를 한 줄로 · 제목 줄·빈 서식 줄은 안 넣음',mr.length===3&&mr.map(r=>[r.space,r.item,r.prod].join('/')).join(' | ')==='벽면/벽지/[가나벽지] AB-101 시험 아이보리 | 천장/벽지/[가나벽지] AB-102 시험 화이트 | 현관 / 거실/매입등/3인치 시험등',mr.map(r=>[r.space,r.item,r.prod,r.note,r.w].join('/')).join(' | '));
  ok('마감재 회사 서식: 규격(1,200*600)·수량·이미지 칸 메모는 비고로 · 못 읽은 줄 1개를 따로 알림',mr[1].note==='규격 1,200*600'&&mr[2].note==='수량 7개 · 고객 지급'&&M[0].un.length===1&&/12번째 줄: 이름표 없는 글자/.test(M[0].un[0]),M[0].un.join());
  ok('마감재: 단가·업체 칸 값과 글자에 섞인 금액이 결과 어디에도 없음 · 뺀 칸 이름 표시 · 돈 자료 이름 시트는 안 읽음',!/35,000|41,000|9,900|12,000|비밀상사|15000|99000|88000|88,000|202000|숨은 시트/.test(js)&&M[0].ban.join()==='업체,단가'&&M[1].ban.join()==='단가,거래처'&&M[0].skip.join()==='실행 단가',M[0].ban.join()+' '+M[1].ban.join());
  ok('마감재 한 줄 표: 제품명·색상 합침 · 공간이 빈 줄은 빈칸 그대로(짐작 없음) · 제품 없는 줄은 ‘못 읽은 줄’ · 합계 줄은 안 넣음',mt.length===2&&mt[0].prod==='시험타일 · 그레이'&&mt[0].note==='규격 600*600 · 수량 12 · 고객 확인'&&mt[1].space===''&&mt[1].item==='수전'&&/금액/.test(mt[1].w)&&M[1].un.length===1,JSON.stringify(mt));
  const W=await A.evaluate(()=>['단가 : 12,000','₩35,000','3만원','45,000','1,200*600','600×1,200mm','64221 오크','8인치 원형 등','2,400,000원 별도','35000원','2인치 매입 3구'].map(x=>window.__hfT.dfNoWon(x).t).join('|'));
  ok('금액 글자만 빼고 치수·제품 번호·맨숫자는 그대로',W==='|||45,000|1,200*600|600×1,200mm|64221 오크|8인치 원형 등|별도||2인치 매입 3구',W);
  const W2=await A.evaluate(()=>['단가(원) 9,500','@9500','950원','4.5만','3만5천원','KRW 45000','3 × 45,000','9,500원/㎡','㎡당 45,000','단가9500','3개 x 9,500원','9,500~9,800원','９，５００원','45,000원 × 3 = 135,000원','10㎡ × 9,500','단 가 9 500','삼만오천원','업체: 비밀상사','010-1234-5678'].map(x=>window.__hfT.dfNoWon(x)));
  ok('반려 3: 금액 낱말·단위가 붙은 것·전화·업체 이름표 19가지는 통째로 빠지고 반쪽이 안 남음',W2.every(x=>x.t===''&&x.c>0),W2.map(x=>x.t).join('|'));
  const W3=await A.evaluate(()=>['45000','9,500','실크 45000','LX 123,456','비밀상사'].map(x=>window.__hfT.dfNoWon(x)).concat(['AB-101','1,200*600','12*900*1800','3000K 매입등','3천장등','고객 지급'].map(x=>window.__hfT.dfNoWon(x))));
  ok('반려 3: 맨숫자·업체 이름 모양은 지우지 않고 ‘확인할 글자’로 · 치수·제품 번호·색온도는 표시도 안 함',W3.slice(0,5).every(x=>x.c===0&&x.s.length===1)&&W3.slice(5).every(x=>x.c===0&&!x.s.length),JSON.stringify(W3));
  const P1=await A.evaluate(()=>{const P=(R,mg)=>window.__hfT.dfMatParse(XLSX,{SheetNames:['목록'],Sheets:{'목록':{R,'!merges':mg||[]}}}),m=(r,a,b)=>({s:{r,c:a},e:{r,c:b}}),H=['마감재','시공 위치','자재 스펙'];
   return {a:P([[...H,'단가','업체'],['벽지','거실','실크 A',9500,'비밀상사']]),b:P([[...H,'업체','단가'],['벽지','거실','실크 A','비밀상사',9500]]),c:P([[...H,'','업체'],['벽지','거실','자재명','실크 A','비밀상사'],['','','단가','45000',''],['','','업체','비밀상사','']]),d:P([[...H,'','단가','','비고'],['벽지','거실','실크 A','무광',9500,8800,'메모']],[m(0,2,3),m(0,4,5)]),e:P([[...H,'','비고'],['','','제품명','단가',''],['벽지','거실','실크 A',9500,'메모']],[m(0,2,3)]),f:P([[...H,'시공 단가(부가세 별도 · 원 기준)'],['벽지','거실','실크 A',9500]]),g:P([[...H,''],['벽지','거실','실크 A','비밀상사']])}});
  ok('반려 1: 스펙 옆 칸이 단가·업체·합쳐진 단가·두 줄 머리글 단가·긴 머리글·이름 없는 칸이면 읽지 않음 · 스펙 머리글이 합쳐진 칸만 이어 읽음',['a','b','c','e','f','g'].every(k=>P1[k].rows.length===1&&P1[k].rows[0].prod==='실크 A')&&P1.d.rows[0].prod==='실크 A 무광'&&!/9500|8800|45000|비밀상사/.test(JSON.stringify(P1)),JSON.stringify(P1).slice(0,400));
  ok('반려 2: 이름표 줄(단가|45000 · 업체|비밀상사)은 값을 감추고 “돈·업체 칸이라 뺐어요”',P1.c.un.length===2&&P1.c.un.every(x=>/돈·업체 칸이라 뺐어요/.test(x)),P1.c.un.join(' / '));
  const AS=await A.evaluate(()=>{const T=window.__hfT,G=R=>R.map(r=>({c:r.map((s,j)=>({s,a:j,b:j}))})),f=(R,p)=>{try{return T.dfAISafe(G(R),p||{custName:'홍길동'})}catch(e){return 'ERR '+e.message}};return {a:f([['품목','제품','업체'],['벽지','시험실크','나라'],['벽지','둘째','비밀']]),b:f([['업체'],['비밀'],['벽지 실크']]),c:f([['홍길동 님','010-1111-2222']]),d:f([['벽지 실크','950','원'],['010','1234','5678','타일'],['거실','시험벽지']])}});
  ok('반려 4: 업체 칸은 칸째로 빠짐 · 업체 이름표의 값을 못 찾거나 남는 글이 없으면 보내지 않음 · 칸으로 쪼개진 금액·전화도 줄째로 뺌',/시험실크/.test(AS.a)&&/둘째/.test(AS.a)&&!/나라|비밀/.test(AS.a)&&/^ERR/.test(AS.b)&&/^ERR/.test(AS.c)&&/시험벽지/.test(AS.d)&&!/950|1234/.test(AS.d),JSON.stringify(AS));
  const N=await A.evaluate(L=>{const T=window.__hfT;return L.map(x=>T.dfKind(...x)).join()},[[nfd('계약 견적서.xlsx')],[nfd('마감재.xlsx')],[nfd('예정공정표.pdf')],[nfd('평면도.pdf')],[nfd('실행내역서.xlsx')],['견적서.xlsx','',nfd('실행')],[nfd('타일 업체 견적서.xlsx')]]);
  ok('자모 분리(NFD) 이름: 견적서·마감재·공정표·도면을 알아보고, 돈 자료·업체 견적은 똑같이 걸러냄 (폴더 이름 포함)',N==='견적서,마감재,공정표,도면,,,',N);
  const PQR=await A.evaluate(async([a,b])=>{const T=window.__hfT,f=async P=>T.dfPdfQuote(await T.dfPdfLines(new TextEncoder().encode(JSON.stringify(P)).buffer));return [await f(a),await f(b)]},[PQ("4,070,000"),PQ("9,900,000","9,000,000")]);
  ok('PDF 견적: 공종·품명과 금액 3줄(단가·비고 글자는 금액으로 안 읽음) · 줄 합 = 소계 → 확실 · 합계는 부가세 별도(3,700,000)',PQR[0].lines.map(l=>l.proc+':'+l.amt).join()==='철거공사 · 시험 철거:1000000,목공사 · 시험 가벽:2000000,도배공사 · 시험 도배:700318'&&PQR[0].total===3700000&&!PQR[0].uns&&PQR[0].vat===4070000,JSON.stringify(PQR[0]));
  await A.context().close()}

 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['390px',{viewport:{width:390,height:800},isMobile:true,hasTouch:true}]]){const tag=vn+' ';
  const {open,dbv}=await mk(opt);const A=await open('admin',10000);
  // ===== ② 대표: 빈 프로젝트 · 버튼 · 잘못된 주소 =====
  await openP(A,'p1');ok(tag+'대표: 프로젝트 고치기 화면 ‘폴더 링크’ 칸 아래 ‘자료 불러오기’ 버튼',(await A.locator('#sheetForm [data-dfopen]').count())===1);
  await setUrl(A,'');await clickOpen(A,600);ok(tag+'주소가 비면 안내만 하고 창을 열지 않음',/폴더 주소를 넣어 주세요/.test(await toasts(A))&&!(await df(A)),await toasts(A));
  await wait(2700);await setUrl(A,'https://drive.google.com/file/d/Q_new_00000001/view');await clickOpen(A,600);ok(tag+'파일 주소를 넣으면 폴더 주소를 넣으라고 안내',/파일 주소예요/.test(await toasts(A))&&!(await df(A)),await toasts(A));
  await setUrl(A,'https://drive.google.com/drive/folders/FOLD_empty_001');await clickOpen(A,2000);let d=await df(A);ok(tag+'빈 폴더(또는 볼 수 없는 폴더): 짐작하지 않고 “어느 쪽인지 알 수 없다”고 안내 · 넣기 버튼 없음',d&&d.st==='err'&&/어느 쪽인지는 여기서 알 수 없어요/.test(d.msg)&&(await A.locator('#dfVeil [data-dfall]').count())===0,d&&d.msg);
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  await setUrl(A,URL1);await clickOpen(A,3500);d=await df(A);
  ok(tag+'폴더와 하위 폴더를 읽어 미리 보기: 파일 '+(d&&d.n)+'개 · 견적서는 2026-11-05 v2 엑셀 · 공정표는 261110 (드라이브에서 고친 날은 옛 판이 더 늦지만 이름의 날짜로)',d&&d.st==='ready'&&d.n===12&&d.pick.q==='시험 견적서 2026-11-05 v2.xlsx'&&d.pick.g==='예정공정표 261110.xlsx',JSON.stringify(d&&d.pick));
  ok(tag+'읽은 내용: 견적서 항목 4개·총 합계 6,300,000 / 공정 4줄(철거 11-02~03 · 목공 11-04~06 · 타일 11-09~10 · 도배 11-12)',d.q.r&&d.q.r.lines.length===4&&d.q.r.total===6300000&&d.g.rows&&d.g.rows.map(r=>r.proc+r.start.slice(5)+'~'+r.end.slice(5)).join(',')==='철거11-02~11-03,목공11-04~11-06,타일11-09~11-10,도배11-12~11-12',d.g.rows&&d.g.rows.map(r=>r.proc+r.start.slice(5)+'~'+r.end.slice(5)).join(','));
  let tx=await veilTxt(A);
  ok(tag+'미리 보기에 고른 파일과 까닭 표시 · 마감재는 2026-11-08 판 · 도면은 평면도 v3 + 전기 배치.dwg · 실행내역서·메모는 ‘넣지 않는 파일’',/고른 파일: 시험 견적서 2026-11-05 v2\.xlsx/.test(tx)&&/같은 자료 3개 중 이름의 날짜 2026-11-05 · v2/.test(tx)&&/마감재 리스트 2026-11-08\.xlsx/.test(tx)&&!(await A.evaluate(()=>[...document.querySelectorAll('#dfVeil li')].some(x=>/마감재 리스트 2026-11-03/.test(x.innerText))))&&/평면도 v3\.pdf/.test(tx)&&/전기 배치\.dwg/.test(tx)&&/넣지 않는 파일 2개/.test(tx),tx.slice(0,300));
  ok(tag+'미리 보기 글에 견적 항목별 금액이 없음 (항목 이름과 총 합계만) · 실행내역서는 내려받지 않음',!/1,000,000|3,000,000|2,000,000/.test(tx)&&!(await A.evaluate(()=>window.__mcpLog.some(x=>/X_cost/.test(x)))));
  let D=await dbv();ok(tag+'미리 보기만으로는 아무것도 쓰지 않음 (프로젝트·원가·캘린더 그대로)',!D['projects/p1'].docLinks&&!D['projects/p1'].drive&&!D['ppriv/p1']&&!Object.keys(D).some(k=>k.startsWith('cal/')));
  if(vn==='390px'){const o=await A.evaluate(()=>{const s=document.querySelector('#dfVeil .sheet');return {sw:s.scrollWidth,cw:s.clientWidth,w:s.getBoundingClientRect().width,vw:innerWidth}});ok(tag+'390px: 미리 보기 창이 화면 폭 안 · 옆으로 밀리지 않음',o.w<=o.vw&&o.sw<=o.cw+2,JSON.stringify(o))}
  // ===== ③ 추천대로 모두 넣기 =====
  await A.locator('#dfVeil [data-dfall]').click();await wait(5000);d=await df(A);D=await dbv();
  const p1=D['projects/p1'],c1=(D['ppriv/p1']||{}).pc||{},cal1=Object.keys(D).filter(k=>k.startsWith('cal/')).map(k=>D[k]).filter(e=>e.gjPid==='p1');
  ok(tag+'추천대로 모두 넣기 → 결과 표시',d&&d.st==='done'&&d.res.filter(r=>r.ok===true).map(r=>r.k).join(',')==='파일 연결,폴더 링크,공정표,마감재,견적서',JSON.stringify(d&&d.res));
  ok(tag+'견적서 → 원가 관리 견적 줄 4개(철거 1,000,000 · 목 3,000,000 · 타일 2,000,000 · 공사진행비 300,000) · 어느 드라이브 파일인지 기록',(c1.lines||[]).map(l=>l.proc+':'+l.sale).join(',')==='철거공사:1000000,목공사:3000000,타일공사:2000000,공사진행비:300000'&&c1.xl&&c1.xl.drv&&c1.xl.drv.id==='Q_new_00000001'&&c1.xl.total===6300000&&(c1.drvLog||[]).length===1,(c1.lines||[]).map(l=>l.proc+':'+l.sale).join(','));
  ok(tag+'공정표 → 프로젝트 공정 4개 + 공용 캘린더 4건 · 옛 공정 기록 칸(schedHist)에 한 줄',(p1.sched||[]).length===4&&p1.schedFile==='예정공정표 261110.xlsx'&&cal1.length===4&&(p1.schedHist||[]).length===1,(p1.sched||[]).length+'/'+cal1.length);
  ok(tag+'파일 연결 5개(견적서 1 · 공정표 1 · 마감재 1 · 도면 2) — 번호·이름·경로만, 내용·금액 없음 · 비어 있던 폴더 링크 칸에 주소',(p1.docLinks||[]).length===5&&(p1.docLinks||[]).map(x=>x.kind).sort().join(',')==='견적서,공정표,도면,도면,마감재'&&p1.drive===URL1&&!/sale|amt|total|lines/.test(JSON.stringify(p1.docLinks))&&JSON.stringify(p1.docLinks).length<2500,JSON.stringify(p1.docLinks).length+'자');
  ok(tag+'자료 불러오기 중 드라이브 쓰기 도구 0번 (읽기 도구 3개만 · 대표 화면의 기존 자동 백업·버전 보관 2건은 따로)',(await writes(A)).length===0,(await writes(A)).join(','));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(600);
  const lk=await A.evaluate(()=>[...document.querySelectorAll('#dfLinks li a')].map(a=>a.textContent.trim()+'|'+a.target+'|'+a.getAttribute('href')));
  ok(tag+'프로젝트 화면 ‘드라이브 자료 연결’: 링크 5개 · 새 탭 링크(target=_blank) · iframe 없음',lk.length===5&&lk.every(x=>/\|_blank\|https:\/\/drive\.google\.com\/file\/d\//.test(x))&&(await A.locator('iframe').count())===0,lk[0]);
  // 연결 빼기: 줄을 더해 표시 (지우지 않음)
  await A.evaluate(()=>document.querySelector('#dfLinks [data-dfoff="D_dwg_00000001"]').click());await wait(500);if(await A.locator('.okask [data-ok="1"]').count()){await A.locator('.okask [data-ok="1"]').click()}await wait(1500);D=await dbv();
  ok(tag+'연결 빼기 → 기록은 6줄로 늘고(지우지 않음) 화면 목록은 4개',(D['projects/p1'].docLinks||[]).length===6&&(await A.evaluate(()=>window.__hfT.dfLinks('p1').length))===4&&(await A.locator('#dfLinks li').count())===4,(D['projects/p1'].docLinks||[]).length);
  // 다시 불러오기: 이미 넣은 값은 그대로가 기본
  await clickOpen(A,3500);tx=await veilTxt(A);d=await df(A);
  ok(tag+'다시 불러오면 견적·공정은 ‘지금 값 그대로’가 기본으로 나란히 보임 · 이미 연결한 파일은 ‘이미 연결됨’',d.st==='ready'&&(await A.locator('#dfVeil input[name="dfqm"][value="keep"]:checked').count())===1&&(await A.locator('#dfVeil input[name="dfgm"][value="keep"]:checked').count())===1&&/이미 연결됨/.test(tx)&&/지금 값 그대로/.test(tx)&&/새 값으로 바꾸기/.test(tx));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(400);

  // ===== ④ 이미 내용이 있는 프로젝트 (p2): 저절로 덮어쓰지 않음 =====
  await openP(A,'p2');await setUrl(A,URL1);await clickOpen(A,3500);tx=await veilTxt(A);
  ok(tag+'p2: 지금 값(직접 적은 원가 줄 2개 · 프로젝트 공정 1개)과 새 값을 나란히 · 저장된 폴더 링크가 다른 폴더라고 안내',/직접 적은 원가 줄 2개/.test(tx)&&/프로젝트 공정 1개 \(옛 공정표\.xlsx\)/.test(tx)&&/다른 폴더예요/.test(tx),tx.slice(0,200));
  await A.locator('#dfVeil [data-dfall]').click();await wait(4000);d=await df(A);D=await dbv();let c2=D['ppriv/p2'].pc,p2=D['projects/p2'];
  ok(tag+'p2 추천대로 모두 넣기: 원가 줄·공정·폴더 링크는 그대로 · 파일만 연결',c2.lines.length===2&&!c2.xl&&c2.lines[0].sale===900000&&p2.sched.length===1&&p2.sched[0].proc==='옛 철거'&&/FOLD_other/.test(p2.drive)&&(p2.docLinks||[]).length===5&&/그대로 뒀어요/.test(JSON.stringify(d.res)),JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  // 사람이 '새 값'을 고르고, 공정 한 줄 빼고 한 줄 고침
  await clickOpen(A,3500);await A.locator('#dfVeil input[name="dfqm"][value="new"]').check();await wait(300);await A.locator('#dfVeil input[name="dfgm"][value="new"]').check();await wait(300);
  await A.locator('#dfVeil [data-dfgu="3"]').uncheck();const pi=A.locator('#dfVeil [data-dfgc="proc"][data-dfgi="0"]');await pi.fill('철거 (고침)');await pi.dispatchEvent('change');await wait(200);
  await A.locator('#dfVeil [data-dfgo]').click();await wait(1500);if(await A.locator('.okask [data-ok="1"]').count()){await A.locator('.okask [data-ok="1"]').click()}await wait(4000);D=await dbv();c2=D['ppriv/p2'].pc;p2=D['projects/p2'];
  ok(tag+'p2 ‘새 값으로 바꾸기’를 골라 넣기: 견적 줄이 새 견적서로 맞춰지고 이미 적은 예상 원가(철거 500,000)·직접 적은 줄은 그대로 · 옛 모습은 xlHist 에 보관',c2.xl&&c2.xl.drv.id==='Q_new_00000001'&&c2.lines.find(l=>l.proc==='철거공사').est===500000&&c2.lines.find(l=>l.proc==='철거공사').sale===1000000&&c2.lines.some(l=>l.proc==='직접 적은 줄'&&l.est===300000)&&(c2.xlHist||[]).length===1&&c2.xlHist[0].lines.length===2,c2.lines.map(l=>l.proc+':'+l.sale+'/'+l.est).join(','));
  ok(tag+'p2 공정: 고친 이름으로 3줄(뺀 줄 제외) · 옛 공정(옛 철거)은 schedHist 에 남음',p2.sched.length===3&&p2.sched[0].proc==='철거 (고침)'&&!p2.sched.some(x=>x.proc==='도배')&&(p2.schedHist||[]).length===1&&p2.schedHist[0].old[0].proc==='옛 철거',p2.sched.map(x=>x.proc).join(','));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(400);

  // ===== ⑦ 자료가 적은 폴더 (p5): 못 찾음·못 읽음은 빈칸 + 이유 =====
  await openP(A,'p5');await setUrl(A,'https://drive.google.com/drive/folders/FOLD_thin_0001');await clickOpen(A,3000);tx=await veilTxt(A);
  ok(tag+'p5: PDF 견적서를 못 받으면 “읽지 못했어요 — 파일만 연결” · 공정표·마감재는 “못 찾음 … 비워 둬요”',/읽지 못했어요 \(no content\) — 견적 줄은 비워 두고 파일만 연결/.test(tx)&&/공정표.*못 찾음/.test(tx)&&/마감재.*못 찾음/.test(tx),tx.slice(0,300));
  await A.locator('#dfVeil [data-dfall]').click();await wait(3500);d=await df(A);D=await dbv();
  ok(tag+'p5 넣기: 원가·공정은 비어 있는 그대로(짐작해서 채우지 않음) · 파일 2개만 연결 · 결과에 이유',!D['ppriv/p5']&&!(D['projects/p5'].sched||[]).length&&(D['projects/p5'].docLinks||[]).length===2&&d.res.some(r=>r.k==='공정표'&&/못 찾음/.test(r.t))&&d.res.some(r=>r.k==='견적서'&&/읽지 못했어요/.test(r.t)),JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(1500);

  // ===== 검토 반려 1: 업체 견적·돈 자료가 섞인 폴더 (p7) =====
  await openP(A,'p7');await setUrl(A,'https://drive.google.com/drive/folders/FOLD_vend_0001');await clickOpen(A,4500);d=await df(A);tx=await veilTxt(A);
  ok(tag+'p7: 견적서 후보는 ‘시험 견적서 2026-11-05’ 하나뿐 · 업체 견적·실 행·Cost·업체 견적 폴더·COST 폴더 파일은 후보에도 미리 보기 고르기에도 없음',d&&d.st==='ready'&&d.pick.q==='시험 견적서 2026-11-05.xlsx'&&d.pick.qs===true&&(await A.locator('#dfVeil [data-dfsel="q"] option').count())===2&&/넣지 않는 파일 5개/.test(tx),JSON.stringify(d&&d.pick)+' '+(await A.locator('#dfVeil [data-dfsel="q"] option').allTextContents()).join('|'));
  ok(tag+'p7: 업체 견적·돈 자료는 내려받기 0번 · 미리 보기 합계는 계약 견적서 것(2,100,000)만',!(await A.evaluate(()=>window.__mcpLog.some(z=>/^download_file_content\|V_(vq|sp|en|sub|cd)/.test(z))))&&d.q.r&&d.q.r.total===2100000&&!/6,300,000/.test(tx));
  await A.locator('#dfVeil [data-dfall]').click();await wait(4500);D=await dbv();
  ok(tag+'p7 넣기: 연결 기록(docLinks)에 업체 견적·돈 자료 이름·번호가 없음 (계약 견적서 1개만) · 원가 줄은 계약 견적서 것',(D['projects/p7'].docLinks||[]).length===1&&!/업체|실 행|Cost|타일|V_(vq|sp|en|sub|cd)/.test(JSON.stringify(D['projects/p7'].docLinks))&&((D['ppriv/p7']||{}).pc||{}).xl.total===2100000,JSON.stringify(D['projects/p7'].docLinks).slice(0,200));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(400);
  // ===== 검토 반려 2(a): 이름이 다른 견적서 2가지 (p8) =====
  await openP(A,'p8');await setUrl(A,'https://drive.google.com/drive/folders/FOLD_two_00001');await clickOpen(A,4000);d=await df(A);tx=await veilTxt(A);
  ok(tag+'p8: 이름이 다른 견적서 2가지 → ‘확인해 주세요’ · ‘가장 최신’이라고 하지 않음 · ‘이 파일이 맞아요’ 체크 칸',d&&d.st==='ready'&&d.pick.qs===false&&/맞는 파일인지 확인해 주세요/.test(tx)&&!/가장 최신/.test(tx)&&(await A.locator('#dfVeil [data-dfsure="q"]').count())===1,tx.slice(150,420));
  await A.locator('#dfVeil [data-dfall]').click();await wait(4000);d=await df(A);D=await dbv();
  ok(tag+'p8 추천대로 모두 넣기: 견적 줄은 넣지 않고(원가 칸 없음) 파일만 연결 · 결과에 이유',d.st==='done'&&!D['ppriv/p8']&&(D['projects/p8'].docLinks||[]).length===1&&d.res.some(r=>r.k==='견적서'&&r.ok===null&&/확실하지 않아/.test(r.t)),JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  await clickOpen(A,4000);await A.locator('#dfVeil [data-dfsel="q"]').selectOption('U_b_0000000001');await wait(2500);await A.locator('#dfVeil [data-dfgo]').click();await wait(4500);d=await df(A);D=await dbv();
  ok(tag+'p8 사람이 파일을 직접 고르면 그 견적서(102동 · 6,300,000) 내용이 들어감',d.st==='done'&&d.res.some(r=>r.k==='견적서'&&r.ok===true)&&((D['ppriv/p8']||{}).pc||{xl:{}}).xl.total===6300000&&((D['ppriv/p8']||{}).pc||{xl:{drv:{}}}).xl.drv.id==='U_b_0000000001',JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(400);
  // ===== 검토 반려 2(b): ‘최종’과 버전이 엇갈림 (p9) =====
  await openP(A,'p9');await setUrl(A,'https://drive.google.com/drive/folders/FOLD_fin_00001');await clickOpen(A,4000);d=await df(A);tx=await veilTxt(A);
  ok(tag+'p9: ‘견적서 최종’ vs ‘견적서 v2’ → 엇갈린다고 알리고 ‘확인해 주세요’ · ‘가장 최신’이라고 하지 않음',d&&d.pick.qs===false&&/서로 엇갈려요/.test(tx)&&/확인해 주세요/.test(tx)&&!/가장 최신/.test(tx),tx.slice(150,400));
  await A.locator('#dfVeil [data-dfgo]').click();await wait(4000);d=await df(A);D=await dbv();
  ok(tag+'p9 체크 없이 ‘고른 대로 넣기’: 견적 줄은 넣지 않고 파일만 연결',d.st==='done'&&!D['ppriv/p9']&&d.res.some(r=>r.k==='견적서'&&r.ok===null&&/확실하지 않아/.test(r.t)),JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  await clickOpen(A,4000);await A.locator('#dfVeil [data-dfsure="q"]').check();await wait(200);await A.locator('#dfVeil [data-dfall]').click();await wait(4500);d=await df(A);D=await dbv();
  ok(tag+'p9 ‘이 파일이 맞아요’를 체크하고 ‘추천대로 모두 넣기’: 보여 준 파일(v2) 내용이 들어감',d.st==='done'&&d.res.some(r=>r.k==='견적서'&&r.ok===true)&&((D['ppriv/p9']||{}).pc||{xl:{drv:{}}}).xl.drv.id==='W_b_0000000001',JSON.stringify(d.res));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await A.evaluate(()=>window.__hfT.closeSheet());await wait(1500);

  // ===== ⑤ 직원 화면 =====
  D=await dbv();const wk=Object.keys(D).filter(k=>k.startsWith('work/')||k.startsWith('mine/')).map(k=>JSON.stringify(D[k])).join('\n');
  ok(tag+'공용 칸(work)·직원 사본에 견적 줄 금액이 안 나감 (연결 파일 이름·공정만)',!/"sale"|"xl"|"drvLog"|1000000|3000000|6300000/.test(wk),wk.length+'자');
  const J=await open('jjh',10000),Bm=await open('bom',10000),C=await open('cja',10000);
  // 정진혁: 담당 프로젝트 p3
  await openP(J,'p3');ok(tag+'정진혁: 담당 프로젝트에 ‘자료 불러오기’ 버튼',(await J.locator('#sheetForm [data-dfopen]').count())===1);
  await setUrl(J,URL1);await clickOpen(J,4000);d=await df(J);ok(tag+'정진혁(담당 · 원가 관리 가능): 견적서를 읽어 미리 보기',d&&d.st==='ready'&&d.q.r&&d.q.r.lines.length===4&&!d.q.err,d&&d.q.err);
  await J.locator('#dfVeil [data-dfall]').click();await wait(5500);d=await df(J);D=await dbv();const cj=D['acct/u_jjh/pcost/p3']||{};
  ok(tag+'정진혁 추천대로 모두 넣기: 견적 줄은 본인 원가 칸(acct/u_jjh/…)에 · 연결·공정은 공용 칸에 · 거절된 쓰기 0',d&&d.st==='done'&&d.res.some(r=>r.k==='견적서'&&r.ok===true)&&d.res.some(r=>r.k==='공정표'&&r.ok===true)&&(cj.lines||[]).length===4&&(await J.evaluate(()=>window.__mockDenied.length))===0,JSON.stringify(d&&d.res)+' denied '+(await J.evaluate(()=>window.__mockDenied.join(','))));
  const wp3=Object.keys(D).filter(k=>k.startsWith('work/')&&/p3$/.test(k)).map(k=>D[k])[0]||{};
  ok(tag+'정진혁이 넣은 연결 5개·공정 4개가 공용 칸 프로젝트 줄에 · 금액 없음',(wp3.docLinks||[]).length===5&&(wp3.sched||[]).length===4&&!/"sale"|6300000/.test(JSON.stringify(wp3)),Object.keys(D).filter(k=>/p3$/.test(k)).join(','));
  ok(tag+'정진혁: 드라이브 쓰기 도구 0번',(await writes(J)).length===0);
  // 이봄이: 남의 담당 프로젝트 p6 (원가 관리 못 고침) → 견적서는 내려받지도 않음
  await openP(Bm,'p6');const bHas=await Bm.locator('#sheetForm [data-dfopen]').count();
  if(bHas){await setUrl(Bm,URL1);await clickOpen(Bm,4000);d=await df(Bm);tx=await veilTxt(Bm);
   ok(tag+'이봄이(담당 아님 · 원가 관리 못 고침): 견적서는 읽지 않고 “파일만 연결”이라고 안내 · 견적서 내려받기 0번 · 화면에 합계 없음',d&&d.st==='ready'&&d.q.err==='perm'&&!d.q.r&&/읽지도 넣지도 않아요/.test(tx)&&!/6,300,000/.test(tx)&&!(await Bm.evaluate(()=>window.__mcpLog.some(x=>/^download_file_content\|Q_/.test(x)))),tx.slice(0,160));
   await Bm.locator('#dfVeil [data-dfall]').click();await wait(5000);d=await df(Bm);D=await dbv();
   ok(tag+'이봄이 넣기: 원가 칸에는 아무것도 안 씀 · 파일 연결·공정만 · 결과에 이유',d&&d.st==='done'&&d.res.some(r=>r.k==='견적서'&&r.ok===null&&/고칠 수 있는 계정이 아니라서/.test(r.t))&&!Object.keys(D).some(k=>/^acct\/u_bom\/cost/.test(k))&&!D['ppriv/p6'],JSON.stringify(d&&d.res));
   await Bm.locator('#dfVeil [data-dfclose]').first().click();await wait(300)}
  else ok(tag+'이봄이: 남의 담당 프로젝트는 고치기 화면이 열리지 않아 버튼도 없음 (기존 권한 그대로)',true);
  await Bm.evaluate(()=>window.__hfT.closeSheet());await wait(300);
  // 채진아: 전체 담당 → 원가 관리 가능
  await openP(C,'p6');await setUrl(C,URL1);await clickOpen(C,4000);d=await df(C);ok(tag+'채진아(전체 담당): 버튼 있음 · 견적서 읽어 미리 보기',d&&d.st==='ready'&&d.q.r&&d.q.r.lines.length===4,d&&JSON.stringify(d.q.err));
  await C.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  for(const [nm,pg] of [['정진혁',J],['이봄이',Bm],['채진아',C]]){const t=await pg.evaluate(()=>document.body.innerText);ok(tag+nm+' 화면에 성과금·급여 글자 없음 (기존 권한 그대로)',!/성과금|급여 명세/.test(t))}

  // ===== ⑥ 새 프로젝트 (정진혁): 저장 뒤 이어서 넣음 =====
  await J.evaluate(()=>window.__hfT.closeSheet());await wait(300);await J.evaluate(()=>{location.hash='#projects'});await wait(400);await J.evaluate(()=>window.__hfT.open('projects',null));await wait(1200);
  ok(tag+'정진혁: 프로젝트 만들기 화면에도 ‘자료 불러오기’ 버튼',(await J.locator('#sheetForm [data-dfopen]').count())===1);
  await setUrl(J,URL1);await clickOpen(J,4000);await J.locator('#dfVeil [data-dfall]').click();await wait(1200);
  ok(tag+'검토 권고: 새 프로젝트에서 고객명이 비어 저장이 안 되면 “아직 저장되지 않았어요 … 저장을 누르면 이어서 넣어요” 안내 · 프로젝트는 안 생김',/아직 저장되지 않았어요/.test(await toasts(J))&&(await df(J))&&(await df(J)).wait===true,await toasts(J));
  await J.locator('#sheetForm [data-k="custName"]').fill('시험 고객');await J.locator('#sheetForm [data-k="custTel"]').fill('010-0000-0000');await J.locator('#sheetForm [data-k="addr"]').fill('시험시 시험구 시험로 1 시험아파트 101동 101호');
  const before=Object.keys(await dbv()).length;await setUrl(J,URL1);await clickOpen(J,4000);d=await df(J);tx=await veilTxt(J);
  ok(tag+'새 프로젝트: 저장 전에도 미리 보기 · “먼저 저장(등록)한 뒤 이어서 넣어요” 안내',d&&d.st==='ready'&&!d.pid&&/먼저 저장\(등록\)한 뒤/.test(tx),d&&d.st);
  await J.locator('#dfVeil [data-dfall]').click();await wait(1500);for(let i=0;i<3;i++){if(await J.locator('.okask [data-ok="1"]').count()){await J.locator('.okask [data-ok="1"]').first().click();await wait(1200)}}await wait(7000);d=await df(J);D=await dbv();
  const nk=Object.keys(D).filter(k=>k.startsWith('work/')&&D[k]&&D[k].custName==='시험 고객'&&Array.isArray(D[k].docLinks)),np=nk.length?D[nk[0]]:{};
  ok(tag+'새 프로젝트: 저장되고 이어서 자료가 들어감 (연결 5 · 공정 4 · 폴더 링크) · 프로젝트는 하나만 생김',d&&d.st==='done'&&!!d.pid&&nk.length===1&&(np.docLinks||[]).length===5&&(np.sched||[]).length===4&&np.drive===URL1,JSON.stringify(d&&{st:d.st,pid:d.pid,res:d.res,wait:d.wait})+' '+nk.join(','));
  ok(tag+'화면 오류·브라우저 대화상자 0 ('+vn+')',!errs.length&&!dialogs.length,errs.slice(0,3).join(' | ')+dialogs.join(','));
  await A.context().close()}

 // ===== v0.99-75 화면 시험 (PC · 390px) =====
 for(const [vn,opt] of [['PC',{viewport:{width:1280,height:900}}],['390px',{viewport:{width:390,height:800},isMobile:true,hasTouch:true}]]){const tag='76 '+vn+' ',{open,dbv}=await mk(opt);const A=await open('admin',10000);let d,D,tx;const U=f=>'https://drive.google.com/drive/folders/'+f;
  const okask=async p=>{for(let i=0;i<3;i++)if(await p.locator('.okask [data-ok="1"]').count()){await p.locator('.okask [data-ok="1"]').first().click();await wait(700)}},close=async p=>{await p.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await p.evaluate(()=>window.__hfT.closeSheet());await wait(500)};
  await openP(A,'q1');await setUrl(A,U('FOLD_new76_001'));await clickOpen(A,4500);d=await df(A);tx=await veilTxt(A);
  ok(tag+'맥에서 올린(NFD) 이름 폴더: 견적서·마감재·도면을 알아봄 · 실행 폴더(NFD) 안 견적서는 후보 아님 · 폴더 이름도 보통 한글',d&&d.st==='ready'&&d.q.sel==='K_q_0000000001'&&d.m.sel==='K_m_0000000001'&&d.name==='2026-12 시험동 새 자료'&&/넣지 않는 파일 1개/.test(tx)&&!(await A.evaluate(()=>window.__mcpLog.some(z=>/^download.*K_x/.test(z)))),JSON.stringify(d&&[d.q.sel,d.m.sel,d.name]));
  ok(tag+'이름이 똑같은 엑셀과 PDF 마감재 → 엑셀을 고르고 확실 · 미리 보기 3줄 · 못 읽은 줄 1개 · 뺀 칸 이름만 표시',d.m.rows&&d.m.rows.length===3&&/이름이 똑같은 엑셀/.test(tx)&&/못 읽은 줄 1개/.test(tx)&&/뺀 칸: 업체·단가/.test(tx)&&(await A.locator('#dfVeil [data-dfsure="m"]').count())===0);
  ok(tag+'미리 보기 화면(입력 칸 포함)에 마감재 단가·업체 이름 없음',!/35,000|41,000|9,900|12,000|비밀상사/.test(tx+await A.evaluate(()=>[...document.querySelectorAll('#dfVeil input')].map(x=>x.value+x.title).join(' '))));
  ok(tag+'도면 목록: 최신 판의 날짜·버전 표시 · 다른 판 1개는 접어서',/평면도 2026-12-04 v2\.pdf 열기 ↗ 날짜 2026-12-04 v2/.test(tx)&&/다른 판 1개/.test(tx),(/평면도.{0,80}/.exec(tx)||[])[0]);
  ok(tag+'PDF 견적서: 3줄 + 끝전 한 줄 · 합계가 맞는다고 안내 · 확인 체크 없이도 됨',d.q.r&&d.q.r.lines.length===3&&!d.q.uns&&d.q.ed.length===4&&/문서에 적힌 합계와 맞아요/.test(tx)&&(await A.locator('#dfVeil [data-dfrok="q"]').count())===0);
  const o=await A.evaluate(()=>{const s=document.querySelector('#dfVeil .sheet'),r=document.querySelector('#dfMT').getBoundingClientRect(),i=[...document.querySelectorAll('#dfMT input')].every(x=>x.getBoundingClientRect().right<=innerWidth);return {sw:s.scrollWidth,cw:s.clientWidth,r:r.right,vw:innerWidth,i}});ok(tag+'마감재·견적 표가 화면 폭 안 (옆으로 안 밀림)',o.sw<=o.cw+2&&o.r<=o.vw&&o.i,JSON.stringify(o));
  // ⑪ 견적 줄 빼기·고치기 + ⑬ 자동 저장
  await A.evaluate(()=>{document.querySelector('#dfVeil details[data-dfd="q"]').open=true});await A.locator('#dfVeil [data-dfqu="1"]').uncheck();await A.locator('#dfVeil [data-dfqc="amt"][data-dfqi="0"]').fill('1,100,000');await A.locator('#dfVeil [data-dfqc="proc"][data-dfqi="2"]').fill('도배 (고침)');
  await A.locator('#dfVeil [data-dfmu="0"]').uncheck();await A.locator('#dfVeil [data-dfmc="prod"][data-dfmi="1"]').fill('AB-102 고친 제품');await A.locator('#dfVeil [data-dfmc="note"][data-dfmi="1"]').fill('단가 5,000원 확인');await wait(2600);
  tx=await veilTxt(A);ok(tag+'견적 줄 빼기·금액·이름 고치기: 넣을 줄·합계와 문서 합계 차이를 바로 보여 줌 · ‘자동 저장됨’ 표시',/넣을 줄 3개 · 합계 1,800,000원 \(문서 합계 3,700,000원과 차이 -1,900,000원\)/.test(tx)&&/자동 저장됨/.test(tx),(/넣을 줄.{0,80}/.exec(tx)||[])[0]);
  D=await dbv();ok(tag+'미리 보기에서 고친 것은 본인 임시 저장 칸에만 · 프로젝트·원가는 아직 그대로',Object.keys(D).some(k=>/^acct\/u_boss\/draft\/.*drvfill/.test(k))&&!D['projects/q1'].matLog&&!D['ppriv/q1']);
  await close(A);await openP(A,'q1');await setUrl(A,U('FOLD_new76_001'));await clickOpen(A,4500);tx=await veilTxt(A);
  ok(tag+'다시 열면 “작성 중이던 내용이 있습니다. 이어서 쓰시겠어요?”',/작성 중이던 내용이 있습니다/.test(tx)&&(await df(A)).q.ed.every(x=>x.use));
  await A.locator('#dfVeil [data-dfdr="use"]').click();await wait(500);d=await df(A);ok(tag+'이어서 쓰기: 뺀 줄·고친 값이 돌아옴',d.q.ed[1].use===false&&d.q.ed[0].amt===1100000&&d.m.rows[0].use===false&&d.m.rows[1].prod==='AB-102 고친 제품');
  await A.locator('#dfVeil [data-dfall]').click();await wait(1500);await okask(A);await wait(4500);d=await df(A);D=await dbv();const c=((D['ppriv/q1']||{}).pc)||{},ml=D['projects/q1'].matLog||[];
  ok(tag+'‘추천대로 모두 넣기’도 사람이 뺀 줄은 넣지 않음: 견적 3줄 · 합계 1,800,000 · 할인 줄이 뺀 금액을 삼키지 않음',(c.lines||[]).map(l=>l.proc+':'+l.sale).join()==='철거공사 · 시험 철거:1100000,도배 (고침):700318,할인·절사 (견적서 총 합계에 맞춤):-318'&&c.xl.total===1800000,JSON.stringify(d&&d.res)+(c.lines||[]).map(l=>l.proc+':'+l.sale).join());
  ok(tag+'원본에서 뺀 줄·고친 줄의 옛 값이 기록에 남음',c.xl&&c.xl.edit&&c.xl.edit.doc===3700000&&c.xl.edit.off.length===1&&c.xl.edit.off[0].amt===2000000&&c.xl.edit.chg.length===2&&c.xl.edit.chg[0].from[1]===1000000,JSON.stringify(c.xl&&c.xl.edit));
  ok(tag+'마감재 → 확정본 v1 ‘확정 대기’ 2줄 · 업체 칸은 빈칸 · 손으로 적은 금액 글자도 빠짐 · 저절로 확정하지 않음',ml.length===1&&ml[0].t==='ver'&&ml[0].ver===1&&ml[0].items.length===2&&ml[0].items[0].prod==='AB-102 고친 제품'&&ml[0].items.every(x=>x.vendor==='')&&!/5,000|비밀상사|41,000|9,900/.test(JSON.stringify(ml))&&ml[0].files[0].id==='K_m_0000000001',JSON.stringify(ml));
  ok(tag+'넣은 뒤 임시본 정리',!Object.keys(D).some(k=>/draft\/.*drvfill/.test(k)));
  await A.locator('#dfVeil [data-dfclose]').first().click();await wait(500);ok(tag+'프로젝트 화면 ‘마감재·도면 확정본’에 확정 대기로 보임',/확정 대기[\s\S]*AB-102 고친 제품/.test(await A.evaluate(()=>document.getElementById('matDyn').innerText)));
  await A.evaluate(()=>window.__hfT.closeSheet());await wait(400);
  // 이미 목록이 있는 프로젝트
  await openP(A,'q4');await setUrl(A,URL1);await clickOpen(A,4500);tx=await veilTxt(A);ok(tag+'이미 확정본이 있으면 ‘지금 목록 그대로’가 기본',/지금 목록 그대로 확정본 v1 옛 목록 · 목록 1줄/.test(tx)&&(await A.locator('#dfVeil input[name="dfmm"][value="keep"]:checked').count())===1);
  await A.locator('#dfVeil [data-dfall]').click();await wait(1200);await okask(A);await wait(4500);D=await dbv();ok(tag+'‘추천대로 모두 넣기’: 마감재 기록 그대로 2줄',D['projects/q4'].matLog.length===2);await A.locator('#dfVeil [data-dfclose]').first().click();await wait(400);
  await clickOpen(A,4500);await A.locator('#dfVeil input[name="dfmm"][value="new"]').check();await wait(300);await A.locator('#dfVeil [data-dfgo]').click();await wait(4500);D=await dbv();const m4=D['projects/q4'].matLog;
  ok(tag+'‘새 버전으로 올리기’를 고르면 v2 확정 대기로 덧붙임 · 옛 v1과 확정 기록은 글자까지 그대로',m4.length===3&&m4[0].items[0].prod==='옛 벽지'&&m4[1].t==='ok'&&m4[2].ver===2&&m4[2].t==='ver'&&m4[2].items.length===2,JSON.stringify(m4).slice(0,300));await A.locator('#dfVeil [data-dfclose]').first().click();await wait(400);
  await clickOpen(A,4500);await A.locator('#dfVeil input[name="dfmm"][value="new"]').check();await wait(300);await A.locator('#dfVeil [data-dfgo]').click();await wait(4000);D=await dbv();ok(tag+'똑같은 목록은 다시 올리지 않음',D['projects/q4'].matLog.length===3&&/똑같은 목록/.test(JSON.stringify((await df(A)).res)));await close(A);
  // ⑫ PDF만 있는 폴더: 합계 안 맞음 + 마감재 AI
  await openP(A,'q2');await setUrl(A,U('FOLD_pdf76_002'));await clickOpen(A,4500);d=await df(A);tx=await veilTxt(A);
  ok(tag+'PDF 견적 합계가 안 맞으면 확실치 않다고 알리고 확인 체크를 받음 · 할인 줄로 메우지 않음',d.q.uns===true&&d.q.r.total===0&&/확인되지 않았어요/.test(tx)&&(await A.locator('#dfVeil [data-dfrok="q"]').count())===1);
  ok(tag+'PDF 마감재는 버튼을 누르기 전에는 AI를 부르지 않음',d.m.needAi&&(await A.evaluate(()=>window.__ai.length))===0&&(await A.locator('#dfVeil [data-dfai="m"]').count())===1);
  await A.locator('#dfVeil [data-dfai="m"]').click();await wait(1500);d=await df(A);const ai=await A.evaluate(()=>window.__ai);
  ok(tag+'AI 마감재: 글자만 보내고 금액은 보내기 전에 뺌 · 결과의 금액 글자도 뺌 · 문서에 없는 제품은 ‘확인’ 표시',ai.length===1&&ai[0].img===0&&/CD-300/.test(ai[0].p)&&!/15,000/.test(ai[0].p)&&d.m.rows.length===2&&!/15,000/.test(JSON.stringify(d.m.rows))&&!/없는 글자/.test(d.m.rows[0].w)&&/없는 글자/.test(d.m.rows[1].w),JSON.stringify(d.m.rows));
  await A.locator('#dfVeil [data-dfall]').click();await wait(4000);d=await df(A);D=await dbv();ok(tag+'확인 체크가 없으면 견적·마감재 내용은 안 넣고 파일만 연결',!D['ppriv/q2']&&!D['projects/q2'].matLog&&(D['projects/q2'].docLinks||[]).length===2&&d.res.filter(r=>/원본과 맞춰 봤어요/.test(r.t)).length===2,JSON.stringify(d.res));await A.locator('#dfVeil [data-dfclose]').first().click();await wait(300);
  await clickOpen(A,4500);await A.locator('#dfVeil [data-dfai="m"]').click();await wait(1500);await A.locator('#dfVeil [data-dfrok="m"]').check();await A.locator('#dfVeil [data-dfrok="q"]').check();await A.locator('#dfVeil [data-dfgo]').click();await wait(1500);await okask(A);await wait(4000);D=await dbv();
  ok(tag+'확인 체크를 하면 견적 3줄·마감재 2줄이 들어감 · AI로 읽었다고 기록',((D['ppriv/q2']||{pc:{}}).pc.lines||[]).length===3&&(D['projects/q2'].matLog||[]).length===1&&/AI가 읽고 사람이 확인/.test(D['projects/q2'].matLog[0].note),JSON.stringify((await df(A)).res));await close(A);
  await openP(A,'q3');await setUrl(A,U('FOLD_scan76_03'));await clickOpen(A,3500);tx=await veilTxt(A);ok(tag+'스캔 PDF 견적서: 글자가 없어 읽을 수 없다고 이유를 알림',/글자가 없는 PDF예요/.test(tx)&&!(await df(A)).q.r,tx.slice(200,420));await close(A);
  // ===== 검토 반려 재현 (화면) =====
  const BADAI=/홍길동|비밀|김업체|010-|1234|2222|45,?000|9,?500|88,?800|3만|4\.5만|15,000|시험로|1203|숨은제품|77777|시트 제품/;
  for(const [f,nm,must] of [['FOLD_rv76_0005','엑셀',/시험실크[\s\S]*욕실 타일[\s\S]*시험조명 AB-7[\s\S]*시험수전/],['FOLD_rv76_0006','PDF',/시험타일 CD-300[\s\S]*시험수전/]]){await openP(A,'q6');await setUrl(A,U(f));await clickOpen(A,4000);await A.evaluate(()=>{window.__ai.length=0});await A.locator('#dfVeil [data-dfai="m"]').click();await wait(1500);const g=await A.evaluate(()=>window.__ai),b0=g[0]?g[0].p.split('문서 글자:')[1]:'';
   ok(tag+'반려 4 '+nm+': AI 로 나간 글 전체에 고객·담당·업체·주소·전화·금액·숨긴 시트·업체·견적·협력 시트가 없음 · 제품 글자는 있음 · 그림 0장',g.length===1&&g[0].img===0&&!BADAI.test(g[0].p)&&must.test(b0),b0||JSON.stringify((await df(A)).m));await close(A)}
  await openP(A,'q6');await setUrl(A,U('FOLD_rv76_0007'));await clickOpen(A,3500);await A.evaluate(()=>{window.__ai.length=0});await A.locator('#dfVeil [data-dfai="m"]').click();await wait(1500);tx=await veilTxt(A);ok(tag+'반려 4 스캔 PDF: 가릴 수 없어 AI 를 부르지 않고 파일 연결만',(await A.evaluate(()=>window.__ai.length))===0&&/가리고 보낼 수 없어 AI를 쓰지 않아요/.test(tx)&&/파일만 연결/.test(tx),tx.slice(200,460));await close(A);
  await A.evaluate(()=>{window.__DFTO=1500});await openP(A,'q6');await setUrl(A,U('FOLD_rv76_0008'));await clickOpen(A,4500);tx=await veilTxt(A);const re0=await A.locator('#dfVeil [data-dfre="m"]').count();await A.evaluate(()=>{window.__noHang=1});if(re0)await A.locator('#dfVeil [data-dfre="m"]').click();await wait(1500);d=await df(A);
  ok(tag+'권장 5: 드라이브 답이 없으면 멈추고 ‘다시 시도’ · 누르면 다시 읽음',/60초 안에 답하지 않아/.test(tx)&&re0===1&&d.m.rows&&d.m.rows.length===3,JSON.stringify(d&&d.m).slice(0,200));await A.evaluate(()=>{window.__DFTO=0});await close(A);
  // 담당이 아닌 이봄이: 확인 체크 전후
  {const p=await open('bom',10000);await openP(p,'q6');await setUrl(p,U('FOLD_rv76_0004'));await clickOpen(p,4500);const all=async()=>p.evaluate(()=>document.getElementById('dfVeil').innerHTML+[...document.querySelectorAll('#dfVeil input')].map(x=>x.value).join(' ')),dirty=/9,?500|128,?000|77,?700|비밀상사/;d=await df(p);
   ok(tag+'반려 1·2 이봄이(담당 아님) 화면: 제품명은 실크 A·강마루 B · 단가·업체 값이 화면 어디에도 없음 · 이름표 줄은 “돈·업체 칸이라 뺐어요”',d&&d.q.err!==undefined&&d.m.rows&&d.m.rows.map(r=>r.prod).join()==='실크 A,강마루 B,타일 45000'&&!dirty.test(await all())&&/돈·업체 칸이라 뺐어요/.test(await all()),JSON.stringify(d&&d.m).slice(0,300));
   ok(tag+'반려 3 이봄이: 맨숫자 줄에만 ‘금액일 수 있음’ 확인 칸이 보임',(await p.locator('#dfVeil [data-dfnk]:visible').count())===1&&/45000/.test(await p.locator('#dfVeil [data-dfnb="2"]').innerText()));
   await p.locator('#dfVeil [data-dfmc="note"][data-dfmi="0"]').fill('33,300');await wait(300);ok(tag+'고쳐 쓴 글에 맨숫자가 있으면 그 줄에도 확인 칸이 나타남',(await p.locator('#dfVeil [data-dfnk]:visible').count())===2);await p.locator('#dfVeil [data-dfmc="note"][data-dfmi="0"]').fill('');await wait(300);
   await p.locator('#dfVeil [data-dfgo]').click();await wait(5000);d=await df(p);D=await dbv();const pub=()=>Object.keys(D).filter(k=>/^(work|mine)\//.test(k)||/^projects\//.test(k)).filter(k=>/9500|9,500|128000|77,700|비밀상사/.test(JSON.stringify(D[k])));let w=(D['work/all/projects/q6']||{}).matLog||[];
   ok(tag+'반려 3: 확인하지 않은 줄은 들어가지 않고 2줄만 · 결과에 알림 · 공용 칸(work/all/projects)·mine·projects 에 단가·업체 없음',w.length===1&&w[0].items.length===2&&!/45000/.test(JSON.stringify(w))&&/확인하지 않은 1줄은 넣지 않았어요/.test(JSON.stringify(d.res))&&!pub().length,JSON.stringify(d.res)+pub().join());
   await p.locator('#dfVeil [data-dfclose]').first().click();await wait(300);await clickOpen(p,4500);await p.locator('#dfVeil input[name="dfmm"][value="new"]').check();await wait(300);await p.locator('#dfVeil [data-dfnk="2"]').check();await wait(200);await p.locator('#dfVeil [data-dfgo]').click();await wait(5000);D=await dbv();w=(D['work/all/projects/q6']||{}).matLog||[];
   ok(tag+'‘금액·업체가 아니에요’를 체크하면 그 줄도 들어감(제품 번호 그대로) · 단가·업체는 여전히 없음 · 옛 v1 그대로',w.length===2&&w[1].items.length===3&&w[1].items[2].prod==='타일 45000'&&!pub().length,JSON.stringify(w).slice(0,300)+pub().join());await p.close()}
  // 직원 3명
  for(const [who,nm,pid] of [['bom','이봄이','q5'],['jjh','정진혁','q5'],['cja','채진아','q5']]){const p=await open(who,10000);await openP(p,pid);if(!(await p.locator('#sheetForm [data-dfopen]').count())){ok(tag+nm+': 고치기 화면이 없는 계정 (기존 권한)',true);await p.close();continue}
   await setUrl(p,U('FOLD_new76_001'));await clickOpen(p,5000);d=await df(p);tx=await veilTxt(p)+await p.evaluate(()=>[...document.querySelectorAll('#dfVeil input')].map(x=>x.value+' '+x.title).join(' '));
   ok(tag+nm+': 마감재 3줄 미리 보기 · 단가·업체 이름 없음'+(who==='bom'?' · 견적 금액도 없음(내려받기 0번)':''),d&&d.m.rows&&d.m.rows.length===3&&!/35,000|41,000|9,900|12,000|비밀상사/.test(tx)&&(who!=='bom'||(d.q.err==='perm'&&!/1,000,000|3,700,000/.test(tx)&&!(await p.evaluate(()=>window.__mcpLog.some(z=>/^download.*K_q/.test(z)))))),d&&JSON.stringify([d.q.err,d.m.err]));
   if(who==='bom'){await p.locator('#dfVeil [data-dfall]').click();await wait(5000);d=await df(p);D=await dbv();const w=Object.keys(D).filter(k=>k.startsWith('work/')&&/q5$/.test(k)).map(k=>D[k])[0]||{};ok(tag+'이봄이가 넣은 마감재가 공용 칸 프로젝트 줄에 v1 확정 대기로 · 금액·업체 없음 · 거절된 쓰기 0',d.res.some(r=>r.k==='마감재'&&r.ok===true)&&(w.matLog||[]).length===1&&w.matLog[0].items.length===3&&!/단가|35,000|41,000|12,000|비밀상사|"sale"/.test(JSON.stringify(w.matLog))&&(await p.evaluate(()=>window.__mockDenied.length))===0,JSON.stringify(d.res)+(await p.evaluate(()=>window.__mockDenied.join())))}
   ok(tag+nm+': 드라이브 쓰기 도구 0번',(await writes(p)).length===0);await p.close()}
  ok(tag+'화면 오류·브라우저 대화상자 0',!errs.length&&!dialogs.length,errs.slice(0,3).join(' | ')+dialogs.join());await A.context().close()}

 // ===== ⑧ 드라이브 연결이 없는 화면 (이봄이) =====
 {const {open,dbv}=await mk({viewport:{width:390,height:800},isMobile:true,hasTouch:true});const A=await open('admin',9000);const Bm=await open('bom',10000,true);
  await openP(Bm,'p4');await setUrl(Bm,URL1);await clickOpen(Bm,3000);let d=await df(Bm),tx=await veilTxt(Bm);
  ok('연결 없음: 이봄이 담당 프로젝트 — “구글 드라이브 연결을 쓸 수 없어요” 안내 · 넣기 버튼 없음',d&&d.st==='err'&&/구글 드라이브 연결을 쓸 수 없어요/.test(d.msg)&&(await Bm.locator('#dfVeil [data-dfall]').count())===0,d&&d.msg);
  ok('연결 없음: 아침 목록에 이 프로젝트 파일이 있으면 “파일 연결만” 할 수 있다고 정직하게 안내 (같은 폴더인지는 확인 못 함)',/아침에 모아 둔 현장 자료 목록/.test(tx)&&/같은 폴더인지는 확인하지 못해요/.test(tx)&&(await Bm.locator('#dfVeil [data-dfmorning]').count())===1,tx.slice(0,200));
  await Bm.locator('#dfVeil [data-dfmorning]').click();await wait(800);await Bm.locator('#dfVeil [data-dfall]').click();await wait(4000);d=await df(Bm);const D=await dbv();const w4=Object.keys(D).filter(k=>k.startsWith('work/')&&/p4$/.test(k)).map(k=>D[k])[0]||{};
  ok('연결 없음: 아침 목록으로 도면 1개만 연결 · 폴더 링크·원가·공정은 건드리지 않음',d&&d.st==='done'&&(w4.docLinks||[]).length===1&&w4.docLinks[0].kind==='도면'&&!w4.drive&&!(w4.sched||[]).length,JSON.stringify(d&&d.res));
  ok('화면 오류·브라우저 대화상자 0 (연결 없음)',!errs.length&&!dialogs.length,errs.slice(0,3).join(' | ')+dialogs.join(','));
  await A.context().close()}

 // ===== 코드 점검 =====
 {const i0=HTML.indexOf('// ===== v0.99-72 (직원 요청 43번'),i1=HTML.indexOf('// ===== (v0.99-72 자료 불러오기 끝) ====='),blk=HTML.slice(i0,i1);
  ok('새 코드: alert/confirm/prompt/window.open/iframe 0 · 지우기(.delete) 0 · 새 저장 칸(collection) 0 · 드라이브는 읽기 도구 3개만',i0>0&&i1>i0&&blk.length>8000&&!/\b(alert|confirm|prompt)\s*\(|window\.open|<iframe|\.delete\(|collection\(|create_file|update_file|trash_file|share_file|copy_file/.test(blk)&&[...blk.matchAll(/pdCall\("([a-z_]+)"/g)].map(m=>m[1]).sort().filter((x,i,a)=>a.indexOf(x)===i).join(',')==='download_file_content,get_file_metadata,search_files',blk.length+'자');
  ok('버전 표기 v0.99-76 이상',/const APP_VER="v0\.99-(7[6-9]|[89]\d) \(/.test(HTML))}
 await b.close();const bad=R.filter(v=>!v).length;console.log('\n결과: 통과 '+(R.length-bad)+' / 실패 '+bad);process.exit(bad?1:0)})();
