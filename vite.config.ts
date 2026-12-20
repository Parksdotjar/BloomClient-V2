import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { launcherIconAssets } from './scripts/launcher-icon-assets';
import { launcherMotionCss } from './scripts/launcher-motion-css';

const platform = process.env.TAURI_ENV_PLATFORM ?? process.platform;

export default defineConfig({
  css: { postcss: { plugins: [launcherMotionCss()] } },
  worker: { rollupOptions: { output: {inlineDynamicImports:true} } },
  build: {
    ...(platform === "win32" || platform === "windows" ? { target: "es2020" } : {}),
  },
  plugins: [
    launcherIconAssets(),
    react(),
    {
      name: 'delight-local-wings',
      apply: 'serve',
      async configureServer(server) {
        if (process.env.DELIGHT_WINGS_LOCAL_PREVIEW !== '1') return;
        try {
          // Keep the development SQLite service out of Vite's bundled build config.
          const localService = new URL('./scripts/dev-wings.mjs', import.meta.url);
          const { startLocalWings } = await import(localService.href);
          await startLocalWings(server.config.root, server.httpServer);
        } catch (error) {
          server.config.logger.warn(`Local Wings preview: ${String(error)}`);
        }
      },
    },
  ],
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/target/**', '**/src-tauri/gen/**'],
    },
  },
});
