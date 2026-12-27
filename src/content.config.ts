// 기준안: docs/plan.md 6장. 필드 이름·필수 여부는 바꾸지 않는다 (바꾸려면 먼저 물어볼 것).
// 6장 원문에서 Astro 7 문법에 맞춰 조정한 곳은 아래 "조정" 주석으로 표시했다.
import { defineCollection, reference } from 'astro:content';
// 조정: Astro 7은 Zod 4를 쓰고 z를 'astro/zod'에서 가져온다 (astro:content의 z는 옛 호환용)
import { z } from 'astro/zod';
import { glob, file } from 'astro/loaders';
import type { Loader } from 'astro/loaders';
import { readdir, readFile } from 'node:fs/promises';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

// defineCollection : 컬렉션 하나(= DB 테이블 비슷한 것)를 선언하는 함수. loader가 데이터를 읽고 schema가 검증한다.
// z.object(...)    : Zod 스키마. C++로 치면 struct 정의 + 런타임 검증기를 합친 것. 필드가 없거나 타입이 틀리면 빌드가 실패한다.
// reference('x')   : 다른 컬렉션 항목의 id를 가리키는 외래키. 존재하지 않는 id면 빌드가 실패한다.

// 조정: glob 로더는 폴더에 .md가 하나도 없으면 빌드 때마다 경고를 낸다 (papers·notes는 M3·M4 전까지 비어 있다).
// 빈 폴더면 조용히 빈 컬렉션으로 두고, 파일이 있으면 원래 glob 로더에 맡긴다.
// 주의: 비어 있던 폴더에 첫 파일을 넣을 때는 dev 서버를 한 번 껐다 켜야 한다 (감시가 로드 때 등록되므로).
// ...inner : 객체 펼치기. inner의 필드를 복사한 뒤 load만 덮어쓴다. C++의 상속에서 가상 함수 하나만 override하는 것과 비슷하다.
function mdLoader(base: string): Loader {
  const inner = glob({ pattern: '*.md', base });
  const hasFiles = () => existsSync(base) && readdirSync(base).some((f) => f.endsWith('.md'));
  return {
    ...inner,
    load: async (ctx) => {
      if (!hasFiles()) {
        ctx.store.clear();
        return;
      }
      return inner.load(ctx);
    },
  };
}

const projects = defineCollection({
  loader: mdLoader('./src/content/projects'),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        summary: z.string().max(60), // 카드 한 줄 설명
        kind: z.enum(['paper', 'course', 'contest', 'personal']),
        status: z.enum(['planned', 'active', 'done', 'archived']),
        visibility: z.enum(['public', 'private']).default('public'),
        start: z.coerce.date(),
        end: z.coerce.date().optional(), // 없으면 진행 중
        week: z.string().regex(/^W\d{1,2}$/).optional(), // 방학 주차 (W0~W9)
        term: z.string(), // 예: '2026-winter', '2026-2'
        headline: z.string().optional(), // 핵심 결과 1줄, done이면 필수(아래 refine)
        results: z
          .array(
            z.object({
              metric: z.string(), // 예: 'Top-1 acc (CIFAR-10)'
              value: z.string(), // 예: '81.2%'
              baseline: z.string().optional(), // 비교 대상 값
              note: z.string().optional(),
            }),
          )
          .default([]),
        cover: image().optional(), // 대표 그림
        repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/).optional(), // 'js-VEGA/vit-tiny'
        demo: z.url().optional(),
        reproduce: z.string().optional(), // 재현 명령 한 줄
        compute: z.string().optional(), // 예: 'Kaggle T4 x1, 2.5h'
        stack: z.array(z.string()).max(8),
        papers: z.array(reference('papers')).default([]), // 기반 논문
        extends: reference('projects').optional(), // 이어받은 프로젝트
        notes: z.array(reference('notes')).default([]),
        award: z.string().optional(), // 예: '장려상'
        featured: z.boolean().default(false), // 홈 대표 3개
        // 홈 판정표의 행. 무엇을 확인하려 했고(claim) 기준·결과·판정이 무엇인지 (결정 기록 0007)
        checks: z
          .array(
            z.object({
              claim: z.string(), // 확인하려던 것
              criterion: z.string(), // 기준
              result: z.string(), // 결과
              verdict: z.string(), // 판정. 색만으로 구분하지 않게 항상 글자로 적는다
              met: z.boolean(), // 기준을 만족했는가. true인 판정만 파란색
            }),
          )
          .default([]),
      })
      // refine : 필드 하나로는 못 거는 "필드 사이의 규칙"을 거는 검증. 이 두 줄이 plan.md 2장 완료 기준을 빌드로 강제한다.
      .refine((p) => p.status !== 'done' || (p.headline && p.results.length > 0), {
        message: 'done 프로젝트는 headline과 results가 필수',
        path: ['headline'], // path : 오류 메시지가 가리킬 필드. 없으면 위치가 비어서 나온다
      })
      .refine((p) => p.visibility === 'private' || p.status === 'planned' || !!p.repo, {
        message: 'public 프로젝트는 repo가 필수 (planned 제외)',
        path: ['repo'],
      }),
});

const papers = defineCollection({
  loader: mdLoader('./src/content/papers'),
  schema: z.object({
    title: z.string(),
    authors: z.string(), // '첫저자 et al.'
    venue: z.string(), // 'NeurIPS 2022'
    year: z.number().int(),
    arxiv: z.string().optional(), // '2207.08815'
    url: z.url(),
    area: z.array(z.enum(['foundation', 'nlp', 'cv', 'multimodal', 'xai', 'efficiency', 'tabular'])),
    read: z.coerce.date(), // 다 읽은 날
    week: z.string().optional(),
    oneLine: z.string().max(80), // 한 줄 요약
    reproduced: z.boolean().default(false),
    builds_on: z.array(reference('papers')).default([]), // 계보 그래프용
  }),
});

const notes = defineCollection({
  loader: mdLoader('./src/content/notes'),
  schema: z.object({
    title: z.string(),
    summary: z.string(), // 한 줄 요약
    date: z.coerce.date(),
    tags: z.array(z.string()).max(4), // jslog-blog-writer 스킬의 태그 4개와 맞춤
    related: z.array(reference('projects')).default([]),
    legacyPath: z.string().optional(), // devdiary v1 원래 URL, 리다이렉트 생성용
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
  // file() : YAML/JSON 파일 하나를 항목 배열로 읽는 로더. 각 항목에 id가 있어야 한다.
  loader: file('./src/content/events.yaml'),
  schema: z.object({
    id: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['award', 'cert', 'club', 'course', 'talk']),
    title: z.string(),
    project: reference('projects').optional(),
  }),
});

// logs: 프로젝트별 YAML 파일, 파일명 = 프로젝트 slug, 내용 = logEntry 배열 (6장).
// 조정: 최상위가 배열인 YAML은 glob/file 로더가 못 읽으므로 작은 커스텀 로더를 쓴다.
//   항목 id = 파일명(프로젝트 slug), data = { entries: logEntry[] }
// Loader : { name, load(context) } 모양의 객체. C++의 인터페이스(순수 가상 클래스)를 구현하는 것과 비슷하다.
const LOGS_DIR = join(process.cwd(), 'src', 'content', 'logs');

function logsLoader(): Loader {
  return {
    name: 'proofbook-logs',
    load: async ({ store, parseData, generateDigest, logger }) => {
      store.clear();
      const files = (await readdir(LOGS_DIR)).filter((f) => f.endsWith('.yaml'));
      for (const f of files) {
        const id = f.replace(/\.yaml$/, '');
        const raw = parseYaml(await readFile(join(LOGS_DIR, f), 'utf-8')) ?? [];
        if (!Array.isArray(raw)) {
          logger.error(`${f}: 최상위가 배열이어야 한다`);
          continue;
        }
        const data = await parseData({ id, data: { entries: raw } });
        store.set({ id, data, digest: generateDigest(data) });
      }
    },
  };
}

const logs = defineCollection({
  loader: logsLoader(),
  schema: z.object({ entries: z.array(logEntry) }),
});

// export const collections : Astro가 이 이름으로 설정을 찾는다. 키 이름 = getCollection('키')의 인자.
export const collections = { projects, papers, notes, logs, events };
