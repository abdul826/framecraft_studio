import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `vite preview` mirrors the production host: same security headers as vercel.json and an optional
// same-origin /api proxy (set PREVIEW_API_TARGET), which is how Vercel forwards /api to the backend.
const vercelConfig = JSON.parse(fs.readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const securityHeaders = Object.fromEntries(vercelConfig.headers[0].headers.map(({ key, value }) => [key, value]));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Stable vendor chunks cache well across deployments and keep app code small.
        manualChunks: {
          router: ['react-router-dom'],
          state: ['@reduxjs/toolkit', 'react-redux'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    headers: securityHeaders,
    proxy: process.env.PREVIEW_API_TARGET
      ? { '/api': { target: process.env.PREVIEW_API_TARGET }, '/sitemap.xml': { target: process.env.PREVIEW_API_TARGET } }
      : undefined,
  },
});
