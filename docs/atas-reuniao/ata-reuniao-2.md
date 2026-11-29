# Ata de Reunião 2 — Definição do Documento de Arquitetura

## Identificação

| Campo | Informação |
|---|---|
| **Data** | 02/10/2026 |
| **Horário** | 18h25 às 19h12 (duração: 46 min) |
| **Local / Canal** | Microsoft Teams (reunião remota) |
| **Sprint** | Sprint 2 — Definição e documentação da arquitetura |
| **Responsável pela ata** | Pedro França de Lima (Scrum Master) |

## Participantes

- **Presentes:** Pedro França de Lima, Matheus Ferraz de Queiroz, Pedro Henrique Rodrigues Pereira, Felipe Lima Sant’Ana, Juliana Pereira de Rocha e Pedro Henrique Caldas Alves.
- **Ausentes:** Daniel Valle Rodrigues Maia e Yasmim Ayres dos Santos Guedes.

## Pauta

1. Revisão da estrutura e das decisões do Documento de Arquitetura (versão 1.0).
2. Definição da separação entre front-end e API REST.
3. Validação das tecnologias de banco de dados, contêineres e hospedagem.
4. Ajuste na distribuição formal de papéis da equipe após orientação da monitoria.
5. Definição do cronograma de revisão do documento e início do desenvolvimento.

## Decisões tomadas

1. **Adoção de API REST separada:** decidiu-se separar formalmente o back-end em uma **API REST em Node.js, Express e TypeScript**, permitindo que as frentes de front-end e back-end desenvolvam e testem de forma independente antes da integração final.
2. **Rotas e módulos do back-end:** revisaram-se os módulos e rotas iniciais previstas (cadastro, autenticação, recuperação de senha, busca e perfil de professor, grade semanal de disponibilidade, bloqueios pontuais e gerenciamento de aulas), ficando sob responsabilidade da frente de back-end validar a completude das rotas.
3. **Banco de dados e infraestrutura:**
   - Mantidos **PostgreSQL** e **Prisma** (com apoio entre a equipe para adaptação de MySQL para PostgreSQL e uso do Prisma).
   - Mantido o uso de **Docker** para o back-end (confirmada familiaridade pela frente de back-end) e hospedagem gratuita em nuvem (Render para API e Neon para PostgreSQL; inicialmente prevista hospedagem estática separada para o front-end).
   - Descartada a inclusão de rotinas agendadas complexas em CI na versão inicial, priorizando simplicidade operacional.
4. **Ajuste de papéis (orientação da monitoria):** para evitar acúmulo de responsabilidades formais no documento, formalizou-se a separação de papéis principais entre os integrantes, mantendo Pedro Henrique Rodrigues e Yasmim Ayres em Qualidade, Juliana e Yasmim em Banco de Dados, Pedro Caldas e Felipe em Front-end, e Matheus e Daniel em Back-end.
5. **Horário de reuniões futuras:** acordou-se evitar reuniões às sextas-feiras à noite, dando preferência a terças ou quintas-feiras após as 16h, com coordenação assíncrona no grupo da equipe.

## Encaminhamentos

| Ação | Responsável | Prazo |
|---|---|---|
| Revisar o diagrama de classes/banco de dados (cardinalidades e entidades) | Juliana Pereira e Yasmim Ayres | 06/10/2026 |
| Revisar as rotas da API e dependências de módulos no Documento de Arquitetura | Matheus Ferraz e Daniel Valle | 06/10/2026 |
| Revisar o Documento de Arquitetura e validar ferramentas do front-end | Felipe Sant’Ana e Pedro Caldas | 06/10/2026 |
| Consolidar e entregar a versão 1.0 do Documento de Arquitetura | Pedro França | 07/10/2026 |
| Preparar o ambiente e iniciar a Sprint 3 após as apresentações do DV e do DA | Toda a equipe | 20/10/2026 |
