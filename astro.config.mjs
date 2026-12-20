// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // output: 'static' : 서버 없이 빌드 때 HTML을 전부 만들어 두는 모드 (CLAUDE.md 절대 규칙, 바꾸지 말 것)
  output: 'static',
});
