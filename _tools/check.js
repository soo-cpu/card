#!/usr/bin/env node
// 공개 전 점검 (2026-12-20 v0). 실행: 저장소 맨 위에서 `node _tools/check.js`
// 이 저장소는 main 에 합치면 바로 공개된다. 글로 적은 규칙은 잊힐 수 있어서, 기계가 매번 같은 것을 확인한다.
//   1. 내부 정보: 드라이브 폴더 주소·API 키·주민번호 모양이 파일에 들어갔는지
//   2. 끊어진 연결: HTML 안의 내부 주소(href·src)가 실제 파일로 이어지는지
//   3. 사이트맵: sitemap.xml 주소가 실제 파일로 이어지는지, CNAME 도메인과 같은지
// 문제가 있으면 "실패 …" 줄을 내고 종료 코드 1. 없으면 "점검 통과" 와 종료 코드 0.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const files = cp.execSync('git ls-files -co --exclude-standard -z', { cwd: ROOT, encoding: 'utf8' })
  .split('\0').filter(f => f && fs.existsSync(path.join(ROOT, f)));
const fails = [];
const fail = (kind, file, msg) => fails.push(`실패 [${kind}] ${file}: ${msg}`);
const isText = f => /\.(html?|js|json|md|txt|xml|css|py|vcf|svg|ya?ml)$/i.test(f) || !/\./.test(path.basename(f));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

// 1. 내부 정보 ─ 값은 화면에 다시 찍지 않는다(기록에 남지 않게 줄 번호만).
const SECRETS = [
  ['드라이브 폴더 주소', /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/[A-Za-z0-9_-]{15,}/g],
  ['API 키(Anthropic)', /sk-ant-[A-Za-z0-9_-]{20,}/g],
  ['API 키(Google)', /AIza[0-9A-Za-z_-]{35}/g],
  ['GitHub 토큰', /(?:ghp|gho|ghs|ghu)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/g],
  ['AWS 키', /AKIA[0-9A-Z]{16}/g],
  ['Slack 토큰', /xox[abpr]-[A-Za-z0-9-]{20,}/g],
  ['개인 키', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['주민등록번호 모양', /(?<!\d)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])-[1-4]\d{6}(?!\d)/g],
];
for (const f of files) {
  if (!isText(f) || f === '_tools/check.js') continue;
  const s = read(f);
  for (const [name, re] of SECRETS) {
    re.lastIndex = 0;
    let m; while ((m = re.exec(s))) fail('내부 정보', f, `${lineOf(s, m.index)}번째 줄에 ${name}`);
  }
}

// 2. 끊어진 연결
const exists = p => {
  const abs = path.join(ROOT, p);
  if (!abs.startsWith(ROOT)) return true; // 저장소 밖(../)은 판단하지 않음
  if (!fs.existsSync(abs)) return false;
  return fs.statSync(abs).isDirectory() ? fs.existsSync(path.join(abs, 'index.html')) : true;
};
for (const f of files.filter(f => /\.html?$/i.test(f))) {
  const s = read(f).replace(/<script\b[\s\S]*?<\/script>/gi, m => m.replace(/[^\n]/g, ' ')); // 스크립트 안의 조립 주소는 건너뜀
  const re = /\b(?:href|src|poster)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m; while ((m = re.exec(s))) {
    let u = (m[1] ?? m[2]).trim();
    if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u) || /[{}$<>]|\+\s*['"]|['"]\s*\+/.test(u)) continue;
    u = u.split('#')[0].split('?')[0];
    if (!u) continue;
    let target; try { target = decodeURIComponent(u); } catch { target = u; }
    target = target.startsWith('/') ? target.slice(1) : path.join(path.dirname(f), target);
    if (!exists(path.normalize(target))) fail('끊어진 연결', f, `${lineOf(s, m.index)}번째 줄 "${u}" → 파일 없음`);
  }
}

// 3. 사이트맵·도메인
if (fs.existsSync(path.join(ROOT, 'sitemap.xml'))) {
  const domain = fs.existsSync(path.join(ROOT, 'CNAME')) ? read('CNAME').trim() : '';
  for (const m of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    let u; try { u = new URL(m[1].trim()); } catch { fail('사이트맵', 'sitemap.xml', `주소 모양이 아님: ${m[1]}`); continue; }
    if (domain && u.host !== domain) fail('사이트맵', 'sitemap.xml', `${m[1]} 의 도메인이 CNAME(${domain})과 다름`);
    if (!exists(decodeURIComponent(u.pathname).replace(/^\//, '') || '.')) fail('사이트맵', 'sitemap.xml', `${m[1]} → 파일 없음`);
  }
}

if (fails.length) {
  console.log(fails.join('\n'));
  console.log(`\n점검 실패 ${fails.length}건 (파일 ${files.length}개 확인). 고친 뒤 다시 \`node _tools/check.js\` 를 돌린다.`);
  process.exit(1);
}
console.log(`점검 통과 (파일 ${files.length}개 · 내부 정보·끊어진 연결·사이트맵)`);
