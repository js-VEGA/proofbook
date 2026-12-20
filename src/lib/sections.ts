// 마크다운 본문(렌더된 HTML)을 "## 제목" 단위로 쪼갠다.
// 상세 페이지에서 각 섹션 제목을 왼쪽 방주(여백 칸)에 걸기 위해서다 (0004: 본문 65ch + 왼쪽 방주).
export interface Section {
  label?: string; // 첫 ##보다 앞의 글은 label이 없다
  id?: string;
  html: string; // 제목 태그를 뺀 나머지
}

const H2 = /^<h2([^>]*)>([\s\S]*?)<\/h2>\s*/;

export function splitSections(html: string | undefined): Section[] {
  if (!html) return [];
  // (?=...) : 앞쪽 일치 검사. "<h2가 바로 뒤에 올 때" 그 자리에서 쪼갠다. 구분자를 지우지 않는다.
  return html
    .split(/(?=<h2[\s>])/)
    .map((chunk) => {
      const m = chunk.match(H2);
      if (!m) return { html: chunk.trim() };
      const id = m[1].match(/id="([^"]+)"/)?.[1];
      return { label: m[2].replace(/<[^>]+>/g, '').trim(), id, html: chunk.slice(m[0].length).trim() };
    })
    .filter((s) => s.html || s.label);
}
