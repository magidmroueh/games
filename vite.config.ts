import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Fully static output: every route is prerendered to HTML at build time,
// so the site needs no server and works offline via the service worker.
export default defineConfig({
  server: { port: 3000 },
  // Older tablets (e.g. Amazon Fire / Kids browsers) run older engines: lower the syntax we ship.
  build: { target: ['chrome70', 'safari12', 'firefox68', 'edge79'] },
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
    }),
    viteReact(),
  ],
});
