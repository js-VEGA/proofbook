import { getCollection } from 'astro:content';

// getCollection : 컬렉션 전체를 타입 붙여서 가져오는 함수. 정렬은 직접 해야 한다 (순서가 보장되지 않음).
// 최신 시작일 먼저, 시작일이 같으면 늦게 끝난 것(진행 중이면 맨 앞) 먼저. 목록·홈이 같은 순서를 쓰도록 한 곳에 둔다.
export async function getProjects() {
  const all = await getCollection('projects');
  const end = (d: Date | undefined) => d?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return all.sort((a, b) => b.data.start.getTime() - a.data.start.getTime() || end(b.data.end) - end(a.data.end));
}
