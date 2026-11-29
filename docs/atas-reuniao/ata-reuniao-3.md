# Ata de Reunião 3 — Alinhamento de Desenvolvimento e Ponto de Controle

## Identificação

| Campo | Informação |
|---|---|
| **Data** | 04/11/2026 |
| **Horário** | 18h28 às 18h57 (duração: 28 min) |
| **Local / Canal** | Microsoft Teams (reunião remota) |
| **Sprint** | Sprint 3 — Desenvolvimento inicial e preparação para o Ponto de Controle (09/11 e 11/11/2026) |
| **Responsável pela ata** | Pedro França de Lima (Scrum Master) |

## Participantes

- **Presentes:** Pedro França de Lima, Pedro Henrique Caldas Alves, Felipe Lima Sant’Ana, Matheus Ferraz de Queiroz, Daniel Valle Rodrigues Maia e Pedro Henrique Rodrigues Pereira.
- **Ausentes:** Juliana Pereira de Rocha e Yasmim Ayres dos Santos Guedes.

## Pauta

1. Alinhamento das frentes de desenvolvimento da Sprint 3 (iniciada em 20/10/2026) para o Ponto de Controle de 09/11 e 11/11/2026.
2. Organização do desenvolvimento paralelo de front-end e back-end.
3. Fluxo de versionamento no GitHub (branches, Pull Requests e resolução de conflitos).
4. Revisão das observações recebidas na avaliação do Documento de Visão.
5. Alinhamento da frente de Qualidade (QA) para o roteiro e evidências de testes.

## Discussão e decisões tomadas

1. **Organização das frentes de desenvolvimento (Sprint 3):** para acelerar a entrega do Incremento 1 (C01 e C02) até o Ponto de Controle de 09/11 e 11/11/2026, a equipe dividiu o trabalho em frentes paralelas:
   - **Front-end:** Pedro Caldas e Felipe iniciam as telas principais (login, cadastro, recuperação de senha, perfil e disponibilidade do professor) com dados simulados, seguindo os campos do backlog do Documento de Visão.
   - **Back-end:** Matheus e Daniel estruturam as rotas e regras correspondentes da API para posterior integração.
   - **Integração e revisão:** Pedro França acompanha as duas frentes para manter compatibilidade de contratos e apoiar a integração.
2. **Versionamento e integração:** reforçou-se que todo código deve ser versionado no repositório oficial no GitHub, utilizando branches de trabalho e Pull Requests para tratar eventuais conflitos, sem commits diretos na branch `main`.
3. **Ajustes decorrentes da avaliação do Documento de Visão:** discutiram-se os apontamentos recebidos na avaliação do documento:
   - Retirada do teste de usabilidade / inspeção heurística (CT11) e simplificação dos requisitos secundários (avaliação de aulas e anotações) na revisão seguinte do Documento de Visão (v1.1).
   - Manutenção dos requisitos centrais do fluxo de agendamento (C01 a C06).
4. **Alinhamento com QA (Pedro Henrique Rodrigues):** alinhou-se o roteiro de testes do Documento de Visão (seção 6) e a necessidade de documentar e evidenciar os testes executados assim que as funcionalidades estivessem integradas; enquanto as primeiras entregas eram implementadas, QA ficou disponível para apoiar front-end e back-end.
5. **Logística do Ponto de Controle:** Felipe informou estar em repouso médico por dengue; definiu-se que a apresentação presencial do Ponto de Controle seria conduzida pelos integrantes disponíveis (mínimo de três apresentadores).

## Encaminhamentos

| Ação | Responsável | Prazo |
|---|---|---|
| Iniciar implementação das telas base do front-end (C01 e C02) com base no backlog | Felipe Sant’Ana e Pedro Caldas | 06/11/2026 |
| Estruturar back-end, esquema do banco e rotas iniciais da API (C01 a C04) | Daniel Valle, Matheus Ferraz e Pedro França | 08–09/11/2026 |
| Revisar seção de testes do Documento de Visão e preparar validação dos cenários | Pedro Henrique Rodrigues | 11–14/11/2026 |
| Atualizar Documento de Visão (v1.1) retirando itens apontados na avaliação | Pedro França | 14/11/2026 |
