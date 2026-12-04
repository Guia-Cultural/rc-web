/* ============================================================
   Configuração do Vite — apelidos de importação com @
   ============================================================ */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

const raiz = (caminho) => fileURLToPath(new URL(caminho, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': raiz('./src'),
      '@components': raiz('./src/components'),
      '@layout': raiz('./src/layout'),
      '@pages': raiz('./src/pages'),
      '@modals': raiz('./src/modals'),
      '@routes': raiz('./src/routes'),
      '@hooks': raiz('./src/hooks'),
      '@styles': raiz('./src/styles'),
      '@assets': raiz('./src/assets'),
      '@utils': raiz('./src/utils'),
      '@contexto': raiz('./src/contexto'),
      '@legado': raiz('./src/legado'),
    },
  },
})
