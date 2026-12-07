import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // npm test (Vitest) 설정: 브라우저 대신 jsdom 에서 컴포넌트를 그려 봄
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    restoreMocks: true, // 테스트마다 vi.spyOn 을 원래대로
    // 과제 테스트(tasks/tests)는 '@target/과제파일' 을 import 함
    //  npm run test:task     → tasks/ 의 내 코드를 검사
    //  npm run test:solution → solutions/ 의 풀이를 검사
    alias: {
      '@target': fileURLToPath(new URL(process.env.TARGET === 'solutions' ? './solutions' : './tasks', import.meta.url)),
    },
  },
})
