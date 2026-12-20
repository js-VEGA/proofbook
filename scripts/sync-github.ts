// GitHub 데이터 동기화. docs/plan.md 7장. 빌드 직전에 돌고, 브라우저는 GitHub API를 직접 부르지 않는다.
//   - 레포 메타   → src/data/github/repos.json
//   - 최근 커밋   → src/data/github/commits/<slug>.json (최대 200개)
//   - 기여 달력   → src/data/github/calendar.json
// 규칙: GH_READ_TOKEN이 없으면 건너뛰고 기존 JSON을 쓴다. API가 실패해도 기존 JSON을 유지하고 빌드는 계속한다.
//       visibility: private 프로젝트는 동기화하지 않고, 남아 있던 데이터 파일도 지운다. 토큰은 로그에 찍지 않는다.
import { readdir, readFile, writeFile, mkdir, rm, appendFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { isDropped, type StoredCommit } from '../src/lib/commits.ts';

const ROOT = process.cwd();
const PROJECTS_DIR = join(ROOT, 'src', 'content', 'projects');
const DATA_DIR = join(ROOT, 'src', 'data', 'github');
const COMMITS_DIR = join(DATA_DIR, 'commits');
const MAX_COMMITS = 200;
const warnings: string[] = [];

function warn(msg: string) {
  warnings.push(msg);
  console.warn(`[sync] 경고: ${msg}`);
}

// process.env : 환경변수. 토큰은 코드에 두지 않고 여기로만 받는다 (CLAUDE.md 절대 규칙).
const token = process.env.GH_READ_TOKEN;
if (!token) {
  console.log('[sync] GH_READ_TOKEN이 없어 동기화를 건너뜁니다. 마지막으로 커밋된 JSON을 그대로 씁니다.');
  process.exit(0);
}

async function gh<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'proofbook-sync',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`);
  return (await res.json()) as T;
}

// 내용이 바뀐 때만 쓴다 (매일 도는 동기화가 의미 없는 diff를 만들지 않게)
async function writeJson(file: string, data: unknown) {
  const next = JSON.stringify(data, null, 2) + '\n';
  const prev = existsSync(file) ? await readFile(file, 'utf-8') : '';
  if (prev !== next) {
    await mkdir(join(file, '..'), { recursive: true });
    await writeFile(file, next);
    console.log(`[sync] 갱신: ${file.replace(ROOT, '.')}`);
  }
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

interface Target {
  slug: string;
  repo: string;
  isPublic: boolean;
}

// 프로젝트 md의 프런트매터(--- 사이)만 읽어 repo·visibility를 얻는다. Astro 밖에서 도는 스크립트라 직접 파싱한다.
async function readProjects(): Promise<Target[]> {
  const out: Target[] = [];
  for (const f of await readdir(PROJECTS_DIR)) {
    if (!f.endsWith('.md')) continue;
    const text = await readFile(join(PROJECTS_DIR, f), 'utf-8');
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) continue;
    const fm = parseYaml(m[1]) as { repo?: string; visibility?: string };
    if (!fm.repo) continue;
    out.push({ slug: f.replace(/\.md$/, ''), repo: fm.repo, isPublic: (fm.visibility ?? 'public') === 'public' });
  }
  return out;
}

interface ApiRepo {
  stargazers_count: number;
  language: string | null;
  pushed_at: string;
  html_url: string;
  archived: boolean;
}
interface ApiCommit {
  sha: string;
  html_url: string;
  commit: { message: string; author: { date: string } | null };
  author: { login: string; type: string } | null;
  parents: unknown[];
}

async function syncRepo(t: Target, repos: Record<string, unknown>) {
  try {
    const meta = await gh<ApiRepo>(`/repos/${t.repo}`);
    repos[t.slug] = {
      repo: t.repo,
      url: meta.html_url,
      stars: meta.stargazers_count,
      language: meta.language,
      pushedAt: meta.pushed_at,
      archived: meta.archived,
    };
  } catch (e) {
    warn(`${t.slug}: 레포 메타를 못 가져와 기존 값을 유지합니다 (${(e as Error).message})`);
  }

  try {
    const kept: StoredCommit[] = [];
    // 페이지당 100개씩, 거르고 남은 게 200개가 될 때까지 최대 5페이지
    for (let page = 1; page <= 5 && kept.length < MAX_COMMITS; page++) {
      const list = await gh<ApiCommit[]>(`/repos/${t.repo}/commits?per_page=100&page=${page}`);
      for (const c of list) {
        const message = c.commit.message.split('\n')[0].trim();
        if (isDropped({ message, parents: c.parents.length, authorLogin: c.author?.login, authorType: c.author?.type })) continue;
        kept.push({ sha: c.sha, date: c.commit.author?.date ?? '', url: c.html_url, message });
        if (kept.length >= MAX_COMMITS) break;
      }
      if (list.length < 100) break;
    }
    await writeJson(join(COMMITS_DIR, `${t.slug}.json`), kept);
  } catch (e) {
    warn(`${t.slug}: 커밋을 못 가져와 기존 값을 유지합니다 (${(e as Error).message})`);
  }
}

async function syncCalendar() {
  const query = `query { viewer { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
  const levels: Record<string, number> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  try {
    const res = await gh<{
      data?: { viewer: { contributionsCollection: { contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[] } } } };
      errors?: unknown;
    }>('/graphql', { method: 'POST', body: JSON.stringify({ query }), headers: { 'Content-Type': 'application/json' } });
    const cal = res.data?.viewer.contributionsCollection.contributionCalendar;
    if (!cal) throw new Error('응답에 달력이 없음');
    const days = cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] ?? 0 }));
    await writeJson(join(DATA_DIR, 'calendar.json'), { total: cal.totalContributions, days });
  } catch (e) {
    warn(`기여 달력을 못 가져와 기존 값을 유지합니다 (${(e as Error).message})`);
  }
}

const projects = await readProjects();
const repos = await readJson<Record<string, unknown>>(join(DATA_DIR, 'repos.json'), {});

// private으로 바뀐 프로젝트가 남긴 데이터는 지운다 (커밋된 JSON으로도 새지 않게)
for (const p of projects.filter((p) => !p.isPublic)) {
  delete repos[p.slug];
  await rm(join(COMMITS_DIR, `${p.slug}.json`), { force: true });
}
const targets = projects.filter((p) => p.isPublic);
console.log(`[sync] 대상 프로젝트 ${targets.length}개 (private ${projects.length - targets.length}개 제외)`);
for (const t of targets) await syncRepo(t, repos);
await writeJson(join(DATA_DIR, 'repos.json'), repos);
await syncCalendar();

if (warnings.length > 0 && process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `### GitHub 동기화 경고\n${warnings.map((w) => `- ${w}`).join('\n')}\n`);
}
console.log(`[sync] 끝 (경고 ${warnings.length}개)`);
