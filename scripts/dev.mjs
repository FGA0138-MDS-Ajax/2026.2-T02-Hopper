#!/usr/bin/env node
// npm run dev na raiz: sobe o front-end (Vite) e, se existir backend/.env, também a API local.
// Sem backend/.env, o proxy /api do Vite usa a API compartilhada de homologação no Render.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { API_HOMOLOGACAO } from "../frontend/api-homologacao.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARQUIVO_ENV_BACKEND = join(RAIZ, "backend", ".env");
const PORTA_PADRAO_DA_API = 3333; // a mesma de backend/src/config/env.ts
const TEMPO_PARA_ACORDAR_MS = 65_000; // o plano gratuito do Render leva até ~1 min para acordar
const TEMPO_PARA_ENCERRAR_MS = 5_000;
const EH_WINDOWS = process.platform === "win32";
const NPM = EH_WINDOWS ? "npm.cmd" : "npm";

const ciano = (texto) => console.log("\x1b[36m%s\x1b[0m", texto);
const verde = (texto) => console.log("\x1b[32m%s\x1b[0m", texto);
const amarelo = (texto) => console.log("\x1b[33m%s\x1b[0m", texto);

const processos = [];
let encerrando = false;

/** PORT do backend/.env (a mesma variável que a API lê), ou a porta padrão. */
function lerPortaDaApi() {
  const linha = readFileSync(ARQUIVO_ENV_BACKEND, "utf8")
    .split(/\r?\n/)
    .find((texto) => /^\s*PORT\s*=/.test(texto));
  const porta = Number(
    linha
      ?.split("=")[1]
      ?.trim()
      .replace(/^["']|["']$/g, ""),
  );
  return Number.isInteger(porta) && porta > 0 ? porta : PORTA_PADRAO_DA_API;
}

function iniciar(nome, pasta, variaveis = {}) {
  const processo = spawn(NPM, ["run", "dev"], {
    cwd: join(RAIZ, pasta),
    stdio: "inherit",
    env: { ...process.env, ...variaveis },
    // Desde a correção da CVE-2024-27980, o Node só executa arquivos .cmd no Windows com shell: true
    // (sem isso, o spawn falha com EINVAL).
    shell: EH_WINDOWS,
  });
  processo.on("error", (erro) => {
    amarelo(`⚠️  Não foi possível iniciar o ${nome}: ${erro.message}`);
    finalizar(1);
  });
  // Se um dos serviços cair, o outro não fica rodando sozinho.
  processo.on("exit", (codigo, sinal) => {
    if (encerrando) return;
    amarelo(
      `⚠️  O ${nome} parou (${sinal ?? `código ${codigo}`}). Encerrando os demais serviços.`,
    );
    finalizar(codigo || 1);
  });
  processos.push(processo);
}

async function acordarApi() {
  const inicio = Date.now();
  try {
    const resposta = await fetch(`${API_HOMOLOGACAO}/api/v1/saude`, {
      signal: AbortSignal.timeout(TEMPO_PARA_ACORDAR_MS),
    });
    const segundos = (Date.now() - inicio) / 1000;
    if (!resposta.ok) {
      amarelo(
        `⚠️  A API de homologação respondeu ${resposta.status} em ${segundos.toFixed(1)}s. ` +
          "As chamadas /api podem falhar até ela voltar.",
      );
      return;
    }
    if (segundos > 3) {
      verde(
        `☕ API de homologação acordada em ${segundos.toFixed(1)}s. Pronta para uso!`,
      );
    } else {
      verde("⚡ API de homologação já está ativa e respondendo.");
    }
  } catch (erro) {
    const motivo =
      erro?.name === "TimeoutError"
        ? `sem resposta em ${TEMPO_PARA_ACORDAR_MS / 1000}s`
        : (erro?.cause?.code ?? erro?.message ?? String(erro));
    amarelo(
      `⚠️  Não foi possível acordar a API de homologação (${motivo}). ` +
        "As chamadas /api vão falhar até ela responder.",
    );
  }
}

/** Encerra o processo e, no Windows, também os filhos dele (o shell, o npm e o Vite ou o tsx). */
function encerrarProcesso(processo) {
  return new Promise((resolver) => {
    if (processo.exitCode !== null || processo.signalCode !== null) {
      resolver();
      return;
    }
    const limite = setTimeout(resolver, TEMPO_PARA_ENCERRAR_MS);
    processo.once("exit", () => {
      clearTimeout(limite);
      resolver();
    });
    if (EH_WINDOWS) {
      spawn("taskkill", ["/pid", String(processo.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      processo.kill("SIGINT");
    }
  });
}

async function finalizar(codigo = 0) {
  if (encerrando) return;
  encerrando = true;
  console.log("\nEncerrando serviços...");
  await Promise.all(processos.map(encerrarProcesso));
  process.exit(codigo);
}

process.on("SIGINT", () => finalizar(0));
process.on("SIGTERM", () => finalizar(0));

ciano("🚀 Iniciando AulaCerta em modo de desenvolvimento...");

if (existsSync(ARQUIVO_ENV_BACKEND)) {
  const destino =
    process.env.VITE_PROXY_TARGET || `http://localhost:${lerPortaDaApi()}`;
  verde(
    `📦 backend/.env encontrado: iniciando a API local. O front-end usará ${destino}.`,
  );
  iniciar("back-end", "backend");
  iniciar("front-end", "frontend", { VITE_PROXY_TARGET: destino });
} else {
  amarelo(
    `⚠️  backend/.env não encontrado: o front-end usará a API COMPARTILHADA de homologação (${API_HOMOLOGACAO}).`,
  );
  iniciar("front-end", "frontend");
  acordarApi();
}
