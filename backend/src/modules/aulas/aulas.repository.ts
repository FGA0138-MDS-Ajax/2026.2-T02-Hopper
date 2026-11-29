import type { Prisma } from '@prisma/client';
import { prisma, type Transacao } from '../../infra/prisma';
import { ErroConflito } from '../../shared/errors';
import type { Intervalo, Modalidade, Paginacao, StatusAula } from '../../shared/types/dominio';
import { ehViolacaoDeExclusao } from '../../shared/utils/erros-banco';
import { STATUS_QUE_OCUPAM_HORARIO } from './aulas.estados';

export interface RemarcacaoDados {
  id: string;
  aulaId: string;
  propostoPorId: string;
  novoInicio: Date;
  novoFim: Date;
  aceita: boolean | null;
  criadoEm: Date;
  propostoPor: { id: string; nome: string };
}

export interface AulaResumo {
  id: string;
  inicio: Date;
  fim: Date;
  modalidade: Modalidade;
  objetivo: string | null;
  status: StatusAula;
  serieId: string | null;
  motivoCancelamento: string | null;
  criadoEm: Date;
  materia: { id: string; nome: string; nivel: string };
  aluno: { id: string; nome: string };
  professor: { id: string; usuarioId: string; nome: string };
  /** RF15: proposta de novo horário que ainda aguarda a resposta da outra parte. */
  remarcacaoPendente: RemarcacaoDados | null;
}

export interface HistoricoDados {
  status: StatusAula;
  dataHora: Date;
  motivo: string | null;
  autorId: string | null;
}

export interface NovaRemarcacao {
  aulaId: string;
  propostoPorId: string;
  novoInicio: Date;
  novoFim: Date;
}

export interface DadosAplicarRemarcacao {
  aulaId: string;
  remarcacaoId: string;
  de: StatusAula;
  novoInicio: Date;
  novoFim: Date;
  autorId: string;
  motivo: string;
}

export interface AulaDetalhe extends AulaResumo {
  anotacoes: string | null;
  historico: HistoricoDados[];
  remarcacoes: RemarcacaoDados[];
}

export interface NovaAula {
  alunoId: string;
  professorId: string;
  materiaId: string;
  inicio: Date;
  fim: Date;
  modalidade: Modalidade;
  objetivo: string | null;
  serieId: string | null;
}

export interface FiltroListagemAulas {
  alunoId?: string;
  professorId?: string;
  status?: StatusAula[];
  de?: Date;
  ate?: Date;
  /** Ordem pelo início da aula; o padrão é da mais recente para a mais antiga. */
  ordem?: 'asc' | 'desc';
}

export interface FiltroAulasVencidas {
  aulaId?: string;
  alunoId?: string;
  professorId?: string;
}

export interface DadosTransicao {
  aulaId: string;
  de: StatusAula;
  para: StatusAula;
  autorId: string;
  motivo?: string | null;
  motivoCancelamento?: string | null;
}

export interface ResultadoListagemAulas {
  itens: AulaResumo[];
  total: number;
}

export interface AulasRepositorio {
  criarAulas(tx: Transacao, aulas: NovaAula[], autorId: string): Promise<AulaResumo[]>;
  buscarPorId(id: string): Promise<AulaDetalhe | null>;
  listar(filtro: FiltroListagemAulas, paginacao: Paginacao): Promise<ResultadoListagemAulas>;
  /** Horários ocupados pelo professor; ignorarAulaId tira da conta a aula que está sendo remarcada. */
  listarIntervalosOcupados(
    professorId: string,
    de: Date,
    ate: Date,
    ignorarAulaId?: string,
  ): Promise<Intervalo[]>;
  existeConflito(
    tx: Transacao,
    professorId: string,
    intervalo: Intervalo,
    ignorarAulaId: string,
  ): Promise<boolean>;
  transicionar(tx: Transacao, dados: DadosTransicao): Promise<void>;
  /**
   * Reserva a agenda do professor até o fim da transação: outra transação que tente reservá-la
   * espera esta terminar. Assim, aceites simultâneos do mesmo professor entram em fila.
   */
  bloquearAgendaDoProfessor(tx: Transacao, professorId: string): Promise<void>;
  /** Pedidos ainda pendentes (SOLICITADA) do professor que se sobrepõem ao intervalo. */
  listarPedidosSobrepostos(
    tx: Transacao,
    professorId: string,
    intervalo: Intervalo,
    ignorarAulaIds: string[],
  ): Promise<AulaResumo[]>;
  /** Pedidos pendentes de uma série semanal que ainda vão acontecer, na ordem do calendário. */
  listarPedidosDaSerie(serieId: string, aPartirDe: Date): Promise<AulaResumo[]>;
  /**
   * RF17: passa para REALIZADA as aulas CONFIRMADA/REMARCADA que já terminaram, gravando o
   * histórico sem autor (ação do sistema). Devolve as aulas que mudaram, para o aviso do RF13.
   */
  marcarVencidasComoRealizadas(
    tx: Transacao,
    filtro: FiltroAulasVencidas,
    agora: Date,
  ): Promise<AulaResumo[]>;
  /** RF15: propostas de remarcação da aula que ainda não foram respondidas. */
  listarRemarcacoesPendentes(tx: Transacao, aulaId: string): Promise<RemarcacaoDados[]>;
  criarRemarcacao(tx: Transacao, dados: NovaRemarcacao): Promise<RemarcacaoDados>;
  /** Marca a proposta como recusada. Devolve false se ela já tinha sido respondida. */
  recusarRemarcacao(tx: Transacao, remarcacaoId: string): Promise<boolean>;
  /**
   * RF15: aceita a proposta, move a aula para o novo horário com o status REMARCADA e grava o
   * histórico. A restrição de exclusão do banco recusa o novo horário se ele já estiver ocupado.
   */
  aplicarRemarcacao(tx: Transacao, dados: DadosAplicarRemarcacao): Promise<void>;
}

const selecaoRemarcacao = {
  id: true,
  aulaId: true,
  propostoPorId: true,
  novoInicio: true,
  novoFim: true,
  aceita: true,
  criadoEm: true,
  propostoPor: { select: { id: true, nome: true } },
} satisfies Prisma.RemarcacaoSelect;

const inclusaoResumo = {
  materia: { select: { id: true, nome: true, nivel: true } },
  aluno: { select: { id: true, nome: true } },
  professor: { select: { id: true, usuarioId: true, usuario: { select: { nome: true } } } },
  remarcacoes: {
    where: { aceita: null },
    select: selecaoRemarcacao,
    orderBy: { criadoEm: 'desc' },
    take: 1,
  },
} satisfies Prisma.AulaInclude;

const inclusaoDetalhe = {
  ...inclusaoResumo,
  historico: {
    select: { status: true, dataHora: true, motivo: true, autorId: true },
    orderBy: [{ dataHora: 'asc' }, { id: 'asc' }],
  },
  remarcacoes: {
    select: selecaoRemarcacao,
    orderBy: { criadoEm: 'asc' },
  },
} satisfies Prisma.AulaInclude;

type RegistroResumo = Prisma.AulaGetPayload<{ include: typeof inclusaoResumo }>;
type RegistroDetalhe = Prisma.AulaGetPayload<{ include: typeof inclusaoDetalhe }>;

/**
 * A proposta mais recente ainda sem resposta. Só vale enquanto a aula ocupa o horário: se ela foi
 * cancelada ou já aconteceu, não há mais o que remarcar.
 */
function remarcacaoPendente(
  status: StatusAula,
  remarcacoes: RemarcacaoDados[],
): RemarcacaoDados | null {
  if (!STATUS_QUE_OCUPAM_HORARIO.includes(status)) return null;
  const pendentes = remarcacoes.filter((item) => item.aceita === null);
  return pendentes.length ? pendentes[pendentes.length - 1] : null;
}

function paraResumo(registro: RegistroResumo): AulaResumo {
  return {
    id: registro.id,
    inicio: registro.inicio,
    fim: registro.fim,
    modalidade: registro.modalidade,
    objetivo: registro.objetivo,
    status: registro.status,
    serieId: registro.serieId,
    motivoCancelamento: registro.motivoCancelamento,
    criadoEm: registro.criadoEm,
    materia: registro.materia,
    aluno: registro.aluno,
    professor: {
      id: registro.professor.id,
      usuarioId: registro.professor.usuarioId,
      nome: registro.professor.usuario.nome,
    },
    remarcacaoPendente: remarcacaoPendente(registro.status, registro.remarcacoes),
  };
}

function paraDetalhe(registro: RegistroDetalhe): AulaDetalhe {
  return {
    ...paraResumo(registro),
    anotacoes: registro.anotacoes,
    historico: registro.historico,
    remarcacoes: registro.remarcacoes,
  };
}

function montarFiltro(filtro: FiltroListagemAulas): Prisma.AulaWhereInput {
  const periodo: Prisma.DateTimeFilter = {};
  if (filtro.de) periodo.gte = filtro.de;
  if (filtro.ate) periodo.lte = filtro.ate;
  return {
    ...(filtro.alunoId ? { alunoId: filtro.alunoId } : {}),
    ...(filtro.professorId ? { professorId: filtro.professorId } : {}),
    ...(filtro.status?.length ? { status: { in: filtro.status } } : {}),
    ...(filtro.de || filtro.ate ? { inicio: periodo } : {}),
  };
}

export class AulasRepositorioPrisma implements AulasRepositorio {
  async criarAulas(tx: Transacao, aulas: NovaAula[], autorId: string): Promise<AulaResumo[]> {
    const criadas: AulaResumo[] = [];
    for (const aula of aulas) {
      const registro = await tx.aula.create({
        data: {
          ...aula,
          status: 'SOLICITADA',
          historico: { create: { status: 'SOLICITADA', autorId } },
        },
        include: inclusaoResumo,
      });
      criadas.push(paraResumo(registro));
    }
    return criadas;
  }

  async buscarPorId(id: string): Promise<AulaDetalhe | null> {
    const registro = await prisma.aula.findUnique({ where: { id }, include: inclusaoDetalhe });
    return registro ? paraDetalhe(registro) : null;
  }

  async listar(filtro: FiltroListagemAulas, paginacao: Paginacao): Promise<ResultadoListagemAulas> {
    const where = montarFiltro(filtro);
    const [registros, total] = await Promise.all([
      prisma.aula.findMany({
        where,
        include: inclusaoResumo,
        orderBy: [{ inicio: filtro.ordem ?? 'desc' }, { id: 'asc' }],
        skip: paginacao.pular,
        take: paginacao.limite,
      }),
      prisma.aula.count({ where }),
    ]);
    return { itens: registros.map(paraResumo), total };
  }

  listarIntervalosOcupados(
    professorId: string,
    de: Date,
    ate: Date,
    ignorarAulaId?: string,
  ): Promise<Intervalo[]> {
    return prisma.aula.findMany({
      where: {
        professorId,
        ...(ignorarAulaId ? { id: { not: ignorarAulaId } } : {}),
        status: { in: STATUS_QUE_OCUPAM_HORARIO },
        inicio: { lt: ate },
        fim: { gt: de },
      },
      select: { inicio: true, fim: true },
    });
  }

  async existeConflito(
    tx: Transacao,
    professorId: string,
    intervalo: Intervalo,
    ignorarAulaId: string,
  ): Promise<boolean> {
    const total = await tx.aula.count({
      where: {
        professorId,
        id: { not: ignorarAulaId },
        status: { in: STATUS_QUE_OCUPAM_HORARIO },
        inicio: { lt: intervalo.fim },
        fim: { gt: intervalo.inicio },
      },
    });
    return total > 0;
  }

  async listarPedidosSobrepostos(
    tx: Transacao,
    professorId: string,
    intervalo: Intervalo,
    ignorarAulaIds: string[],
  ): Promise<AulaResumo[]> {
    const registros = await tx.aula.findMany({
      where: {
        professorId,
        id: { notIn: ignorarAulaIds },
        status: 'SOLICITADA',
        inicio: { lt: intervalo.fim },
        fim: { gt: intervalo.inicio },
      },
      include: inclusaoResumo,
      orderBy: [{ criadoEm: 'asc' }, { id: 'asc' }],
    });
    return registros.map(paraResumo);
  }

  async listarPedidosDaSerie(serieId: string, aPartirDe: Date): Promise<AulaResumo[]> {
    const registros = await prisma.aula.findMany({
      where: { serieId, status: 'SOLICITADA', inicio: { gt: aPartirDe } },
      include: inclusaoResumo,
      orderBy: [{ inicio: 'asc' }, { id: 'asc' }],
    });
    return registros.map(paraResumo);
  }

  async bloquearAgendaDoProfessor(tx: Transacao, professorId: string): Promise<void> {
    await tx.$queryRaw`SELECT 1 FROM "PerfilProfessor" WHERE id = ${professorId} FOR UPDATE`;
  }

  async marcarVencidasComoRealizadas(
    tx: Transacao,
    filtro: FiltroAulasVencidas,
    agora: Date,
  ): Promise<AulaResumo[]> {
    const candidatas = await tx.aula.findMany({
      where: {
        ...(filtro.aulaId ? { id: filtro.aulaId } : {}),
        ...(filtro.alunoId ? { alunoId: filtro.alunoId } : {}),
        ...(filtro.professorId ? { professorId: filtro.professorId } : {}),
        status: { in: STATUS_QUE_OCUPAM_HORARIO },
        fim: { lt: agora },
      },
      include: inclusaoResumo,
    });
    const marcadas: AulaResumo[] = [];
    for (const candidata of candidatas) {
      // A condição de status vai no próprio UPDATE: se outra requisição já marcou esta aula,
      // count volta 0 e o histórico não é duplicado.
      const resultado = await tx.aula.updateMany({
        where: { id: candidata.id, status: candidata.status },
        data: { status: 'REALIZADA' },
      });
      if (resultado.count === 0) continue;
      await tx.historicoStatus.create({
        data: { aulaId: candidata.id, status: 'REALIZADA', autorId: null },
      });
      marcadas.push({ ...paraResumo(candidata), status: 'REALIZADA' });
    }
    return marcadas;
  }

  listarRemarcacoesPendentes(tx: Transacao, aulaId: string): Promise<RemarcacaoDados[]> {
    return tx.remarcacao.findMany({
      where: { aulaId, aceita: null },
      select: selecaoRemarcacao,
      orderBy: { criadoEm: 'asc' },
    });
  }

  criarRemarcacao(tx: Transacao, dados: NovaRemarcacao): Promise<RemarcacaoDados> {
    return tx.remarcacao.create({ data: dados, select: selecaoRemarcacao });
  }

  async recusarRemarcacao(tx: Transacao, remarcacaoId: string): Promise<boolean> {
    const resultado = await tx.remarcacao.updateMany({
      where: { id: remarcacaoId, aceita: null },
      data: { aceita: false },
    });
    return resultado.count > 0;
  }

  async aplicarRemarcacao(tx: Transacao, dados: DadosAplicarRemarcacao): Promise<void> {
    // A condição aceita: null vai no próprio UPDATE: duas respostas simultâneas não aplicam a
    // mesma proposta duas vezes.
    const proposta = await tx.remarcacao.updateMany({
      where: { id: dados.remarcacaoId, aulaId: dados.aulaId, aceita: null },
      data: { aceita: true },
    });
    if (proposta.count === 0) {
      throw new ErroConflito('Esta proposta já foi respondida', 'REMARCACAO_JA_RESPONDIDA');
    }
    try {
      const atualizadas = await tx.aula.updateMany({
        where: { id: dados.aulaId, status: dados.de },
        data: { inicio: dados.novoInicio, fim: dados.novoFim, status: 'REMARCADA' },
      });
      if (atualizadas.count === 0) {
        throw new ErroConflito(
          'O status da aula mudou durante a operação. Atualize e tente novamente',
          'STATUS_DESATUALIZADO',
        );
      }
    } catch (erro) {
      if (ehViolacaoDeExclusao(erro)) {
        throw new ErroConflito(
          'Já existe uma aula confirmada neste horário',
          'CONFLITO_DE_HORARIO',
        );
      }
      throw erro;
    }
    await tx.historicoStatus.create({
      data: {
        aulaId: dados.aulaId,
        status: 'REMARCADA',
        motivo: dados.motivo,
        autorId: dados.autorId,
      },
    });
  }

  async transicionar(tx: Transacao, dados: DadosTransicao): Promise<void> {
    try {
      const atualizadas = await tx.aula.updateMany({
        where: { id: dados.aulaId, status: dados.de },
        data: {
          status: dados.para,
          ...(dados.motivoCancelamento ? { motivoCancelamento: dados.motivoCancelamento } : {}),
        },
      });
      if (atualizadas.count === 0) {
        throw new ErroConflito(
          'O status da aula mudou durante a operação. Atualize e tente novamente',
          'STATUS_DESATUALIZADO',
        );
      }
    } catch (erro) {
      if (ehViolacaoDeExclusao(erro)) {
        throw new ErroConflito(
          'Já existe uma aula confirmada neste horário',
          'CONFLITO_DE_HORARIO',
        );
      }
      throw erro;
    }
    await tx.historicoStatus.create({
      data: {
        aulaId: dados.aulaId,
        status: dados.para,
        motivo: dados.motivo ?? null,
        autorId: dados.autorId,
      },
    });
  }
}
