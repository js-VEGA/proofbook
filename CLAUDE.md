# proofbook

개인 프로젝트·논문·노트 아카이브. Astro 정적 사이트, 서버 없음.
설계 문서: docs/plan.md (이 파일과 충돌하면 docs/plan.md가 기준). 사이트 작업은 3~9장과 14장만 읽는다. 1·2·10·12·13·15장은 비공개 문서로 옮겼다.
현재 상태: docs/status-2026-12-22.md (plan.md·tasks.md보다 나중에 쓴 문서, 다르면 이쪽 우선)
작업 목록: docs/tasks.md (세션 시작할 때 읽고, 끝날 때 체크 표시 갱신)
결정 기록: docs/decisions/ (스택·범위·구조를 바꾸는 결정은 여기에 한 장 추가)

## 절대 규칙
- 서버 런타임(Express, API 라우트, SSR) 추가 금지. output: 'static' 유지.
- 브라우저에서 GitHub API 직접 호출 금지. 데이터는 scripts/sync-github.ts가 빌드 전에 만든다.
- src/content.config.ts의 필드 이름·필수 여부를 바꾸려면 먼저 나에게 물어본다.
- 토큰·비밀값을 코드, 로그, 커밋에 넣지 않는다. GH_READ_TOKEN은 환경변수로만.
- visibility: private 프로젝트의 repo, 커밋은 어떤 페이지에도 출력하지 않는다.
- 콘텐츠 파일(src/content/**)의 결과 수치는 내가 준 값만 쓴다. 예시 수치를 지어내지 않는다. 모르면 TODO로 둔다.
- 범위 밖 기능(plan.md 9장 마일스톤에 없는 것)은 만들기 전에 물어본다.

## 세션 진행
- 한 세션 = docs/tasks.md의 한 묶음. 시작할 때 이번 세션 범위를 3줄로 요약하고 시작한다.
- 끝날 때: tasks.md 체크 갱신, 다음 세션에 넘길 것 3줄을 tasks.md "인계" 칸에 적는다.
- 설계와 다르게 갈 수밖에 없으면 멈추고 이유와 선택지 2개를 먼저 보여준다. 내가 고르면 docs/decisions/에 기록한다.

## 커밋
- Conventional Commits: feat|fix|refactor|perf|exp|docs|chore(scope): 한국어 요약 60자 이내
- 한 커밋 = 한 가지 변경
- 커밋 메시지는 사이트 작업 로그로 그대로 공개된다. 잡음 커밋(오타 수정 여러 개)은 하나로 묶는다.

## 완료 확인
- 작업을 끝냈다고 말하기 전에 npm run build를 실행하고 결과를 보여준다.
- UI 변경은 360px, 1440px 두 폭에서 확인한다.

## 설명 방식
- 새로 나온 Astro/TS 문법은 한 줄 반말 주석으로 설명 (예: // getCollection : 컬렉션 전체를 타입 붙여서 가져오는 함수)
- 클래스·타입 개념은 C++와 비교 가능하면 비교한다.
