# proofbook 사이트 작업 체크리스트

기준: docs/plan.md v2 (2026-12-19). 세션이 끝날 때마다 체크와 "인계"를 갱신한다.
표시: [ ] 안 함 · [~] 진행 중 · [x] 완료 · [-] 뺌(이유를 옆에)

## 레포와 뼈대
- [ ] 압축 풀고 `proofbook.code-workspace`를 VS Code로 열기
- [ ] GitHub 레포 만들고 push: `proofbook`, `paper-project-template` (START-HERE.md 명령 그대로)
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
- [~] 임시 도메인 배포(레포 push + Cloudflare secret 필요, 대기), Lighthouse 성능·접근성 90 이상 (로컬 6페이지 통과, 배포 URL 재측정 남음)
- [x] jslog.xyz DNS는 건드리지 않음
- [~] M1 완료 기준 7개 확인 (plan.md 9장) — 6개 통과, 7번(임시 주소 배포)만 남음

## 사이트 M2 · GitHub 연동
- [ ] `scripts/sync-github.ts`: 레포 메타, 커밋 200개, 기여 달력
- [ ] 커밋 접두어 → 로그 유형 분류, 수동 로그 병합, 기본 보기 = milestone·exp
- [ ] `npm run log` CLI
- [ ] deploy.yml에 매일 06:00 KST 스케줄 + `[skip ci]` 데이터 커밋
- [ ] 토큰 없이 로컬 빌드 통과, private 커밋 비노출 확인
- [ ] 홈 히트맵

## 사이트 M3 · M4
- [ ] M3: `/papers` 목록·상세, `/lineage`, `npm run new` (반나절)
- [ ] M4: devdiary v1 이관, 301 리다이렉트, `/timeline`, Pagefind 검색, RSS, jslog.xyz 전환 (반나절)

## 인계 (세션이 끝날 때 갱신)
- 마지막 세션: 세션 3 (12/20) 코드 부분 완료. 호스팅 결정 0005, deploy.yml, wrangler.jsonc, 시드 3개, 빈 컬렉션 경고 제거(`mdLoader`). 빌드 경고 0, 로컬 Lighthouse 6페이지 성능 98~100·접근성 100. 임시 주소 배포는 아직 못 했다.
- 다음 세션이 할 것: ① (사용자) GitHub 레포 push → Cloudflare 계정·API 토큰(Edit Cloudflare Workers) 만들고 Actions secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` 등록 → Actions "deploy" 수동 실행 ② 배포 URL(`proofbook.<서브도메인>.workers.dev`)로 Lighthouse 재측정, M1 7번 체크 ③ (사용자) 시드 3개의 TODO·`1970-01-01`·`term: "TODO"` 채우기, events.yaml 날짜도
- 막힌 것: 배포는 사용자의 Cloudflare 계정·secret 등록 대기. 참고: ① papers·notes는 비어 있어 `mdLoader`가 조용히 넘긴다. 첫 파일을 넣을 때 dev 서버를 재시작할 것. ② 시드의 status는 결과가 이미 나온 공모전이라 임시로 archived. headline·결과표를 채우면 done으로. ③ 공개 사이트에 TODO 문구와 1970.01이 그대로 보이므로 jslog.xyz 전환(M4) 전에 채울 것.
