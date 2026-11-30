# C05 — Remarcação e cancelamento de aula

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
| Cenário | C05 — Remarcação e cancelamento de aula |
| Requisitos | RF15 Remarcar aula (Must) · RF16 Cancelar aula (Must) |
| Histórias de usuário | **RF15:** US15 – Como aluno ou professor, quero propor um novo horário, para remarcar sem trocar mensagens.<br>**RF16:** US16 – Como aluno ou professor, quero cancelar uma aula informando o motivo, para que o horário seja liberado. |
| Casos do roteiro | CT08, CT09 (Documento de Visão, seção 6.2) |
| Sprint | 5 |
| Responsáveis (QA) | Pedro Rodrigues / Yasmim Ayres |

Rotas sob `/api/v1` (Quadro 2 do Documento de Arquitetura):
- `POST /aulas/:id/remarcacoes`: propõe um novo horário;
- `PATCH /aulas/:id/remarcacoes/:rid`: aceita ou recusa a proposta;
- `PATCH /aulas/:id/cancelar`: cancela a aula com motivo.

A remarcação está no PR #45 e o cancelamento no PR #43 (já na `developer`). Os testes de integração do cancelamento estão no PR #47, e os de sistema da Sprint 5, no PR #50.

Fontes: [Documento de Visão](../documento-de-visao/v1-2.md), Quadros 3, 14, 15, 19, 21 e 22; [Documento de Arquitetura](../documento-de-arquitetura/v1-2.md).

## 2. Critérios de aceitação testáveis

- [x] **RF15** — Aluno ou professor propõe novo horário; somente a outra parte aceita a proposta, e o horário original permanece até a decisão — CT08, CT08.1
- [x] **RF15** — Aceite libera o horário antigo, ocupa o novo e registra o status remarcada; recusa conserva o agendamento original — CT08, CT08.2
- [x] **RF15** — Horário sobreposto, no passado ou com intervalo inválido é recusado sem duplicar reservas (M4 = 0) — CT08.3, CT08.5
- [x] **RF15** — Terceiros não propõem nem respondem remarcações da aula — CT08.4
- [x] **RF16** — Participante autorizado cancela com motivo registrado e o horário é liberado — CT09
- [x] **RF16** — Cancelamento sem motivo ou por terceiro é recusado sem alterar a aula — CT09.1, CT09.2
- [x] **RF16** — Estados não permitidos e cancelamento repetido não geram nova transição nem efeitos duplicados; aluno pode cancelar sua solicitação pendente — CT09.3, CT09.4

## 3. Casos de teste

Os casos CTxx vêm do roteiro do Documento de Visão. Os casos CTxx.y complementam o roteiro.
A coluna **Ciclos** conta quantas vezes o caso foi executado até ser aprovado.

| Caso | Descrição | Req. | Nível | Esperado | Status | Ciclos | Defeito |
|---|---|---|---|---|---|---|---|
| CT08 | Verificar a remarcação com aceite da outra parte (RF15) | RF15 | Integração e sistema | Novo horário bloqueado, antigo liberado e status "remarcada" | ✅ Aprovado | 1 | — |
| CT09 | Verificar o cancelamento com motivo (RF16) | RF16 | Integração e sistema | Status "cancelada", motivo registrado e horário liberado | ✅ Aprovado | 1 | — |
| CT08.1 | Propor remarcação como aluno e como professor, testando a decisão da outra parte | RF15 | Integração e sistema | Proposta aguarda a outra parte; proponente não aprova a própria proposta e horário original fica preservado até o aceite | ✅ Aprovado | 1 | — |
| CT08.2 | Recusar proposta de remarcação e consultar a aula e a agenda | RF15 | Integração e sistema | Recusa preserva o horário e o status de agendamento anteriores, sem ocupar o horário proposto | ✅ Aprovado | 1 | — |
| CT08.3 | Aceitar remarcação para horário ocupado, inclusive sob concorrência | RF15 | Integração | Remarcação conflitante recusada; agenda original preservada e nenhuma reserva sobreposta aceita (M4 = 0) | ✅ Aprovado | 1 | — |
| CT08.4 | Propor ou responder remarcação de aula de outros usuários | RF15 | Integração | Acesso negado e proposta/agendamento preservados | ✅ Aprovado | 1 | — |
| CT08.5 | Propor horário no passado ou início igual/posterior ao fim | RF15 | Integração | Proposta inválida recusada sem alterar a aula | ✅ Aprovado | 1 | — |
| CT09.1 | Cancelar sem motivo ou com motivo vazio | RF16 | Integração | Cancelamento recusado até informar motivo válido; horário original preservado | ✅ Aprovado | 1 | — |
| CT09.2 | Cancelar aula como usuário que não participa dela | RF16 | Integração | Acesso negado e horário não liberado | ✅ Aprovado | 1 | — |
| CT09.3 | Repetir cancelamento ou cancelar em estado não permitido | RF16 | Unitário e integração | Operação inválida recusada sem histórico, liberação ou notificações duplicados | ✅ Aprovado | 1 | — |
| CT09.4 | Aluno cancela sua própria solicitação ainda pendente, informando motivo | RF16 | Integração | Solicitação marcada CANCELADA com motivo registrado e sem ocupação do horário | ✅ Aprovado | 1 | — |

**Legenda:** ⚪ Pendente · ✅ Aprovado · ❌ Falhou · 🔁 Em reteste · ⛔ Bloqueado

**Testes que comprovam cada caso**

| Caso | Teste automatizado |
|---|---|
| CT08 | Playwright `c05-remarcacao-e-cancelamento.spec.ts`: "CT08 — aluno propõe novo horário e o professor aceita…" (pela interface: proposta, aceite, status "Remarcada", horário antigo livre, novo ocupado e aviso ao aluno). Integração `aulas.test.ts`: "aluno propõe, professor aceita: novo horário ocupado, antigo liberado e status REMARCADA" |
| CT08.1 | Integração: "professor propõe e o aluno decide; quem propôs não aprova a própria proposta (CT08.1)"; Playwright: CT08 (o aluno propõe) e CT08.2 (o professor propõe) |
| CT08.2 | Playwright: "CT08.2 — professor propõe e o aluno recusa…"; integração: "recusa mantém horário e status e não ocupa o horário proposto (CT08.2)" |
| CT08.3 | Integração: "recusa horário ocupado e aceita só uma de duas remarcações simultâneas (CT08.3)" e "ao aceitar, recusa os pedidos pendentes para o novo horário (RF12)" |
| CT08.4 | Integração: "terceiros não propõem nem respondem remarcações da aula (CT08.4)" |
| CT08.5 | Integração: "recusa horário no passado, invertido ou inválido sem alterar a aula (CT08.5)" e "não remarca pedido ainda não confirmado" |
| CT09 | Playwright: "CT09 — aluno cancela aula confirmada com motivo…"; integração: "aluno cancela aula confirmada: grava o motivo, avisa o professor e libera o horário" e "professor cancela aula confirmada ou remarcada e o aluno é avisado" |
| CT09.1 | Integração: "exige motivo entre 3 e 300 caracteres e não altera a aula quando ele é inválido" |
| CT09.2 | Integração: "nega a terceiros, exige login, responde 404 e não cancela duas vezes" |
| CT09.3 | Integração: "nega a terceiros, exige login, responde 404 e não cancela duas vezes", "não cancela aula recusada" e "aula realizada não pode mais ser cancelada"; unitário `aulas.service.test.ts`: "rejeita cancelar aula em status que não permite com 400" (nada é gravado nem notificado) |
| CT09.4 | Integração: "o aluno desiste do pedido ainda pendente, mas o professor não cancela pedido"; unitário: "aluno cancela o próprio pedido ainda solicitado" |

## 4. Execuções

Registre cada execução abaixo, da mais recente para a mais antiga.

### Execução 4 — 29/11/2026 (final, depois da correção do DEF-C06-01)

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

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_21-23-08/html/index.html).

### Execução 3 — 29/11/2026 (manual, no site publicado)

| Campo | Valor |
|---|---|
| Responsável | Juliana Pereira |
| Ambiente | Site publicado (<https://aulacerta-p50c.onrender.com>), `developer` no commit `5e346a6`, o mesmo da execução automatizada final |
| Navegador | Firefox 161 no Windows 11 |
| Motivo | Teste de sistema manual pelo roteiro de teste, das 17h14 às 20h18, com contas de teste criadas para a execução |
| Casos executados | CT08, CT09 |

| Caso | Observado | Status | Evidências |
|---|---|---|---|
| CT08 | Proposta do aluno para 02/12: a aula continuou "Confirmada", com "Proposta de novo horário enviada" e sem botão para o autor aceitar; com o aceite da professora, passou a "Remarcada" em 02/12, o horário antigo voltou a ficar livre, o novo ficou ocupado e o aluno foi avisado. A proposta da professora para 04/12, recusada pelo aluno, manteve a aula em 02/12 e deixou 04/12 livre | ✅ | [CT08-1-propostaaluno](../assets/qualidade/teste-manual/2026-11-29/CT08-1-propostaaluno.png), [CT08-2-aceite](../assets/qualidade/teste-manual/2026-11-29/CT08-2-aceite.png), [CT08-3-horarioantigolivre](../assets/qualidade/teste-manual/2026-11-29/CT08-3-horarioantigolivre.png), [CT08-4-propostaprofessor](../assets/qualidade/teste-manual/2026-11-29/CT08-4-propostaprofessor.png), [CT08-5-recusaproposta](../assets/qualidade/teste-manual/2026-11-29/CT08-5-recusaproposta.png), [CT08-6-novohorarioocupado](../assets/qualidade/teste-manual/2026-11-29/CT08-6-novohorarioocupado.png), [CT08-7-horariopropostolivre](../assets/qualidade/teste-manual/2026-11-29/CT08-7-horariopropostolivre.png), [CT08-8-notificacaoaluno](../assets/qualidade/teste-manual/2026-11-29/CT08-8-notificacaoaluno.png) |
| CT09 | Sem motivo, apareceu "Informe o motivo do cancelamento (mínimo de 3 caracteres)." e a aula continuou; com motivo, "Aula com Maria Santos cancelada. O horário foi liberado e o professor foi avisado."; o horário voltou aos livres, a professora recebeu o aviso com o motivo e o Histórico mostra "Cancelada". Nesta execução foi encontrado o [DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar) | ✅ | [CT09-1-semmotivo](../assets/qualidade/teste-manual/2026-11-29/CT09-1-semmotivo.png), [CT09-2-cancelada](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png), [CT09-3-horariolivre](../assets/qualidade/teste-manual/2026-11-29/CT09-3-horariolivre.png), [CT09-4-notificacaoprofessor](../assets/qualidade/teste-manual/2026-11-29/CT09-4-notificacaoprofessor.png), [CT09-5-proximasprofessor](../assets/qualidade/teste-manual/2026-11-29/CT09-5-proximasprofessor.png), [CT09-6-historicoprofessor](../assets/qualidade/teste-manual/2026-11-29/CT09-6-historicoprofessor.png) |

Roteiro preenchido e assinado: [roteiro de teste manual (PDF)](../assets/qualidade/teste-manual/2026-11-29/roteiro-de-teste-manual-preenchido.pdf) · [todas as capturas da execução](../assets/qualidade/teste-manual/2026-11-29/index.html).

**Resultado:** 2 casos executados, 2 aprovados.

### Execução 2 — 29/11/2026 (final, na `developer`)

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | `developer`, commit `5e346a6`: o mesmo código publicado no Render, depois do merge dos PRs #45 a #53 e #56 |
| Banco de teste | Cópia temporária (branch) do banco do Neon, criada para esta execução e apagada no fim; o banco do site não foi alterado |
| Motivo | Execução final da Sprint 5 (`npm run testes`, às 16h43), para confirmar na `developer` o resultado das execuções anteriores |
| Casos executados | CT08, CT08.1 a CT08.5, CT09, CT09.1 a CT09.4 |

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

**Resultado:** 11 casos executados, 11 aprovados.

### Execução 1 — 29/11/2026

| Campo | Valor |
|---|---|
| Responsável | Pedro França |
| Branch / commit | Branch local `integracao/sprint5-local`, commit `6386b10`: a `developer` (`7e08b34`) com os PRs #45 a #52 juntos, ainda em revisão |
| Motivo | Execução completa da Sprint 5 (`npm run testes`, às 03h17) |
| Casos executados | CT08, CT08.1 a CT08.5, CT09, CT09.1 a CT09.4 |

| Caso | Observado | Status |
|---|---|---|
| CT08 | Pela interface, o aluno propôs, o professor aceitou; a aula passou a "Remarcada" no novo horário, o antigo voltou a ficar livre e o aluno recebeu o aviso | ✅ |
| CT08.1 | A proposta ficou pendente até a outra parte responder; quem propôs recebeu 403 ao tentar aprová-la; uma segunda proposta pendente foi recusada com 409 | ✅ |
| CT08.2 | Após a recusa, a aula continuou "Confirmada" no horário original, e o horário proposto continuou livre | ✅ |
| CT08.3 | Horário ocupado recusado com 409; de duas respostas simultâneas para o mesmo novo horário, uma respondeu 200 e a outra 409, e a perdedora ficou no horário original (M4 = 0) | ✅ |
| CT08.4 | Outro aluno e outro professor receberam 403; sem login, 401; aula preservada | ✅ |
| CT08.5 | Horário no passado e horário igual ao atual recusados com 400; início depois do fim, menos de 30 minutos e corpo vazio recusados com 422; nenhuma proposta gravada | ✅ |
| CT09 | Pela interface, o aluno cancelou com motivo; o horário voltou a ficar livre, o professor recebeu o aviso com o motivo e a aula apareceu como "Cancelada" no Histórico | ✅ |
| CT09.1 | Motivo ausente, vazio, com menos de 3 ou com mais de 300 caracteres recusado com 422; aula continuou confirmada | ✅ |
| CT09.2 | Terceiros receberam 403; sem login, 401; aula inexistente, 404 | ✅ |
| CT09.3 | Cancelamento repetido, de aula recusada ou de aula realizada recusado com 400 (`TRANSICAO_INVALIDA`), sem nova gravação | ✅ |
| CT09.4 | O aluno cancelou o próprio pedido pendente; o professor recebeu 403 ao tentar | ✅ |

Saída dos testes automatizados (`npm run testes`, na raiz):

```text
Back-end — testes de integração:
  ✓ tests/integration/aulas.test.ts (48 tests)
  98 de 98 aprovados
Sistema (Playwright):
  ok  9 › CT08 — aluno propõe novo horário e o professor aceita: aula remarcada, horário antigo liberado
  ok 10 › CT08.2 — professor propõe e o aluno recusa: aula e agenda continuam como estavam
  ok 11 › CT09 — aluno cancela aula confirmada com motivo: horário liberado e professor avisado
  14 de 14 aprovados
```

Evidências: [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) e [relatório do Playwright](../assets/qualidade/relatorio-de-testes/e2e/2026-11-29_03-19-42/html/index.html), com as capturas de cada passo.

**Resultado:** 11 casos executados, 11 aprovados; M4 = 0.

## 5. Defeitos e correções

| ID | Caso | Descrição | Severidade | Issue | Situação |
|---|---|---|---|---|---|
| — | — | Nenhum defeito encontrado | — | — | — |

**Situações:** Aberto · Em correção · Em reteste · Corrigido

<!-- Para cada defeito, copie o bloco abaixo. -->

<!--
### DEF-C05-nn — Título do defeito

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
| Branch / PR | `fix/nn-descricao` · PR #nn → `developer` |
| Causa | |
| Alteração | |
| Reteste | Execução n (dd/mm/2026) — resultado |
-->

## 6. Cobertura

Meta da métrica **M6**: no mínimo **70%** em instruções, ramificações, funções e linhas, medidos pelo Vitest.

| Arquivo | Linhas | Ramificações | Observação |
|---|---|---|---|
| `backend/src/modules/aulas/aulas.service.ts` | 100% | 98,1% | Proposta, resposta e cancelamento |
| `frontend/src/components/acoes-da-aula.tsx` | 93,3% | 90,6% | Proposta pendente, aceite e recusa na tela |
| `frontend/src/components/formulario-remarcar.tsx` | 93,9% | 82,6% | Formulário de novo horário |
| `frontend/src/components/formulario-cancelar.tsx` | 100% | 92,9% | Formulário de cancelamento com motivo |

## 7. Parecer final

**Situação:** ✅ Aprovado

RF15 e RF16 estão comprovados por testes de integração e de sistema, sem defeitos, com M4 = 0 inclusive com respostas simultâneas. O resultado foi confirmado na execução final, feita na `developer` (commit `5e346a6`), com o mesmo código publicado no Render.

## 8. Contribuições

| Integrante | Pontos de contribuição |
|---|---|
| Pedro Rodrigues | A preencher |
| Yasmim Ayres | A preencher |
| **Total** | **100** |
