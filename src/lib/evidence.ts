import type { CollectionEntry } from 'astro:content';

// CollectionEntry<'projects'>['data'] : projects 컬렉션 한 항목의 프런트매터 타입 (content.config.ts의 스키마에서 자동 생성됨)
type ProjectData = CollectionEntry<'projects'>['data'];

export interface Evidence {
  key: 'repo' | 'reproduce' | 'results' | 'notes' | 'demo';
  label: string;
  on: boolean;
  href?: string;
}

// 증거 5개를 항상 같은 순서(레포·재현·결과·노트·데모)로 돌려준다.
// private 프로젝트는 repo와 재현 명령을 증거로 내보이지 않는다 (CLAUDE.md: private의 repo·커밋은 어떤 페이지에도 출력 금지).
export function evidenceOf(p: ProjectData): Evidence[] {
  const open = p.visibility === 'public';
  return [
    { key: 'repo', label: '레포', on: open && !!p.repo, href: open && p.repo ? `https://github.com/${p.repo}` : undefined },
    { key: 'reproduce', label: '재현', on: open && !!p.reproduce, href: '#reproduce' },
    { key: 'results', label: '결과', on: p.results.length > 0, href: '#results' },
    { key: 'notes', label: '노트', on: p.notes.length > 0, href: '#connections' },
    { key: 'demo', label: '데모', on: !!p.demo, href: p.demo },
  ];
}
