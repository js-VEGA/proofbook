# Claude Code 세션 프롬프트

세션마다 새 대화로 시작하고, 아래 프롬프트를 그대로 붙여넣는다. 모든 세션은 CLAUDE.md와 docs/tasks.md를 먼저 읽는 것으로 시작한다.

---

## 세션 1 · 뼈대와 스키마

```text
CLAUDE.md, docs/plan.md, docs/tasks.md를 읽고 tasks.md의 "세션 1"만 진행해줘.

범위:
1. npm create astro@latest로 현재 폴더에 프로젝트 생성 (TypeScript strict, output static). docs/와 CLAUDE.md는 덮어쓰지 마.
2. plan.md 6장 스키마대로 src/content.config.ts 작성. 최신 Astro loader API에 맞게 문법만 조정하고 필드 이름·필수 여부는 바꾸지 마. 바꿔야 하면 멈추고 물어봐.
3. plan.md 8장 디렉터리 구조대로 빈 폴더와 placeholder 생성
4. 샘플 콘텐츠: 프로젝트 2개(done 1, planned 1), 논문 1개, 노트 1개. 수치는 "예시"라고 명시된 가짜 값만, 실제 결과처럼 보이게 쓰지 마.
5. headline이 빠진 done 프로젝트를 넣어 빌드가 실패하는지, 오류 메시지가 빠진 필드를 가리키는지 확인하고 그 파일은 지워줘

하지 말 것: 페이지 디자인, GitHub 연동, 배포.
끝나면 npm run build 결과, 만든 파일 목록, tasks.md 체크·인계 갱신을 보여줘.
새로 나온 Astro/TS 문법은 반말 한 줄 주석으로 설명해줘.
```

## 세션 2 · 목록·상세·디자인

```text
CLAUDE.md, docs/plan.md 5장, docs/tasks.md를 읽고 "세션 2"를 진행해줘.

1. 먼저 frontend-design 스킬로 디자인 방향 2가지를 제안해줘. 각 방향마다 타이포·색·레이아웃 원칙과 카드 1개 목업. whatidid와 비슷해 보이면 안 돼. 내가 고르면 docs/decisions/0004-design-direction.md로 기록하고 진행해.
2. /projects 목록: 카드 5행 순서는 5장 그대로. 필터는 URL 쿼리(?kind=, ?status=)로 동작하고 새로고침해도 유지, JS가 꺼져도 전체 목록은 보여야 해.
3. /projects/[slug] 상세: 8개 블록 순서 고정. 로그 블록은 아직 빈 상태로 둬(M2에서 채움).
4. /about, 그리고 홈(/)은 진행 중 2개 + 대표 3개만 있는 임시 버전.
조건: 한국어 본문, 라이트/다크, 360px~1440px 가로 스크롤 없음.
끝나면 npm run build 결과와 360px·1440px 스크린샷, tasks.md 갱신을 보여줘.
```

## 세션 3 · 배포와 시드

```text
CLAUDE.md, docs/plan.md 8장, docs/tasks.md를 읽고 "세션 3"을 진행해줘.

1. 호스팅: Cloudflare Pages와 Vercel의 현재 무료 플랜 조건(빌드 횟수, 대역폭, 커스텀 도메인, 리다이렉트 파일 지원)을 웹에서 확인해 표로 비교하고 추천해줘. 내가 승인하면 docs/decisions/0005-hosting.md로 기록하고 진행해.
2. .github/workflows/deploy.yml: 지금은 push to main과 workflow_dispatch만. 스케줄과 GitHub 동기화는 M2에서 넣는다.
3. 시드 프로젝트 템플릿 3개: proofbook, haccp-contest, naeil-ai-jindan. 프런트매터 필드는 비워두고 TODO로 표시. 내용은 내가 채운다. haccp-contest는 visibility: private.
4. 임시 도메인에 배포하고 Lighthouse 성능·접근성 점수를 보여줘.
jslog.xyz DNS는 절대 건드리지 마 (M4에서 함).
마지막으로 plan.md 9장 M1 완료 기준 7개를 하나씩 확인한 표를 보여주고 tasks.md를 갱신해줘.
```

## 사이트 M2 · GitHub 연동

```text
CLAUDE.md, docs/plan.md 7장·8장, docs/tasks.md를 읽고 "사이트 M2"를 진행해줘.

1. scripts/sync-github.ts: plan.md 7장 표의 세 데이터(레포 메타, 커밋 최근 200개, 기여 달력). GH_READ_TOKEN이 없으면 건너뛰고 기존 JSON을 쓴다. API 실패 시 기존 JSON 유지, 빌드는 계속.
2. src/lib/logs.ts: 커밋 접두어 → 유형 분류(7장 표), merge·bot·wip 커밋 제외, logs/<slug>.yaml 수동 항목과 날짜순 병합.
3. 상세 페이지 로그 블록: 기본은 milestone·exp만, "전체 커밋 보기" 토글, 유형 필터.
4. scripts/add-log.ts와 npm run log.
5. deploy.yml에 매일 21:00 UTC 스케줄, 데이터가 바뀌면 [skip ci] 커밋.
6. 홈 활동 히트맵.
테스트: naeil-ai-jindan(public)으로 커밋이 나오는지, haccp-contest(private)는 어디에도 안 나오는지, 토큰 없이 로컬 빌드가 되는지.
토큰 만드는 방법(fine-grained PAT, public 레포 읽기 전용)은 단계별로 알려주고, 값은 내가 직접 Actions secret에 넣을게.
```

## 사이트 M3·M4

```text
CLAUDE.md, docs/plan.md 3장·5장·9장, docs/tasks.md를 읽고 M3와 M4를 진행해줘. 한 세션에 M3, 끝나면 새 세션에서 M4.

M3: /papers 목록·상세(11장 노트 템플릿 렌더링), /lineage(builds_on, extends로 논문·프로젝트 그래프), npm run new -- project|paper <slug>.
확인: 논문 노트 2편과 관련 프로젝트가 서로 링크되는지.

M4: devdiary v1 글 이관(3장 절차). v1 호스팅 위치와 URL 패턴은 내가 알려줄게. 301 리다이렉트, /timeline, Pagefind 검색, RSS.
jslog.xyz DNS 전환은 리다이렉트 3개를 무작위로 확인한 뒤 내 승인을 받고 진행해.
```
