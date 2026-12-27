# proofbook 사이트 작업 체크리스트

기준: docs/plan.md, docs/status-2026-12-22.md. 세션이 끝날 때마다 체크와 "인계"를 갱신한다.
표시: [ ] 안 함 · [~] 진행 중 · [x] 완료 · [-] 뺌(이유를 옆에)

## 레포와 뼈대
- [x] GitHub 레포 만들고 push: `proofbook` (https://github.com/js-VEGA/proofbook)
- [x] Node LTS 확인 (`node -v`) — v24.18.0, npm 11.16.0

### 세션 1 · 뼈대와 스키마
- [x] Astro 프로젝트 생성 (TypeScript strict, output static) — Astro 7.5.2
- [x] `src/content.config.ts` (plan.md 6장, 필드 변경 금지) — logs 컬렉션 포함
- [x] 디렉터리 구조 (plan.md 8장)
- [x] 샘플 콘텐츠 → 세션 3에서 삭제하고 시드로 교체
- [x] headline 없는 done 프로젝트로 빌드 실패 확인 → 파일 삭제
- [x] `npm run build` 통과 (astro check 0 errors/0 warnings/0 hints)

### 세션 2 · 목록·상세·디자인
- [x] 디자인 방향 선택 (결정 기록 0004: A 각주, 표현은 0006에서 톤 다운)
- [x] `/projects` 목록: 카드 5행 구조(plan.md 5장), URL 쿼리 필터 `?kind=` `?status=` (정렬 UI는 범위 밖이라 안 만듦 — 기본은 시작일 최신순)
- [x] JS 꺼져도 전체 목록 표시 (필터 막대는 JS가 켜질 때만 보임)
- [x] `/projects/[slug]` 상세: 8개 블록 순서 고정
- [x] `/about` (연락처·이력서는 TODO — 직접 채울 것)
- [x] 라이트/다크(OS 설정 따름, 수동 토글 없음), 360px·1440px 가로 스크롤 없음
- [x] `/` 홈 임시 버전 (진행 중 2개 + 대표 3개만)

### 세션 3 · 배포와 시드
- [x] 호스팅 추천 → 승인 → 결정 기록 0005 (Cloudflare Workers static assets)
- [x] `.github/workflows/deploy.yml` + `wrangler.jsonc`
- [x] 시드 프로젝트 3개: `proofbook`, `haccp-contest`, `naeil-ai-jindan` (`sample-*`는 삭제). 공모전 2개는 start·결과·수상·demo 반영, stack·본문 TODO 남음
- [x] 임시 도메인 배포 https://proofbook.js-vega.workers.dev, Lighthouse 성능·접근성 90 이상 — 6페이지 모두 접근성 100, 성능 99~100
- [x] jslog.xyz DNS는 건드리지 않음
- [x] M1 완료 기준 7개 확인 (plan.md 9장)

### M1 마무리 (docs/status-2026-12-22.md)
- [x] M1 완료 기준 재측정: 360·1440px 가로 스크롤 없음, Lighthouse, 필터 쿼리 유지, JS 끄고 목록, 필수 필드 누락 시 빌드 실패
- [x] 시드 2개 값 반영, `/about` 이력 요약 반영
- [x] 시드 2개의 `stack`, 본문(계기·방법·배운 점·한계), 대표 그림 채우기 — `haccp-contest`는 `visibility: public`으로 전환
- [ ] `/about` 연락처·이력서 채우기
- [x] `events.yaml` 두 이벤트의 date 채우기 (시상식 날짜)

## 사이트 M2 · GitHub 연동
- [x] `scripts/sync-github.ts`: 레포 메타, 커밋 200개, 기여 달력
- [x] 커밋 접두어 → 로그 유형 분류, 수동 로그 병합, 기본 보기 = milestone·exp (`<details>` "전체 커밋 보기" + 유형 필터)
- [x] `npm run log` CLI
- [x] deploy.yml에 매일 06:00 KST 스케줄 + `[skip ci]` 데이터 커밋 — `GH_READ_TOKEN`(fine-grained, public read-only) 등록 후 수동 실행 성공
- [ ] 첫 스케줄 실행 결과를 Actions 탭에서 확인
- [x] 토큰 없이 로컬 빌드 통과, private 커밋 비노출 확인
- [x] 홈 히트맵

## 화면 정리 (결정 기록 0007)
- [x] 사실과 다른 안내 문구, 빈 구역, 값이 없는 "비교" 열 정리
- [x] 홈을 판정표로 바꾸고 `checks` 필드 추가 (대표 3개: `tabular-trees-vs-dl`, `naeil-ai-jindan`, `haccp-contest`)
- [x] 유형·상태·기술 태그를 글자로, 필터는 1개 이상 있는 값만
- [x] 글자 최소 14px(히트맵 범례 제외), 구역 제목 크기, 고정폭 글꼴은 코드와 표의 숫자만
- [x] 360·1440px, 라이트·다크에서 가로 스크롤 없음, 키보드로 링크·필터 사용 확인
- [x] 화면 확인 후 push (push하면 바로 배포된다)
- [ ] 404 페이지 만들기
- [ ] 대표 그림 대체 텍스트에 그림 내용 넣기 (지금은 "제목 + 대표 그림"뿐). 새 필드가 필요하면 먼저 임진성에게 물어본다

## 사이트 M3 · 논문
- [x] `/papers` 목록·상세 (plan.md 11장 노트 템플릿 렌더링), 상단 메뉴 "논문", 프로젝트의 "기반 논문" → `/papers/[slug]/`
- [ ] `/lineage` (`builds_on`, `extends`로 논문·프로젝트 그래프)
- [ ] `npm run new -- project|paper <slug>`
- [~] 논문 노트 2편과 관련 프로젝트가 서로 링크되는지 확인 — 1편(`grinsztajn-2022`)과 W1 프로젝트(`tabular-trees-vs-dl`) 서로 링크 확인. 2편째 노트가 생기면 완료

## 사이트 M4 · 이관
- [ ] devdiary v1 글 이관 (plan.md 3장 절차), v1 호스팅 위치와 URL 패턴은 임진성이 알려줌
- [ ] 301 리다이렉트 (`public/_redirects`)
- [ ] `/timeline`, Pagefind 검색, RSS
- [ ] jslog.xyz DNS 전환: 리다이렉트 3개를 무작위로 확인한 뒤 임진성 승인을 받고 진행

## 인계 (세션이 끝날 때 갱신)
- 마지막 세션: 홈을 판정표로 바꾸고 태그·필터·글자 크기를 정리함(결정 기록 0007). 화면 확인을 받고 배포함.
- 다음 세션이 할 것: ① `/about` 연락처·이력서 값 받아 반영(지금은 화면에서 숨김) ② 첫 스케줄 실행 결과 확인 ③ 404 페이지와 대표 그림 대체 텍스트 ④ M3 나머지(`/lineage`, `npm run new`, 논문 노트 2편째).
- 막힌 것: 위 ①의 값. 참고: 대표 프로젝트의 수치를 고칠 때는 `results`와 `checks`를 함께 고친다. push 전에 `git pull --rebase`를 먼저 할 것.
