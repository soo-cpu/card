#!/usr/bin/env node
// Claude Code 훅 (2026-12-20 v0). .claude/settings.json 에서 부른다.
//   node _tools/hook.js guard : 명령 실행 직전. main 에 올리거나 합치는 명령을 막는다(대표 승인 전 공개 방지).
//   node _tools/hook.js stop  : 일을 끝내려 할 때. 점검(_tools/check.js)이 실패면 끝내지 못하게 하고 고치게 한다.
// 종료 코드 2 = 막음(뒤의 글이 Claude 에게 전달됨). 그 밖의 오류는 일을 막지 않는다.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const mode = process.argv[2];
let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const block = msg => { process.stderr.write(msg + '\n'); process.exit(2); };

if (mode === 'guard') {
  const cmd = String((input.tool_input && input.tool_input.command) || '');
  const OK = /\bCARD_MAIN_OK=1\b/.test(cmd); // 대표가 "합쳐·올려"라고 승인한 뒤에만 붙이는 표시
  let onMain = false;
  try { onMain = cp.execSync('git rev-parse --abbrev-ref HEAD', { cwd: path.resolve(__dirname, '..'), encoding: 'utf8' }).trim() === 'main'; } catch {}
  for (const part of cmd.split(/&&|\|\||;|\n/)) {
    const p = part.trim();
    const push = /\bgit\b[^|]*\bpush\b/.test(p);
    const toMain = /(?:^|[\s:+])(?:refs\/heads\/)?main(?:\s|$)/.test(p.replace(/\bgit\b.*?\bpush\b/, ''));
    const bare = push && !/\bpush\b\s+(?:-\S+\s+)*\S+\s+\S+/.test(p); // 가지 이름 없이 push
    const mergeOnMain = onMain && /\bgit\b[^|]*\b(?:merge|cherry-pick|rebase|commit|revert|am|pull)\b/.test(p);
    if (!OK && ((push && (toMain || (bare && onMain))) || mergeOnMain))
      block('막음: main 은 합치는 순간 홈페이지에 바로 공개됩니다. 대표 승인 전에는 작업 가지에서만 일합니다.\n'
        + '대표가 이번 건을 승인했다면, 승인받은 그 명령 앞에만 CARD_MAIN_OK=1 을 붙여 다시 실행하세요. 승인이 없으면 붙이지 말고 승인 대기로 남기세요.');
  }
  process.exit(0);
}

if (mode === 'stop') {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'check.js')], { encoding: 'utf8' });
  const mark = path.join(os.tmpdir(), 'card-check-' + String(input.session_id || 'x').replace(/[^\w-]/g, '') + '.n');
  if (r.status !== 1) { try { fs.unlinkSync(mark); } catch {} process.exit(0); } // 통과(또는 점검 도구 자체 오류)면 그대로 끝냄
  let n = 0; try { n = +fs.readFileSync(mark, 'utf8') || 0; } catch {}
  try { fs.writeFileSync(mark, String(n + 1)); } catch {}
  if (n >= 3) { // 세 번 고쳐도 안 되면 무한 반복 대신 사람에게 넘김
    process.stdout.write(JSON.stringify({ systemMessage: '공개 전 점검이 세 번 고친 뒤에도 실패입니다. 결과를 대표에게 그대로 알리세요.' }));
    process.exit(0);
  }
  block('공개 전 점검 실패 — 아직 끝내지 마세요. 아래를 고치고 `node _tools/check.js` 로 통과를 확인한 뒤 끝내세요.\n'
    + '고칠 수 없는 것(대표 결정이 필요한 것)이면 고치지 말고 그 이유를 답에 적으세요.\n\n' + (r.stdout || '').trim());
}
process.exit(0);
