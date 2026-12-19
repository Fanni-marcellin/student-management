// vite.config.js
// ─────────────────────────────────────────────────────────────────────────────
// C'est ICI que le frontend est relié au backend (et non plus dans le code React) :
//   • en développement : toute requête `/api/...` est transmise au backend local ;
//   • en production (Vercel) : même principe via les « rewrites » de `vercel.json`.
// Le code React appelle donc toujours des URL relatives (`/api/...`) : aucune URL de
// serveur n'est écrite en dur dans les composants.
// ─────────────────────────────────────────────────────────────────────────────
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Backend ciblé par le proxy (dev + `vite preview`). Modifiable dans frontend/.env.
  const apiTarget = env.VITE_PROXY_TARGET || 'http://localhost:3227';

  const proxy = {
    '/api': { target: apiTarget, changeOrigin: true },
  };

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            charts: ['apexcharts', 'react-apexcharts'],
            pdf: ['jspdf', 'jspdf-autotable', '@react-pdf/renderer'],
          },
        },
      },
    },
  };
});
