import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { API_HOMOLOGACAO } from './api-homologacao.mjs';

// Sem VITE_PROXY_TARGET, as chamadas /api vão para a API compartilhada de homologação.
// O scripts/dev.mjs define VITE_PROXY_TARGET com a API local quando existe backend/.env.
const destinoDaApi = process.env.VITE_PROXY_TARGET || API_HOMOLOGACAO;

/** Avisa no terminal do Vite quando o front-end de desenvolvimento usa a API compartilhada. */
function avisarApiCompartilhada(): Plugin {
  return {
    name: 'aulacerta:aviso-api-compartilhada',
    apply: 'serve',
    configureServer(server) {
      if (destinoDaApi !== API_HOMOLOGACAO) return;
      server.config.logger.warn(
        `\n⚠️  /api aponta para a API COMPARTILHADA de homologação (${API_HOMOLOGACAO}).\n` +
          '   O que você criar aqui fica visível para toda a equipe. Para usar a API local,\n' +
          '   crie backend/.env (veja backend/.env.example) e rode npm run dev na raiz.\n',
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), avisarApiCompartilhada()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: destinoDaApi,
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/vite-env.d.ts', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
      reporter: ['text', 'html'],
      // Meta M6 do Documento de Visão: abaixo de 70%, o comando de cobertura falha.
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
