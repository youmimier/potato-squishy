import { defineConfig } from 'vite';

/**
 * Dedicated Douyin Mini Game (`minigame/bundle.js`) production builder.
 * Outputs a single self-contained ES2020 IIFE bundle with ZERO React/R3F/Drei DOM overhead
 * so the `minigame/` directory can be imported straight into ByteDance IDE (抖音开发者工具)!
 */
export default defineConfig({
  define: {
    'import.meta.env.DEV': JSON.stringify(false),
    'import.meta.env.PROD': JSON.stringify(true),
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    target: 'es2020',
    outDir: 'minigame',
    emptyOutDir: false,
    sourcemap: false,
    minify: 'esbuild',
    lib: {
      entry: 'src/douyin/main.ts',
      name: 'PotatoSquishyDouyin',
      formats: ['iife'],
      fileName: () => 'bundle.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
