# 0005. 호스팅: Cloudflare Workers static assets

- 날짜: 2026-12-20
- 상태: 채택

## 상황
사이트는 정적 빌드(`dist/`)라 서버가 필요 없다(0001). 임시 주소로 M1을 배포하고, M4에서 jslog.xyz를 붙이며 v1 URL을 301로 넘긴다. 무료 플랜 조건은 2026-12-20에 공식 문서로 확인했다.

## 선택지
- A. Cloudflare Workers static assets: 정적 파일 요청 무료·무제한, `public/_redirects` 지원(301 가능, 정적 2,000 + 동적 100), Astro static 출력은 어댑터 불필요(`wrangler.jsonc`의 `assets.directory`만), GitHub Actions `cloudflare/wrangler-action`으로 배포. Cloudflare가 새 정적 사이트에 권장하는 경로.
- B. Cloudflare Pages: 같은 `_redirects` 형식, 월 500회 빌드, 파일 20,000개·파일당 25MiB. 폐기 표시는 없으나 새 프로젝트에는 Workers를 권장한다.
- C. Vercel Hobby: 월 Fast Data Transfer 100GB 초과 시 팀이 일시 정지(30일 뒤 재개), 하루 배포 100회, `_redirects` 파일 대신 `vercel.json`. Hobby의 비상업 조건 문구는 이번에 읽은 페이지에서 찾지 못했다(미확인).

## 결정
A. 개인 사이트라 트래픽 한도에 걸릴 일이 없고, plan.md 3장의 `_redirects` 방식을 그대로 쓰며, 서버 런타임 없이 정적 파일만 올린다.

## 근거
- 12MB, 파일 약 350개로 B의 한도(20,000개, 25MiB) 안이다. A의 파일 수·크기 한도 페이지(`workers/platform/limits`)는 읽지 못했다(미확인, 현재 규모는 문제없을 것으로 추정).
- A는 Worker 코드가 없어 `run_worker_first` 한도(429)와 무관하다.
- 임시 주소는 `proofbook.<계정 서브도메인>.workers.dev`. 이 주소는 개인·취미용이라는 문서 안내가 있어, 운영 주소는 M4에서 jslog.xyz 커스텀 도메인으로 바꾼다.

## 다시 볼 조건
- 파일 수·크기 한도에 걸리면(커버 이미지, Pagefind 색인이 커질 때) B로 옮기거나 R2를 검토한다.
- v1 URL 리다이렉트가 2,100개를 넘으면 Bulk Redirects를 쓴다.
- jslog.xyz DNS는 M4 전까지 건드리지 않는다.
