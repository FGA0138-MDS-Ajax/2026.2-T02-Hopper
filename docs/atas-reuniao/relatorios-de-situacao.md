# Relatórios de Situação do Projeto

Esta página consolida os relatórios de situação do projeto **AulaCerta (Grupo Hopper)** nos principais marcos do semestre, registrando avanços, ajustes de execução e ações adotadas pela equipe conforme o cronograma oficial da disciplina (início do desenvolvimento em 26/10/2026, Ponto de Controle em 09/11 e 11/11/2026, Inspeção em 16/11/2026 e Apresentação Final em 30/11/2026).

---

## Relatório 1 — Encerramento das Sprints 1 e 2 (Concepção) e Apresentações

- **Data de referência:** 19/10/2026 (entregas dos documentos em 30/09 e 07/10/2026)
- **Responsável:** Pedro França de Lima (Scrum Master)
- **Situação:** Concluída

### Resumo das entregas
- **Sprint 1 (16/09 a 30/09/2026):** definição do recorte de aulas particulares (AulaCerta), visão do produto, backlog priorizado (MoSCoW), métricas GQM e estratégia de testes — **Documento de Visão v1.0 entregue em 30/09/2026**.
- **Sprint 2 (01/10 a 07/10/2026):** definição da arquitetura cliente-servidor com API REST em Node.js/Express/TypeScript, front-end em React/TypeScript, PostgreSQL com Prisma e diagramas UML — **Documento de Arquitetura v1.0 entregue em 07/10/2026**.
- **Apresentações (08/10 a 19/10/2026):** apresentações do Documento de Visão (14/10) e do Documento de Arquitetura (19/10), liberando o início da Sprint 3 em 20/10/2026.

### Ajustes e ações
- Formalização do versionamento dos documentos em Markdown e PDF na branch `docs` (concluída em 09/11/2026) e manutenção do Histórico de Revisões a partir da versão 1.1.

---

## Relatório 2 — Encerramento da Sprint 3 e Ponto de Controle

- **Data de referência:** 09/11/2026 (Sprint 3: 20/10 a 06/11/2026; Sprint 4 em andamento: 07/11 a 14/11/2026; Ponto de Controle: 09/11 e 11/11/2026)
- **Responsável:** Pedro França de Lima (Scrum Master)
- **Situação:** Sprint 3 concluída (100%); Sprint 4 em andamento (~60% concluída no Ponto de Controle)

### Resumo das entregas no Ponto de Controle (09/11 e 11/11/2026)
- **Sprint 3 — Incremento 1 (100% concluída — C01 e C02, US01 a US06):** cadastro, login, recuperação de senha por e-mail (Brevo), perfil do professor, grade semanal e bloqueios integrados na branch `developer` (`M5 = 100%`, 6 de 6 histórias).
- **Sprint 4 — Incremento 2 (~60% concluída no PC — 4 de 7 histórias ponta a ponta):** busca de professores, perfil público e horários livres (**US07 e US08**), solicitação de aula avulsa (**US09**) e tela *Minhas aulas* com listagem, aceite e recusa (**US11**) já integrados no back-end e no front-end, além da base de back-end para restrição de sobreposição no banco (**US12**) e API de notificações (**US13**) e dos primeiros testes de integração e de componentes.
- **Alinhamento intermediário (Ata 3 — 04/11/2026):** organização de frentes paralelas de front-end e back-end para consolidar a entrega do Ponto de Controle e revisão dos ajustes apontados na avaliação do Documento de Visão.
- **Documentação:** publicação inicial da documentação no GitHub Pages (branch `docs`) em 09/11/2026.

### Itens restantes da Sprint 4 (previstos para fechamento até 14/11/2026)
- Aulas recorrentes / séries semanais (**US10 / RF10**), refinamento do bloqueio de sobreposição e concorrência (**US12 / RF12**), interface de notificações no front-end (**US13 / RF13**), suíte E2E em Playwright e implantação no Render.

---

## Relatório 3 — Encerramento da Sprint 4 (Pré-Inspeção)

- **Data de referência:** 14/11/2026 (Sprint 4: 07/11 a 14/11/2026; Inspeção: 16/11/2026)
- **Responsável:** Pedro França de Lima (Scrum Master)
- **Situação:** Concluída

### Resumo das entregas
- **Fechamento da Sprint 4 (C03 e C04, US07 a US13 — 100% concluída):** integração dos itens restantes pós-Ponto de Controle — aulas recorrentes (RF10, PR #8), recusa de pedidos sobrepostos e correção de aceites simultâneos sem erro 500 (RF12, PRs #7 e #10), interface de notificações no front-end (RF13, PR #5), edição de nome/telefone da conta (PR #6) e correção do redirecionamento pós-cadastro (CT01, PRs #9 e #11) — encerrando a Sprint 4 com `M5 = 100%` (7 de 7 histórias; acumulado de 13 de 13 histórias das Sprints 3 e 4).
- **Testes e implantação:** 409/409 testes automatizados aprovados (133 unitários back-end, 73 integração, 194 front-end e 9 sistema em Playwright), `M4 = 0`, cobertura `M6 = 98,7%` (back-end) e `96,3%` (front-end), `M7 = 0,15` (2 defeitos encontrados e corrigidos), `M8 = 0`, e publicação do front-end e da API no Render com banco PostgreSQL no Neon.
- **Documentação:** publicação das versões 1.1 do Documento de Visão e do Documento de Arquitetura e das páginas de Qualidade.

### Pontos de atenção para o ciclo seguinte
- Adequação formal de Gestão de Configuração (proteção de branches, `CODEOWNERS`, revisão obrigatória por QA nos Pull Requests e padronização de branches), tratada integralmente na Sprint 5 após a inspeção de 16/11/2026.

---

## Relatório 4 — Reparos da Inspeção e Andamento da Sprint 5

- **Data de referência:** 28/11/2026 (Inspeção em 16/11/2026; Sprint 5: 16/11 a 26/11/2026; Estabilização: 27 a 29/11/2026; Apresentação Final: 30/11/2026)
- **Responsável:** Pedro França de Lima (Scrum Master)
- **Situação:** Em fase final de fechamento (janela de estabilização)

### Ações corretivas da inspeção já implementadas (conforme Parecer Técnico)
- **Gestão de Configuração (DEF-002 a DEF-006):**
  - Remoção das branches fora do padrão (`front-felipe`, `back-daniel`, `readme/main`).
  - Ativação de regras de proteção nas branches `developer` e `main` (PR obrigatório, 1 aprovação sem autoaprovação, regra válida para administradores, bloqueio de push forçado e exclusão).
  - Unificação da política de revisão de PRs no `README.md` (PR #22, aprovado por QA) e no Documento de Visão 1.2.
  - Criação do arquivo `.github/CODEOWNERS` (PR #23, aprovado por QA) e inclusão da integrante Yasmim Ayres com permissão de escrita/manutenção.
  - Abertura e vinculação de 14 issues formais no GitHub (`#24` a `#37`) para rastreabilidade completa da Sprint 5 e dos reparos da inspeção.
- **Documentação (DEF-008, 011, 012, 014, 015, 017, 021, 023, 024, 030, 031, 037):**
  - Atualização dos textos da Visão 1.2 e Arquitetura 1.2 (cronograma alinhado ao calendário oficial da disciplina no Quadro 4, critérios objetivos em M7 e M8, M5 separada por sprint, `DEF-C04-01` no CT05, tabelas de integrantes e histórico numeradas com fonte e citação, coluna Administrador no Quadro 10, `endereço HTTPS` na seção 2.6 e Figura 3 corrigida para `"developer"`).
  - Separação das métricas e análises das Sprints 3 e 4 em `docs/qualidade/index.md`.
  - Publicação das atas reais das reuniões da equipe e deste registro de relatórios de situação em `docs/atas-reuniao/`.

### Andamento da Sprint 5 (em 28/11/2026)
- **Integrado na `developer`:** front-end de cancelamento e remarcação (PR #20) e filtros de status e período no histórico — RF18 (PR #38, Issue `#30` fechada).
- **Em revisão final pelo QA (PRs `#39` a `#44`, já revisados pelo SM):** modularização do `CartaoAula` (`#39`), lembretes no front-end (`#40`), ajustes e testes de RF15/RF16 no front-end (`#41`), status `REALIZADA` sob demanda no back-end (`#42`), cancelamento no back-end (`#43`) e lembretes sob demanda no back-end (`#44`).
- **Pendências para fechamento antes de 30/11/2026:**
  1. Finalizar o back-end de remarcação — RF15 (Issue `#25`).
  2. Aprovação do QA e integração dos PRs `#39` a `#44` na `developer`.
  3. Execução da suíte completa de testes da Sprint 5 (`CT08`–`CT10`, `RF19` e regressão `CT01`–`CT14`) com registro nominal do QA (Issue `#33`) e coleta das métricas `MN1`/`MN2` e série da Sprint 5 (Issue `#34`).
  4. Atualização final do Quadro 22, geração dos PDFs 1.2 conforme ABNT (DEF-018, 019, 020 e margem p. 2) e abertura do PR final `developer` → `main`.

---

## Relatório 5 — Encerramento da Sprint 5 e versão final

- **Data de referência:** 29/11/2026 (Sprint 5: 16/11 a 26/11/2026; estabilização: 27 a 29/11/2026; Apresentação Final: 30/11/2026)
- **Responsável:** Pedro França de Lima (Scrum Master)
- **Situação:** Sprint 5 encerrada. As 5 histórias planejadas estão integradas, publicadas no Render e na `main` (PR #58). O teste manual no site publicado aprovou os 14 casos do roteiro, o defeito que ele encontrou foi corrigido, e a execução final dos testes passou com 519 de 519.

### Entregas integradas na `developer`
- **Histórias da Sprint 5 (5 de 5):**
  - US15, remarcação com proposta e resposta (PR #45, Issue `#25`);
  - US16, cancelamento com motivo (PR #43);
  - US17, status realizada sob demanda (PR #42);
  - US18, histórico com filtros (PR #38);
  - US19, lembretes das próximas 24 h (PRs #40 e #44).
- **Correções e melhorias:**
  - aviso de aula realizada ao aluno e ao professor, que cumpre o RF13 (PR #48, Issue `#54`);
  - ordem e paginação da aba Próximas (PR #49, Issue `#55`);
  - paginação em 360 px, que corrige o DEF-C03-01 (PR #51);
  - lembrete antigo depois de remarcar ou cancelar, que corrige o [DEF-C06-01](../qualidade/c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar) (PR #59);
  - `npm run dev` no Windows (PR #46, Issue `#32`);
  - `README.md` com as funcionalidades e as rotas da Sprint 5 e o aviso sobre o banco de teste (PR #57).
- **Testes:**
  - integração do cancelamento, das aulas realizadas e dos lembretes (PR #47);
  - testes de sistema da Sprint 5, CT08 a CT10 e RF19 (PRs #50 e #56);
  - estabilidade de um teste do front-end (PR #52);
  - cobertura de 100% no serviço de agenda (PR #53).
- **Versão final:** a `developer` foi integrada à `main` pelo PR #58; a correção do DEF-C06-01 segue para a `main` pelo PR #60.

### Testes e qualidade
- **Validação pelo P.O.:** em 29/11/2026, Pedro França validou no site publicado os critérios de aceite das histórias das Sprints 3, 4 e 5.
- **Teste manual:** em 29/11/2026, das 17h14 às 20h18, Juliana Pereira executou à mão os 14 casos do roteiro no site publicado (`developer`, commit `5e346a6`), como aluno e como professor. Resultado: 14 de 14 aprovados, com 1 defeito de severidade baixa, o [DEF-C06-01](../qualidade/c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar), e parecer "aprovado com ressalvas". As capturas e o roteiro preenchido estão na [página do teste manual](../assets/qualidade/teste-manual/2026-11-29/index.html).
- **Correção e reteste do DEF-C06-01:** o defeito foi corrigido no PR #59, com 3 testes unitários e 3 de integração novos, e retestado no site publicado às 21h22, com o mesmo fluxo do CT09. O lembrete antigo saiu do destaque para o aluno e para o professor.
- **Execução final:** 29/11/2026, às 21h20, na `developer` (commit `2be38a5`), o mesmo código publicado no Render. Foram 519 de 519 testes aprovados: 182 unitários do back-end, 101 de integração, 222 do front-end e 14 de sistema. O banco de teste foi um PostgreSQL temporário, apagado no fim; o banco do site não foi alterado.
- **Roteiro:** os 75 casos do roteiro e os complementares estão aprovados, e nenhum caso está bloqueado. O detalhe está nas páginas de [Qualidade](../qualidade/index.md) e no [relatório de testes](../assets/qualidade/relatorio-de-testes/index.html), que guarda todas as execuções.
- **Métricas da Sprint 5:**
  - M4 = 0;
  - M5 = 100% (5 de 5);
  - M6 = 100% das linhas no back-end e 96,4% no front-end;
  - M7 = 0,4 defeito por história (DEF-C03-01 e DEF-C06-01, os dois corrigidos);
  - M8 = 0;
  - MN1 = 76,5% e MN2 = 6,3 h, medidas no banco do site publicado com uso simulado (20 contas de teste e 120 pedidos ao longo de duas semanas).

  A análise completa está na [Visão Geral da Qualidade](../qualidade/index.md).

### Desvios e ações adotadas
- **Integração 3 dias depois do fim planejado (26/11):** a revisão dos PRs e os conflitos entre eles (os PRs #45, #47 e #48 alteravam o mesmo arquivo de testes) empurraram a integração para a janela de estabilização. Os conflitos foram resolvidos sem reescrever o histórico, e cada PR voltou a ser aprovado pelo QA, como exige a regra de proteção da `developer`.
- **PR integrado na branch errada:** o PR #50 foi mergeado na branch do #45, e não na `developer`. O problema foi encontrado na revisão das issues e corrigido pelo PR #56, que levou os mesmos testes para a `developer`.
- **Defeito na execução completa:** o CT12 encontrou a paginação larga demais em 360 px (DEF-C03-01). A correção (PR #51) também deixou o próprio CT12 mais rigoroso.
- **Defeito no teste manual:** a execução à mão encontrou um caso que os testes automatizados não cobriam (o lembrete do horário antigo depois de remarcar ou cancelar). O defeito foi registrado, corrigido no mesmo dia (PR #59) e coberto por testes novos.
- **Métricas de negócio sem uso real:** como o site não teve uso real, MN1 e MN2 foram medidas com um uso simulado no próprio site, com os parâmetros registrados na página de Qualidade.

### Pendências para a Apresentação Final (30/11/2026)
1. Merge do PR #60 na `main`, depois da aprovação do QA.

Os critérios de aceite das histórias das Sprints 3, 4 e 5 foram validados pelo P.O. (Pedro França) no site publicado em 29/11/2026.

Os Documentos de Visão e de Arquitetura foram atualizados para a versão 1.3 em 29/11/2026, com as execuções da Sprint 5 (Quadro 22), o teste manual, as métricas e os PDFs conforme ABNT (Issues `#35` e `#37`): [Documento de Visão 1.3](../documento-de-visao/v1-3.md) e [Documento de Arquitetura 1.3](../documento-de-arquitetura/v1-3.md).
