// 수동 로그 1줄 추가: npm run log -- <slug> <type> "<title>" ["<detail>"]
// 예) npm run log -- proofbook milestone "M1 배포 완료"
import { appendFile, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { LOG_TYPES, type LogType } from '../src/lib/commits.ts';

const [slug, type, title, detail] = process.argv.slice(2);
const usage = `사용법: npm run log -- <slug> <type> "<title>" ["<detail>"]\n  type: ${LOG_TYPES.join(' | ')}`;

if (!slug || !type || !title) {
  console.error(usage);
  process.exit(1);
}
if (!existsSync(join('src', 'content', 'projects', `${slug}.md`))) {
  console.error(`프로젝트 '${slug}'가 없습니다. src/content/projects/${slug}.md 를 먼저 만드세요.`);
  process.exit(1);
}
if (!(LOG_TYPES as readonly string[]).includes(type)) {
  console.error(`type '${type}'은 쓸 수 없습니다.\n${usage}`);
  process.exit(1);
}
if ([...title].length > 60) {
  console.error(`title이 ${[...title].length}자입니다. 60자 이내로 줄이세요 (스키마 제한).`);
  process.exit(1);
}

// sv-SE 로케일은 날짜를 2026-12-20 형태로 찍어 준다. 한국 시간 기준 오늘.
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
const file = join('src', 'content', 'logs', `${slug}.yaml`);
await mkdir(join('src', 'content', 'logs'), { recursive: true });

// 기존 주석·순서를 건드리지 않으려고 YAML을 다시 쓰지 않고 끝에 덧붙인다. JSON 문자열은 유효한 YAML 큰따옴표 문자열이다.
let block = `- date: ${today}\n  type: ${type as LogType}\n  title: ${JSON.stringify(title)}\n`;
if (detail) block += `  detail: ${JSON.stringify(detail)}\n`;
const prev = existsSync(file) ? await readFile(file, 'utf-8') : '';
await appendFile(file, (prev && !prev.endsWith('\n') ? '\n' : '') + block);
console.log(`추가: ${file}\n${block}`);
