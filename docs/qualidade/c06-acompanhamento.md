# C06 — Acompanhamento das aulas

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
| Cenário | C06 — Acompanhamento das aulas |
| Requisitos | RF17 Acompanhar status da aula (Must) · RF18 Consultar histórico de aulas (Should) · RF19 Enviar lembrete (Should); RF13 no aviso de aula realizada |
| Histórias de usuário | US17, US18, US19 |
| Casos do roteiro | CT10 (Documento de Visão, seção 6.2) |
| Sprint | 5 |
| Responsáveis (QA) | Pedro Rodrigues / Yasmim Ayres |

Rotas sob `/api/v1`:
- `GET /aulas`: filtros de status (um ou vários) e período, ordem e paginação;
- `GET /aulas/:id`: detalhe e histórico;
- `GET /notificacoes`: avisos e lembretes.

Entregas da Sprint 5 neste cenário:
- aula que terminou passa sozinha a "realizada" (PR #42), com aviso ao aluno e ao professor (PR #48);
- filtros no Histórico (PR #38);
- lembretes das próximas 24 h (PRs #40 e #44);
- aba Próximas com confirmadas e remarcadas numa consulta só (PR #49).

Anotações (RF20) e avaliação de aulas (RF21) estão fora do escopo do semestre (Documento de Visão, Quadro 10).

## 2. Critérios de aceitação testáveis

- [x] **RF17** — Aluno vê suas aulas com o status correto, inclusive "realizada" — CT10, CT10.7
- [x] **RF17 / RF18** — A API filtra por status e período e devolve o detalhe com o histórico de mudanças de status — CT10.1, CT10.2
- [x] **RF17 / RF18** — Consultas e paginação mostram apenas aulas do participante; filtros inválidos são recusados — CT10.3, CT10.4
- [x] **RF18** — A tela de histórico permite filtrar as aulas — CT10
- [x] **RF19** — Aluno e professor veem lembrete de aula confirmada nas próximas 24 h, sem duplicação — CT10.5, CT10.6
- [x] **RF13 / RF17** — Aluno e professor são avisados quando a aula passa a realizada — CT10.8

## 3. Casos de teste

Os casos CTxx vêm do roteiro do Documento de Visão. Os casos CTxx.y complementam o roteiro.
A coluna **Ciclos** conta quantas vezes o caso foi executado até ser aprovado.

| Caso | Descrição | Req. | Nível | Esperado | Status | Ciclos | Defeito |
|---|---|---|---|---|---|---|---|
| CT10 | Status e histórico pela interface | RF17, RF18 | Sistema | Todas as aulas listadas com o status correto, com filtros no histórico | ✅ Aprovado | 1 | — |
| CT10.1 | Filtrar aulas por status e por período | RF17, RF18 | Integração | Somente aulas do usuário compatíveis com o filtro | ✅ Aprovado | 1 | — |
| CT10.2 | Consultar o detalhe de aula com mudanças de status | RF17, RF18 | Integração | Status atual e histórico das transições | ✅ Aprovado | 1 | — |
| CT10.3 | Paginar aulas e tentar detalhar aula de outro usuário | RF17, RF18 | Integração | Isolamento por participante; detalhe de terceiros negado | ✅ Aprovado | 1 | — |
| CT10.4 | Consultar com status inexistente, período inválido ou paginação inválida | RF17, RF18 | Integração | Consulta recusada com validação | ✅ Aprovado | 1 | — |
| CT10.5 | Acessar a aplicação com aulas confirmadas dentro e fora das próximas 24 h | RF19 | Integração e sistema | Lembrete só para aula confirmada nas próximas 24 h | ✅ Aprovado | 1 | — |
| CT10.6 | Acessar repetidamente a aplicação na janela do lembrete | RF19 | Integração | Um único lembrete por aula e destinatário | ✅ Aprovado | 1 | — |
| CT10.7 | Consultar aula confirmada que já terminou | RF17 | Integração | Aula passa a "realizada" uma única vez, sem autor no histórico, só para quem participa | ✅ Aprovado | 1 | — |
| CT10.8 | Aula passa a "realizada" com consultas repetidas | RF13, RF17 | Integração | Aluno e professor recebem um único aviso de aula realizada | ✅ Aprovado | 1 | — |

**Legenda:** ⚪ Pendente · ✅ Aprovado · ❌ Falhou · 🔁 Em reteste · ⛔ Bloqueado

**Testes que comprovam cada caso**

| Caso | Teste automatizado |
|---|---|
| CT10 | Playwright `c06-acompanhamento.spec.ts`: "CT10 — o aluno acompanha status e histórico, com filtro por status" (Histórico com aulas confirmada, recusada, cancelada e realizada; filtro "Realizada"; linha do tempo em "Ver detalhes"). Componente `minhas-aulas.test.tsx`: abas, filtros e ordem do calendário |
| CT10.1 | Integração `aulas.test.ts`: "filtra por status e periodo e pagina o resultado" e "aceita vários status e a ordem do calendário (aba Próximas)" |
| CT10.2 | Integração: "cria a aula como SOLICITADA, grava historico…" e "confirma a aula, grava historico…" (histórico no detalhe) |
| CT10.3 | Integração: "lista somente as aulas de cada participante" e "nega a quem nao participa, responde 404 e valida o id" |
| CT10.4 | Integração: "valida os filtros e exige login" e "aceita vários status e a ordem do calendário" (status ou ordem inválidos, 422) |
| CT10.5 | Playwright: "RF19 — lembrete da aula das próximas 24 h para o aluno e para o professor"; integração `notificacoes.test.ts`: "cria o lembrete para o aluno e para o professor…" e "ignora pedido pendente, aula cancelada, aula além de 24 h e aula que já começou" |
| CT10.6 | Integração: "consultas repetidas não duplicam o lembrete" e "a aula remarcada para outro horário nas próximas 24 h gera um lembrete novo" |
| CT10.7 | Integração `aulas.test.ts`: "ao listar, a aula confirmada que já terminou vira REALIZADA, sem autor no histórico", "o detalhe também marca a aula, sem repetir o histórico…" e "marca apenas as aulas de quem consulta" |
| CT10.8 | Integração: "avisa o aluno e o professor uma única vez quando a aula vira REALIZADA" |

## 4. Execuções

Registre cada execução abaixo, da mais recente para a mais antiga.

### Execução 5 — 29/11/2026 (final, depois da correção do DEF-C06-01)

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | `developer`, commit `2be38a5`: o código publicado no Render, depois do merge do PR #59 (correção do DEF-C06-01) |
| Banco de teste | PostgreSQL temporário na máquina local, criado para esta execução e apagado no fim; o banco do site não foi alterado |
| Motivo | Execução final depois da correção do defeito encontrado no teste manual (`npm run testes`, às 21h20) |
| Casos executados | Todos os casos automatizados da seção 3 |

| Caso | Observado | Status |
|---|---|---|
| Todos os casos automatizados da seção 3 | Mesmo resultado da execução anterior; nenhum teste falhou | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end: 182 unitários e 101 de integração aprovados
Front-end: 222 aprovados
Sistema (Playwright): 14 de 14 aprovados
```

Nesta execução entraram os testes do DEF-C06-01: 3 unitários e 3 de integração (depois da remarcação, só o lembrete do novo horário fica em destaque; depois do cancelamento, o lembrete sai do destaque para o aluno e para o professor; o lembrete de outra aula que continua valendo não é descartado). Os 3 de integração falham sem a correção e passam com ela.

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_21-23-08/html/index.html).

### Execução 4 — 29/11/2026 (manual, no site publicado)

| Campo | Valor |
|---|---|
| Responsável | Juliana Pereira |
| Ambiente | Site publicado (<https://aulacerta-p50c.onrender.com>), `developer` no commit `5e346a6`, o mesmo da execução automatizada final |
| Navegador | Firefox 161 no Windows 11 |
| Motivo | Teste de sistema manual pelo roteiro de teste, das 17h14 às 20h18, com contas de teste criadas para a execução |
| Casos executados | CT10, RF19 |

| Caso | Observado | Status | Evidências |
|---|---|---|---|
| CT10 | O Histórico mostrou as aulas confirmada, recusada, remarcada e cancelada; os filtros de status e de período mostraram só as aulas certas; o detalhe mostrou a linha do tempo. O status "Realizada" não pôde ser conferido à mão, porque nenhuma aula confirmada tinha terminado, e segue coberto pelos testes automatizados (CT10.7) | ✅ | [CT10-1-confirmada](../assets/qualidade/teste-manual/2026-11-29/CT10-1-confirmada.png), [CT10-2-recusada](../assets/qualidade/teste-manual/2026-11-29/CT10-2-recusada.png), [CT10-3-remarcada](../assets/qualidade/teste-manual/2026-11-29/CT10-3-remarcada.png), [CT10-4-cancelada](../assets/qualidade/teste-manual/2026-11-29/CT10-4-cancelada.png), [CT10-5-todos](../assets/qualidade/teste-manual/2026-11-29/CT10-5-todos.png), [CT10-6-datas](../assets/qualidade/teste-manual/2026-11-29/CT10-6-datas.png), [CT10-7-linhadotempo](../assets/qualidade/teste-manual/2026-11-29/CT10-7-linhadotempo.png) |
| RF19 | O quadro "Lembretes das próximas 24 h" mostrou a aula de 30/11 às 8h e sumiu ao marcar como lido; a professora recebeu o mesmo lembrete, uma única vez | ✅ | [RF19-1-lembrete](../assets/qualidade/teste-manual/2026-11-29/RF19-1-lembrete.png), [RF19-2-notificacao](../assets/qualidade/teste-manual/2026-11-29/RF19-2-notificacao.png) |

Roteiro preenchido e assinado: [roteiro de teste manual (PDF)](../assets/qualidade/teste-manual/2026-11-29/roteiro-de-teste-manual-preenchido.pdf) · [todas as capturas da execução](../assets/qualidade/teste-manual/2026-11-29/index.html).

**Resultado:** 2 casos executados, 2 aprovados.

### Execução 3 — 29/11/2026 (final, na `developer`)

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | `developer`, commit `5e346a6`: o mesmo código publicado no Render, depois do merge dos PRs #45 a #53 e #56 |
| Banco de teste | Cópia temporária (branch) do banco do Neon, criada para esta execução e apagada no fim; o banco do site não foi alterado |
| Motivo | Execução final da Sprint 5 (`npm run testes`, às 16h43), para confirmar na `developer` o resultado das execuções anteriores |
| Casos executados | CT10, CT10.1 a CT10.8 |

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

**Resultado:** 9 casos executados, 9 aprovados.

### Execução 2 — 29/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch local `integracao/sprint5-local`, commit `6386b10`: a `developer` (`7e08b34`) com os PRs #45 a #52 juntos, ainda em revisão |
| Motivo | Execução completa da Sprint 5 (`npm run testes`, às 03h17) |
| Casos executados | CT10, CT10.1 a CT10.8 |

| Caso | Observado | Status |
|---|---|---|
| CT10 | Pela interface, o Histórico mostrou as quatro aulas com os status corretos; o filtro "Realizada" deixou só a aula realizada, com a linha do tempo solicitada → confirmada → realizada | ✅ |
| CT10.1 | Filtros de status (um e vários), período, ordem do calendário e paginação corretos | ✅ |
| CT10.2 | Detalhe com o histórico das transições | ✅ |
| CT10.3 | Cada participante vê só as próprias aulas; detalhe de terceiros negado | ✅ |
| CT10.4 | Filtros, status e ordem inválidos recusados com 422; sem login, 401 | ✅ |
| CT10.5 | O lembrete apareceu em destaque para o aluno e nas Notificações do professor; nenhum lembrete para pedido pendente, aula cancelada, distante ou já iniciada | ✅ |
| CT10.6 | Consultas repetidas mantiveram um único lembrete; aula movida para outro horário gerou um lembrete novo | ✅ |
| CT10.7 | Aula vencida passou a "realizada" na listagem e no detalhe, sem autor e sem histórico repetido; pedido nunca confirmado continuou "solicitado"; aulas de outros alunos não foram alteradas | ✅ |
| CT10.8 | Depois de três consultas, aluno e professor tinham um aviso de aula realizada cada | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end — testes de integração:
  ✓ tests/integration/aulas.test.ts (48 tests)
  ✓ tests/integration/notificacoes.test.ts (11 tests)
  98 de 98 aprovados
Sistema (Playwright):
  ok 12 › CT10 — o aluno acompanha status e histórico, com filtro por status
  ok 13 › RF19 — lembrete da aula das próximas 24 h para o aluno e para o professor
  14 de 14 aprovados
```

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_03-19-42/html/index.html).

**Resultado:** 9 casos executados, 9 aprovados.

### Execução 1 — 14/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch `test/casos-pendentes-do-roteiro`: código do commit `a6b0102` da `developer` mais os testes complementares desta branch |
| Motivo | Execução completa dos testes automatizados; a API de consulta foi entregue na Sprint 4 |
| Casos executados | CT10.1 a CT10.4 |

| Caso | Observado | Status |
|---|---|---|
| CT10.1 | Filtros de status e período e paginação corretos | ✅ |
| CT10.2 | Detalhe com o histórico das transições (solicitada, confirmada) | ✅ |
| CT10.3 | Cada participante vê só as próprias aulas; detalhe de terceiros negado | ✅ |
| CT10.4 | Filtros inválidos recusados com 422; sem login, 401 | ✅ |

Evidências: o [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html), que guarda as execuções de 14/11/2026 e de 29/11/2026.

**Resultado:** 4 casos executados, 4 aprovados; CT10 pendente e CT10.5 e CT10.6 bloqueados até a Sprint 5.

## 5. Defeitos e correções

| ID | Caso | Descrição | Severidade | Issue | Situação |
|---|---|---|---|---|---|
| [DEF-C06-01](#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar) | CT09 (manual), RF19 | O lembrete do horário antigo continua no quadro "Lembretes das próximas 24 h" depois de remarcar ou cancelar a aula | Baixo | PR #59 | Corrigido |

**Situações:** Aberto · Em correção · Em reteste · Corrigido

### DEF-C06-01 — Lembrete do horário antigo continua depois de remarcar ou cancelar

| Campo | Valor |
|---|---|
| Caso | CT09, na execução manual; afeta o RF19 (CT10.5 e CT10.6) |
| Encontrado em | Execução 4 (29/11/2026), manual, por Juliana Pereira |
| Esperado | Depois que a aula é remarcada ou cancelada, o lembrete do horário antigo deixa de aparecer em "Lembretes das próximas 24 h" |
| Observado | A aula de 30/11/2026 às 9h foi remarcada para 02/12 e depois cancelada, mas o quadro continuou mostrando "Lembrete: aula de Matemática com Maria Santos em 30/11/2026 às 09:00." ([captura](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png)) |
| Severidade | Baixo (não impede o uso: a aula aparece com o status e o horário certos em Próximas e no Histórico, e o lembrete pode ser marcado como lido) |
| Issue | — |

**Correção**

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / PR | `fix/lembretes-obsoletos` · [PR #59](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Hopper/pull/59) → `developer` |
| Causa | O lembrete é criado uma vez por aula e horário de início. Na remarcação, nascia um lembrete para o novo horário, mas o antigo, ainda não lido, continuava; no cancelamento, nada descartava o lembrete que já existia. O CT10.6 conferia que a aula movida ganha um lembrete novo, mas não que o antigo some |
| Alteração | Ao listar as notificações, o serviço marca como lidos os lembretes não lidos que não correspondem mais a uma aula confirmada ou remarcada nas próximas 24 h (aula cancelada, movida ou que já começou). Entraram 3 testes unitários e 3 de integração; os de integração falham sem a correção |
| Reteste | 1) Execução 5 (29/11/2026, 21h20), automatizada, na `developer` (`2be38a5`): 519 de 519, com os testes novos do defeito. 2) No site publicado, já com a API em `2be38a5` (29/11/2026, 21h22), pelo mesmo fluxo do CT09: aula confirmada com o lembrete em destaque; depois da remarcação, só o lembrete do novo horário; depois do cancelamento, nenhum lembrete da aula em destaque para o aluno nem para o professor. Aprovado |


<!--
### DEF-C06-nn — Título do defeito

| Campo | Valor |
|---|---|
| Caso | CTxx |
| Encontrado em | Execução n (dd/mm/2026) |
| Esperado | |
| Observado | |
| Severidade | Crítico / Alto / Médio / Baixo |
| Issue | #nn |

**Correção**

| Campo | Valor |
|---|---|
| Responsável | |
| Branch / PR | `fix/descricao` · PR #nn → `developer` |
| Causa | |
| Alteração | |
| Reteste | Execução n (dd/mm/2026) — resultado |
-->

## 6. Cobertura

Meta da métrica **M6**: no mínimo **70%** em instruções, ramificações, funções e linhas, medidos pelo Vitest.

| Arquivo | Linhas | Ramificações | Observação |
|---|---|---|---|
| `backend/src/modules/aulas/aulas.service.ts` | 100% | 98,1% | Listagem, detalhe, histórico e aulas realizadas |
| `backend/src/modules/notificacoes/notificacoes.service.ts` | 100% | 100% | Avisos e lembretes |
| `frontend/src/pages/minhas-aulas.tsx` | 95,6% | 96,2% | Abas Próximas, Pendentes e Histórico, com filtros |
| `frontend/src/components/lembretes-proximas-aulas.tsx` | 91,7% | 80% | Lembretes em destaque |

## 7. Parecer final

**Situação:** ✅ Aprovado

RF17, RF18 e RF19, além do aviso de aula realizada (RF13), estão comprovados por testes de integração e de sistema, sem defeitos. O resultado foi confirmado na execução final, feita na `developer` (commit `5e346a6`), com o mesmo código publicado no Render, e no teste manual de 29/11/2026, no site publicado. O teste manual encontrou o [DEF-C06-01](#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar), de severidade baixa (depois de remarcar ou cancelar, o lembrete do horário antigo continuava no quadro de lembretes), corrigido no PR #59 e retestado na execução final de 21h20 e no site publicado.

## 8. Contribuições

| Integrante | Pontos de contribuição |
|---|---|
| Pedro Rodrigues | A preencher |
| Yasmim Ayres | A preencher |
| **Total** | **100** |
