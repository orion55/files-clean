import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/main.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node24.20.0',
  outDir: 'dist',
  clean: true,
  sourcemap: false,
  minify: true,
  // Bundle runtime deps into dist so node_modules is not required at runtime
  noExternal: ['dotenv', 'zod', 'winston', 'winston-daily-rotate-file'],
});
