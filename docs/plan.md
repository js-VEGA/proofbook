# proofbook 사이트 설계

2026-12-11 작성 · 2026-12-19 v2 개정 · 임진성

> 이 파일이 기준 문서다. 같은 계획의 Claude Doc(12/11)은 v1이며, 둘이 다르면 이 파일을 따른다.
>
> **이름**: 새 사이트의 이름은 `proofbook`이다(증거가 붙는 기록이라는 뜻). 옛 블로그 jslog.xyz(devdiary v1)와 이름이 겹치지 않게 바꿨다.
>
> **세션이 읽을 범위**: 사이트를 만드는 세션은 3~9장과 14장만 읽는다. 논문 노트 템플릿은 11장. 1·2·10·12·13·15장의 일정·이관 표·지원 관련 내용은 비공개 문서로 옮겼다.

## 1. 요약

proofbook은 프로젝트·논문·노트를 결과 수치, 레포, 재현 명령과 함께 남기는 기록 사이트다.

- **사이트 스택**: Next.js+Express를 버리고 Astro 정적 사이트로 간다. 서버가 필요한 기능이 하나도 없기 때문이다(4장).
- **기존 devdiary**: 별도 도메인으로 살리지 않는다. 글은 proofbook의 `/notes`로 옮기고, 옛 코드베이스는 프로젝트 항목 1개로 보관한다(3장).
- **GitHub 연동**: GitHub Actions가 하루 1회 커밋을 가져와 Conventional Commits 접두어로 자동 분류한다(7장).
- **차별점**: 포트 상태 대신 증거 배지(레포, 재현 명령, 결과 수치, 노트)와 논문 → 재현 → 확장 계보를 보여준다(5장).
- **결정 기록**: 범위를 줄이거나 무언가를 버린 결정은 `docs/decisions/NNNN-제목.md` 한 장으로 남긴다(11장 형식).
- **수업 과제·공모전 공개 여부**: 임진성이 직접 확인한다. 확인 전에는 비공개 레포로 두고 사이트에는 `private` 항목으로만 올린다.

## 2. (비공개)

비공개 문서로 옮김

## 3. 기존 블로그 jslog.xyz(devdiary) 처리

jslog.xyz 도메인은 새 사이트(proofbook)가 가져가는 것을 기본안으로 하고(M4에서 최종 확정), 기존 글은 `/notes`로 옮기며, 기존 Next.js+Express 코드는 프로젝트 항목 "devdiary v1"로 보관한다.

| 선택지 | 장점 | 단점 | 판단 |
|---|---|---|---|
| A. v2에 통합 (글 → `/notes`, v1 → 보관 프로젝트) | 관리할 사이트 1개. 매주 논문 노트가 곧 글이 되어 블로그가 다시 살아남 | 이관 작업 반나절 | **채택** |
| B. 블로그를 `blog.jslog.xyz`로 분리 유지 | 기존 코드 그대로 | 글을 안 쓰는 사이트를 하나 더 관리. 서버 비용·보안 부담 지속 | 기각 |
| C. v1을 그대로 두고 새 도메인에 v2 | 이관 작업 없음 | 개인 브랜드가 두 갈래로 나뉨 | 기각 |

글을 안 쓴 이유는 "쓸 거리가 없어서"보다 "블로그와 프로젝트가 따로 놀아서"일 가능성이 크다. v2에서는 프로젝트마다 노트가 붙으므로 글 쓸 이유가 매주 생긴다.

### 이관 절차

1. v1 서버에서 글 전체를 마크다운으로 내보낸다(제목, 작성일, 태그, 본문).
2. v2 `src/content/notes/`에 넣고 프런트매터를 6장 `notes` 스키마에 맞춘다.
3. v1 글 URL 패턴을 확인해 v2 `/notes/<slug>`로 301 리다이렉트를 건다(호스팅의 `_redirects` 파일).
4. v1 레포를 GitHub에 `archived` 상태로 두고, v2에 프로젝트 항목 `devdiary-v1`(status: archived)을 만든다.
5. v1 서버는 리다이렉트가 동작하는 것을 확인한 뒤 끈다.

`jslog-blog-writer` 스킬은 계속 쓴다. 출력 프런트매터만 `notes` 스키마(title, summary, date, tags, related)로 바꾸면 된다.

## 4. 기술 스택 재검토

Astro(정적 빌드) + TypeScript + GitHub Actions + 정적 호스팅으로 간다. 이 사이트의 모든 데이터는 빌드 시점에 확정되므로 상시 서버(Express)가 할 일이 없다.

### 이 사이트가 실제로 하는 일

- 마크다운·YAML로 쓴 프로젝트·논문·노트를 읽어 페이지로 만든다.
- 하루 1회 GitHub API에서 커밋을 가져와 붙인다.
- 목록 필터·검색 같은 가벼운 상호작용만 브라우저에서 돈다.

로그인, 댓글, DB 쓰기, 실시간 상태 같은 서버 기능은 요구사항에 없다. whatidid의 포트 상태 표시는 홈서버가 있어야 의미가 있는데, 방문자에게 가치가 없어서 뺐다.

### 후보 비교

| 기준 | Next.js + Express (현재) | Next.js 단독 (정적 export) | Astro (정적) |
|---|---|---|---|
| 상시 서버 | 필요 (Express) | 불필요 | 불필요 |
| 마크다운 콘텐츠 + 스키마 검증 | 직접 구현 (gray-matter, zod) | 직접 구현 | 내장 (Content Collections + Zod 스키마) |
| 기본 JS 전송량 | React 런타임 전체 | React 런타임 전체 | 0, 필요한 컴포넌트만 섬(island)으로 |
| 호스팅 비용·운영 | 서버 비용·보안 관리 | 정적 호스팅 무료 | 정적 호스팅 무료 |
| React 경험 | 많이 쌓임 | 많이 쌓임 | 필터 같은 섬에서만 React 사용 가능 |
| 이 사이트 적합도 | 낮음 | 중간 | 높음 |

Astro 6이 현재 메이저 버전이고 Content Collections가 핵심 기능이다(Astro 6 발표). 착수 시점에 `npm create astro@latest`로 최신 버전을 쓴다.

### 반론과 답

- **"나중에 서버 기능이 필요하면?"** 데모가 필요한 프로젝트는 Hugging Face Spaces 같은 외부 데모 링크로 붙인다. 사이트 자체에 서버를 다시 넣는 건 실제 요구가 생긴 뒤에 판단한다.
- **"Next.js를 이미 아는데 바꾸는 비용은?"** Astro 컴포넌트는 HTML+JSX와 비슷하고, 코드는 Claude Code가 쓴다. MVP를 짧은 기간 안에 만들 수 있는 범위다.

### 확정 스택

| 층 | 선택 | 비고 |
|---|---|---|
| 프레임워크 | Astro (최신), TypeScript strict | 출력 모드 static |
| 콘텐츠 | Content Collections + Zod 스키마 | 6장 |
| 상호작용 | 바닐라 TS 또는 Preact 섬 1~2개 | 목록 필터, 검색 |
| 검색 | Pagefind (빌드 시 정적 인덱스) | 서버 없음 |
| 스타일 | 착수 시 frontend-design 스킬로 결정 | UI는 전면 신규 |
| 데이터 수집 | Node 스크립트 + GitHub REST/GraphQL | 7장 |
| 자동화 | GitHub Actions (매일 + push 시) | 8장 |
| 호스팅 | Cloudflare Pages 또는 Vercel 무료 플랜 | 요금 정책은 착수 시 확인 |
| 도메인 | jslog.xyz (기존 DNS를 새 호스팅으로 전환) | 3장 리다이렉트 후 |

## 5. 사이트 정보 구조와 페이지 명세

방문자가 30초 안에 "이 사람이 무엇을 만들었고, 그게 진짜인지"를 확인하게 하는 것이 목표다. 그래서 홈은 기준과 결과, 판정을 표로 보여주고, 모든 프로젝트 카드에는 결과와 확인할 수 있는 자료를 적는다.

### whatidid와의 차이

| 항목 | whatidid | proofbook |
|---|---|---|
| 데이터 원천 | 프로젝트 폴더의 JSONL을 로컬 서버가 읽음 | 콘텐츠 파일 + GitHub API, 빌드 시 확정 |
| 상태 표시 | 로컬 포트 실행 여부 | 증거 배지: 레포, 재현 명령, 결과, 노트, 데모 |
| 분류 | 없음 | 유형(논문/수업/공모전/개인) × 상태(예정/진행/완료/보관) |
| 결과 노출 | 상세 화면 안쪽 | 카드에 핵심 수치 1개, 상세 맨 위에 결과 블록 |
| 로그 | 수동 기록 중심, 세부 수정까지 전부 | 커밋 자동 분류 + 수동 마일스톤, 기본은 마일스톤만 표시 |
| 연결 | 없음 | 논문 → 재현 → 확장 계보, 프로젝트 ↔ 노트 |

### 라우트

| 경로 | 내용 | 데이터 |
|---|---|---|
| `/` | 한 줄 소개, 대표 프로젝트 3개의 판정표(확인하려던 것·기준·결과·판정), 지금 하는 일, 최근 읽은 논문, 활동 히트맵 | projects, papers, github |
| `/projects` | 전체 목록, 유형·상태·기술 필터(1개 이상 있는 값만), 정렬(최신/대표) | projects |
| `/projects/[slug]` | 프로젝트 상세 (아래 명세) | projects, logs, github, papers, notes |
| `/papers` | 읽은 논문 목록, 주차 순, 분야 필터(2편 이상이고 분야가 2개 이상일 때) | papers |
| `/papers/[slug]` | 논문 노트 (11장 템플릿) + 연결된 프로젝트 | papers, projects |
| `/lineage` | 논문 → 재현 → 확장 계보 한 장 | papers, projects |
| `/notes` | 글 목록 (기존 devdiary 글 포함) | notes |
| `/notes/[slug]` | 글 본문 + 관련 프로젝트 | notes |
| `/timeline` | 학기·월 단위 타임라인 (프로젝트 시작/완료, 수상, 학회) | projects, events |
| `/about` | 이력 요약, 연락처, GitHub, 이력서 PDF 링크 | 정적 |
| `/rss.xml` | notes + papers 피드 | notes, papers |

### 프로젝트 카드 (목록)

- 1행: 제목. 바로 아래에 유형 · 상태 · 기간을 글자로 (결정 기록 0007)
- 2행: 한 줄 설명 (최대 60자)
- 3행: 핵심 결과 1개 (`headline`, 예: "CIFAR-10 정확도 81.2%, ResNet-18 대비 −6.1%p")
- 4행: "확인할 수 있는 것: 레포, 재현, 결과"처럼 있는 것만 글자로. 기술은 상세에서 보여준다

### 프로젝트 상세

위에서 아래 순서로 고정한다.

1. 헤더: 제목, 유형, 상태, 기간, 증거 표시 5개(레포·재현·결과·노트·데모, 채운 점 = 있음), 레포·데모 링크, 기술
2. 결과 블록: `headline`, 결과표(`results`), 대표 그림 1장
3. 계기: 왜 했는가, 2~3문장
4. 방법: 무엇을 어떻게, 단계 3~5개
5. 배운 점 / 한계: 각각 불릿 2~4개
6. 재현: 명령 한 줄, 환경(GPU, 시간)
7. 연결: 기반 논문, 관련 노트, 이어지는 프로젝트
8. 작업 로그: 기본은 마일스톤만, "전체 커밋 보기" 토글로 자동 로그 펼침, 유형 필터

6~8번 가운데 내용이 없는 것은 구역을 만들지 않고 맨 아래에 "아직 없는 것: …" 한 줄로 모은다.

### 논문 페이지

- 목록: 주차, 제목, 연도·학회, 분야, "재현 실험" 표시 (모두 글자)
- 상세: 서지 정보와 링크 → 한 줄 요약 → 11장 노트 템플릿 → 내 재현 결과 요약 → 연결 프로젝트

### 공통 규칙

- 한국어 우선. 영문 UI 전환은 이번 범위에서 제외한다.
- 라이트/다크 모드, 모바일 360px부터 깨지지 않게 한다.
- 비공개 프로젝트(`visibility: private`)는 레포 링크와 커밋 로그 없이 설명·결과만 보여준다.
- 하지 않는 것: 댓글, 로그인, 관리자 웹 UI, 포트 상태, 조회수.

## 6. 콘텐츠 데이터 스키마

콘텐츠는 다섯 컬렉션(projects, papers, notes, logs, events)이고, 모든 파일은 빌드 때 Zod 스키마로 검증되어 필수 필드가 빠지면 빌드가 실패한다. 이 실패가 2장의 완료 기준을 강제하는 장치다.

| 컬렉션 | 위치 | 형식 | 한 파일 = |
|---|---|---|---|
| projects | `src/content/projects/<slug>.md` | 프런트매터 + 본문(계기·방법·배운 점) | 프로젝트 1개 |
| papers | `src/content/papers/<slug>.md` | 프런트매터 + 노트 본문 | 논문 1편 |
| notes | `src/content/notes/<slug>.md` | 프런트매터 + 글 본문 | 글 1편 |
| logs | `src/content/logs/<project-slug>.yaml` | 항목 배열 | 프로젝트별 수동 마일스톤 |
| events | `src/content/events.yaml` | 항목 배열 | 수상·학회·자격증 등 타임라인 이벤트 |

아래 코드는 `src/content.config.ts`의 기준안이다. Astro 최신 버전의 loader API에 맞게 Claude Code가 문법만 조정한다. 필드 이름과 필수 여부는 바꾸지 않는다.

```typescript
import { defineCollection, reference, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    summary: z.string().max(60),            // 카드 한 줄 설명
    kind: z.enum(['paper', 'course', 'contest', 'personal']),
    status: z.enum(['planned', 'active', 'done', 'archived']),
    visibility: z.enum(['public', 'private']).default('public'),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),        // 없으면 진행 중
    week: z.string().regex(/^W\d{1,2}$/).optional(), // 방학 주차 (W0~W9)
    term: z.string(),                       // 예: '2026-winter', '2026-2'
    headline: z.string().optional(),        // 핵심 결과 1줄, done이면 필수(아래 refine)
    results: z.array(z.object({
      metric: z.string(),                   // 예: 'Top-1 acc (CIFAR-10)'
      value: z.string(),                    // 예: '81.2%'
      baseline: z.string().optional(),      // 비교 대상 값
      note: z.string().optional(),
    })).default([]),
    cover: image().optional(),              // 대표 그림
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/).optional(), // 'js-VEGA/vit-tiny'
    demo: z.string().url().optional(),
    reproduce: z.string().optional(),       // 재현 명령 한 줄
    compute: z.string().optional(),         // 예: 'Kaggle T4 x1, 2.5h'
    stack: z.array(z.string()).max(8),
    papers: z.array(reference('papers')).default([]),   // 기반 논문
    extends: reference('projects').optional(),           // 이어받은 프로젝트
    notes: z.array(reference('notes')).default([]),
    award: z.string().optional(),           // 예: '장려상'
    featured: z.boolean().default(false),   // 홈 대표 3개
    checks: z.array(z.object({              // 홈 판정표의 행 (결정 기록 0007)
      claim: z.string(),                    // 확인하려던 것
      criterion: z.string(),                // 기준
      result: z.string(),                   // 결과
      verdict: z.string(),                  // 판정, 항상 글자로 적는다
      met: z.boolean(),                     // 기준을 만족했는가
    })).default([]),
  }).refine(p => p.status !== 'done' || (p.headline && p.results.length > 0),
    { message: 'done 프로젝트는 headline과 results가 필수' })
    .refine(p => p.visibility === 'private' || p.status === 'planned' || !!p.repo,
    { message: 'public 프로젝트는 repo가 필수 (planned 제외)' }),
});

const papers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.string(),                    // '첫저자 et al.'
    venue: z.string(),                      // 'NeurIPS 2022'
    year: z.number().int(),
    arxiv: z.string().optional(),           // '2207.08815'
    url: z.string().url(),
    area: z.array(z.enum(['foundation', 'nlp', 'cv', 'multimodal', 'xai', 'efficiency', 'tabular'])),
    read: z.coerce.date(),                  // 다 읽은 날
    week: z.string().optional(),
    oneLine: z.string().max(80),            // 한 줄 요약
    reproduced: z.boolean().default(false),
    builds_on: z.array(reference('papers')).default([]), // 계보 그래프용
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),                    // 한 줄 요약
    date: z.coerce.date(),
    tags: z.array(z.string()).max(4),       // jslog-blog-writer 스킬의 태그 4개와 맞춤
    related: z.array(reference('projects')).default([]),
    legacyPath: z.string().optional(),      // devdiary v1 원래 URL, 리다이렉트 생성용
    draft: z.boolean().default(false),
  }),
});

const logEntry = z.object({
  date: z.coerce.date(),
  type: z.enum(['feat', 'fix', 'refactor', 'perf', 'exp', 'docs', 'chore', 'milestone']),
  title: z.string().max(60),
  detail: z.string().optional(),
});

const events = defineCollection({
  loader: file('./src/content/events.yaml'),
  schema: z.object({
    id: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['award', 'cert', 'club', 'course', 'talk']),
    title: z.string(),
    project: reference('projects').optional(),
  }),
});

// logs: 프로젝트별 YAML 파일, 파일명 = 프로젝트 slug, 내용 = logEntry 배열
// loader는 Claude Code가 glob/커스텀 중 맞는 쪽으로 구현

export const collections = { projects, papers, notes, events /*, logs */ };
```

### 프로젝트 파일 예시

수치는 형식 예시일 뿐 실제 결과가 아니다.

```markdown
---
title: ViT-Tiny from scratch
summary: CIFAR-10에서 ViT와 ResNet의 데이터 효율 비교
kind: paper
status: done
start: 2027-01-18
end: 2027-01-24
week: W4
term: 2026-winter
headline: "데이터 10%에서 ViT가 ResNet보다 X%p 낮음"
results:
  - { metric: "Top-1 acc (CIFAR-10, 100%)", value: "X%", baseline: "ResNet-18 Y%" }
repo: js-VEGA/vit-tiny-cifar
reproduce: "python train.py --config configs/vit_tiny.yaml"
compute: "Kaggle T4 x1"
stack: [PyTorch, timm, W&B]
papers: [vit-2020]
extends: mini-transformer
---

## 계기
...
## 방법
...
## 배운 점
...
## 한계
...
```

## 7. GitHub 연동 설계

`scripts/sync-github.ts`가 빌드 직전에 돌며, `repo`가 있는 public 프로젝트의 커밋과 계정 전체 기여 달력을 JSON으로 저장한다. 브라우저는 GitHub API를 절대 직접 호출하지 않는다.

### 가져오는 것

| 데이터 | API | 출력 파일 | 쓰는 곳 |
|---|---|---|---|
| 레포별 커밋 (최근 200개) | REST `GET /repos/{owner}/{repo}/commits` | `src/data/github/commits/<slug>.json` | 프로젝트 상세 작업 로그 |
| 레포 메타 (별, 언어, 마지막 push) | REST `GET /repos/{owner}/{repo}` | `src/data/github/repos.json` | 카드·상세 헤더 |
| 기여 달력 (최근 1년) | GraphQL `user.contributionsCollection.contributionCalendar` | `src/data/github/calendar.json` | 홈 히트맵 |

### 커밋 → 로그 유형 자동 분류

Conventional Commits 접두어를 보고 유형을 정한다. 앞으로 모든 레포에서 이 접두어로 커밋한다(Claude Code의 CLAUDE.md에 규칙으로 넣는다, 14장).

| 커밋 접두어 | 로그 유형 | 화면 라벨 |
|---|---|---|
| `feat:` | feat | 기능 추가 |
| `fix:` | fix | 버그 수정 |
| `refactor:` | refactor | 구조 개선 |
| `perf:` | perf | 성능 개선 |
| `exp:` | exp | 실험 (논문 프로젝트용 추가 유형) |
| `docs:` | docs | 문서 |
| `chore:` `build:` `ci:` `test:` `style:` | chore | 설정/환경 |
| 접두어 없음 | chore | 설정/환경 |

버리는 커밋: merge 커밋, 작성자가 bot인 커밋, 메시지가 `wip`로 시작하는 커밋. 화면에는 메시지 첫 줄만 최대 60자로 보여주고 커밋 링크를 걸다.

### 수동 로그와 합치기

- `logs/<slug>.yaml`의 수동 항목(주로 `milestone`, `exp`)과 커밋 로그를 날짜 순으로 합친다.
- 상세 화면 기본 보기는 `milestone`과 `exp`만, 토글을 켜면 전체를 보여준다. whatidid의 "모바일 글씨 크기 축소" 같은 로그가 첫 화면을 덮지 않게 하려는 것이다.
- 수동 항목은 CLI로 추가한다: `npm run log -- <slug> milestone "재현 정확도 논문 수치의 95% 도달"`. 스크립트가 오늘 날짜를 넣어 YAML에 추가한다.

### 인증과 실패 처리

- 토큰: fine-grained PAT, 권한은 public 레포 읽기 전용. Actions secret `GH_READ_TOKEN`으로만 주입하고 코드·로그에 찍지 않는다.
- 로컬 개발에서 토큰이 없으면 동기화를 건너뛰고 마지막으로 커밋된 JSON을 쓴다.
- API가 실패하면 기존 JSON을 유지하고 빌드는 계속한다. 경고는 Actions 요약에 남긴다.
- `visibility: private` 프로젝트는 동기화 대상에서 빠진다. 기여 달력은 GitHub 프로필 설정에 따라 비공개 기여 건수가 숫자로만 포함될 수 있다.

## 8. 레포 구조, 빌드, 배포

사이트는 `js-VEGA/proofbook` 레포 하나이고, 콘텐츠 파일이 바뀌거나 하루가 지나면 Actions가 다시 빌드해 배포한다.

*(그림: 빌드·배포 파이프라인 · 5단계, 실패 분기 1개)*

스키마 검증 실패는 의도된 차단이다. 완료 기준을 못 채운 프로젝트가 `done`으로 올라가는 것을 막는다.

### 디렉터리 구조

```text
proofbook/
├─ CLAUDE.md                     # Claude Code 규칙 (14장)
├─ docs/
│  ├─ plan.md                    # 이 문서
│  ├─ tasks.md                   # 마일스톤별 작업 체크리스트
│  └─ decisions/NNNN-<제목>.md   # 결정 기록 (11장)
├─ astro.config.mjs
├─ src/
│  ├─ content.config.ts          # 6장 스키마
│  ├─ content/
│  │  ├─ projects/*.md
│  │  ├─ papers/*.md
│  │  ├─ notes/*.md              # devdiary v1 글 이관 포함
│  │  ├─ logs/<project-slug>.yaml
│  │  └─ events.yaml
│  ├─ data/github/               # sync 스크립트 출력, 커밋해서 보관
│  │  ├─ repos.json
│  │  ├─ calendar.json
│  │  └─ commits/<slug>.json
│  ├─ lib/                       # github.ts, logs.ts(병합), lineage.ts(계보 그래프)
│  ├─ components/                # ProjectCard, EvidenceBadges, ResultBlock,
│  │                             # LogList, Heatmap, LineageGraph, FilterBar
│  ├─ layouts/                   # Base, Project, Paper, Note
│  └─ pages/                     # 5장 라우트 그대로
├─ scripts/
│  ├─ sync-github.ts             # 7장
│  ├─ add-log.ts                 # npm run log
│  ├─ new.ts                     # npm run new -- project|paper <slug> (템플릿 생성)
│  └─ export-devdiary.ts         # v1 글 → notes 변환 (1회용)
├─ public/_redirects             # v1 URL → /notes/<slug>
└─ .github/workflows/deploy.yml
```

### deploy.yml 동작

1. 트리거: `schedule` 매일 21:00 UTC(06:00 KST), `push` to `main`, `workflow_dispatch`.
2. `npm ci` 후 `npm run sync`를 `GH_READ_TOKEN`과 함께 실행한다.
3. `src/data/github/`가 바뀌었으면 `chore(data): sync github [skip ci]`로 커밋해 되돌려 올린다. `[skip ci]`로 무한 루프를 막는다.
4. `npm run build` = `astro check` → `astro build` → `pagefind --site dist`.
5. 성공하면 호스팅에 배포한다. 실패하면 여기서 멈추고 이전 배포가 그대로 남는다.

### npm 스크립트

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 로컬 개발 서버 |
| `npm run sync` | GitHub 데이터 갱신 (토큰 없으면 건너뜀) |
| `npm run build` | 타입 검사, 빌드, 검색 색인 |
| `npm run log -- <slug> <type> "<title>"` | 수동 로그 1줄 추가 |
| `npm run new -- project <slug>` | 프로젝트 md 템플릿 생성 |
| `npm run new -- paper <slug>` | 논문 노트 md 템플릿 생성 (11장 템플릿) |

## 9. 사이트 마일스톤과 완료 기준

사이트는 MVP를 먼저 배포하고, 이후에는 마일스톤마다 반나절(약 4시간)씩만 써서 완성한다. 아래 범위 밖 기능은 나중으로 미룬다.

| 마일스톤 | 범위 |
|---|---|
| M1 MVP | 스키마, `/projects` 목록·상세, `/about`, 시드 프로젝트 3개, 배포 |
| M2 GitHub | `sync-github.ts`, 로그 병합, 홈 히트맵, Actions 자동 배포 |
| M3 논문 | `/papers` 목록·상세, `/lineage`, `npm run new` |
| M4 이관 | devdiary v1 글 이관, 리다이렉트, `/timeline`, 검색, RSS |

### M1 완료 기준

- `npm run build`가 경고 없이 통과한다.
- 필수 필드를 뺀 프로젝트 파일을 넣으면 빌드가 실패하고, 오류 메시지가 빠진 필드를 가리킨다.
- 시드 프로젝트 3개(proofbook 자신, 해썹 공모전, `naeil-ai-jindan`)가 목록과 상세에 나온다.
- 목록에서 유형·상태 필터가 URL 쿼리(`?kind=contest`)로 동작하고 새로고침해도 유지된다.
- 모바일 360px, 데스크톱 1440px에서 가로 스크롤이 생기지 않는다.
- Lighthouse 성능·접근성 90점 이상이다.
- 임시 주소(호스팅 기본 도메인)에 배포되어 있다. jslog.xyz 전환은 M4에서 한다.

### M2 완료 기준

- Actions가 매일 06:00 KST에 돌고, 수동 실행도 된다.
- `feat:` 커밋이 "기능 추가" 라벨로 상세 페이지에 나온다.
- 토큰 없이 로컬 빌드해도 실패하지 않는다.
- private 프로젝트의 커밋은 어디에도 나오지 않는다.

### M3 완료 기준

- 논문 노트 2편과 관련 프로젝트가 서로 링크된다.
- `/lineage`가 `builds_on`과 `extends`로 그래프를 그린다. 노드는 논문·프로젝트 두 종류다.

### M4 완료 기준

- v1 글 전체가 `/notes`에 있고, v1 URL 3개를 무작위로 열면 새 주소로 301 이동한다.
- jslog.xyz가 v2를 가리키고, v1 서버를 내렸다.
- 검색창에서 "LoRA"를 치면 관련 논문·프로젝트·글이 나온다.

## 10. (비공개)

비공개 문서로 옮김

## 11. 논문 읽기·재현 프로토콜

매주 같은 순서로 읽고, 같은 템플릿으로 기록하고, 같은 레포 구조로 재현한다. 형식을 고정해야 매주 1편을 유지할 수 있다.

### 읽기: 3단계 (월~화)

1. **1차 (30분)**: 제목, 초록, 그림·표, 결론만 본다. "이 논문이 푸는 문제와 주장 한 문장"을 쓴다.
2. **2차 (2~3시간)**: 본문을 읽되 증명은 건너뛴다. 모르는 개념을 목록으로 적고, 하나씩 찾아 노트에 한 줄씩 정리한다.
3. **3차 (2~3시간)**: 방법 섹션의 수식과 실험 설정(데이터, 하이퍼파라미터, 지표)을 재현할 수 있을 만큼 정리한다. 이 단계가 끝나야 수요일 구현을 시작한다.

### 논문 노트 템플릿

"사전 지식, 한계점, 기여점"을 항목으로 둔다. `npm run new -- paper <slug>`가 이 템플릿을 만든다.

```markdown
## 한 줄 요약
(문제 + 방법 + 결과를 한 문장)

## 사전 지식
- 이 논문을 읽기 전에 알아야 했던 개념과, 내가 몰랐던 것

## 문제 설정
- 기존 방법의 무엇이 부족했나

## 핵심 아이디어
- 방법의 핵심 1~3개, 핵심 수식 1개

## 기여점
- 저자가 주장하는 기여 / 내가 보기에 실제 기여

## 실험
- 데이터, 지표, 비교 대상, 핵심 결과 표 1개 요약

## 한계점
- 저자가 인정한 한계 / 내가 찾은 한계

## 내 재현
- 범위, 논문 수치와의 차이, 차이의 이유

## 다음에 읽을 것
- 이 논문이 인용했거나 이 논문을 이은 논문 1~2편
```

### 재현 규칙

- **범위 먼저 줄이기**: 화요일 밤에 "논문의 어느 표, 어느 행을 재현하는가"를 정한다. 전체 재현은 목표가 아니다.
- **허용 오차**: 논문 수치와의 차이가 크면 그 이유(데이터 크기, 학습 시간, 하이퍼파라미터)를 노트의 "내 재현"에 쓴다. 차이를 설명하면 실패가 아니다.
- **시간 제한**: 목요일 정오까지 기본 재현이 안 되면 범위를 더 줄인다(데이터 축소, 작은 모델, 공식 구현 사용). 일요일 버퍼를 넘기지 않는다.
- **고정할 것**: 시드, 설정 파일(`configs/*.yaml`), 라이브러리 버전(`requirements.txt`), 결과 CSV.
- **기록**: 모든 실험 결과는 `results/*.csv`로 남기고 그림은 이 CSV에서만 그린다. W&B는 선택이다.
- **AI 도구 사용**: Claude Code로 보일러플레이트와 디버깅을 하는 건 허용한다. 모델 핵심 부분(attention, LoRA 레이어, 디코딩 수식)은 직접 쓰고, README에 어떤 부분을 AI와 같이 했는지 한 줄 적는다.

### 프로젝트 레포 템플릿

GitHub에 템플릿 레포 `js-VEGA/paper-project-template`를 하나 만들고 매주 이것으로 시작한다.

```text
<project>/
├─ README.md          # 문제 · 방법 · 결과표 · 그림 · 한계 · 재현 명령
├─ configs/           # 실험별 yaml
├─ src/               # 모델, 데이터, 학습 코드
├─ scripts/           # download_data.sh, run_all.sh
├─ notebooks/         # 탐색용, 결과는 여기서 만들지 않음
├─ docs/decisions/    # 결정 기록
├─ results/           # csv, figures/
├─ requirements.txt
└─ LICENSE            # MIT (데이터는 포함하지 않음)
```

README 첫 화면에는 headline 한 줄, 결과표, 그림 1장이 와야 한다. proofbook 프로젝트 파일의 `headline`, `results`와 같은 내용이다.

### 결정 기록 (화요일, 그리고 범위를 바꿀 때마다)

재현 범위를 정하거나 무언가를 버릴 때 한 장으로 남긴다. 파일은 `docs/decisions/NNNN-<제목>.md`(번호는 레포마다 0001부터)이고, proofbook 레포와 논문 프로젝트 레포에 같은 형식을 쓴다.

```markdown
# NNNN. <결정 한 줄>

- 날짜: YYYY-MM-DD
- 상태: 채택 | 대체됨(→ NNNN) | 폐기

## 상황
무엇을 정해야 했나. 제약(시간, GPU, 데이터)은 무엇이었나.

## 선택지
- A: ... (장점 / 단점)
- B: ...

## 결정
무엇을 골랐고, 무엇을 버렸나.

## 근거
숫자나 사실로. 추정이면 추정이라고 쓴다.

## 다시 볼 조건
어떤 결과가 나오면 이 결정을 바꾸나.
```

### 다음 주 논문 고르는 기준 (일요일)

1. 이번 주 결과물을 다음 주에 재사용할 수 있는가
2. T4 한 장, 실험 시간 10시간 안에 핵심 표 1행을 재현할 수 있는가
3. 공식 코드나 신뢰할 만한 재구현이 있는가 (막힐 때 비교용)

10장 표와 다른 논문으로 바꿔도 된다. 대신 세 기준을 결정 기록 한 장으로 남기고 바꾼다.

## 12. (비공개)

비공개 문서로 옮김

## 13. (비공개)

비공개 문서로 옮김

## 14. Claude Code 인계

코딩은 Claude Code 세션에서 하고, 세션을 넘어가도 규칙이 유지되도록 각 레포의 `CLAUDE.md`에 아래 내용을 넣는다. 실제 파일은 이 문서와 함께 전달되는 `CLAUDE.md`, `docs/tasks.md`, `docs/sessions.md`, `docs/decisions/`, `templates/paper-project/`에 있다. 아래는 요약이다.

### proofbook 레포 CLAUDE.md

```markdown
# proofbook

개인 프로젝트·논문·노트 아카이브. Astro 정적 사이트, 서버 없음.
설계 문서: docs/plan.md (이 파일과 충돌하면 docs/plan.md가 기준)

## 절대 규칙
- 서버 런타임(Express, API 라우트, SSR) 추가 금지. output: 'static' 유지.
- 브라우저에서 GitHub API 직접 호출 금지. 데이터는 scripts/sync-github.ts가 빌드 전에 만든다.
- src/content.config.ts의 필드 이름·필수 여부를 바꾸려면 먼저 나에게 물어본다.
- 토큰·비밀값을 코드, 로그, 커밋에 넣지 않는다. GH_READ_TOKEN은 환경변수로만.
- visibility: private 프로젝트의 repo, 커밋은 어떤 페이지에도 출력하지 않는다.

## 커밋
- Conventional Commits: feat|fix|refactor|perf|exp|docs|chore(scope): 한국어 요약 60자 이내
- 한 커밋 = 한 가지 변경

## 완료 확인
- 작업을 끝냈다고 말하기 전에 npm run build를 실행하고 결과를 보여준다.
- UI 변경은 360px, 1440px 두 폭에서 확인한다.

## 설명 방식
- 새로 나온 Astro/TS 문법은 한 줄 반말 주석으로 설명 (예: // getCollection : 컬렉션 전체를 타입 붙여서 가져오는 함수)
- 클래스·타입 개념은 C++와 비교 가능하면 비교한다.
```

### 세션 순서와 첫 프롬프트

M1은 세션 3개로 나눈다. 한 세션에 하나씩만 맡기면 리뷰하기 쉽다.

1. **세션 1: 뼈대와 스키마**
2. **세션 2: 목록·상세 페이지와 디자인**. 시작할 때 frontend-design 스킬로 디자인 방향을 먼저 정한다.
3. **세션 3: 배포와 시드 콘텐츠**

각 세션의 첫 프롬프트 최신본은 `docs/sessions.md`에 있다. 아래와 다르면 그쪽을 따른다.

세션 1 첫 프롬프트:

```text
docs/plan.md를 읽고 proofbook의 M1 중 "뼈대와 스키마"만 진행해줘.

범위:
1. npm create astro@latest로 빈 프로젝트 생성 (TypeScript strict, output static)
2. plan.md 6장 스키마대로 src/content.config.ts 작성. 최신 Astro loader API에 맞게 문법만 조정하고 필드는 바꾸지 마.
3. plan.md 8장 디렉터리 구조대로 빈 폴더와 placeholder 생성
4. 샘플 콘텐츠: 프로젝트 2개(하나는 done, 하나는 planned), 논문 1개, 노트 1개
5. 일부러 headline이 빠진 done 프로젝트를 넣어 빌드가 실패하는지 확인하고, 확인 후 그 파일은 지워줘

하지 말 것: 페이지 디자인, GitHub 연동, 배포.
끝나면 npm run build 결과와 만든 파일 목록을 보여줘.
```

세션 2 첫 프롬프트:

```text
docs/plan.md 5장 대로 /projects 목록과 /projects/[slug] 상세, /about을 만들어줘.
먼저 frontend-design 스킬로 디자인 방향 2가지를 제안하고 내가 고르면 진행해.
조건: 한국어 본문, 라이트/다크, 360px~1440px, 카드 필드 순서는 5장 그대로.
필터는 URL 쿼리(?kind=, ?status=)로 동작하고 JS가 꺼져도 전체 목록은 보여야 해.
끝나면 npm run build 결과와 두 폭 스크린샷을 보여줘.
```

세션 3 첫 프롬프트:

```text
docs/plan.md 8장 deploy.yml을 만들고 정적 호스팅에 배포해줘. 호스팅은 Cloudflare Pages와 Vercel 중
현재 무료 플랜 조건을 확인해서 추천하고 내 확인을 받은 뒤 진행해.
jslog.xyz DNS는 아직 바꾸지 마 (M4에서 함).
시드 프로젝트 3개 파일은 내가 내용을 줄 테니 템플릿만 만들어줘: proofbook, haccp-contest, naeil-ai-jindan.
```

### 논문 프로젝트 레포 CLAUDE.md (템플릿 레포에 포함)

```markdown
# <프로젝트 이름>

## 역할 분담
- 모델 핵심(attention, LoRA 레이어, 디코딩 수식 등)은 내가 직접 쓴다. 너는 리뷰와 버그 설명만.
- 데이터 로더, 학습 루프 보일러플레이트, 로깅, 그림 그리기는 네가 써도 된다.

## 실험 규칙
- 모든 설정은 configs/*.yaml, 시드 고정, 결과는 results/*.csv
- 그림은 results/*.csv에서만 그린다
- T4 16GB 한 장 기준. 넘으면 먼저 말해줘.

## 커밋
- feat|fix|refactor|perf|exp|docs|chore: 한국어 요약. 실험 실행 기록은 exp:

## 완료
- README의 재현 명령 한 줄로 results가 다시 만들어지는지 확인하고 끝낸다.
```

## 15. (비공개)

비공개 문서로 옮김

## 16. 출처

- whatidid · 개인 프로젝트 & 작업 아카이브 (비교 대상, 2026-12-11 확인)
- Astro 6 발표
- Kaggle GPU 주간 할당 안내 (Notre Dame CSE 40657)
- 논문 원문은 착수 시 arXiv에서 확인한다.
- Grinsztajn 2022 공식 벤치마크 코드: GitHub `LeoGrin/tabular-benchmark` (suite 번호는 착수 시 확인)
