import { randomUUID } from 'crypto';
import type { Transacao } from '../../infra/prisma';
import {
  ErroConflito,
  ErroNaoEncontrado,
  ErroProibido,
  ErroRegraNegocio,
} from '../../shared/errors';
import type { Intervalo, Pagina, UsuarioAutenticado } from '../../shared/types/dominio';
import { formatarDataHoraBrasilia, somarMinutos } from '../../shared/utils/datas';
import { calcularPaginacao, montarPagina } from '../../shared/utils/paginacao';
import type { EntradaNotificar } from '../notificacoes/notificacoes.service';
import type { ContatoUsuario, ProfessorParaAula } from '../usuarios/usuarios.service';
import {
  STATUS_COM_CONTATO_LIBERADO,
  STATUS_QUE_OCUPAM_HORARIO,
  validarTransicao,
} from './aulas.estados';
import type {
  AulaDetalhe,
  AulaResumo,
  AulasRepositorio,
  FiltroAulasVencidas,
  FiltroListagemAulas,
  RemarcacaoDados,
} from './aulas.repository';
import type {
  EntradaCriarAula,
  EntradaListarAulas,
  EntradaProporRemarcacao,
} from './aulas.schemas';

export interface ServicoDeUsuariosParaAulas {
  obterProfessorParaAula(professorId: string): Promise<ProfessorParaAula>;
  obterProfessorIdPorUsuario(usuarioId: string): Promise<string>;
  obterContato(usuarioId: string): Promise<ContatoUsuario>;
}

export interface ServicoDeAgendaParaAulas {
  estaLivre(professorId: string, inicio: Date, fim: Date, ignorarAulaId?: string): Promise<boolean>;
}

export interface ServicoDeNotificacoesParaAulas {
  notificar(tx: Transacao, entrada: EntradaNotificar): Promise<void>;
}

export type ExecutarEmTransacao = <T>(operacao: (tx: Transacao) => Promise<T>) => Promise<T>;

export interface DependenciasAulasService {
  repositorio: AulasRepositorio;
  usuarios: ServicoDeUsuariosParaAulas;
  agenda: ServicoDeAgendaParaAulas;
  notificacoes: ServicoDeNotificacoesParaAulas;
  transacao: ExecutarEmTransacao;
  agora?: () => Date;
  gerarId?: () => string;
}

export interface ContatoDaAula extends ContatoUsuario {
  nome: string;
}

export interface AulaComContato extends AulaDetalhe {
  contato: ContatoDaAula | null;
}

type PapelNaAula = 'ALUNO' | 'PROFESSOR';

const MINUTOS_POR_SEMANA = 7 * 24 * 60;

/** Motivo gravado no histórico dos pedidos recusados quando outro pedido ocupa o horário. */
const MOTIVO_HORARIO_PREENCHIDO = 'O horário foi preenchido por outra aula';

export class AulasService {
  constructor(private readonly deps: DependenciasAulasService) {}

  async solicitar(aluno: UsuarioAutenticado, entrada: EntradaCriarAula): Promise<AulaResumo[]> {
    if (entrada.inicio.getTime() <= this.agora().getTime()) {
      throw new ErroRegraNegocio('A aula deve começar no futuro', 'AULA_NO_PASSADO');
    }
    const professor = await this.deps.usuarios.obterProfessorParaAula(entrada.professorId);
    if (!professor.ativo) {
      throw new ErroNaoEncontrado('Professor não encontrado', 'PROFESSOR_NAO_ENCONTRADO');
    }
    if (!professor.materiaIds.includes(entrada.materiaId)) {
      throw new ErroRegraNegocio('O professor não oferece esta matéria', 'MATERIA_NAO_OFERECIDA');
    }
    if (!professor.modalidades.includes(entrada.modalidade)) {
      throw new ErroRegraNegocio(
        'O professor não oferece esta modalidade',
        'MODALIDADE_NAO_OFERECIDA',
      );
    }
    const ocorrencias = this.montarOcorrencias(entrada);
    const disponibilidade = await Promise.all(
      ocorrencias.map((ocorrencia) =>
        this.deps.agenda.estaLivre(professor.id, ocorrencia.inicio, ocorrencia.fim),
      ),
    );
    const indiceIndisponivel = disponibilidade.findIndex((livre) => !livre);
    if (indiceIndisponivel >= 0) {
      const mensagem =
        ocorrencias.length === 1
          ? 'O horário escolhido não está disponível'
          : `O horário de ${formatarDataHoraBrasilia(ocorrencias[indiceIndisponivel].inicio)} não está disponível`;
      throw new ErroConflito(mensagem, 'HORARIO_INDISPONIVEL');
    }
    const serieId = ocorrencias.length > 1 ? this.gerarId() : null;
    return this.deps.transacao(async (tx) => {
      const aulas = await this.deps.repositorio.criarAulas(
        tx,
        ocorrencias.map((ocorrencia) => ({
          alunoId: aluno.id,
          professorId: professor.id,
          materiaId: entrada.materiaId,
          inicio: ocorrencia.inicio,
          fim: ocorrencia.fim,
          modalidade: entrada.modalidade,
          objetivo: entrada.objetivo ?? null,
          serieId,
        })),
        aluno.id,
      );
      const [primeira] = aulas;
      const dataInicial = formatarDataHoraBrasilia(primeira.inicio);
      const mensagem =
        aulas.length === 1
          ? `${primeira.aluno.nome} solicitou uma aula de ${primeira.materia.nome} em ${dataInicial}.`
          : `${primeira.aluno.nome} solicitou ${aulas.length} aulas semanais de ${primeira.materia.nome} a partir de ${dataInicial}.`;
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: professor.usuarioId,
        aulaId: primeira.id,
        tipo: 'SOLICITACAO',
        mensagem,
      });
      return aulas;
    });
  }

  async listar(
    usuario: UsuarioAutenticado,
    consulta: EntradaListarAulas,
  ): Promise<Pagina<AulaResumo>> {
    const { status, de, ate, ordem, pagina, limite } = consulta;
    const filtro: FiltroListagemAulas = { status, de, ate, ordem };
    let vencidas: FiltroAulasVencidas;
    if (usuario.perfil === 'ALUNO') {
      filtro.alunoId = usuario.id;
      vencidas = { alunoId: usuario.id };
    } else if (usuario.perfil === 'PROFESSOR') {
      const professorId = await this.deps.usuarios.obterProfessorIdPorUsuario(usuario.id);
      filtro.professorId = professorId;
      vencidas = { professorId };
    } else {
      throw new ErroProibido('Seu perfil não possui aulas');
    }
    await this.marcarRealizadas(vencidas);
    const resultado = await this.deps.repositorio.listar(
      filtro,
      calcularPaginacao({ pagina, limite }),
    );
    return montarPagina(resultado.itens, resultado.total, pagina);
  }

  async obterDetalhe(usuario: UsuarioAutenticado, aulaId: string): Promise<AulaComContato> {
    let aula = await this.carregarAula(aulaId);
    const papel = this.exigirParticipante(aula, usuario);
    const venceu =
      STATUS_QUE_OCUPAM_HORARIO.includes(aula.status) &&
      aula.fim.getTime() < this.agora().getTime();
    if (venceu && (await this.marcarRealizadas({ aulaId }))) {
      aula = await this.carregarAula(aulaId);
    }
    if (!STATUS_COM_CONTATO_LIBERADO.includes(aula.status)) return { ...aula, contato: null };
    const outroUsuarioId = papel === 'ALUNO' ? aula.professor.usuarioId : aula.aluno.id;
    const outroNome = papel === 'ALUNO' ? aula.professor.nome : aula.aluno.nome;
    const contato = await this.deps.usuarios.obterContato(outroUsuarioId);
    return { ...aula, contato: { nome: outroNome, ...contato } };
  }

  /**
   * RF11/RF12: confirma o pedido e bloqueia o horário. Com { serie: true }, confirma também os
   * demais pedidos pendentes da mesma série semanal (RF10): todos ou nenhum. Os outros pedidos
   * pendentes para o mesmo horário deixam de ser possíveis e são recusados automaticamente.
   */
  async aceitar(
    professor: UsuarioAutenticado,
    aulaId: string,
    opcoes: { serie?: boolean } = {},
  ): Promise<AulaComContato> {
    const aula = await this.carregarAula(aulaId);
    this.exigirProfessorDaAula(aula, professor);
    validarTransicao(aula.status, 'CONFIRMADA', 'PROFESSOR');
    if (aula.inicio.getTime() <= this.agora().getTime()) {
      throw new ErroRegraNegocio('A aula já passou e não pode ser confirmada', 'AULA_NO_PASSADO');
    }
    const aulas = await this.aulasParaConfirmar(aula, opcoes.serie === true);
    const idsConfirmados = aulas.map((item) => item.id);

    await this.deps.transacao(async (tx) => {
      // Aceites simultâneos do mesmo professor entram em fila: cada um confirma a sua aula e recusa
      // os pedidos sobrepostos; sem a fila, dois aceites travariam um esperando o outro (deadlock).
      await this.deps.repositorio.bloquearAgendaDoProfessor(tx, aula.professor.id);
      // Confere todas antes de confirmar qualquer uma: numa série, ou entram todas ou nenhuma.
      for (const item of aulas) {
        const intervalo = { inicio: item.inicio, fim: item.fim };
        if (await this.deps.repositorio.existeConflito(tx, item.professor.id, intervalo, item.id)) {
          throw new ErroConflito(
            aulas.length === 1
              ? 'Já existe uma aula confirmada neste horário'
              : `Já existe uma aula confirmada em ${formatarDataHoraBrasilia(item.inicio)}`,
            'CONFLITO_DE_HORARIO',
          );
        }
      }
      for (const item of aulas) {
        await this.deps.repositorio.transicionar(tx, {
          aulaId: item.id,
          de: 'SOLICITADA',
          para: 'CONFIRMADA',
          autorId: professor.id,
        });
      }
      for (const item of aulas) {
        await this.recusarPedidosSobrepostos(tx, professor, item, idsConfirmados);
      }
      const inicio = formatarDataHoraBrasilia(aula.inicio);
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: aula.aluno.id,
        aulaId: aula.id,
        tipo: 'CONFIRMACAO',
        mensagem:
          aulas.length === 1
            ? `${aula.professor.nome} confirmou a sua aula de ${aula.materia.nome} em ${inicio}.`
            : `${aula.professor.nome} confirmou ${aulas.length} aulas semanais de ${aula.materia.nome} a partir de ${inicio}.`,
      });
    });
    return this.obterDetalhe(professor, aula.id);
  }

  async recusar(
    professor: UsuarioAutenticado,
    aulaId: string,
    motivo?: string,
  ): Promise<AulaComContato> {
    const aula = await this.carregarAula(aulaId);
    this.exigirProfessorDaAula(aula, professor);
    validarTransicao(aula.status, 'RECUSADA', 'PROFESSOR');
    await this.deps.transacao(async (tx) => {
      await this.deps.repositorio.transicionar(tx, {
        aulaId: aula.id,
        de: aula.status,
        para: 'RECUSADA',
        autorId: professor.id,
        motivo: motivo ?? null,
      });
      const complemento = motivo ? ` Motivo: ${motivo}` : '';
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: aula.aluno.id,
        aulaId: aula.id,
        tipo: 'RECUSA',
        mensagem: `${aula.professor.nome} recusou a sua aula de ${aula.materia.nome} em ${formatarDataHoraBrasilia(aula.inicio)}.${complemento}`,
      });
    });
    return this.obterDetalhe(professor, aula.id);
  }

  /**
   * RF15: o aluno ou o professor propõe um novo horário para uma aula já combinada. A aula continua
   * no horário atual até a outra parte responder; só pode haver uma proposta pendente por vez.
   */
  async proporRemarcacao(
    usuario: UsuarioAutenticado,
    aulaId: string,
    entrada: EntradaProporRemarcacao,
  ): Promise<RemarcacaoDados> {
    const aula = await this.carregarAula(aulaId);
    const papel = this.exigirParticipante(aula, usuario);
    validarTransicao(aula.status, 'REMARCADA', papel);
    const agora = this.agora().getTime();
    if (aula.inicio.getTime() <= agora) {
      throw new ErroRegraNegocio('A aula já começou e não pode ser remarcada', 'AULA_NO_PASSADO');
    }
    const { novoInicio, novoFim } = entrada;
    if (novoInicio.getTime() <= agora) {
      throw new ErroRegraNegocio('O novo horário deve ser no futuro', 'AULA_NO_PASSADO');
    }
    if (
      novoInicio.getTime() === aula.inicio.getTime() &&
      novoFim.getTime() === aula.fim.getTime()
    ) {
      throw new ErroRegraNegocio('O novo horário é igual ao atual', 'HORARIO_IGUAL');
    }
    await this.exigirHorarioLivre(aula, novoInicio, novoFim);

    return this.deps.transacao(async (tx) => {
      // A fila da agenda do professor também impede duas propostas simultâneas para a mesma aula.
      await this.deps.repositorio.bloquearAgendaDoProfessor(tx, aula.professor.id);
      const pendentes = await this.deps.repositorio.listarRemarcacoesPendentes(tx, aula.id);
      for (const pendente of pendentes) {
        // Uma proposta cujo horário já passou não pode mais ser aceita: é encerrada para não
        // impedir uma nova.
        if (pendente.novoInicio.getTime() <= agora) {
          await this.deps.repositorio.recusarRemarcacao(tx, pendente.id);
          continue;
        }
        throw new ErroConflito(
          'Já existe uma proposta de remarcação aguardando resposta',
          'REMARCACAO_PENDENTE',
        );
      }
      const remarcacao = await this.deps.repositorio.criarRemarcacao(tx, {
        aulaId: aula.id,
        propostoPorId: usuario.id,
        novoInicio,
        novoFim,
      });
      const { autorNome, outroUsuarioId } = this.partes(aula, papel);
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: outroUsuarioId,
        aulaId: aula.id,
        tipo: 'REMARCACAO',
        mensagem: `${autorNome} propôs remarcar a aula de ${aula.materia.nome} de ${formatarDataHoraBrasilia(aula.inicio)} para ${formatarDataHoraBrasilia(novoInicio)}.`,
      });
      return remarcacao;
    });
  }

  /**
   * RF15: a outra parte aceita ou recusa a proposta. No aceite, a aula passa para o novo horário
   * com o status REMARCADA, o horário antigo fica livre e os pedidos pendentes que disputavam o
   * novo horário são recusados (RF12). Na recusa, a aula continua como estava.
   */
  async responderRemarcacao(
    usuario: UsuarioAutenticado,
    aulaId: string,
    remarcacaoId: string,
    aceita: boolean,
  ): Promise<AulaComContato> {
    const aula = await this.carregarAula(aulaId);
    const papel = this.exigirParticipante(aula, usuario);
    const proposta = aula.remarcacoes.find((item) => item.id === remarcacaoId);
    if (!proposta) {
      throw new ErroNaoEncontrado(
        'Proposta de remarcação não encontrada',
        'REMARCACAO_NAO_ENCONTRADA',
      );
    }
    if (proposta.aceita !== null) {
      throw new ErroConflito('Esta proposta já foi respondida', 'REMARCACAO_JA_RESPONDIDA');
    }
    if (proposta.propostoPorId === usuario.id) {
      throw new ErroProibido('Somente a outra parte pode responder à proposta de remarcação');
    }
    validarTransicao(aula.status, 'REMARCADA', papel);
    const { autorNome, outroUsuarioId } = this.partes(aula, papel);
    const horarioAtual = formatarDataHoraBrasilia(aula.inicio);
    const novoHorario = formatarDataHoraBrasilia(proposta.novoInicio);

    if (!aceita) {
      await this.deps.transacao(async (tx) => {
        if (!(await this.deps.repositorio.recusarRemarcacao(tx, proposta.id))) {
          throw new ErroConflito('Esta proposta já foi respondida', 'REMARCACAO_JA_RESPONDIDA');
        }
        await this.deps.notificacoes.notificar(tx, {
          usuarioId: outroUsuarioId,
          aulaId: aula.id,
          tipo: 'REMARCACAO',
          mensagem: `${autorNome} recusou a proposta de remarcar a aula de ${aula.materia.nome} para ${novoHorario}. A aula continua em ${horarioAtual}.`,
        });
      });
      return this.obterDetalhe(usuario, aula.id);
    }

    if (proposta.novoInicio.getTime() <= this.agora().getTime()) {
      throw new ErroRegraNegocio('O horário proposto já passou', 'AULA_NO_PASSADO');
    }
    await this.exigirHorarioLivre(aula, proposta.novoInicio, proposta.novoFim);
    const novoIntervalo = { inicio: proposta.novoInicio, fim: proposta.novoFim };
    await this.deps.transacao(async (tx) => {
      // Mesma fila do aceite: o novo horário não pode ser ocupado por outra operação ao mesmo tempo.
      await this.deps.repositorio.bloquearAgendaDoProfessor(tx, aula.professor.id);
      if (
        await this.deps.repositorio.existeConflito(tx, aula.professor.id, novoIntervalo, aula.id)
      ) {
        throw new ErroConflito(
          'Já existe uma aula confirmada neste horário',
          'CONFLITO_DE_HORARIO',
        );
      }
      await this.deps.repositorio.aplicarRemarcacao(tx, {
        aulaId: aula.id,
        remarcacaoId: proposta.id,
        de: aula.status,
        novoInicio: proposta.novoInicio,
        novoFim: proposta.novoFim,
        autorId: usuario.id,
        motivo: `Remarcada de ${horarioAtual} para ${novoHorario}`,
      });
      const professor: UsuarioAutenticado = { id: aula.professor.usuarioId, perfil: 'PROFESSOR' };
      await this.recusarPedidosSobrepostos(tx, professor, { ...aula, ...novoIntervalo }, [aula.id]);
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: outroUsuarioId,
        aulaId: aula.id,
        tipo: 'REMARCACAO',
        mensagem: `${autorNome} aceitou a remarcação. A aula de ${aula.materia.nome} passou de ${horarioAtual} para ${novoHorario}.`,
      });
    });
    return this.obterDetalhe(usuario, aula.id);
  }

  private async exigirHorarioLivre(aula: AulaDetalhe, inicio: Date, fim: Date): Promise<void> {
    if (!(await this.deps.agenda.estaLivre(aula.professor.id, inicio, fim, aula.id))) {
      throw new ErroConflito(
        'O novo horário não está disponível na agenda do professor',
        'HORARIO_INDISPONIVEL',
      );
    }
  }

  /** Nome de quem age (pelo papel na aula) e o usuário que deve ser avisado. */
  private partes(
    aula: AulaDetalhe,
    papel: PapelNaAula,
  ): { autorNome: string; outroUsuarioId: string } {
    return papel === 'ALUNO'
      ? { autorNome: aula.aluno.nome, outroUsuarioId: aula.professor.usuarioId }
      : { autorNome: aula.professor.nome, outroUsuarioId: aula.aluno.id };
  }

  /** A aula escolhida e, se pedido, os demais pedidos pendentes da série (sempre incluindo a escolhida). */
  private async aulasParaConfirmar(aula: AulaDetalhe, serie: boolean): Promise<AulaResumo[]> {
    if (!serie || !aula.serieId) return [aula];
    const daSerie = await this.deps.repositorio.listarPedidosDaSerie(aula.serieId, this.agora());
    return daSerie.some((item) => item.id === aula.id) ? daSerie : [aula, ...daSerie];
  }

  private async recusarPedidosSobrepostos(
    tx: Transacao,
    professor: UsuarioAutenticado,
    confirmada: AulaResumo,
    idsConfirmados: string[],
  ): Promise<void> {
    const pedidos = await this.deps.repositorio.listarPedidosSobrepostos(
      tx,
      confirmada.professor.id,
      { inicio: confirmada.inicio, fim: confirmada.fim },
      idsConfirmados,
    );
    for (const pedido of pedidos) {
      await this.deps.repositorio.transicionar(tx, {
        aulaId: pedido.id,
        de: 'SOLICITADA',
        para: 'RECUSADA',
        autorId: professor.id,
        motivo: MOTIVO_HORARIO_PREENCHIDO,
      });
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: pedido.aluno.id,
        aulaId: pedido.id,
        tipo: 'RECUSA',
        mensagem: `${pedido.professor.nome} recusou a sua aula de ${pedido.materia.nome} em ${formatarDataHoraBrasilia(pedido.inicio)}. Motivo: o horário foi preenchido por outra aula.`,
      });
    }
  }

  listarIntervalosOcupados(
    professorId: string,
    de: Date,
    ate: Date,
    ignorarAulaId?: string,
  ): Promise<Intervalo[]> {
    return this.deps.repositorio.listarIntervalosOcupados(professorId, de, ate, ignorarAulaId);
  }

  private montarOcorrencias(entrada: EntradaCriarAula): Intervalo[] {
    const semanas = entrada.recorrencia?.semanas ?? 1;
    return Array.from({ length: semanas }, (_, indice) => ({
      inicio: somarMinutos(entrada.inicio, indice * MINUTOS_POR_SEMANA),
      fim: somarMinutos(entrada.fim, indice * MINUTOS_POR_SEMANA),
    }));
  }

  private gerarId(): string {
    return this.deps.gerarId ? this.deps.gerarId() : randomUUID();
  }

  /**
   * RF17: aulas confirmadas/remarcadas que já terminaram viram REALIZADA quando são consultadas.
   * RF13: o aluno e o professor são avisados da mudança na mesma transação; a chaveUnica impede
   * aviso repetido se duas consultas marcarem a mesma aula.
   */
  private async marcarRealizadas(filtro: FiltroAulasVencidas): Promise<boolean> {
    const marcadas = await this.deps.transacao(async (tx) => {
      const aulas = await this.deps.repositorio.marcarVencidasComoRealizadas(
        tx,
        filtro,
        this.agora(),
      );
      for (const aula of aulas) {
        const quando = formatarDataHoraBrasilia(aula.inicio);
        const avisos = [
          { usuarioId: aula.aluno.id, outraParte: aula.professor.nome },
          { usuarioId: aula.professor.usuarioId, outraParte: aula.aluno.nome },
        ];
        for (const { usuarioId, outraParte } of avisos) {
          await this.deps.notificacoes.notificar(tx, {
            usuarioId,
            aulaId: aula.id,
            tipo: 'REALIZACAO',
            mensagem: `A aula de ${aula.materia.nome} com ${outraParte} em ${quando} foi registrada como realizada.`,
            chaveUnica: `realizacao:${aula.id}:${usuarioId}`,
          });
        }
      }
      return aulas;
    });
    return marcadas.length > 0;
  }

  async cancelar(
    usuario: UsuarioAutenticado,
    aulaId: string,
    motivo: string,
  ): Promise<AulaComContato> {
    const aula = await this.carregarAula(aulaId);
    const papel = this.exigirParticipante(aula, usuario);
    validarTransicao(aula.status, 'CANCELADA', papel);
    await this.deps.transacao(async (tx) => {
      await this.deps.repositorio.transicionar(tx, {
        aulaId: aula.id,
        de: aula.status,
        para: 'CANCELADA',
        autorId: usuario.id,
        motivo,
        motivoCancelamento: motivo,
      });
      const destinatarioId = papel === 'ALUNO' ? aula.professor.usuarioId : aula.aluno.id;
      const autorNome = papel === 'ALUNO' ? aula.aluno.nome : aula.professor.nome;
      await this.deps.notificacoes.notificar(tx, {
        usuarioId: destinatarioId,
        aulaId: aula.id,
        tipo: 'CANCELAMENTO',
        mensagem: `${autorNome} cancelou a aula de ${aula.materia.nome} em ${formatarDataHoraBrasilia(aula.inicio)}. Motivo: ${motivo}`,
      });
    });
    return this.obterDetalhe(usuario, aula.id);
  }

  private async carregarAula(aulaId: string): Promise<AulaDetalhe> {
    const aula = await this.deps.repositorio.buscarPorId(aulaId);
    if (!aula) throw new ErroNaoEncontrado('Aula não encontrada', 'AULA_NAO_ENCONTRADA');
    return aula;
  }

  private exigirParticipante(aula: AulaDetalhe, usuario: UsuarioAutenticado): PapelNaAula {
    if (usuario.perfil === 'ALUNO' && aula.aluno.id === usuario.id) return 'ALUNO';
    if (usuario.perfil === 'PROFESSOR' && aula.professor.usuarioId === usuario.id) {
      return 'PROFESSOR';
    }
    throw new ErroProibido('Esta aula pertence a outros usuários');
  }

  private exigirProfessorDaAula(aula: AulaDetalhe, usuario: UsuarioAutenticado): void {
    if (this.exigirParticipante(aula, usuario) !== 'PROFESSOR') {
      throw new ErroProibido('Somente o professor da aula pode executar esta operação');
    }
  }

  private agora(): Date {
    return this.deps.agora ? this.deps.agora() : new Date();
  }
}
