# Requisitos Não Funcionais

!!! abstract "Relatório de testes"
    Resultado da última execução dos testes automatizados (29/11/2026, na `developer`): log, resultado de cada teste, cobertura do código e capturas de tela do Playwright.

    [Acessar o relatório de testes](../assets/qualidade/relatorio-de-testes/index.html){ .md-button .md-button--primary }

!!! info "Como atualizar esta página"
    1. **Ao testar:** rode `npm run testes` na raiz do repositório, registre a execução na seção 4 e atualize o status dos casos na seção 3.
    2. **Se um caso falhar:** marque ❌ na seção 3 e registre o defeito na seção 5, com a situação **Aberto**.
    3. **Ao corrigir:** preencha o bloco de correção do defeito na seção 5 (branch, PR e causa) e mude a situação para **Em reteste**.
    4. **Ao retestar:** registre uma nova execução na seção 4, volte o caso para ✅ na seção 3 e mude o defeito para **Corrigido**.

    Registre apenas resultados de testes efetivamente executados.

## 1. Identificação

| Campo | Valor |
|---|---|
| Cenário | Requisitos não funcionais transversais |
| Requisitos | RNF02 Responsividade (Must) · RNF06 Privacidade (Should) |
| Histórias de usuário | **RNF02:** todas as histórias com interface · **RNF06:** US01, US04, US11 |
| Casos do roteiro | CT12, CT14 (Documento de Visão, seção 6.2) |
| Sprint | Todas |
| Responsáveis (QA) | Pedro Rodrigues / Yasmim Ayres |

O RNF03 (segurança) e seu caso CT13 ficam no [C01 — Cadastro e Autenticação](c01-cadastro-e-autenticacao.md). O Documento de Visão 1.1 mantém apenas os requisitos não funcionais que a equipe comprova com testes (RNF02, RNF03 e RNF06); usabilidade, desempenho e acessibilidade são diretrizes de projeto, sem casos de teste.

## 2. Critérios de aceitação testáveis

- [x] **RNF02** — As telas principais funcionam a partir de 360 px de largura, sem rolagem horizontal da página — CT12, CT12.1
- [x] **RNF06** — O cadastro exige consentimento e registra o aceite — CT14, CT14.2
- [x] **RNF06** — O perfil público não expõe e-mail nem telefone; o contato do outro participante só é liberado depois da confirmação da aula — CT14, CT14.3
- [x] **RNF06** — As respostas da API não devolvem senha nem hash de senha — CT14.4

## 3. Casos de teste

Os casos CTxx vêm do roteiro do Documento de Visão. Os casos CTxx.y complementam o roteiro.
A coluna **Ciclos** conta quantas vezes o caso foi executado até ser aprovado.

| Caso | Descrição | Req. | Nível | Esperado | Status | Ciclos | Defeito |
|---|---|---|---|---|---|---|---|
| CT12 | Uso em tela pequena | RNF02 | Sistema | Fluxos principais utilizáveis em 360 px, sem rolagem horizontal | ✅ Aprovado | 3 | [DEF-C03-01](#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores) |
| CT12.1 | Abrir as telas públicas e as do aluno em 360 px | RNF02 | Sistema | Nenhuma tela com rolagem horizontal | ✅ Aprovado | 3 | [DEF-C03-01](#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores) |
| CT14 | Privacidade dos dados | RNF06 | Integração | Cadastro sem consentimento recusado; perfil público sem contato; contato liberado só após a confirmação | ✅ Aprovado | 1 | — |
| CT14.2 | Cadastrar sem consentimento e depois com consentimento | RNF06 | Integração | Sem consentimento, cadastro recusado; com consentimento, conta criada com a data do aceite | ✅ Aprovado | 1 | — |
| CT14.3 | Consultar o perfil público e o contato da aula antes e depois da confirmação, e como terceiro | RNF06 | Integração | Perfil público sem e-mail e telefone; contato só para o participante, após a confirmação | ✅ Aprovado | 1 | — |
| CT14.4 | Conferir as respostas de cadastro, login e perfil público | RNF06 | Unitário e integração | Nenhuma resposta contém senha ou hash de senha | ✅ Aprovado | 1 | — |

**Legenda:** ⚪ Pendente · ✅ Aprovado · ❌ Falhou · 🔁 Em reteste · ⛔ Bloqueado

**Testes que comprovam cada caso**

| Caso | Teste automatizado |
|---|---|
| CT12 e CT12.1 | Playwright `rnf02-responsividade.spec.ts`: "CT12 — telas principais em 360 px, sem rolagem horizontal". Percorre, como visitante, `/`, `/professores`, o perfil de um professor, `/entrar` e `/cadastro`, e, como aluno, `/minhas-aulas`, `/notificacoes`, `/meu-perfil` e a solicitação de aula; espera as respostas da API, mede a rolagem horizontal e salva uma captura de cada tela. Os demais testes do Playwright rodam em tamanho de computador |
| CT14 e CT14.2 | Integração `auth.test.ts`: "exige consentimento LGPD" (422 sem consentimento) e "cria aluno e nunca devolve o hash da senha (CT13)" (com consentimento; a data do aceite é obrigatória no banco) |
| CT14 e CT14.3 | Integração `usuarios.test.ts`: "devolve perfil e horários livres das próximas semanas sem dados de contato" e "lista somente professores com perfil completo e sem expor e-mail ou telefone"; `aulas.test.ts`: "revela o contato do outro usuário somente depois da confirmação (RNF06)" e "nega a quem não participa" |
| CT14.4 | Integração: "cria aluno e nunca devolve o hash da senha (CT13)"; unitário: "devolve token válido e usuário sem o hash da senha" |

**Fora do escopo:** os casos de usabilidade (CT11 e CT11.1), desempenho (antigo CT14 e CT14.1) e acessibilidade (CT12.2 a CT12.4) saíram do roteiro com RNF01, RNF04 e RNF05 na versão 1.1 do Documento de Visão.

## 4. Execuções

Registre cada execução abaixo, da mais recente para a mais antiga.

### Execução 4 — 29/11/2026 (final, na `developer`)

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | `developer`, commit `5e346a6`: o mesmo código publicado no Render, depois do merge dos PRs #45 a #53 e #56 |
| Banco de teste | Cópia temporária (branch) do banco do Neon, criada para esta execução e apagada no fim; o banco do site não foi alterado |
| Motivo | Execução final da Sprint 5 (`npm run testes`, às 16h43), para confirmar na `developer` o resultado das execuções anteriores |
| Casos executados | CT12, CT12.1, CT14, CT14.2 a CT14.4 |

| Caso | Observado | Status |
|---|---|---|
| Todos os casos da seção 3 | Mesmo resultado das execuções anteriores, agora com o código integrado na `developer`; nenhum teste falhou | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end: 179 unitários e 98 de integração aprovados
Front-end: 222 aprovados
Sistema (Playwright): 14 de 14 aprovados
```

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_16-49-59/html/index.html).

**Resultado:** 6 casos executados, 6 aprovados.

### Execução 3 — 29/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch local `integracao/sprint5-local`, commit `6386b10`: a `developer` (`7e08b34`) com os PRs #45 a #52 juntos, ainda em revisão |
| Motivo | Reteste do DEF-C03-01 na execução completa da Sprint 5 (`npm run testes`, às 03h17) |
| Casos executados | CT12, CT12.1, CT14, CT14.2 a CT14.4 |

| Caso | Observado | Status |
|---|---|---|
| CT12 e CT12.1 | As nove telas abriram em 360 px sem rolagem horizontal, agora medidas depois de as listas carregarem; a busca de professores, com duas páginas, mostrou a paginação dentro da tela | ✅ |
| CT14 e CT14.2 | Sem consentimento, 422; com consentimento, conta criada | ✅ |
| CT14.3 | Perfil público e busca sem e-mail e telefone; contato liberado só após a confirmação; terceiro recebeu 403 | ✅ |
| CT14.4 | Nenhuma resposta com senha ou hash | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end — testes de integração:
  98 de 98 aprovados
Sistema (Playwright):
  ok 14 › CT12 — telas principais em 360 px, sem rolagem horizontal (8.2s)
  14 de 14 aprovados
```

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_03-19-42/html/index.html), com a captura de cada tela em 360 px.

**Resultado:** 6 casos executados, 6 aprovados; DEF-C03-01 corrigido.

### Execução 2 — 29/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch local `integracao/sprint5-local`, commit `332a18e`: a `developer` (`7e08b34`) com os PRs #45 a #50 juntos |
| Motivo | Execução completa da Sprint 5 (`npm run testes`, às 02h19) |
| Casos executados | CT12, CT12.1 |

| Caso | Observado | Status |
|---|---|---|
| CT12 e CT12.1 | Em `/professores`, a página passou 12 px da tela de 360 px; as demais telas não tiveram rolagem horizontal | ❌ |

**Resultado:** CT12 e CT12.1 falharam; defeito registrado como DEF-C03-01.

### Execução 1 — 14/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch `test/casos-pendentes-do-roteiro`: código do commit `a6b0102` da `developer` mais os testes complementares desta branch |
| Motivo | Execução completa dos testes automatizados |
| Casos executados | CT12, CT12.1, CT14, CT14.2 a CT14.4 |

| Caso | Observado | Status |
|---|---|---|
| CT12 e CT12.1 | As nove telas abriram em 360 px sem rolagem horizontal | ✅ |
| CT14 e CT14.2 | Sem consentimento, 422; com consentimento, conta criada | ✅ |
| CT14.3 | Perfil público e busca sem e-mail e telefone; contato liberado só após a confirmação; terceiro recebeu 403 | ✅ |
| CT14.4 | Nenhuma resposta com senha ou hash | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end — testes de integração:
  ✓ tests/integration/auth.test.ts (13 tests)
  ✓ tests/integration/usuarios.test.ts (12 tests)
  ✓ tests/integration/aulas.test.ts (27 tests)
  73 de 73 aprovados
Sistema (Playwright):
  ok 9 › CT12 — telas principais em 360 px, sem rolagem horizontal (4.9s)
```

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-14_13-50-04/html/index.html), com a captura de cada tela em 360 px.

**Resultado:** 6 casos executados, 6 aprovados.

## 5. Defeitos e correções

| ID | Caso | Descrição | Severidade | Issue | Situação |
|---|---|---|---|---|---|
| [DEF-C03-01](#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores) | CT12, CT12.1 | A paginação da busca de professores passa 12 px da tela de 360 px | Médio | PR #51 | Corrigido |

**Situações:** Aberto · Em correção · Em reteste · Corrigido

### DEF-C03-01 — Paginação passa da tela de 360 px na busca de professores

| Campo | Valor |
|---|---|
| Caso | CT12, CT12.1 (observado no C03, na busca de professores) |
| Encontrado em | Execução 2 (29/11/2026) |
| Esperado | Nenhuma rolagem horizontal em 360 px |
| Observado | Em `/professores`, a página passou 12 px da tela; o botão "Próxima" da paginação terminava em 372 px |
| Severidade | Médio |
| Issue | — (registrado e corrigido no PR #51) |

**Correção**

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / PR | `fix/paginacao-360px` · PR #51 → `developer` |
| Causa | Os botões "Anterior" e "Próxima", com ícone e texto, mais o texto "Página X de Y", não cabiam em 360 px. A paginação só aparece com mais de uma página, o que aconteceu quando os testes de sistema da Sprint 5 criaram mais professores. O CT12 media a largura logo que a página abria, antes de a lista carregar, e por isso também deixava o defeito passar |
| Alteração | Em telas estreitas, os botões mostram só a seta, com o texto mantido para leitores de tela (o nome acessível não muda); a partir do breakpoint `sm`, nada muda. O CT12 passou a esperar as respostas da API antes de medir |
| Reteste | Execução 3 (29/11/2026) — aprovado |

## 6. Cobertura

Os requisitos não funcionais são verificados pelos casos acima, e não por métrica de cobertura. A cobertura dos arquivos envolvidos está nas páginas C01 a C04.

## 7. Parecer final

**Situação:** ✅ Aprovado

RNF02 e RNF06 estão comprovados por testes automatizados de sistema e de integração. O único defeito encontrado, a paginação larga demais em 360 px ([DEF-C03-01](#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores)), foi corrigido e retestado. A correção (PR #51) está na `developer`, e a execução final, feita nela, confirmou o resultado.

## 8. Contribuições

| Integrante | Pontos de contribuição |
|---|---|
| Pedro Rodrigues | A preencher |
| Yasmim Ayres | A preencher |
| **Total** | **100** |
