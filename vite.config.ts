import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nerdlySeoPlugin } from './scripts/nerdlySeoPlugin';

export default defineConfig({
  plugins: [react(), nerdlySeoPlugin()],
  build: {
    target: 'es2020',
    cssMinify: true,
  },
});
