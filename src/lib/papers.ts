import { getCollection, type CollectionEntry } from 'astro:content';

// 'W10'이 'W2'보다 앞에 오지 않게 문자열이 아니라 숫자로 비교한다. 주차가 없는 논문은 맨 뒤.
const weekNo = (w: string | undefined) => {
  const n = w?.match(/\d+/)?.[0];
  return n === undefined ? Number.MAX_SAFE_INTEGER : Number(n);
};

// 주차 오름차순, 같은 주차면 먼저 읽은 것부터.
export async function getPapers() {
  const all = await getCollection('papers');
  return all.sort((a, b) => weekNo(a.data.week) - weekNo(b.data.week) || a.data.read.getTime() - b.data.read.getTime());
}

// venue에 이미 연도가 들어 있으면('NeurIPS 2022') 연도를 두 번 쓰지 않는다.
export function venueYear(p: CollectionEntry<'papers'>['data']): string {
  return p.venue.includes(String(p.year)) ? p.venue : `${p.venue} ${p.year}`;
}
