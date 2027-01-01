import { defineConfig } from 'vitest/config';
import path from 'path';

// Tests run without the module-builder preset: it only shapes the federated build.
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
