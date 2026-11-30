# Visão Geral da Qualidade

Esta seção reúne o roteiro, as execuções, os defeitos e as correções do AulaCerta, em uma página por cenário. Cada página tem os mesmos oito blocos: identificação, critérios de aceitação, casos de teste, execuções, defeitos e correções, cobertura, parecer final e contribuições. Situação em **29/11/2026**, com base na **última execução** dos testes automatizados: a execução final, feita nesse dia às 21h20, na `developer`, depois da correção do DEF-C06-01.

!!! success "Relatório de testes: execução final (29/11/2026, na `developer`)"
    519 de 519 testes automatizados aprovados: 182 unitários do back-end, 101 de integração, 222 do front-end e 14 de sistema (Playwright). O relatório reúne o log, o resultado de cada teste, a cobertura do código linha a linha e as capturas de tela do Playwright, e guarda todas as execuções publicadas.

    [Acessar o relatório de testes](../assets/qualidade/relatorio-de-testes/index.html){ .md-button .md-button--primary }

!!! note "Execuções publicadas"
    | Execução | Código | Resultado |
    |---|---|---|
    | 14/11/2026, 13h47 | `developer` das Sprints 3 e 4 (`a6b0102`, com os testes complementares) | 409 de 409 |
    | 29/11/2026, 02h38 | Branch local `integracao/sprint5-local` (`1443cdc`): `developer` com os PRs #45 a #52 ainda em revisão | 510 de 510 |
    | 29/11/2026, 03h17 | A mesma branch (`6386b10`), com as capturas do Playwright melhoradas | 510 de 510 |
    | 29/11/2026, 16h43 | `developer` (`5e346a6`), com o banco de teste numa cópia temporária do Neon | 513 de 513 |
    | **29/11/2026, 21h20** | **`developer` (`2be38a5`), o código publicado no Render, com a correção do DEF-C06-01 (PR #59) e o banco de teste num PostgreSQL temporário local** | **519 de 519** |

    A execução das 02h19, em que o CT12 falhou e o DEF-C03-01 foi encontrado, está registrada na página de [Requisitos não funcionais](requisitos-nao-funcionais.md), mas a pasta dela não foi publicada.

!!! info "Teste manual no site publicado (29/11/2026)"
    Juliana Pereira executou à mão, pelo roteiro de teste, os 14 casos do roteiro (CT01 a CT10, CT12 a CT14 e o lembrete do RF19) no site publicado, com a `developer` no commit `5e346a6`, das 17h14 às 20h18. Resultado: **14 de 14 aprovados**, com 1 defeito de severidade baixa ([DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar)), registrado no parecer como ressalva. O defeito foi corrigido no PR #59 e retestado no site publicado e na execução final das 21h20.

    [Ver as evidências do teste manual](../assets/qualidade/teste-manual/2026-11-29/index.html){ .md-button } [Roteiro preenchido (PDF)](../assets/qualidade/teste-manual/2026-11-29/roteiro-de-teste-manual-preenchido.pdf){ .md-button }

## Situação geral

| Indicador | Valor em 29/11/2026 |
|---|---|
| Testes automatizados aprovados | 519 de 519: 182 unitários do back-end, 101 de integração, 222 do front-end e 14 de sistema |
| Casos do roteiro e complementares | 75 casos, todos aprovados |
| Teste manual no site publicado | 14 de 14 casos aprovados (Juliana Pereira, 29/11/2026), com 1 defeito de severidade baixa, já corrigido e retestado |
| Defeitos encontrados | 4, todos corrigidos e retestados: [DEF-C01-01](c01-cadastro-e-autenticacao.md#def-c01-01-usuario-nao-e-direcionado-ao-destino-certo-apos-o-cadastro) e [DEF-C04-01](c04-confirmacao-ou-recusa.md#def-c04-01-aceites-simultaneos-do-mesmo-horario-respondem-com-erro-500), das Sprints 3 e 4, e [DEF-C03-01](requisitos-nao-funcionais.md#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores), da Sprint 5 (paginação larga demais em 360 px, corrigida no PR #51) e [DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar), encontrado no teste manual (o lembrete do horário antigo continuava depois de remarcar ou cancelar), corrigido no PR #59 |
| M4 – Conflitos de agendamento | 0, inclusive com aceites e remarcações simultâneos |
| M6 – Cobertura | Back-end (regras de negócio): 100% das linhas e 97,8% das ramificações, com `agenda.service.ts` em 100% em tudo (PR #53) · Front-end: 96,4% das linhas e 91,0% das ramificações |
| Instabilidade de teste | O teste de componente "não salva mais de 50 faixas de horário" estourou o limite de 5 s em 2 de 4 execuções completas de 29/11/2026, sem defeito na tela; o PR #52 dá 15 s a esse teste, e na execução final ele levou 3,8 s |

**Evidências:** o [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html) da última execução, de 29/11/2026, reúne o log, o relatório HTML e a cobertura de cada tipo de teste, além do relatório do Playwright com capturas de tela.

## Estratégia de testes

O planejamento segue o [Documento de Visão](../documento-de-visao/v1-2.md), seção 6 e Quadros 19 a 22, e o [Documento de Arquitetura](../documento-de-arquitetura/v1-2.md).

| Nível / tipo | Foco | Ferramentas | Responsáveis |
|---|---|---|---|
| Unitário funcional | Regras de negócio (conflitos, transições de status) e componentes da interface | Vitest; React Testing Library no front-end | Desenvolvedores |
| Integração funcional | API com banco de dados de teste separado | Vitest e Supertest | Desenvolvedores back-end |
| Sistema funcional (ponta a ponta) | Fluxos de C01 a C06 pela interface, como aluno e professor | Playwright | Analista de Qualidade |
| Sistema funcional (manual) | Os 14 casos do roteiro (C01 a C06, RNF02, RNF03 e RNF06) executados à mão no site publicado, como aluno e como professor | Roteiro de teste manual e navegador (Firefox e Edge) | Equipe, com parecer da Analista de Qualidade |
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

As definições e metas estão no Quadro 18 do Documento de Visão (versão 1.2). A tabela abaixo separa os registros da **Sprint 3** (20/10 a 06/11/2026, integração concluída até 09/11/2026) da **Sprint 4** (07/11 a 14/11/2026) e da **Sprint 5** (16/11 a 26/11/2026, com integração e estabilização até 29/11/2026), com a respectiva data e responsável pela coleta.

| Métrica | Meta | Sprint 3 (09/11/2026 — SM: Pedro França) | Sprint 4 (14/11/2026 — QA: Pedro Rodrigues / SM: Pedro França) | Sprint 5 (29/11/2026 — SM: Pedro França) |
|---|---|---|---|---|
| M4 – Conflitos de agendamento | 0 | Não aplicável (agendamento e confirmação implementados na Sprint 4) | **0** (nenhuma reserva sobreposta aceita, inclusive com aceites simultâneos em CT05) | **0** (nenhuma reserva sobreposta aceita, inclusive com aceites simultâneos em CT05 e respostas simultâneas a remarcações em CT08.3) |
| M5 – Taxa de conclusão da sprint | ≥ 80% | **100%** (6 de 6 histórias planejadas — US01 a US06 — integradas na `developer` até 09/11) | **100%** (7 de 7 histórias planejadas — US07 a US13 — integradas até 14/11; acumulado de 13/13) | **100%** (5 de 5 histórias planejadas — US15 a US19 — integradas na `developer` até 29/11, 3 dias depois do fim planejado da sprint, dentro da estabilização; acumulado de 18/18) |
| M6 – Cobertura de testes | ≥ 70% | Coleta automatizada iniciada no fechamento da Sprint 4 (14/11) | **98,7%** (regras de negócio do back-end) e **96,3%** (front-end), em linhas | **100%** (regras de negócio do back-end, com 97,8% das ramificações) e **96,4%** (front-end), em linhas |
| M7 – Densidade de defeitos | ≤ 0,5 por história | Coleta formal consolidada com a suíte automatizada em 14/11 | **0,15 por história** (2 defeitos — [DEF-C01-01](c01-cadastro-e-autenticacao.md#def-c01-01-usuario-nao-e-direcionado-ao-destino-certo-apos-o-cadastro) e [DEF-C04-01](c04-confirmacao-ou-recusa.md#def-c04-01-aceites-simultaneos-do-mesmo-horario-respondem-com-erro-500) — nas 13 histórias integradas até 14/11) | **0,4 por história** (2 defeitos nas 5 histórias da sprint: [DEF-C03-01](requisitos-nao-funcionais.md#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores), achado pelo CT12, e [DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar), achado no teste manual; os dois corrigidos e retestados) |
| M8 – Débito técnico aberto | ≤ 3 débitos abertos, estável ou em queda | **0** (nenhum débito técnico aberto registrado) | **0** (nenhum débito técnico aberto ao fim da Sprint 4) | **0** (nenhum débito técnico aberto; a instabilidade de um teste foi corrigida no PR #52) |
| MN1 – Taxa de confirmação dos pedidos | ≥ 50% (hipótese) | Não aplicável (prevista para a Sprint 5) | A medir ao fim da Sprint 5, com dados de teste/demonstração | **76,5%** (88 confirmados de 115 pedidos decididos; 15 pendentes fora do cálculo), com uso simulado no site publicado |
| MN2 – Tempo até a confirmação | ≤ 24 h (hipótese) | Não aplicável (prevista para a Sprint 5) | A medir ao fim da Sprint 5, com dados de teste/demonstração | **6,3 h** (mediana; 80% das confirmações simuladas em até 24 h), com uso simulado no site publicado |

#### Análise da Sprint 3 (09/11/2026)

- **G2 / Q2 (M5 = 100%):** dentro da meta (≥ 80%). As 6 histórias planejadas para o Incremento 1 (C01 e C02, US01 a US06) foram integradas na `developer` até 09/11/2026, após o alinhamento das frentes paralelas registrado na [Reunião 3 (04/11/2026)](../atas-reuniao/ata-reuniao-3.md), garantindo a base funcional para o Ponto de Controle (09/11 e 11/11/2026).
- **G1 / Q1 e G2 / Q3 (M4, M6 e M7):** o fluxo de reservas (C03 e C04) e a execução oficial da suíte automatizada completa com relatório de cobertura foram consolidados na Sprint 4 (14/11/2026), mantendo-se `M8 = 0`.

#### Análise da Sprint 4 (14/11/2026)

- **G1 / Q1 (M4 = 0):** dentro da meta. Nenhuma reserva sobreposta foi aceita, inclusive no teste de aceites simultâneos do mesmo horário (CT05), comprovando a regra central de confiabilidade (RF12).
- **G2 / Q2 (M5 = 100%):** dentro da meta. Todas as 7 histórias planejadas para a Sprint 4 (US07 a US13) foram integradas até 14/11/2026, encerrando o acumulado das Sprints 3 e 4 em 13 de 13 histórias antes da inspeção de 16/11/2026.
- **G2 / Q3 (M6 = 98,7% / 96,3%; M7 = 0,15; M8 = 0):** todas dentro da meta. A cobertura protege as regras de agendamento e transições de status contra regressões na Sprint 5; os 2 defeitos encontrados durante o desenvolvimento (DEF-C01-01 e DEF-C04-01) foram corrigidos e retestados antes do encerramento, sem acúmulo de débito técnico.
- **G3 / Q4 e Q5 (MN1 e MN2):** mantidas para medição ao fim da Sprint 5, apenas para validação técnica do cálculo com dados de teste/demonstração.

#### Análise da Sprint 5 (29/11/2026)

- **G1 / Q1 (M4 = 0):** dentro da meta. Nenhuma reserva sobreposta foi aceita, nem com aceites simultâneos (CT05.1) nem com respostas simultâneas a duas remarcações para o mesmo horário (CT08.3): uma é aplicada e a outra recebe 409, e a aula que perde fica no horário original.
- **G2 / Q2 (M5 = 100%):** dentro da meta. As 5 histórias da Sprint 5 foram integradas na `developer`:
  - US15, remarcação (PR #45);
  - US16, cancelamento (PR #43);
  - US17, status realizada (PR #42);
  - US18, histórico com filtros (PR #38);
  - US19, lembretes (PRs #40 e #44).

  A integração terminou em 29/11/2026, 3 dias depois do fim planejado da sprint (26/11), dentro da janela de estabilização. O atraso veio da revisão dos PRs e dos conflitos entre eles; nenhuma história ficou de fora. A sprint também fechou a lacuna do RF13 (aviso de aula realizada, PR #48), que não estava planejada.
- **G2 / Q3 (M6 = 100% / 96,4%; M7 = 0,4; M8 = 0):** todas dentro da meta.
  - A cobertura das regras de negócio chegou a 100% das linhas, com o PR #53 completando o serviço de agenda.
  - Foram 2 defeitos, os dois de severidade média ou baixa e os dois corrigidos e retestados:
    - [DEF-C03-01](requisitos-nao-funcionais.md#def-c03-01-paginacao-passa-da-tela-de-360-px-na-busca-de-professores), achado pelo CT12 na execução completa e corrigido no PR #51. A investigação também mostrou que o próprio CT12 media a tela cedo demais, e o teste foi corrigido;
    - [DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar), achado no teste manual no site publicado (CT09) e corrigido no PR #59: depois de remarcar ou cancelar, o lembrete do horário antigo continuava em destaque. Os testes automatizados conferiam o lembrete novo, mas não que o antigo saía; os testes novos fecham essa lacuna.
  - O teste manual confirmou à mão, no site publicado, os 14 casos do roteiro, e a execução final, depois da correção, passou com 519 de 519.
  - Não ficou débito técnico aberto.
- **G3 / Q4 e Q5 (MN1 = 76,5%; MN2 = 6,3 h):** as duas dentro da hipótese (MN1 ≥ 50% e MN2 ≤ 24 h).
  - **Por que simular:** o site não teve uso real no semestre, e o banco tinha só 9 aulas de demonstração, confirmadas logo depois de criadas (MN1 = 83,3% e MN2 = 0 h numa primeira medição, que só validava a consulta). Para medir em condições parecidas com as de uso, a equipe simulou um cenário típico no próprio site publicado.
  - **Como foi a simulação:** 6 professores e 14 alunos de teste (e-mails `@simulacao.aulacerta.com.br`) fizeram 120 pedidos pela API real do site, com o mesmo fluxo da interface. Os pedidos foram distribuídos pelas duas semanas anteriores (de 15/11 a 29/11/2026), com 70% aceitos, 20% recusados e 10% deixados pendentes, e com o tempo de resposta do professor sorteado com mediana perto de 8 h, entre 5 minutos e 48 h. Como a API grava a hora em que cada ação acontece, os horários dos pedidos e das respostas foram ajustados no banco para esse cenário, só nas aulas da simulação.
  - **Como foram medidas:** em 29/11/2026, por consulta somente leitura às tabelas `Aula` e `HistoricoStatus` do banco do site (Neon), com o cálculo do Quadro 18: MN1 = confirmados ÷ (confirmados + recusados), sem os pendentes, e MN2 = mediana do tempo entre o pedido e a primeira confirmação. O banco tinha 130 aulas: as 120 da simulação e 10 de demonstração e de teste. Só nas aulas da simulação, os valores foram MN1 = 75,9% (82 de 108) e MN2 = 6,9 h.
  - **Leitura dos valores:** os números confirmam que o cálculo funciona com um volume razoável de pedidos e que a aplicação registra corretamente cada decisão e o seu horário. Como os comportamentos foram sorteados a partir de hipóteses, eles não medem a adesão real de alunos e professores; essa medição fica para uma eventual operação do produto.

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
