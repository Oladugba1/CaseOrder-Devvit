import path from 'node:path';
import { defineConfig } from 'vite';

/**
 * Devvit 服务端构建：输出单个 CJS 文件。
 * 必须走 SSR 模式 —— 否则 Vite 会按 browser 条件解析 @devvit/web/server，
 * 拿到的是「在客户端误引用服务端代码」的报错桩，构建直接失败。
 */
export default defineConfig({
  ssr: {
    noExternal: true,
    target: 'node',
  },
  build: {
    ssr: path.resolve(import.meta.dirname, 'src/server/index.ts'),
    outDir: 'dist/server',
    emptyOutDir: true,
    target: 'node20',
    minify: false,
    rollupOptions: {
      external: [/^node:/],
      output: {
        format: 'cjs',
        entryFileNames: 'index.cjs',
      },
    },
  },
});
