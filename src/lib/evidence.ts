import type { CollectionEntry } from 'astro:content';

// CollectionEntry<'projects'>['data'] : projects 컬렉션 한 항목의 프런트매터 타입 (content.config.ts의 스키마에서 자동 생성됨)
type ProjectData = CollectionEntry<'projects'>['data'];

export interface Evidence {
  n: 1 | 2 | 3 | 4 | 5; // 각주 번호. 항상 같은 증거 = 같은 번호 (0004 결정)
  key: 'repo' | 'reproduce' | 'results' | 'notes' | 'demo';
  label: string;
  on: boolean;
  href?: string;
}

// 증거 5개를 번호 순서대로 돌려준다.
// private 프로젝트는 repo와 재현 명령을 증거로 내보이지 않는다 (CLAUDE.md: private의 repo·커밋은 어떤 페이지에도 출력 금지).
export function evidenceOf(p: ProjectData): Evidence[] {
  const open = p.visibility === 'public';
  return [
    { n: 1, key: 'repo', label: '레포', on: open && !!p.repo, href: open && p.repo ? `https://github.com/${p.repo}` : undefined },
    { n: 2, key: 'reproduce', label: '재현', on: open && !!p.reproduce, href: '#reproduce' },
    { n: 3, key: 'results', label: '결과', on: p.results.length > 0, href: '#results' },
    { n: 4, key: 'notes', label: '노트', on: p.notes.length > 0, href: '#connections' },
    { n: 5, key: 'demo', label: '데모', on: !!p.demo, href: p.demo },
  ];
}
