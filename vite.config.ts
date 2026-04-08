import path from "path"
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiUrl = env.VITE_API_URL ?? 'http://localhost:8080'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/MoreHttpApi': {
          target: apiUrl,
          changeOrigin: true,
          configure: (proxy) => {
            const silentError = (_err: Error, _req: unknown, res: unknown) => {
              const r = res as import('http').ServerResponse;
              if ('writeHead' in r && !r.headersSent) {
                r.writeHead(502, { 'Content-Type': 'text/plain' });
              }
              r.end();
            };
            process.nextTick(() => {
              proxy.removeAllListeners('error');
              proxy.on('error', silentError);
            });
          },
        },
      },
    },
  }
})
