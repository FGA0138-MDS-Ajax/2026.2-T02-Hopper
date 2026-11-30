# Teste Manual no Site Publicado

Execução à mão, pelo roteiro de teste, dos 14 casos do roteiro do [Documento de Visão](../documento-de-visao/v1-2.md) (Quadro 21), como aluno e como professor, no site publicado e no mesmo código da execução automatizada final de 29/11/2026. Os resultados também estão registrados na seção **Execuções** de cada página de cenário.

!!! success "Resultado: 14 de 14 casos aprovados"
    1 defeito de severidade baixa, o [DEF-C06-01](#defeito-encontrado), já corrigido (PR #59) e retestado. Parecer da responsável: aprovado com ressalvas.

    [Roteiro preenchido (PDF)](../assets/qualidade/teste-manual/2026-11-29/roteiro-de-teste-manual-preenchido.pdf){ .md-button .md-button--primary } [Relatório de testes](../assets/qualidade/relatorio-de-testes/index.html){ .md-button } [Voltar à Visão Geral](index.md){ .md-button }

## Identificação da execução

| Campo | Valor |
|---|---|
| Responsável | Juliana Pereira |
| Data e horário | 29/11/2026, das 17h14 às 20h18 |
| Endereço testado | <https://aulacerta-p50c.onrender.com> |
| Versão | `developer`, commit `5e346a6` (o mesmo da execução automatizada final) |
| Navegador | Firefox 161 no Windows 11; o CT12 foi feito no Edge, no modo de dispositivo em 360 px |
| Contas | Contas de teste criadas para a execução (um aluno A, um aluno B e uma professora); as senhas foram omitidas do roteiro publicado |
| Evidências | 60 capturas de tela e o roteiro preenchido e assinado |
| Parecer | Aprovado com ressalvas: só um defeito de severidade baixa, registrado |

## Resumo dos casos

| Caso | Nome | Cenário | Requisito | Status | Capturas |
|---|---|---|---|---|---|
| [CT01](#ct01) | Cadastro de usuário | [C01](c01-cadastro-e-autenticacao.md) | RF01 | ✅ Aprovado | 2 |
| [CT02](#ct02) | Login inválido e saída | [C01](c01-cadastro-e-autenticacao.md) | RF02 · RNF03 | ✅ Aprovado | 2 |
| [CT03](#ct03) | Publicar disponibilidade | [C02](c02-perfil-e-disponibilidade.md) | RF04 a RF06 | ✅ Aprovado | 3 |
| [CT04](#ct04) | Solicitar aula em horário livre | [C03](c03-busca-e-solicitacao.md) | RF07 a RF09 | ✅ Aprovado | 2 |
| [CT05](#ct05) | Impedir conflito de horário | [C04](c04-confirmacao-ou-recusa.md) | RF12 · M4 = 0 | ✅ Aprovado | 5 |
| [CT06](#ct06) | Aceitar solicitação | [C04](c04-confirmacao-ou-recusa.md) | RF11 a RF13 | ✅ Aprovado | 4 |
| [CT07](#ct07) | Recusar solicitação | [C04](c04-confirmacao-ou-recusa.md) | RF11 | ✅ Aprovado | 3 |
| [CT08](#ct08) | Remarcar aula | [C05](c05-remarcacao-e-cancelamento.md) | RF15 | ✅ Aprovado | 8 |
| [CT09](#ct09) | Cancelar aula | [C05](c05-remarcacao-e-cancelamento.md) | RF16 | ✅ Aprovado | 6 |
| [CT10](#ct10) | Status e histórico | [C06](c06-acompanhamento.md) | RF17 · RF18 | ✅ Aprovado | 7 |
| [CT12](#ct12) | Responsividade em 360 px | [RNF](requisitos-nao-funcionais.md) | RNF02 | ✅ Aprovado | 9 |
| [CT13](#ct13) | Senha não fica exposta | [C01](c01-cadastro-e-autenticacao.md) | RNF03 | ✅ Aprovado | 3 |
| [CT14](#ct14) | Privacidade dos dados | [RNF](requisitos-nao-funcionais.md) | RNF06 | ✅ Aprovado | 4 |
| [RF19](#rf19) | Lembrete das próximas 24 h | [C06](c06-acompanhamento.md) | RF19 | ✅ Aprovado | 2 |

**Resultado:** 14 casos executados, 14 aprovados, 0 reprovados e 0 não executados.

## Casos executados

Clique em uma captura para abri-la em tamanho original.

### CT01 — Cadastro de usuário { #ct01 }

**Cenário:** [C01](c01-cadastro-e-autenticacao.md) · **Requisito:** RF01 · **Status:** ✅ Aprovado

O aluno foi para "Encontrar professores" já conectado ("Olá, Victor"); o professor foi para "Meu perfil" com o aviso "Conta criada! Complete seu perfil e sua grade para começar a receber pedidos."

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT01: aluno](../assets/qualidade/teste-manual/2026-11-29/CT01-1-aluno.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT01-1-aluno.png)
<figcaption>Aluno</figcaption>
</figure>
<figure markdown="1">
[![CT01: professor](../assets/qualidade/teste-manual/2026-11-29/CT01-2-professor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT01-2-professor.png)
<figcaption>Professor</figcaption>
</figure>
</div>

### CT02 — Login inválido e saída { #ct02 }

**Cenário:** [C01](c01-cadastro-e-autenticacao.md) · **Requisito:** RF02 · RNF03 · **Status:** ✅ Aprovado

Com a senha errada, apareceu "E-mail ou senha inválidos", sem dizer qual dos dois estava errado. Depois de sair, /minhas-aulas levou ao login com "Entre na sua conta para continuar".

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT02: senha errada](../assets/qualidade/teste-manual/2026-11-29/CT02-1-senhaerrada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT02-1-senhaerrada.png)
<figcaption>Senha errada</figcaption>
</figure>
<figure markdown="1">
[![CT02: volta ao login](../assets/qualidade/teste-manual/2026-11-29/CT02-2-loginredirect.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT02-2-loginredirect.png)
<figcaption>Volta ao login</figcaption>
</figure>
</div>

### CT03 — Publicar disponibilidade { #ct03 }

**Cenário:** [C02](c02-perfil-e-disponibilidade.md) · **Requisito:** RF04 a RF06 · **Status:** ✅ Aprovado

Perfil salvo com os cinco itens marcados; grade de domingo, segunda, terça, quarta e sexta salva; bloqueio de dia inteiro em 01/12. No perfil público, 01/12 aparece indisponível e os outros dias com horários livres.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT03: grade semanal](../assets/qualidade/teste-manual/2026-11-29/CT03-1-grade.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT03-1-grade.png)
<figcaption>Grade semanal</figcaption>
</figure>
<figure markdown="1">
[![CT03: bloqueio pontual](../assets/qualidade/teste-manual/2026-11-29/CT03-2-bloqueio.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT03-2-bloqueio.png)
<figcaption>Bloqueio pontual</figcaption>
</figure>
<figure markdown="1">
[![CT03: perfil público](../assets/qualidade/teste-manual/2026-11-29/CT03-3-perfilpublico.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT03-3-perfilpublico.png)
<figcaption>Perfil público</figcaption>
</figure>
</div>

### CT04 — Solicitar aula em horário livre { #ct04 }

**Cenário:** [C03](c03-busca-e-solicitacao.md) · **Requisito:** RF07 a RF09 · **Status:** ✅ Aprovado

Pedido de segunda, 30/11, às 9h: tela "Solicitação enviada" com o status "Solicitada". A professora recebeu "Victor Silva solicitou uma aula de Matemática em 30/11/2026 às 09:00."

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT04: solicitação enviada](../assets/qualidade/teste-manual/2026-11-29/CT04-1-solicitacaoenviada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT04-1-solicitacaoenviada.png)
<figcaption>Solicitação enviada</figcaption>
</figure>
<figure markdown="1">
[![CT04: aviso ao professor](../assets/qualidade/teste-manual/2026-11-29/CT04-2-notificacaoprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT04-2-notificacaoprofessor.png)
<figcaption>Aviso ao professor</figcaption>
</figure>
</div>

### CT05 — Impedir conflito de horário { #ct05 }

**Cenário:** [C04](c04-confirmacao-ou-recusa.md) · **Requisito:** RF12 · M4 = 0 · **Status:** ✅ Aprovado

O Aluno B pediu o mesmo horário. Quando a professora aceitou o pedido do Aluno A, o do B passou sozinho a "Recusada", com o motivo "O horário foi preenchido por outra aula", e as 9h saíram dos horários livres.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT05: pedido do aluno B](../assets/qualidade/teste-manual/2026-11-29/CT05-1-pedidoalunob.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT05-1-pedidoalunob.png)
<figcaption>Pedido do aluno b</figcaption>
</figure>
<figure markdown="1">
[![CT05: aceite](../assets/qualidade/teste-manual/2026-11-29/CT05-2-aceite.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT05-2-aceite.png)
<figcaption>Aceite</figcaption>
</figure>
<figure markdown="1">
[![CT05: recusa automática](../assets/qualidade/teste-manual/2026-11-29/CT05-3-recusaautomatica.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT05-3-recusaautomatica.png)
<figcaption>Recusa automática</figcaption>
</figure>
<figure markdown="1">
[![CT05: aviso ao aluno B](../assets/qualidade/teste-manual/2026-11-29/CT05-4-notificacaoalunob.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT05-4-notificacaoalunob.png)
<figcaption>Aviso ao aluno b</figcaption>
</figure>
<figure markdown="1">
[![CT05: horário indisponível](../assets/qualidade/teste-manual/2026-11-29/CT05-5-horarioindisponivel.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT05-5-horarioindisponivel.png)
<figcaption>Horário indisponível</figcaption>
</figure>
</div>

### CT06 — Aceitar solicitação { #ct06 }

**Cenário:** [C04](c04-confirmacao-ou-recusa.md) · **Requisito:** RF11 a RF13 · **Status:** ✅ Aprovado

Aula "Confirmada"; o horário saiu dos livres; o aluno recebeu "Maria Santos confirmou a sua aula de Matemática em 30/11/2026 às 09:00." e passou a ver o contato da professora.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT06: aceite](../assets/qualidade/teste-manual/2026-11-29/CT06-1-aceite.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT06-1-aceite.png)
<figcaption>Aceite</figcaption>
</figure>
<figure markdown="1">
[![CT06: horário saiu dos livres](../assets/qualidade/teste-manual/2026-11-29/CT06-2-horariosumiu.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT06-2-horariosumiu.png)
<figcaption>Horário saiu dos livres</figcaption>
</figure>
<figure markdown="1">
[![CT06: aviso de confirmação](../assets/qualidade/teste-manual/2026-11-29/CT06-3-avisoconfirmacao.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT06-3-avisoconfirmacao.png)
<figcaption>Aviso de confirmação</figcaption>
</figure>
<figure markdown="1">
[![CT06: aula confirmada](../assets/qualidade/teste-manual/2026-11-29/CT06-4-aulaconfirmada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT06-4-aulaconfirmada.png)
<figcaption>Aula confirmada</figcaption>
</figure>
</div>

### CT07 — Recusar solicitação { #ct07 }

**Cenário:** [C04](c04-confirmacao-ou-recusa.md) · **Requisito:** RF11 · **Status:** ✅ Aprovado

Recusa com o motivo "Neste dia não consigo comparecer". O horário das 10h continuou livre e a aluna recebeu o aviso com o motivo.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT07: recusa](../assets/qualidade/teste-manual/2026-11-29/CT07-1-recusa.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT07-1-recusa.png)
<figcaption>Recusa</figcaption>
</figure>
<figure markdown="1">
[![CT07: aviso ao aluno](../assets/qualidade/teste-manual/2026-11-29/CT07-2-notificacaoaluno.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT07-2-notificacaoaluno.png)
<figcaption>Aviso ao aluno</figcaption>
</figure>
<figure markdown="1">
[![CT07: horário livre](../assets/qualidade/teste-manual/2026-11-29/CT07-3-horariolivre.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT07-3-horariolivre.png)
<figcaption>Horário livre</figcaption>
</figure>
</div>

### CT08 — Remarcar aula { #ct08 }

**Cenário:** [C05](c05-remarcacao-e-cancelamento.md) · **Requisito:** RF15 · **Status:** ✅ Aprovado

Proposta do aluno para 02/12: a aula continuou "Confirmada", sem botão para o próprio autor aceitar. Com o aceite da professora, passou a "Remarcada", o horário antigo voltou a ficar livre e o novo ficou ocupado. A proposta da professora para 04/12, recusada pelo aluno, manteve a aula como estava.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT08: proposta do aluno](../assets/qualidade/teste-manual/2026-11-29/CT08-1-propostaaluno.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-1-propostaaluno.png)
<figcaption>Proposta do aluno</figcaption>
</figure>
<figure markdown="1">
[![CT08: aceite](../assets/qualidade/teste-manual/2026-11-29/CT08-2-aceite.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-2-aceite.png)
<figcaption>Aceite</figcaption>
</figure>
<figure markdown="1">
[![CT08: horário antigo livre](../assets/qualidade/teste-manual/2026-11-29/CT08-3-horarioantigolivre.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-3-horarioantigolivre.png)
<figcaption>Horário antigo livre</figcaption>
</figure>
<figure markdown="1">
[![CT08: proposta do professor](../assets/qualidade/teste-manual/2026-11-29/CT08-4-propostaprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-4-propostaprofessor.png)
<figcaption>Proposta do professor</figcaption>
</figure>
<figure markdown="1">
[![CT08: recusa da proposta](../assets/qualidade/teste-manual/2026-11-29/CT08-5-recusaproposta.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-5-recusaproposta.png)
<figcaption>Recusa da proposta</figcaption>
</figure>
<figure markdown="1">
[![CT08: novo horário ocupado](../assets/qualidade/teste-manual/2026-11-29/CT08-6-novohorarioocupado.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-6-novohorarioocupado.png)
<figcaption>Novo horário ocupado</figcaption>
</figure>
<figure markdown="1">
[![CT08: horário proposto livre](../assets/qualidade/teste-manual/2026-11-29/CT08-7-horariopropostolivre.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-7-horariopropostolivre.png)
<figcaption>Horário proposto livre</figcaption>
</figure>
<figure markdown="1">
[![CT08: aviso ao aluno](../assets/qualidade/teste-manual/2026-11-29/CT08-8-notificacaoaluno.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT08-8-notificacaoaluno.png)
<figcaption>Aviso ao aluno</figcaption>
</figure>
</div>

### CT09 — Cancelar aula { #ct09 }

**Cenário:** [C05](c05-remarcacao-e-cancelamento.md) · **Requisito:** RF16 · **Status:** ✅ Aprovado

Sem motivo, apareceu "Informe o motivo do cancelamento (mínimo de 3 caracteres)." Com motivo, a aula foi cancelada, o horário voltou aos livres, a professora recebeu o aviso com o motivo e o Histórico mostra "Cancelada".

!!! warning "Defeito encontrado nesta execução"
    O [DEF-C06-01](#defeito-encontrado) apareceu neste caso e já foi corrigido e retestado.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT09: sem motivo](../assets/qualidade/teste-manual/2026-11-29/CT09-1-semmotivo.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-1-semmotivo.png)
<figcaption>Sem motivo</figcaption>
</figure>
<figure markdown="1">
[![CT09: cancelada](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png)
<figcaption>Cancelada</figcaption>
</figure>
<figure markdown="1">
[![CT09: horário livre](../assets/qualidade/teste-manual/2026-11-29/CT09-3-horariolivre.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-3-horariolivre.png)
<figcaption>Horário livre</figcaption>
</figure>
<figure markdown="1">
[![CT09: aviso ao professor](../assets/qualidade/teste-manual/2026-11-29/CT09-4-notificacaoprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-4-notificacaoprofessor.png)
<figcaption>Aviso ao professor</figcaption>
</figure>
<figure markdown="1">
[![CT09: próximas do professor](../assets/qualidade/teste-manual/2026-11-29/CT09-5-proximasprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-5-proximasprofessor.png)
<figcaption>Próximas do professor</figcaption>
</figure>
<figure markdown="1">
[![CT09: histórico do professor](../assets/qualidade/teste-manual/2026-11-29/CT09-6-historicoprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-6-historicoprofessor.png)
<figcaption>Histórico do professor</figcaption>
</figure>
</div>

### CT10 — Status e histórico { #ct10 }

**Cenário:** [C06](c06-acompanhamento.md) · **Requisito:** RF17 · RF18 · **Status:** ✅ Aprovado

O Histórico mostrou as aulas confirmada, recusada, remarcada e cancelada; os filtros de status e de período mostraram só as aulas certas; o detalhe mostrou a linha do tempo. O status "Realizada" segue coberto pelos testes automatizados, porque nenhuma aula tinha terminado.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT10: filtro confirmada](../assets/qualidade/teste-manual/2026-11-29/CT10-1-confirmada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-1-confirmada.png)
<figcaption>Filtro confirmada</figcaption>
</figure>
<figure markdown="1">
[![CT10: filtro recusada](../assets/qualidade/teste-manual/2026-11-29/CT10-2-recusada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-2-recusada.png)
<figcaption>Filtro recusada</figcaption>
</figure>
<figure markdown="1">
[![CT10: filtro remarcada](../assets/qualidade/teste-manual/2026-11-29/CT10-3-remarcada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-3-remarcada.png)
<figcaption>Filtro remarcada</figcaption>
</figure>
<figure markdown="1">
[![CT10: cancelada](../assets/qualidade/teste-manual/2026-11-29/CT10-4-cancelada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-4-cancelada.png)
<figcaption>Cancelada</figcaption>
</figure>
<figure markdown="1">
[![CT10: todos os status](../assets/qualidade/teste-manual/2026-11-29/CT10-5-todos.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-5-todos.png)
<figcaption>Todos os status</figcaption>
</figure>
<figure markdown="1">
[![CT10: filtro por datas](../assets/qualidade/teste-manual/2026-11-29/CT10-6-datas.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-6-datas.png)
<figcaption>Filtro por datas</figcaption>
</figure>
<figure markdown="1">
[![CT10: linha do tempo](../assets/qualidade/teste-manual/2026-11-29/CT10-7-linhadotempo.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT10-7-linhadotempo.png)
<figcaption>Linha do tempo</figcaption>
</figure>
</div>

### CT12 — Responsividade em 360 px { #ct12 }

**Cenário:** [RNF](requisitos-nao-funcionais.md) · **Requisito:** RNF02 · **Status:** ✅ Aprovado

No Edge, no modo de dispositivo em 360 px, nove telas (cinco como visitante e quatro como aluno) sem rolagem lateral, com botões, textos e paginação dentro da tela.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT12: página inicial](../assets/qualidade/teste-manual/2026-11-29/CT12-1-paginainicial.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-1-paginainicial.png)
<figcaption>Página inicial</figcaption>
</figure>
<figure markdown="1">
[![CT12: busca de professores](../assets/qualidade/teste-manual/2026-11-29/CT12-2-buscaprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-2-buscaprofessor.png)
<figcaption>Busca de professores</figcaption>
</figure>
<figure markdown="1">
[![CT12: perfil do professor](../assets/qualidade/teste-manual/2026-11-29/CT12-3-perfilprofessor.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-3-perfilprofessor.png)
<figcaption>Perfil do professor</figcaption>
</figure>
<figure markdown="1">
[![CT12: entrar](../assets/qualidade/teste-manual/2026-11-29/CT12-4-entrar.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-4-entrar.png)
<figcaption>Entrar</figcaption>
</figure>
<figure markdown="1">
[![CT12: cadastrar](../assets/qualidade/teste-manual/2026-11-29/CT12-5-cadastrar.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-5-cadastrar.png)
<figcaption>Cadastrar</figcaption>
</figure>
<figure markdown="1">
[![CT12: minhas aulas](../assets/qualidade/teste-manual/2026-11-29/CT12-6-minhasaulas.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-6-minhasaulas.png)
<figcaption>Minhas aulas</figcaption>
</figure>
<figure markdown="1">
[![CT12: notificações](../assets/qualidade/teste-manual/2026-11-29/CT12-7-notificacoes.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-7-notificacoes.png)
<figcaption>Notificações</figcaption>
</figure>
<figure markdown="1">
[![CT12: meu perfil](../assets/qualidade/teste-manual/2026-11-29/CT12-8-meuperfil.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-8-meuperfil.png)
<figcaption>Meu perfil</figcaption>
</figure>
<figure markdown="1">
[![CT12: solicitar aula](../assets/qualidade/teste-manual/2026-11-29/CT12-9-solicitaraula.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT12-9-solicitaraula.png)
<figcaption>Solicitar aula</figcaption>
</figure>
</div>

### CT13 — Senha não fica exposta { #ct13 }

**Cenário:** [C01](c01-cadastro-e-autenticacao.md) · **Requisito:** RNF03 · **Status:** ✅ Aprovado

Pela aba Rede do navegador, as respostas de "login" e "me" não trouxeram a senha nem um campo de senha. O site usa HTTPS.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT13: login com a aba Rede](../assets/qualidade/teste-manual/2026-11-29/CT13-1-testelogin.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT13-1-testelogin.png)
<figcaption>Login com a aba rede</figcaption>
</figure>
<figure markdown="1">
[![CT13: resposta do login](../assets/qualidade/teste-manual/2026-11-29/CT13-2-loginresponse.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT13-2-loginresponse.png)
<figcaption>Resposta do login</figcaption>
</figure>
<figure markdown="1">
[![CT13: resposta do me](../assets/qualidade/teste-manual/2026-11-29/CT13-3-meresponse.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT13-3-meresponse.png)
<figcaption>Resposta do me</figcaption>
</figure>
</div>

### CT14 — Privacidade dos dados { #ct14 }

**Cenário:** [RNF](requisitos-nao-funcionais.md) · **Requisito:** RNF06 · **Status:** ✅ Aprovado

Sem o consentimento, a conta não foi criada. O perfil público não mostra e-mail nem telefone, e o contato da professora só apareceu depois da confirmação.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![CT14: sem consentimento](../assets/qualidade/teste-manual/2026-11-29/CT14-1-semconsentimento.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT14-1-semconsentimento.png)
<figcaption>Sem consentimento</figcaption>
</figure>
<figure markdown="1">
[![CT14: perfil para visitante](../assets/qualidade/teste-manual/2026-11-29/CT14-2-visitante.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT14-2-visitante.png)
<figcaption>Perfil para visitante</figcaption>
</figure>
<figure markdown="1">
[![CT14: antes da confirmação](../assets/qualidade/teste-manual/2026-11-29/CT14-3-antesconfirmacao.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT14-3-antesconfirmacao.png)
<figcaption>Antes da confirmação</figcaption>
</figure>
<figure markdown="1">
[![CT14: depois da confirmação](../assets/qualidade/teste-manual/2026-11-29/CT14-4-depoisconfirmacao.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT14-4-depoisconfirmacao.png)
<figcaption>Depois da confirmação</figcaption>
</figure>
</div>

### RF19 — Lembrete das próximas 24 h { #rf19 }

**Cenário:** [C06](c06-acompanhamento.md) · **Requisito:** RF19 · **Status:** ✅ Aprovado

O quadro "Lembretes das próximas 24 h" mostrou a aula de 30/11 às 8h e sumiu ao marcar como lido. A professora recebeu o mesmo lembrete, uma única vez.

<div class="ac-galeria" markdown="1">
<figure markdown="1">
[![RF19: lembrete em destaque](../assets/qualidade/teste-manual/2026-11-29/RF19-1-lembrete.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/RF19-1-lembrete.png)
<figcaption>Lembrete em destaque</figcaption>
</figure>
<figure markdown="1">
[![RF19: lembrete do professor](../assets/qualidade/teste-manual/2026-11-29/RF19-2-notificacao.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/RF19-2-notificacao.png)
<figcaption>Lembrete do professor</figcaption>
</figure>
</div>

## Defeito encontrado

| ID | Caso | Descrição | Severidade | Correção | Situação |
|---|---|---|---|---|---|
| [DEF-C06-01](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar) | CT09, RF19 | O lembrete do horário antigo continuava em "Lembretes das próximas 24 h" depois de remarcar ou cancelar a aula | Baixo | [PR #59](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Hopper/pull/59) | Corrigido e retestado |

| Campo | Valor |
|---|---|
| Esperado | Depois da remarcação ou do cancelamento, o lembrete do horário antigo sai do quadro "Lembretes das próximas 24 h" |
| Observado | A aula de 30/11 às 9h foi remarcada para 02/12 e depois cancelada, mas o quadro continuou mostrando o lembrete de 30/11 às 9h |
| Impacto | Não impede o uso: a aula aparece certa em Próximas e no Histórico, e o lembrete pode ser marcado como lido |
| Correção | Ao listar as notificações, os lembretes de aulas canceladas, movidas ou que já começaram saem do destaque (PR #59, integrado na `developer` e publicado no Render) |
| Reteste | 29/11/2026, 21h22, no site publicado, com o mesmo fluxo do CT09: depois da remarcação só ficou o lembrete do novo horário, e depois do cancelamento nenhum lembrete ficou em destaque, nem para o aluno nem para o professor. Confirmado também pela execução automatizada final (519 de 519) |

<div class="ac-galeria ac-galeria--uma" markdown="1">
<figure markdown="1">
[![CT09: lembrete antigo depois do cancelamento](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png){ loading=lazy }](../assets/qualidade/teste-manual/2026-11-29/CT09-2-cancelada.png)
<figcaption>Antes da correção: o lembrete de 30/11 às 9h continuava em destaque depois do cancelamento</figcaption>
</figure>
</div>

A ficha completa, com a causa e a alteração, está na página do [C06 — Acompanhamento](c06-acompanhamento.md#def-c06-01-lembrete-do-horario-antigo-continua-depois-de-remarcar-ou-cancelar).
