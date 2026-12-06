import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'path'
import { handleChatProxyRequest } from './server/aiProxy.ts'

function localAiProxyPlugin(env: Record<string, string>): Plugin {
  const register = (middlewares: { use: (route: string, fn: (req: any, res: any, next: () => void) => void) => void }) => {
    middlewares.use('/api/chat', (req, res) => {
      void handleChatProxyRequest(req, res, {
        apiKey: env.OPENROUTER_API_KEY || env.VITE_OPENROUTER_API_KEY,
        model: env.OPENROUTER_MODEL || env.VITE_OPENROUTER_MODEL,
        allowedOrigins: env.ALLOWED_ORIGINS,
      });
    });
  };

  return {
    name: 'lph-local-ai-proxy',
    configureServer(server) {
      register(server.middlewares);
    },
    configurePreviewServer(server) {
      register(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), localAiProxyPlugin(env)],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  optimizeDeps: {
    include: [
      'xlsx',
      '@tinymce/tinymce-react',
      'tinymce/tinymce',
      'tinymce/models/dom/model',
      'tinymce/themes/silver/theme',
      'tinymce/icons/default/icons',
      'tinymce/plugins/advlist',
      'tinymce/plugins/anchor',
      'tinymce/plugins/autolink',
      'tinymce/plugins/charmap',
      'tinymce/plugins/code',
      'tinymce/plugins/fullscreen',
      'tinymce/plugins/image',
      'tinymce/plugins/insertdatetime',
      'tinymce/plugins/link',
      'tinymce/plugins/lists',
      'tinymce/plugins/media',
      'tinymce/plugins/preview',
      'tinymce/plugins/searchreplace',
      'tinymce/plugins/table',
      'tinymce/plugins/visualblocks',
      'tinymce/plugins/wordcount',
    ],
  },
};
})
