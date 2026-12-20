import { getCollection } from 'astro:content';
import { classify, type LogType, type StoredCommit } from './commits.ts';

// import.meta.glob : 빌드 때 파일 목록을 훑어 모듈로 가져오는 Vite 기능. eager:true면 즉시 로드. 파일이 하나도 없어도 에러가 아니다.
const commitFiles = import.meta.glob<StoredCommit[]>('../data/github/commits/*.json', { eager: true, import: 'default' });

export interface LogItem {
  date: Date;
  type: LogType;
  title: string;
  detail?: string;
  url?: string; // 커밋이면 GitHub 커밋 링크
  source: 'manual' | 'commit';
}

// 상세 페이지 기본 보기는 마일스톤과 실험만 (plan.md 7장). 나머지는 "전체 커밋 보기"에서 펼친다.
export const DEFAULT_TYPES: readonly LogType[] = ['milestone', 'exp'];

// 수동 로그(logs/<slug>.yaml)와 커밋 로그(data/github/commits/<slug>.json)를 날짜 내림차순으로 합친다.
// private 프로젝트는 커밋을 절대 합치지 않는다 (CLAUDE.md 절대 규칙). 수동 마일스톤은 본인이 쓴 글이라 보여 준다.
export async function getLogs(slug: string, opts: { isPublic: boolean; hasRepo: boolean }): Promise<LogItem[]> {
  // getEntry('logs', slug)는 파일이 없으면 빌드 경고를 낸다. 로그가 없는 프로젝트가 정상이므로 전체를 읽어 찾는다.
  const manual = (await getCollection('logs')).find((e) => e.id === slug)?.data.entries ?? [];
  const items: LogItem[] = manual.map((e) => ({ date: e.date, type: e.type, title: e.title, detail: e.detail, source: 'manual' }));

  if (opts.isPublic && opts.hasRepo) {
    for (const c of commitFiles[`../data/github/commits/${slug}.json`] ?? []) {
      const { type, title } = classify(c.message);
      items.push({ date: new Date(c.date), type, title, url: c.url, source: 'commit' });
    }
  }
  // 같은 시각이면 수동 항목을 먼저. Array.sort는 음수/0/양수를 돌려주는 비교 함수를 받는다 (C++ std::sort의 comp와 비슷하되 bool이 아니라 부호).
  return items.sort((a, b) => b.date.getTime() - a.date.getTime() || (a.source === 'manual' ? -1 : 1) - (b.source === 'manual' ? -1 : 1));
}
