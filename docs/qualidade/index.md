# Visão Geral da Qualidade

Esta seção reúne o roteiro, as execuções, os defeitos e as correções do AulaCerta, em uma página por cenário. Cada página tem os mesmos oito blocos: identificação, critérios de aceitação, casos de teste, execuções, defeitos e correções, cobertura, parecer final e contribuições. Situação em **29/11/2026**, com base na **última execução** dos testes automatizados: a execução final da Sprint 5, feita nesse dia às 16h43, na `developer`.

!!! success "Relatório de testes: execução final (29/11/2026, na `developer`)"
    513 de 513 testes automatizados aprovados: 179 unitários do back-end, 98 de integração, 222 do front-end e 14 de sistema (Playwright). O relatório reúne o log, o resultado de cada teste, a cobertura do código linha a linha e as capturas de tela do Playwright, e guarda todas as execuções publicadas.

    [Acessar o relatório de testes](../assets/qualidade/relatorio-de-testes/index.html){ .md-button .md-button--primary }

!!! note "Execuções publicadas"
    | Execução | Código | Resultado |
    |---|---|---|
    | 14/11/2026, 13h47 | `developer` das Sprints 3 e 4 (`a6b0102`, com os testes complementares) | 409 de 409 |
    | 29/11/2026, 02h38 | Branch local `integracao/sprint5-local` (`1443cdc`): `developer` com os PRs #45 a #52 ainda em revisão | 510 de 510 |
    | 29/11/2026, 03h17 | A mesma branch (`6386b10`), com as capturas do Playwright melhoradas | 510 de 510 |
    | **29/11/2026, 16h43** | **`developer` (`5e346a6`), o código publicado no Render, com o banco de teste numa cópia temporária do Neon** | **513 de 513** |

    A execução das 02h19, em que o CT12 falhou e o DEF-C03-01 foi encontrado, está registrada na página de [Requisitos não funcionais](requisitos-nao-funcionais.md), mas a pasta dela não foi publicada.

## Situação geral

| Indicador | Valor em 29/11/2026 |
|---|---|
| Testes automatizados aprovados | 513 de 513: 179 unitários do back-end, 98 de integração, 222 do front-end e 14 de sistema |
| Casos do roteiro e complementares | 75 casos, todos aprovados |
| Defeitos encontrados | 3, todos corrigidos e retestados: [DEF-C01-01](c01-cadastro-e-autenticacao.md#def-c01-01-usuario-nao-e-direcionado-ao-destino-certo-apos-o-cadastro) e [DEF-C04-01](c04-confirmacao-ou-recusa.md#def-c04-01-aceites-simultaneos-do-mesmo-horario-respondem-com-erro-500), das Sprints 3 e 4, e [DEF-C03-01](requisitos-nao-funcionais.md#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores), da Sprint 5 (paginação larga demais em 360 px, corrigida no PR #51) |
| M4 – Conflitos de agendamento | 0, inclusive com aceites e remarcações simultâneos |
| M6 – Cobertura | Back-end (regras de negócio): 100% das linhas e 97,8% das ramificações, com `agenda.service.ts` em 100% em tudo (PR #53) · Front-end: 96,4% das linhas e 91,0% das ramificações |
| Instabilidade de teste | O teste de componente "não salva mais de 50 faixas de horário" estourou o limite de 5 s em 2 de 4 execuções completas de 29/11/2026, sem defeito na tela; o PR #52 dá 15 s a esse teste, e na execução final ele levou 5,7 s |

**Evidências:** o [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) da última execução, de 29/11/2026, reúne o log, o relatório HTML e a cobertura de cada tipo de teste, além do relatório do Playwright com capturas de tela.

## Estratégia de testes

O planejamento segue o [Documento de Visão](../documento-de-visao/v1-2.md), seção 6 e Quadros 19 a 22, e o [Documento de Arquitetura](../documento-de-arquitetura/v1-2.md).

| Nível / tipo | Foco | Ferramentas | Responsáveis |
|---|---|---|---|
| Unitário funcional | Regras de negócio (conflitos, transições de status) e componentes da interface | Vitest; React Testing Library no front-end | Desenvolvedores |
| Integração funcional | API com banco de dados de teste separado | Vitest e Supertest | Desenvolvedores back-end |
| Sistema funcional (ponta a ponta) | Fluxos de C01 a C06 pela interface, como aluno e professor | Playwright | Analista de Qualidade |
| Sistema não funcional: responsividade (RNF02) | Telas em 360 px, sem rolagem horizontal (CT12) | Playwright | Analista de Qualidade |
| Integração não funcional: segurança (RNF03) e privacidade (RNF06) | Hash de senha, acesso por JWT, consentimento e contato liberado só após a confirmação (CT13, CT14) | Vitest e Supertest | Desenvolvedores back-end e Analista de Qualidade |
| Validação pelo P.O. | Critérios de aceite de cada história | Demonstração na revisão da sprint | P.O. |

**Como executar:** na raiz do repositório, `npm run testes` roda os quatro tipos em sequência (ou `npm run testes:backend`, `testes:integracao`, `testes:frontend` e `testes:sistema`). Cada execução grava, em `relatorios/<tipo>/<data e hora>/`, o log, o relatório HTML e, quando há, a cobertura; `relatorios/index.html` reúne todas as execuções. Os testes de integração e de sistema usam um banco de teste separado, apagado a cada execução.

**M6 ≥ 70%:** no mínimo 70% em instruções, ramificações, funções e linhas, medidos pelo Vitest; no back-end, nos serviços de domínio (`src/modules/**/*.service.ts`); no front-end, em todo o `src`, exceto os testes. Abaixo disso, o comando de cobertura falha.

Conforme o Quadro 3 do Documento de Visão, Pedro Rodrigues é responsável por QA, com participação de Yasmim Ayres; Pedro França atua como P.O.

### Ambientes

| Ambiente | Branch | Verificações |
|---|---|---|
| Local | `feature/*`, `fix/*`, `test/*` e `chore/*` | Lint, unitários, integração, cobertura e ponta a ponta antes do pull request |
| Integração | `developer` | Suíte completa e validação dos critérios de aceite pelo P.O. |
| Produção | `developer` até a versão final; `main` a partir dela | Teste de fumaça dos fluxos principais, após a publicação |

### Métricas

As definições e metas estão no Quadro 18 do Documento de Visão (versão 1.2). A tabela abaixo separa os registros da **Sprint 3** (20/10 a 06/11/2026, integração concluída até 09/11/2026) e da **Sprint 4** (07/11 a 14/11/2026), com a respectiva data e responsável pela coleta. A medição da **Sprint 5** será adicionada ao encerramento do ciclo.

| Métrica | Meta | Sprint 3 (09/11/2026 — SM: Pedro França) | Sprint 4 (14/11/2026 — QA: Pedro Rodrigues / SM: Pedro França) |
|---|---|---|---|
| M4 – Conflitos de agendamento | 0 | Não aplicável (agendamento e confirmação implementados na Sprint 4) | **0** (nenhuma reserva sobreposta aceita, inclusive com aceites simultâneos em CT05) |
| M5 – Taxa de conclusão da sprint | ≥ 80% | **100%** (6 de 6 histórias planejadas — US01 a US06 — integradas na `developer` até 09/11) | **100%** (7 de 7 histórias planejadas — US07 a US13 — integradas até 14/11; acumulado de 13/13) |
| M6 – Cobertura de testes | ≥ 70% | Coleta automatizada iniciada no fechamento da Sprint 4 (14/11) | **98,7%** (regras de negócio do back-end) e **96,3%** (front-end), em linhas |
| M7 – Densidade de defeitos | ≤ 0,5 por história | Coleta formal consolidada com a suíte automatizada em 14/11 | **0,15 por história** (2 defeitos — [DEF-C01-01](c01-cadastro-e-autenticacao.md#def-c01-01-usuario-nao-e-direcionado-ao-destino-certo-apos-o-cadastro) e [DEF-C04-01](c04-confirmacao-ou-recusa.md#def-c04-01-aceites-simultaneos-do-mesmo-horario-respondem-com-erro-500) — nas 13 histórias integradas até 14/11) |
| M8 – Débito técnico aberto | ≤ 3 débitos abertos, estável ou em queda | **0** (nenhum débito técnico aberto registrado) | **0** (nenhum débito técnico aberto ao fim da Sprint 4) |
| MN1 – Taxa de confirmação dos pedidos | ≥ 50% (hipótese) | Não aplicável (prevista para a Sprint 5) | A medir ao fim da Sprint 5, com dados de teste/demonstração |
| MN2 – Tempo até a confirmação | ≤ 24 h (hipótese) | Não aplicável (prevista para a Sprint 5) | A medir ao fim da Sprint 5, com dados de teste/demonstração |

#### Análise da Sprint 3 (09/11/2026)

- **G2 / Q2 (M5 = 100%):** dentro da meta (≥ 80%). As 6 histórias planejadas para o Incremento 1 (C01 e C02, US01 a US06) foram integradas na `developer` até 09/11/2026, após o alinhamento das frentes paralelas registrado na [Reunião 3 (04/11/2026)](../atas-reuniao/ata-reuniao-3.md), garantindo a base funcional para o Ponto de Controle (09/11 e 11/11/2026).
- **G1 / Q1 e G2 / Q3 (M4, M6 e M7):** o fluxo de reservas (C03 e C04) e a execução oficial da suíte automatizada completa com relatório de cobertura foram consolidados na Sprint 4 (14/11/2026), mantendo-se `M8 = 0`.

#### Análise da Sprint 4 (14/11/2026)

- **G1 / Q1 (M4 = 0):** dentro da meta. Nenhuma reserva sobreposta foi aceita, inclusive no teste de aceites simultâneos do mesmo horário (CT05), comprovando a regra central de confiabilidade (RF12).
- **G2 / Q2 (M5 = 100%):** dentro da meta. Todas as 7 histórias planejadas para a Sprint 4 (US07 a US13) foram integradas até 14/11/2026, encerrando o acumulado das Sprints 3 e 4 em 13 de 13 histórias antes da inspeção de 16/11/2026.
- **G2 / Q3 (M6 = 98,7% / 96,3%; M7 = 0,15; M8 = 0):** todas dentro da meta. A cobertura protege as regras de agendamento e transições de status contra regressões na Sprint 5; os 2 defeitos encontrados durante o desenvolvimento (DEF-C01-01 e DEF-C04-01) foram corrigidos e retestados antes do encerramento, sem acúmulo de débito técnico.
- **G3 / Q4 e Q5 (MN1 e MN2):** mantidas para medição ao fim da Sprint 5, apenas para validação técnica do cálculo com dados de teste/demonstração.

## Roteiro consolidado

| Caso | Nome no roteiro (Quadro 21) | Cenário | Situação | Ciclos |
|---|---|---|---|---|
| [CT01](c01-cadastro-e-autenticacao.md) | Cadastro de usuário | C01 | ✅ Aprovado | 3 |
| [CT02](c01-cadastro-e-autenticacao.md) | Login inválido | C01 | ✅ Aprovado | 1 |
| [CT03](c02-perfil-e-disponibilidade.md) | Publicar disponibilidade | C02 | ✅ Aprovado | 1 |
| [CT04](c03-busca-e-solicitacao.md) | Solicitar aula em horário livre | C03 | ✅ Aprovado | 1 |
| [CT05](c04-confirmacao-ou-recusa.md) | Impedir conflito de horário | C04 | ✅ Aprovado | 2 |
| [CT06](c04-confirmacao-ou-recusa.md) | Aceitar solicitação | C04 | ✅ Aprovado | 1 |
| [CT07](c04-confirmacao-ou-recusa.md) | Recusar solicitação | C04 | ✅ Aprovado | 1 |
| [CT08](c05-remarcacao-e-cancelamento.md) | Remarcar aula | C05 | ✅ Aprovado | 1 |
| [CT09](c05-remarcacao-e-cancelamento.md) | Cancelar aula | C05 | ✅ Aprovado | 1 |
| [CT10](c06-acompanhamento.md) | Status e histórico | C06 | ✅ Aprovado | 1 |
| [CT12](requisitos-nao-funcionais.md) | Responsividade | RNF02 | ✅ Aprovado | 3 |
| [CT13](c01-cadastro-e-autenticacao.md) | Armazenamento de senha | RNF03 | ✅ Aprovado | 1 |
| [CT14](requisitos-nao-funcionais.md) | Privacidade dos dados | RNF06 | ✅ Aprovado | 1 |

A numeração não é contínua porque o CT11 (usabilidade) saiu do roteiro, e o CT14 passou a verificar a privacidade na versão 1.1 do Documento de Visão.

## Páginas por cenário

| Página | Requisitos | Casos | Aprovados | Pendentes | Bloqueados | Parecer |
|---|---|---|---|---|---|---|
| [C01 — Cadastro e autenticação](c01-cadastro-e-autenticacao.md) | RF01, RF02, RF03, RNF03 | 11 | 11 | 0 | 0 | ✅ Aprovado |
| [C02 — Perfil e disponibilidade](c02-perfil-e-disponibilidade.md) | RF04, RF05, RF06 | 10 | 10 | 0 | 0 | ✅ Aprovado |
| [C03 — Busca e solicitação](c03-busca-e-solicitacao.md) | RF07, RF08, RF09, RF10 | 13 | 13 | 0 | 0 | ✅ Aprovado |
| [C04 — Confirmação ou recusa](c04-confirmacao-ou-recusa.md) | RF11, RF12, RF13 | 15 | 15 | 0 | 0 | ✅ Aprovado |
| [C05 — Remarcação e cancelamento](c05-remarcacao-e-cancelamento.md) | RF15, RF16 | 11 | 11 | 0 | 0 | ✅ Aprovado |
| [C06 — Acompanhamento](c06-acompanhamento.md) | RF17, RF18, RF19 | 9 | 9 | 0 | 0 | ✅ Aprovado |
| [Requisitos não funcionais](requisitos-nao-funcionais.md) | RNF02, RNF06 | 6 | 6 | 0 | 0 | ✅ Aprovado |

**Fora do escopo do semestre:** administração da plataforma (C07, RF22), anotações (RF20) e avaliação de aulas (RF21), conforme o Quadro 9 do Documento de Visão. O RF14 (notificações por e-mail) já havia sido retirado.

## Bloqueios de implementação

Nenhum caso bloqueado em 29/11/2026: a remarcação (RF15), o cancelamento (RF16) e os lembretes (RF19) foram implementados e testados na Sprint 5.

## Convenções de registro

- **CTxx:** caso do roteiro oficial (Quadro 21 do Documento de Visão).
- **CTxx.y:** caso complementar, com sufixo numérico e requisito identificado. Os complementares do C02 começam em CT03.5 porque CT03.1 a CT03.4 são do RF03, no C01.
- **DEF-Cnn-nn:** defeito vinculado ao cenário e a uma execução real. Para requisitos não funcionais, usar o cenário em que o defeito foi observado e referenciar o caso.
- **Branch de correção:** `fix/<descricao>`; **commit:** `fix(<modulo>): <descricao>`, com o módulo do código alterado (`auth`, `usuarios`, `agenda`, `aulas`, `notificacoes` ou `frontend`).
- **Registro único:** execuções na seção 4; defeitos, causa, branch, PR e reteste na seção 5 da mesma página.
- **Status:** ⚪ Pendente · ✅ Aprovado · ❌ Falhou · 🔁 Em reteste · ⛔ Bloqueado. Um caso só é aprovado quando um teste que passou verifica todo o resultado esperado; se os testes cobrem só parte, o caso fica pendente, com a observação "cobertura parcial".
- **Última execução:** vale apenas a execução completa mais recente, feita com `npm run testes` e publicada no [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html); as rodadas feitas durante o desenvolvimento não são registradas. Defeitos encontrados no desenvolvimento ficam na seção 5, com causa, PR e o reteste na última execução.
- **Ciclos:** execuções oficiais até a aprovação.
