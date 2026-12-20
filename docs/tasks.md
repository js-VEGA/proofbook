# proofbook 사이트 작업 체크리스트

기준: docs/plan.md v2 (2026-12-19). 세션이 끝날 때마다 체크와 "인계"를 갱신한다.
표시: [ ] 안 함 · [~] 진행 중 · [x] 완료 · [-] 뺌(이유를 옆에)

## 레포와 뼈대
- [ ] 압축 풀고 `proofbook.code-workspace`를 VS Code로 열기
- [~] GitHub 레포 만들고 push: `proofbook` 완료(12/20, https://github.com/js-VEGA/proofbook, 커밋 6개), `paper-project-template`은 아직 (START-HERE.md 명령 그대로)
- [x] Node LTS 확인 (`node -v`) — v24.18.0, npm 11.16.0
- [x] 세션 1 (docs/sessions.md): 뼈대와 스키마

### 세션 1 · 뼈대와 스키마
- [x] Astro 프로젝트 생성 (TypeScript strict, output static) — Astro 7.5.2
- [x] `src/content.config.ts` (plan.md 6장, 필드 변경 금지) — logs 컬렉션 포함
- [x] 디렉터리 구조 (plan.md 8장)
- [x] 샘플 콘텐츠: 프로젝트 2(done 1, planned 1), 논문 1, 노트 1 (+ 로그·이벤트 각 1, 전부 `sample-*`, 세션 3에서 삭제)
- [x] headline 없는 done 프로젝트로 빌드 실패 확인 → 파일 삭제
- [x] `npm run build` 통과 (astro check 0 errors/0 warnings/0 hints)


### 세션 2 · 목록·상세·디자인
- [x] frontend-design 스킬로 디자인 방향 2개 제안 → 하나 고르기 (결정 기록 0004: A 각주)
- [x] `/projects` 목록: 카드 5행 구조(plan.md 5장), URL 쿼리 필터 `?kind=` `?status=` (정렬 최신/대표 UI는 범위 밖이라 안 만듦 — 기본은 시작일 최신순)
- [x] JS 꺼져도 전체 목록 표시 (필터 막대는 JS가 켜질 때만 보임)
- [x] `/projects/[slug]` 상세: 8개 블록 순서 고정 (작업 로그는 빈 상태, M2에서 채움)
- [x] `/about` (이력·연락처·이력서는 TODO — 직접 채울 것)
- [x] 라이트/다크(OS 설정 따름, 수동 토글 없음), 360px·1440px 가로 스크롤 없음 (7페이지 × 4조합 측정)
- [x] `/` 홈 임시 버전 (진행 중 2개 + 대표 3개만)

### 세션 3 · 배포와 시드
- [x] 호스팅 추천 → 승인 → 결정 기록 0005 (Cloudflare Workers static assets)
- [x] `.github/workflows/deploy.yml` (push·수동 실행만, 스케줄은 M2에서) + `wrangler.jsonc` — 작성만 했고 실제 실행은 레포 push·secret 등록 뒤에 확인
- [x] 시드 템플릿 3개: `proofbook`, `haccp-contest`, `naeil-ai-jindan` → 내용은 임진성이 채움 (TODO·1970-01-01 자리 표시 남음, `sample-*`는 삭제)
- [x] 임시 도메인 배포 https://proofbook.js-vega.workers.dev (12/20), Lighthouse 성능·접근성 90 이상 — 배포 URL 6페이지 모두 성능·접근성·권장사항·SEO 100
- [x] jslog.xyz DNS는 건드리지 않음
- [x] M1 완료 기준 7개 확인 (plan.md 9장) — 7개 모두 통과 (12/20)

## 사이트 M2 · GitHub 연동
- [x] `scripts/sync-github.ts`: 레포 메타, 커밋 200개, 기여 달력 (12/20)
- [x] 커밋 접두어 → 로그 유형 분류, 수동 로그 병합, 기본 보기 = milestone·exp (`<details>` "전체 커밋 보기" + 유형 필터)
- [x] `npm run log` CLI
- [~] deploy.yml에 매일 06:00 KST 스케줄 + `[skip ci]` 데이터 커밋 — 작성·YAML 검증 완료. 첫 스케줄 실행(21:00 UTC)과 `GH_READ_TOKEN` secret 등록 뒤 확인 남음
- [x] 토큰 없이 로컬 빌드 통과, private 커밋 비노출 확인 (private+남은 JSON 시나리오로 검증)
- [x] 홈 히트맵

## 사이트 M3 · M4
- [ ] M3: `/papers` 목록·상세, `/lineage`, `npm run new` (반나절)
- [ ] M4: devdiary v1 이관, 301 리다이렉트, `/timeline`, Pagefind 검색, RSS, jslog.xyz 전환 (반나절)

## 인계 (세션이 끝날 때 갱신)
- 마지막 세션: 사이트 M2 (12/20) 코드 완료. `npm run sync`(토큰 없으면 건너뜀·API 실패 시 기존 JSON 유지·private 제외와 잔여 데이터 삭제), 커밋 분류(`src/lib/commits.ts`), 상세 로그 블록, `npm run log`, 홈 히트맵, deploy.yml 스케줄. 빌드 경고 0. 첫 동기화 데이터(proofbook 커밋 7개, naeil-ai-jindan 78개, 달력 239회)는 로컬에서 gh 로그인 토큰을 환경변수로만 넘겨 만들어 커밋했다.
- 다음 세션이 할 것: ① (사용자) `GH_READ_TOKEN` 만들기: GitHub → Settings → Developer settings → Fine-grained tokens → Generate. Repository access = "Public repositories (read-only)", 권한 추가 없음. 만든 값은 레포 Actions secret `GH_READ_TOKEN`에 직접 등록 ② 등록 뒤 Actions에서 deploy 수동 실행 → 로그에서 동기화 단계와 달력(GraphQL)이 fine-grained 토큰으로도 되는지 확인(미확인), 다음 21:00 UTC 스케줄 실행 확인
- 막힌 것: 없음. 참고: ① 기여 달력은 GitHub 프로필 설정에 따라 비공개 기여가 숫자로만 포함된다. 현재 239회는 gh 토큰 기준이라 fine-grained 토큰으로는 값이 다를 수 있다. ② 히트맵·로그는 데이터가 없으면 조용히 비어 보인다(홈 활동 섹션 제목만 남음). ③ 커밋 접두어가 없는 레포(naeil-ai-jindan 78개)는 전부 '설정/환경'으로 분류돼 기본 보기에는 안 나온다(설계대로). ④ 임시 주소 서브도메인 변경은 사용자 진행 중 — 바뀐 주소를 tasks.md 3줄 위의 M1 항목에 반영할 것.
