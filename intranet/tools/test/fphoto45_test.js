// 현장소통 사진 시험 — 직원 요청 45번(직원 사진 지우기·되살리기·고치기) · 46번(공정 완료 옆 사진 첨부) · Code.gs v11 + field/index.html v11
//   LANG=C.UTF-8 node intranet/tools/test/fphoto45_test.js
// 1부 서버(Code.gs 를 Node 틀 gs_field_harness 로 그대로 실행 — 실제 시트·드라이브는 건드리지 않음, 자료는 모두 지어낸 것)
// 2부 화면(field/index.html 을 진짜 브라우저 390px 로 열고, 서버 요청은 1부와 같은 Node 틀이 받음): 직원·대표·고객 화면
// 3부 화면 v11 + 옛 서버 v9 (git 에 v9 가 있을 때만): 직원 화면에 새 지우기 버튼이 안 보이고 [사진]은 됨
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const makeServer = require('./gs_field_harness.js');
const ROOT = path.join(__dirname, '../../..');
const GS = path.join(ROOT, 'intranet/field-script/Code.gs'), SRC = fs.readFileSync(GS, 'utf8');
const FIELD = fs.readFileSync(path.join(ROOT, 'field/index.html'), 'utf8');
const R = []; const ok = (n, v, x) => { R.push(!!v); console.log(v ? '통과' : '실패', n, v || x === undefined ? '' : String(typeof x === 'string' ? x : JSON.stringify(x)).replace(/\s+/g, ' ').slice(0, 400)); };
const KEY = 'k_test_key_value_0123456789abcdef', OWNER_PW = 'owner-pw-for-test';
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR4nGP8z8Dwn4EIwESMolGF2AEA0KkCDvVGUlcAAAAASUVORK5CYII=', 'base64');

function boot(file) {
  const sv = makeServer({ file, props: { ADMIN_PW: OWNER_PW, FIELD_STAFF_KEY: KEY } });
  const P = o => sv.post(o);
  const staff = who => { const r = P({ a: 'ticket', k: sv.ticket(KEY, { who }) }); if (!r.ok) throw new Error('입장권 실패 ' + r.error); return 'T:' + r.token; };
  return { sv, P, staff, rows: n => sv.rowsOf(n) };
}
function seed(S, name) {
  const { P } = S, own = OWNER_PW;
  const code = P({ a: 'addSite', pw: own, name, pin: '4821', manager: '시험 담당', cust: '시험 고객', stages: [{ n: '철거', s: 2, a: '2026-12-01', b: '2026-12-03', d: '2026-12-03' }, { n: '목공', s: 1, a: '2026-12-04', b: '2026-12-10' }, { n: '주방 가구·싱크대 상판 설치와 수전 연결 마감 점검', s: 0, a: '2026-12-11', b: '2026-12-12' }] }).code;
  return code;
}
const up = (S, code, pw, extra) => { const r = S.P(Object.assign({ a: 'upload', s: code, data: JPG }, pw ? { pw } : { pin: '4821' }, extra || {})); if (!r.ok) throw new Error('올리기 실패 ' + r.error); return r.fileId; };

function part1() {
  console.log('--- 1부 서버 (Code.gs v11) ---');
  const S = boot(), { P, rows } = S, own = OWNER_PW;
  const code = seed(S, '시험 현장 가'), other = seed(S, '시험 현장 나');
  const jjh = S.staff('정진혁'), bom = S.staff('이봄이');
  const a1 = up(S, code, jjh), a2 = up(S, code, jjh), a3 = up(S, code, jjh), c1 = up(S, code, ''), o1 = up(S, other, jjh);
  const post = P({ a: 'adminPost', s: code, pw: jjh, date: '2026-12-05', stage: '목공', kind: '시공 중', author: '시험 담당', text: '목공 진행', photos: [a1, a2, a3] });
  P({ a: 'post', s: code, pin: '4821', text: '고객 글', photos: [c1], author: '시험 고객' });
  const cust = () => P({ a: 'site', s: code, pin: '4821' });
  const prow = id => rows('사진').find(x => x[0] === id);
  ok('1-0 준비: 글에 사진 3장, 고객 화면에 3장 보임', post.ok && cust().posts.find(p => p.id === post.id).photos.length === 3, cust());

  // --- A. 직원이 지우기(숨김) ---
  const histN0 = rows('옛 값').length;
  const h1 = P({ a: 'hidePhoto', s: code, pw: jjh, id: a1 });
  ok('1-1 직원(정진혁) 출입증으로 사진 지우기 → 허용', h1.ok && h1.hidden === true, h1);
  ok('1-2 지우기 = 숨김 칸 Y 만 — 사진 탭 줄 수 그대로, 파일ID·파일 이름 그대로, 드라이브 파일 그대로', prow(a1)[5] === 'Y' && rows('사진').length === 5 && !!prow(a1)[4] && !!S.sv.st.drive.items[a1], prow(a1));
  ok('1-3 누가·언제: 사진 탭 9~10번째 칸(숨긴 사람·숨긴 때)', prow(a1)[8] === '정진혁' && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(prow(a1)[9]), prow(a1));
  const hs = rows('옛 값').slice(histN0);
  ok('1-4 옛 값 탭에 한 줄: 시각·현장·무엇(사진 ID)·바꾸기 전 값(보임)·누가·까닭', hs.length === 1 && hs[0][1] === code && hs[0][2].includes(a1) && /보임/.test(hs[0][3]) && hs[0][4] === '정진혁' && /숨김/.test(hs[0][5]), hs);
  ok('1-5 기록 탭에도 "사진 숨김" · 누가', rows('기록').some(x => x[1] === '사진 숨김' && x[3] === '정진혁' && x[4].includes(a1)));

  // --- 고객 화면 ---
  const cs = cust(), cj = JSON.stringify(cs);
  ok('1-6 고객 응답(site): 숨긴 사진 ID 가 어디에도 없음 · hiddenPhotos·hiddenInfo·숨긴 사람 이름 없음', cs.ok && !cj.includes(a1) && !/hiddenPhotos|hiddenInfo|정진혁/.test(cj) && cs.posts.find(p => p.id === post.id).photos.length === 2, cj);
  const cp1 = P({ a: 'photo', s: code, pin: '4821', ids: [a1, a2] });
  ok('1-7 고객 사진 요청(photo): 숨긴 사진은 안 주고 안 숨긴 사진만', cp1.ok && !cp1.photos[a1] && !!cp1.photos[a2], cp1);
  const bad = [
    ['pw 없음(고객 확인 번호만)', { a: 'hidePhoto', s: code, pin: '4821', id: a2 }],
    ['가짜 출입증', { a: 'hidePhoto', s: code, pw: 'T:' + 'a'.repeat(64), id: a2 }],
    ['틀린 비밀번호', { a: 'hidePhoto', s: code, pw: 'wrong', id: a2 }],
    ['되살리기도 고객은 안 됨', { a: 'hidePhoto', s: code, pin: '4821', id: a1, hidden: false }],
    ['고객이 글 고치기', { a: 'editPost', s: code, pin: '4821', id: post.id, text: '바꿈', date: '2026-01-01' }],
    ['고객이 공정 사진 글 올리기', { a: 'adminPost', s: code, pin: '4821', stage: '목공', photos: [a2], from: 'stage' }]
  ].map(([n, q]) => [n, P(q)]);
  ok('1-8 고객 경로(pw 없음·가짜 출입증·틀린 비밀번호)로 지우기·되살리기·고치기 모두 거절', bad.every(x => x[1].ok === false), bad);
  ok('1-9 거절 뒤 그대로: a2 안 숨겨짐 · a1 여전히 숨김 · 글 내용 그대로', prow(a2)[5] === '' && prow(a1)[5] === 'Y' && rows('글').find(x => x[0] === post.id)[7] === '목공 진행');
  ok('1-10 pw 없는 지우기 요청은 비밀번호 틀린 횟수를 올리지 않음', P({ a: 'hidePhoto', s: code, id: a2 }).error === '직원만 할 수 있어요' && (() => { const b = Number(S.sv.st.cache.pwfail ? S.sv.st.cache.pwfail.v : 0); P({ a: 'hidePhoto', s: code, id: a2 }); return Number(S.sv.st.cache.pwfail ? S.sv.st.cache.pwfail.v : 0) === b; })());

  // --- 직원 화면: 되살리기 ---
  const as = P({ a: 'adminSite', s: code, pw: bom }), ap = as.posts.find(p => p.id === post.id);
  ok('1-11 다른 직원(이봄이) 화면: 지운 사진 목록·지운 사람·때가 옴, 보이는 사진에서는 빠짐', as.ok && as.v === 11 && ap.hiddenPhotos.join() === a1 && ap.hiddenInfo[a1].by === '정진혁' && !!ap.hiddenInfo[a1].at && !ap.photos.includes(a1), ap);
  ok('1-12 직원은 직원이 지운 사진을 받아 볼 수 있음(되살리기 창)', !!P({ a: 'photo', s: code, pw: bom, ids: [a1] }).photos[a1]);
  const same = P({ a: 'hidePhoto', s: code, pw: bom, id: a1 });
  ok('1-13 이미 지운 사진을 또 지우기 → 바뀐 것 없음(same), 기록 안 늘어남·지운 사람 그대로', same.ok && same.same === true && prow(a1)[8] === '정진혁' && rows('옛 값').length === histN0 + 1, same);
  const back = P({ a: 'hidePhoto', s: code, pw: bom, id: a1, hidden: false });
  ok('1-14 직원(이봄이)이 되살리기 → 허용, 고객 화면에 다시 3장', back.ok && back.hidden === false && prow(a1)[5] === '' && cust().posts.find(p => p.id === post.id).photos.length === 3, back);
  const h2 = rows('옛 값').slice(histN0);
  ok('1-15 되살린 기록: 옛 값(숨김 · 앞서 정진혁)·누가(이봄이) · 사진 탭 칸도 이봄이', h2.length === 2 && /숨김/.test(h2[1][3]) && /정진혁/.test(h2[1][3]) && h2[1][4] === '이봄이' && prow(a1)[8] === '이봄이' && rows('기록').some(x => x[1] === '사진 되살림' && x[3] === '이봄이'), h2);

  // --- 대표가 지운 사진 ---
  ok('1-16 대표(관리 비밀번호)가 지우기 → 허용, 숨긴 사람 = 관리', P({ a: 'hidePhoto', s: code, pw: own, id: a2 }).ok && prow(a2)[5] === 'Y' && prow(a2)[8] === '관리');
  const as2 = P({ a: 'adminSite', s: code, pw: jjh }).posts.find(p => p.id === post.id);
  ok('1-17 대표가 지운 사진: 직원 화면 목록에 없음 · 직원은 사진도 못 받음 · 직원 되살리기 거절', as2.hiddenPhotos.length === 0 && !JSON.stringify(as2).includes(a2) && !P({ a: 'photo', s: code, pw: jjh, ids: [a2] }).photos[a2] && /대표만/.test(P({ a: 'hidePhoto', s: code, pw: jjh, id: a2, hidden: false }).error) && prow(a2)[5] === 'Y', as2);
  const ao = P({ a: 'adminSite', s: code, pw: own }).posts.find(p => p.id === post.id);
  ok('1-18 대표 화면: 대표가 지운 사진 목록(지운 사람 대표) · 대표 되살리기 허용', ao.hiddenPhotos.join() === a2 && ao.hiddenInfo[a2].by === '대표' && P({ a: 'hidePhoto', s: code, pw: own, id: a2, hidden: false }).ok && prow(a2)[5] === '');
  S.sv.st.sheets['사진'].rows.find(x => x && x[0] === a3)[5] = 'Y';   // v11 전에 대표가 지운 사진(숨긴 사람 칸 빔) 흉내
  const as3 = P({ a: 'adminSite', s: code, pw: jjh }).posts.find(p => p.id === post.id);
  ok('1-19 v11 전에 지운 사진(숨긴 사람 빈 칸): 직원 목록에 없음·직원 되살리기 거절·고객에게 안 감 · 대표는 되살림', as3.hiddenPhotos.length === 0 && !as3.photos.includes(a3) && P({ a: 'hidePhoto', s: code, pw: jjh, id: a3, hidden: false }).ok === false && !JSON.stringify(cust()).includes(a3)
    && P({ a: 'adminSite', s: code, pw: own }).posts.find(p => p.id === post.id).hiddenPhotos.join() === a3 && P({ a: 'hidePhoto', s: code, pw: own, id: a3, hidden: false }).ok);
  ok('1-20 다른 현장 사진 ID · 없는 ID 는 "찾을 수 없어요" (현장 코드로 묶임)', /찾을 수/.test(P({ a: 'hidePhoto', s: code, pw: jjh, id: o1 }).error) && /찾을 수/.test(P({ a: 'hidePhoto', s: code, pw: jjh, id: 'nope' }).error) && prow(o1)[5] === '');
  ok('1-21 고객이 올린 사진도 직원이 지울 수 있고, 고객 응답에서 빠짐', P({ a: 'hidePhoto', s: code, pw: jjh, id: c1 }).ok && !JSON.stringify(cust()).includes(c1) && P({ a: 'hidePhoto', s: code, pw: jjh, id: c1, hidden: false }).ok);

  // --- A. 고치기 ---
  const hN = rows('옛 값').length, grow = () => rows('글').find(x => x[0] === post.id);
  const e1 = P({ a: 'editPost', s: code, pw: bom, id: post.id, text: '목공 마무리', date: '2026-12-06', stage: '철거', kind: '시공 후' });
  ok('1-22 직원 글·사진 고치기(내용·날짜·공정·사진 구분) → 허용, 시트 값 바뀜', e1.ok && grow()[7] === '목공 마무리' && grow()[2] === '2026-12-06' && grow()[5] === '철거' && grow()[6] === '시공 후', grow());
  const eh = rows('옛 값').slice(hN);
  ok('1-23 고치기 전 값 4줄이 옛 값 탭에 (목공 진행 · 2026-12-05 · 목공 · 시공 중) · 누가 이봄이', eh.length === 4 && ['목공 진행', '2026-12-05', '목공', '시공 중'].every(v => eh.some(x => x[3] === v && x[4] === '이봄이' && x[2].includes(post.id))), eh);
  ok('1-24 같은 값으로 다시 고치기 → 옛 값 줄 안 늘어남', P({ a: 'editPost', s: code, pw: bom, id: post.id, text: '목공 마무리', stage: '철거' }).ok && rows('옛 값').length === hN + 4);
  ok('1-25 틀린 날짜는 거절, 날짜 그대로', P({ a: 'editPost', s: code, pw: bom, id: post.id, date: '12월 6일' }).ok === false && grow()[2] === '2026-12-06');
  const a4 = up(S, code, bom);
  const e2 = P({ a: 'editPost', s: code, pw: bom, id: post.id, addPhotos: [a4, a1, o1, 'nope'] });
  const ph = JSON.parse(grow()[9]);
  ok('1-26 사진 더 넣기: 그 현장 사진만 더해짐(이미 있는 것·다른 현장·없는 ID 는 건너뜀), 있던 사진 그대로 · 옛 목록은 옛 값 탭에', e2.ok && e2.added === 1 && ph.join() === [a1, a2, a3, a4].join() && rows('옛 값').some(x => x[2].includes('사진ID') && x[3] === JSON.stringify([a1, a2, a3])), ph);
  const cpost = cust().posts.find(p => p.id === post.id);
  ok('1-27 고객 화면에 고친 값·더한 사진이 보임 (작성자는 홈퍼니싱)', cpost.text === '목공 마무리' && cpost.kind === '시공 후' && cpost.stage === '철거' && cpost.date === '2026-12-06' && cpost.photos.length === 4 && cpost.author === '홈퍼니싱', cpost);

  // --- B. 공정 완료 옆 사진 첨부 ---
  const long = '주방 가구·싱크대 상판 설치와 수전 연결 마감 점검', b1 = up(S, code, jjh), b2 = up(S, code, jjh), mN = rows('공정·결제 기록').length;
  P({ a: 'stageDone', s: code, pw: jjh, n: '목공', i: 1, date: '2026-12-10' });
  const sp = P({ a: 'adminPost', s: code, pw: jjh, date: '2026-12-10', stage: long, kind: '시공 후', author: '시험 담당', text: long + ' 완료 사진', photos: [b1, b2], from: 'stage' });
  const srow = rows('글').find(x => x[0] === sp.id), mk = rows('공정·결제 기록').slice(mN);
  ok('1-28 공정 사진 첨부(adminPost from:stage): 글의 공정 칸에 긴 공정 이름(27자) 그대로', sp.ok && srow[5] === long && srow[6] === '시공 후' && JSON.parse(srow[9]).length === 2, srow);
  ok('1-29 공정·결제 기록 탭: "사진 첨부 2장" · 공정 이름 · 날짜 · 누가(정진혁)', mk.some(x => x[2] === '공정' && x[3] === long && x[4] === '사진 첨부 2장' && x[5] === '2026-12-10' && x[6] === '정진혁'), mk);
  const cg = cust().posts.find(p => p.id === sp.id);
  ok('1-30 고객 응답에 그 글이 회사 글·시공 후·사진 2장으로 옴 → 화면 "사진 모아 보기" 시공 후 탭 조건과 같음', !!cg && cg.by === 'a' && cg.kind === '시공 후' && cg.photos.join() === [b1, b2].join() && !cg.hidden, cg);
  ok('1-31 from 없이 올린 보통 글은 공정·결제 기록에 사진 줄을 만들지 않음', (() => { const n = rows('공정·결제 기록').length; P({ a: 'adminPost', s: code, pw: jjh, stage: '목공', text: '보통 글', photos: [b1] }); return rows('공정·결제 기록').length === n; })());
  ok('1-32 공정 완료·되돌리기·진행률은 v9 그대로 (완료 2/3)', (() => { const r = P({ a: 'prog', s: code, pin: '4821' }); return r.ok && r.progress.done === 2 && r.progress.total === 3; })());

  // --- 소스 ---
  const scopes = JSON.parse(fs.readFileSync(path.join(ROOT, 'intranet/field-script/appsscript.json'), 'utf8')).oauthScopes.map(x => x.split('/').pop()).sort().join();
  ok('1-33 새 권한 없음: appsscript.json OAuth 범위 4개 그대로', scopes === 'drive,script.external_request,script.send_mail,spreadsheets', scopes);
  ok('1-34 소스: 지우는 동작 없음(setTrashed·deleteRow·removeFile·clearContent·deleteSheet) · doGet v:11', !/setTrashed|deleteRows?\(|removeFile|clearContents?\(|deleteSheet|\.clear\(/.test(SRC) && /v: 11 \}/.test(SRC) && JSON.parse(S.sv.ctx.doGet({ parameter: {} }).text).v === 11);
  ok('1-35 시험 뒤 사진 탭: 줄 수 = 올린 수 그대로(지워진 줄 없음)', rows('사진').length === 8 && rows('사진').every(x => x[0] && x[4]), rows('사진').length);
  // --- 검토 반려 고침 (2026-12-30): 고치기는 잠금 안에서 읽고 씀 · 날짜가 틀리면 아무것도 안 씀 ---
  { const C = S.sv.ctx, st = S.sv.st, seen = [], r0 = C.rows_, k0 = C.keepOld_, c0 = C.setCell_;
    const nb = up(S, code, bom);
    C.rows_ = k => { if (k === 'posts') seen.push('읽기' + st.locks); return r0(k); };
    C.keepOld_ = (...a) => { seen.push('옛값' + st.locks); return k0(...a); };
    C.setCell_ = (...a) => { if (a[0] === 'posts') seen.push('쓰기' + st.locks); return c0(...a); };
    const e1 = P({ a: 'editPost', s: code, pw: bom, id: post.id, text: '잠금 시험', addPhotos: [nb] });
    ok('1-L1 글 고치기: 읽기·옛 값·쓰기가 모두 잠금 1 안에서, 끝나면 풀림', e1.ok && e1.added === 1 && ['읽기1', '옛값1', '쓰기1'].every(x => seen.includes(x)) && seen.every(x => /1$/.test(x)) && st.locks === 0, seen);
    const snap = JSON.stringify([rows('글'), rows('옛 값')]);
    const e2 = P({ a: 'editPost', s: code, pw: bom, id: post.id, text: '들어가면 안 됨', kind: '시공 후', date: '12월 5일' });
    ok('1-L2 날짜가 틀리면 거절하고 글·옛 값 그대로 (반쯤 저장 없음)', !e2.ok && /날짜/.test(e2.error) && JSON.stringify([rows('글'), rows('옛 값')]) === snap && st.locks === 0, e2);
    const e3 = P({ a: 'editPost', s: code, pw: bom, id: '없는글', text: 'x' });
    ok('1-L3 오류가 나도 잠금이 풀림', !e3.ok && st.locks === 0, e3);
    C.rows_ = r0; C.keepOld_ = k0; C.setCell_ = c0; }
  ok('1-L4 화면: 지운 사람 이름은 글자로만 (esc)', FIELD.includes('"지운 사람 " + esc(k)') && !FIELD.includes('"지운 사람 " + k'));
}

async function part2(chromium) {
  console.log('--- 2부 화면 v11 + 서버 v11 (390px) ---');
  const S = boot(), { P, rows } = S, code = seed(S, '시험 현장 다');
  const jjh = S.staff('정진혁'), bom = S.staff('이봄이');
  const a1 = up(S, code, jjh), a2 = up(S, code, jjh);
  const post = P({ a: 'adminPost', s: code, pw: jjh, date: '2026-12-05', stage: '목공', kind: '시공 중', author: '시험 담당', text: '목공 진행', photos: [a1, a2] });
  const b = await chromium.launch(); const dialogs = [], errs = [];
  const open = async (who, q) => {
    const cx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    if (who === 'owner') await cx.addInitScript(pw => { try { localStorage.setItem('field_pw', pw); } catch (e) {} }, OWNER_PW);
    else if (who) await cx.addInitScript(t => { try { sessionStorage.setItem('field_tk', t); } catch (e) {} }, who.slice(2));
    const p = await cx.newPage();
    p.on('dialog', d => { dialogs.push(d.message()); d.dismiss(); }); p.on('pageerror', e => errs.push(String(e)));
    await p.route('https://f.test/**', r => {
      const u = r.request().url();
      if (/config\.js/.test(u)) return r.fulfill({ contentType: 'application/javascript', body: 'window.FIELD_API="https://script.google.com/macros/s/AKfycbTESTTESTTESTTESTTESTTEST/exec";' });
      if (/index\.html/.test(u)) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: FIELD });
      return r.fulfill({ status: 404, body: '' });
    });
    await p.route('https://script.google.com/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(S.sv.post(r.request().postData() || '{}')) }));
    await p.route(/fonts\.|gstatic|cdn|unpkg|jsdelivr/, r => r.abort());
    await p.goto('https://f.test/field/index.html?' + (who ? 'admin&' : '') + 's=' + code + (q || ''));
    if (!who) { await p.waitForSelector('input', { timeout: 8000 }); const i = await p.$('input[inputmode="numeric"],input[type="tel"],input[type="password"],input'); await i.fill('4821'); await p.keyboard.press('Enter'); }
    await p.waitForSelector(who ? '#chkS' : '.post', { timeout: 10000 });
    return p;
  };
  const noSide = p => p.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);

  // 직원 화면
  const st = await open(jjh);
  ok('2-1 직원 화면: 공정 완료 체크 줄마다 [사진] 버튼(3개) · [완료]·[되돌리기] 그대로', await st.$$eval('#chkS [data-sph]', a => a.length) === 3 && await st.$$eval('#chkS [data-done]', a => a.length) === 2 && await st.$$eval('#chkS [data-undo]', a => a.length) === 1);
  ok('2-2 390px: 가로로 넘치지 않음 · [사진] 버튼 높이 44px 이상', await noSide(st) && await st.$eval('#chkS [data-sph]', e => e.getBoundingClientRect().height >= 44));
  ok('2-3 직원 화면 글 도구에 "사진 지우기"·"글·사진 고치기" 있음', await st.$$eval('[data-phdel]', a => a.length) === 1 && /글·사진 고치기/.test(await st.$eval('[data-edit]', e => e.textContent)));
  // 46: 공정 줄 [사진] → 올리기
  await st.click('#chkS [data-sph="0"]');
  await st.waitForSelector('#spGo');
  ok('2-4 [사진] 창: 공정 이름·날짜(완료 날짜)·사진 구분·사진 고르기', /철거 사진 첨부/.test(await st.$eval('.modal h2', e => e.textContent)) && await st.$eval('#spD', e => e.value) === '2026-12-03' && await st.$$eval('#spK option', a => a.map(o => o.textContent).join()) === '시공 중,시공 전,시공 후');
  await st.click('#spGo');
  ok('2-5 사진 없이 올리기 → 안내만(요청 안 감)', /사진을 골라/.test(await st.$eval('#spSt', e => e.textContent)));
  await st.setInputFiles('#spP input[type=file]', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG1 }, { name: 'b.png', mimeType: 'image/png', buffer: PNG1 }]);
  await st.waitForFunction(() => document.querySelectorAll('#spP .thumbs img').length === 2);
  await st.selectOption('#spK', '시공 후');
  const nPost = rows('글').length;
  await st.click('#spGo');
  await st.waitForFunction(() => !document.querySelector('.modal') && document.querySelector('#gal .chip.on') && /시공 후 2/.test(document.querySelector('#gal .chip.on').textContent), null, { timeout: 15000 });
  const newRow = rows('글')[nPost], newIds = JSON.parse(newRow[9]);
  ok('2-6 올리면 서버 글 한 줄: 공정 철거 · 시공 후 · 사진 2장 · 기본 메모 "철거 완료 사진"', rows('글').length === nPost + 1 && newRow[5] === '철거' && newRow[6] === '시공 후' && newIds.length === 2 && newRow[7] === '철거 완료 사진' && newRow[2] === '2026-12-03', newRow);
  ok('2-7 "사진 모아 보기" 시공 후 탭에 방금 올린 2장이 바로 나옴', (await st.$$eval('#gal .gal [data-pid]', a => a.map(e => e.dataset.pid))).join() === newIds.join());
  ok('2-8 공정 줄에 "사진 2장" 표시 · 공정·결제 기록에 누가(정진혁)', /사진 2장/.test(await st.$eval('#chkS .chk .dt', e => e.textContent)) && rows('공정·결제 기록').some(x => x[4] === '사진 첨부 2장' && x[6] === '정진혁'));
  ok('2-9 화면용 사진과 함께 원본도 올라감(uploadOrig — 사진 탭 원본ID 칸)', newIds.every(id => !!rows('사진').find(x => x[0] === id)[6]));
  // 45: 직원이 지우기
  await st.click('[data-phdel="' + post.id + '"]');
  await st.waitForSelector('#pdG [data-pick]');
  ok('2-10 사진 지우기 창(직원): "(대표)" 글자 없음 · 누가·언제 기록된다는 안내', !/대표\)/.test(await st.$eval('.modal h2', e => e.textContent)) && /누가·언제/.test(await st.$eval('.modal .meta', e => e.textContent)));
  await st.click('#pdG [data-pick="' + a1 + '"]'); await st.click('#pdGo');
  await st.waitForFunction(id => !document.querySelector('.modal') && !document.querySelector('.post [data-pid="' + id + '"]') && document.querySelector('[data-phback]'), a1, { timeout: 15000 });
  ok('2-11 지운 뒤: 서버 숨김 Y·숨긴 사람 정진혁 · 직원 화면 글에서 빠짐 · "지운 사진 1장 되살리기" 버튼', rows('사진').find(x => x[0] === a1)[5] === 'Y' && rows('사진').find(x => x[0] === a1)[8] === '정진혁' && /지운 사진 1장 되살리기/.test(await st.$eval('[data-phback]', e => e.textContent)));
  // 고객 화면
  const cu = await open('');
  const cuHtml = await cu.content();
  ok('2-12 고객 화면: 숨긴 사진이 화면 어디에도 없음(사진 모아 보기·날짜별 기록) · 안 숨긴 사진은 보임', !cuHtml.includes(a1) && cuHtml.includes(a2) && (await cu.$$eval('#gal [data-pid]', a => a.length)) >= 1);
  ok('2-13 고객 화면: 지우기·되살리기·고치기·공정 [사진]·[완료] 버튼이 하나도 없음', await cu.$$eval('[data-phdel],[data-phback],[data-edit],[data-sph],[data-done],[data-undo],[data-hide]', a => a.length) === 0);
  await cu.waitForFunction(id => { const b = document.querySelector('.post [data-pid="' + id + '"]'); return b && b.firstChild; }, a2, { timeout: 10000 });
  await cu.click('.post [data-pid="' + a2 + '"]');
  await cu.waitForSelector('.lb');
  ok('2-14 고객 화면 크게 보기: [지우기] 없음', await cu.$$eval('.lb .d', a => a.length) === 0);
  ok('2-15 고객 화면 안에서 요청을 직접 꾸며 보내도(hidePhoto·editPost) 거절', await cu.evaluate(async ([id, pid]) => { const t = async (a, d) => { try { await call(a, d); return 'ok'; } catch (e) { return 'no'; } }; return (await t('hidePhoto', { s: CODE, id })) + (await t('hidePhoto', { s: CODE, id, hidden: false })) + (await t('editPost', { s: CODE, id: pid, text: 'x' })); }, [a2, post.id]) === 'nonono' && rows('사진').find(x => x[0] === a2)[5] === '');
  ok('2-16 고객 화면 390px 가로로 넘치지 않음', await noSide(cu));
  // 다른 직원이 되살리기
  const s2 = await open(bom);
  await s2.click('[data-phback="' + post.id + '"]');
  await s2.waitForSelector('#pbGo');
  ok('2-17 되살리기 창(이봄이): "지운 사람 정진혁 · 때" 가 보임', /지운 사람 정진혁 · \d\d\.\d\d \d\d:\d\d \(1장\)/.test(await s2.$eval('.modal .hinfo', e => e.textContent)), await s2.$eval('.modal .hinfo', e => e.textContent));
  await s2.click('#pbGo');
  await s2.waitForFunction(id => !document.querySelector('.modal') && document.querySelector('.post [data-pid="' + id + '"]'), a1, { timeout: 15000 });
  ok('2-18 되살린 뒤: 서버 숨김 빈 칸·숨긴 사람 이봄이 · 화면에 다시 보임', rows('사진').find(x => x[0] === a1)[5] === '' && rows('사진').find(x => x[0] === a1)[8] === '이봄이');
  // 크게 보기에서 한 장 지우기 (화면 안 확인 창)
  await s2.waitForFunction(id => { const b = document.querySelector('.post [data-pid="' + id + '"]'); return b && b.firstChild; }, a2, { timeout: 10000 });
  await s2.click('.post [data-pid="' + a2 + '"]'); await s2.waitForSelector('.lb .d'); await s2.click('.lb .d');
  await s2.waitForSelector('#p1Go');
  ok('2-19 직원 크게 보기 [지우기] → 화면 안 확인 창(브라우저 confirm 아님)', dialogs.length === 0 && /이 사진을 지울까요/.test(await s2.$eval('.modal h2', e => e.textContent)));
  await s2.click('.modal [data-close]');
  ok('2-20 취소하면 안 지워짐', rows('사진').find(x => x[0] === a2)[5] === '' && !(await s2.$('.modal')));
  // 글·사진 고치기
  await s2.click('[data-edit="' + post.id + '"]');
  await s2.waitForSelector('#eGo');
  await s2.fill('#eD', '2026-12-07'); await s2.selectOption('#eS', '철거'); await s2.selectOption('#eK', '시공 전'); await s2.fill('#eT', '목공 마무리');
  await s2.setInputFiles('#eP input[type=file]', [{ name: 'c.png', mimeType: 'image/png', buffer: PNG1 }]);
  await s2.waitForFunction(() => document.querySelectorAll('#eP .thumbs img').length === 1);
  await s2.click('#eGo');
  await s2.waitForFunction(() => !document.querySelector('.modal'), null, { timeout: 15000 });
  await s2.waitForFunction(id => { const a = document.querySelector('#p-' + id); return a && /목공 마무리/.test(a.textContent); }, post.id, { timeout: 15000 });
  const g = rows('글').find(x => x[0] === post.id);
  ok('2-21 글·사진 고치기(이봄이): 날짜·공정·사진 구분·내용·사진 1장 더 — 서버 값 바뀜, 있던 사진 그대로', g[2] === '2026-12-07' && g[5] === '철거' && g[6] === '시공 전' && g[7] === '목공 마무리' && JSON.parse(g[9]).length === 3 && JSON.parse(g[9]).slice(0, 2).join() === [a1, a2].join(), g);
  ok('2-22 고치기 전 값이 옛 값 탭에 (누가 이봄이)', ['2026-12-05', '목공', '시공 중', '목공 진행'].every(v => rows('옛 값').some(x => x[3] === v && x[4] === '이봄이')));
  // 대표 화면
  P({ a: 'hidePhoto', s: code, pw: OWNER_PW, id: a2 });
  const s3 = await open(jjh), ow = await open('owner');
  ok('2-23 대표가 지운 사진: 직원 화면에는 되살리기 버튼 없음 · 대표 화면에는 "지운 사진 1장 되살리기"', await s3.$$eval('[data-phback="' + post.id + '"]', a => a.length) === 0 && /1장/.test(await ow.$eval('[data-phback="' + post.id + '"]', e => e.textContent)));
  ok('2-24 대표 화면에도 공정 [사진]·사진 지우기 있음 · 390px 안 넘침', await ow.$$eval('#chkS [data-sph]', a => a.length) === 3 && await ow.$$eval('[data-phdel]', a => a.length) >= 1 && await noSide(ow));
  ok('2-25 새 흐름에서 브라우저 알림·확인·입력 창 0번 · 화면 오류 0건', dialogs.length === 0 && errs.length === 0, { dialogs, errs });
  if (process.env.SHOT) { await st.reload(); await st.waitForSelector('#chkS'); await (await st.$('#chkS')).screenshot({ path: path.join(process.env.SHOT, 'chk390.png') }); await st.click('#chkS [data-sph="1"]'); await st.waitForSelector('#spGo'); await st.screenshot({ path: path.join(process.env.SHOT, 'sph390.png') }); }
  await b.close();
}

async function part3(chromium) {
  console.log('--- 3부 화면 v11 + 옛 서버 v9 ---');
  let old = '';
  try { old = cp.execFileSync('git', ['-C', ROOT, 'show', 'b376817:intranet/field-script/Code.gs'], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {}
  if (!/v: 9 \}/.test(old)) { console.log('건너뜀: git 에 Code.gs v9(b376817)가 없어요'); return; }
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fph-')), 'Code.v9.gs'); fs.writeFileSync(tmp, old);
  const S = boot(tmp), { P, rows } = S, code = seed(S, '시험 현장 라'), jjh = S.staff('정진혁');
  const a1 = up(S, code, jjh), post = P({ a: 'adminPost', s: code, pw: jjh, stage: '목공', kind: '시공 중', text: '목공 진행', photos: [a1] });
  const b = await chromium.launch(), cx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await cx.addInitScript(t => { try { sessionStorage.setItem('field_tk', t); } catch (e) {} }, jjh.slice(2));
  const p = await cx.newPage();
  await p.route('https://f.test/**', r => /config\.js/.test(r.request().url()) ? r.fulfill({ contentType: 'application/javascript', body: 'window.FIELD_API="https://script.google.com/macros/s/AKfycbTESTTESTTESTTESTTESTTEST/exec";' }) : r.fulfill({ contentType: 'text/html; charset=utf-8', body: FIELD }));
  await p.route('https://script.google.com/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(S.sv.post(r.request().postData() || '{}')) }));
  await p.route(/fonts\.|gstatic|cdn|unpkg|jsdelivr/, r => r.abort());
  await p.goto('https://f.test/field/index.html?admin&s=' + code);
  await p.waitForSelector('#chkS');
  ok('3-1 옛 서버(v9)에 붙은 직원 화면: 사진 지우기 버튼 안 보임(예전과 같음) · "내용 고치기" 그대로', await p.$$eval('[data-phdel],[data-phback]', a => a.length) === 0 && /^내용 고치기$/.test(await p.$eval('[data-edit]', e => e.textContent)));
  await p.click('#chkS [data-sph="1"]'); await p.waitForSelector('#spGo');
  await p.setInputFiles('#spP input[type=file]', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG1 }]);
  await p.waitForFunction(() => document.querySelectorAll('#spP .thumbs img').length === 1);
  const n = rows('글').length; await p.click('#spGo');
  await p.waitForFunction(() => !document.querySelector('.modal'), null, { timeout: 15000 });
  ok('3-2 옛 서버(v9)에서도 공정 [사진] 은 됨 (글 한 줄 · 공정 목공 · 사진 1장)', rows('글').length === n + 1 && rows('글')[n][5] === '목공' && JSON.parse(rows('글')[n][9]).length === 1);
  ok('3-3 옛 서버(v9): 직원 지우기 요청은 서버가 거절(대표만) — 화면이 먼저 서버를 올려야 한다는 근거', /대표만/.test(P({ a: 'hidePhoto', s: code, pw: jjh, id: a1 }).error));
  await b.close();
}

(async () => {
  part1();
  let chromium = null; try { chromium = require('playwright').chromium; } catch (e) { console.log('건너뜀: playwright 없음 (2·3부)'); }
  if (chromium) { try { await part2(chromium); } catch (e) { ok('2부 실행 중 오류', false, String(e && e.stack || e)); } try { await part3(chromium); } catch (e) { ok('3부 실행 중 오류', false, String(e && e.stack || e)); } }
  const f = R.filter(x => !x).length;
  console.log('\n결과: 통과 ' + (R.length - f) + ' / 실패 ' + f);
  process.exit(f ? 1 : 0);
})();
