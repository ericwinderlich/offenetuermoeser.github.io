import { defineConfig } from 'vitest/config';
// Mac mit 16 GB: höchstens 4 Arbeiter
export default defineConfig({ test: { include: ['tests/**/*.test.js'], maxWorkers: 4, minWorkers: 1 } });
