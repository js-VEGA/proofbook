// 커밋 → 로그 유형 분류. docs/plan.md 7장 표 그대로.
// 이 파일은 Astro 페이지(src/lib/logs.ts)와 Node 스크립트(scripts/sync-github.ts) 둘 다 쓴다.
// 그래서 Astro 전용 import를 넣지 않고, 같은 폴더 import에도 확장자(.ts)를 붙인다 (Node가 TS를 직접 실행할 때 필요).

// as const : 배열 값을 글자 그대로의 튜플 타입으로 고정한다. (typeof X)[number] 는 "배열 원소들의 합집합 타입"
export const LOG_TYPES = ['feat', 'fix', 'refactor', 'perf', 'exp', 'docs', 'chore', 'milestone'] as const;
export type LogType = (typeof LOG_TYPES)[number];

export const LOG_LABEL: Record<LogType, string> = {
  feat: '기능 추가',
  fix: '버그 수정',
  refactor: '구조 개선',
  perf: '성능 개선',
  exp: '실험',
  docs: '문서',
  chore: '설정/환경',
  milestone: '마일스톤',
};

// 접두어 → 유형. build/ci/test/style은 chore로 합친다.
const PREFIX_TYPE: Record<string, LogType> = {
  feat: 'feat',
  fix: 'fix',
  refactor: 'refactor',
  perf: 'perf',
  exp: 'exp',
  docs: 'docs',
  chore: 'chore',
  build: 'chore',
  ci: 'chore',
  test: 'chore',
  style: 'chore',
};
const PREFIX = /^([a-z]+)(\([^)]*\))?!?:\s*/i; // feat: , fix(scope): , feat!: 모두 잡는다

// [...s] : 문자열을 글자(코드포인트) 단위로 펼친다. s.length는 이모지를 2로 세므로 자를 때는 이 방식을 쓴다.
export function truncate(s: string, max = 60): string {
  const chars = [...s];
  return chars.length > max ? chars.slice(0, max - 1).join('') + '…' : s;
}

// 메시지 첫 줄 → { 유형, 화면에 보일 제목(접두어 뺀 것, 최대 60자) }
export function classify(firstLine: string): { type: LogType; title: string } {
  const line = firstLine.trim();
  const m = line.match(PREFIX);
  const type = m ? PREFIX_TYPE[m[1].toLowerCase()] : undefined;
  if (m && type) return { type, title: truncate(line.slice(m[0].length)) };
  return { type: 'chore', title: truncate(line) }; // 접두어 없음 → 설정/환경
}

// GitHub API에서 받은 커밋 중 필요한 것만 남긴 모양 (src/data/github/commits/<slug>.json의 원소)
export interface StoredCommit {
  sha: string;
  date: string; // ISO 8601
  url: string;
  message: string; // 첫 줄만
}

export interface RawCommitInfo {
  message: string;
  parents: number;
  authorLogin?: string;
  authorType?: string;
}

// 버리는 커밋: merge, bot 작성, wip로 시작 (plan.md 7장)
export function isDropped(c: RawCommitInfo): boolean {
  const first = c.message.trim();
  return (
    c.parents > 1 ||
    /^merge\b/i.test(first) ||
    c.authorType === 'Bot' ||
    (c.authorLogin ?? '').endsWith('[bot]') ||
    /^wip/i.test(first)
  );
}
