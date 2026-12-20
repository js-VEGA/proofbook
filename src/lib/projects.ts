import { getCollection } from 'astro:content';

// getCollection : 컬렉션 전체를 타입 붙여서 가져오는 함수. 정렬은 직접 해야 한다 (순서가 보장되지 않음).
// 최신 시작일 먼저. 목록·홈이 같은 순서를 쓰도록 한 곳에 둔다.
export async function getProjects() {
  const all = await getCollection('projects');
  return all.sort((a, b) => b.data.start.getTime() - a.data.start.getTime());
}
