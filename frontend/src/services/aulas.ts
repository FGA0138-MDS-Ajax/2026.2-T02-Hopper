import { api } from './api';
import type { Modalidade } from './professores';

export type StatusAula = 'SOLICITADA' | 'CONFIRMADA' | 'RECUSADA' | 'REMARCADA' | 'CANCELADA' | 'REALIZADA';

export const ROTULO_STATUS: Record<StatusAula, string> = {
  SOLICITADA: 'Solicitada',
  CONFIRMADA: 'Confirmada',
  RECUSADA: 'Recusada',
  REMARCADA: 'Remarcada',
  CANCELADA: 'Cancelada',
  REALIZADA: 'Realizada',
};

export interface Remarcacao {
  id: string;
  aulaId: string;
  propostoPorId: string;
  novoInicio: string;
  novoFim: string;
  aceita: boolean | null;
  criadoEm: string;
  propostoPor?: { id: string; nome: string };
}

/** Aula como a API devolve (datas em ISO 8601 no horário de Brasília). */
export interface Aula {
  id: string;
  inicio: string;
  fim: string;
  modalidade: Modalidade;
  objetivo: string | null;
  status: StatusAula;
  serieId: string | null;
  motivoCancelamento: string | null;
  remarcacaoPendente?: Remarcacao | null;
  criadoEm: string;
  materia: { id: string; nome: string; nivel: string };
  aluno: { id: string; nome: string };
  professor: { id: string; usuarioId: string; nome: string };
}

export interface DadosSolicitacao {
  professorId: string;
  materiaId: string;
  inicio: string;
  fim: string;
  modalidade: Modalidade;
  objetivo?: string;
  /** RF10: repete o pedido no mesmo dia e horário por 2 a 12 semanas. */
  recorrencia?: { semanas: number };
}

export interface AulaDetalhe extends Aula {
  anotacoes: string | null;
  historico: { status: StatusAula; dataHora: string; motivo: string | null; autorId: string | null }[];
  remarcacoes?: Remarcacao[];
  /** Contato do outro participante: só vem depois da confirmação (RNF06). */
  contato: { nome: string; email: string; telefone: string | null } | null;
}

export interface FiltrosAulas {
  /** Um status ou vários (a API recebe separados por vírgula). */
  status?: StatusAula | StatusAula[];
  /** desc (padrão da API): da mais recente para a mais antiga; asc: na ordem do calendário. */
  ordem?: 'asc' | 'desc';
  de?: string;
  ate?: string;
  pagina?: number;
  limite?: number;
}

export interface PaginaDeAulas {
  itens: Aula[];
  total: number;
  pagina: number;
}

/** RF17/RF18: aulas do usuário logado (do aluno ou do professor), da mais recente para a mais antiga. */
export async function listarAulas(filtros: FiltrosAulas): Promise<PaginaDeAulas> {
  const { status, ...resto } = filtros;
  const params = status === undefined ? resto : { ...resto, status: [status].flat().join(',') };
  const { data } = await api.get<PaginaDeAulas>('/aulas', { params });
  return data;
}

export async function obterAula(id: string): Promise<AulaDetalhe> {
  const { data } = await api.get<AulaDetalhe>(`/aulas/${encodeURIComponent(id)}`);
  return data;
}

/**
 * RF11/RF12: o professor aceita; a API confere conflito de horário dentro de uma transação e recusa
 * sozinha os outros pedidos para o mesmo horário. Com serie, confirma também as próximas aulas
 * pendentes da mesma série semanal (RF10), todas ou nenhuma.
 */
export async function aceitarAula(id: string, opcoes?: { serie: true }): Promise<AulaDetalhe> {
  const { data } = await api.patch<AulaDetalhe>(`/aulas/${encodeURIComponent(id)}/aceitar`, opcoes);
  return data;
}

export async function recusarAula(id: string, motivo?: string): Promise<AulaDetalhe> {
  const { data } = await api.patch<AulaDetalhe>(`/aulas/${encodeURIComponent(id)}/recusar`, motivo ? { motivo } : {});
  return data;
}

/**
 * RF16: O aluno ou o professor cancela a aula informando o motivo.
 * A API atualiza o status para CANCELADA, grava o motivo e libera o horário ocupado.
 */
export async function cancelarAula(id: string, motivo: string): Promise<AulaDetalhe> {
  const { data } = await api.patch<AulaDetalhe>(`/aulas/${encodeURIComponent(id)}/cancelar`, { motivo });
  return data;
}

/**
 * RF15: Aluno ou professor propõe um novo horário para a aula confirmada ou remarcada.
 * A proposta aguarda resposta da outra parte.
 */
export async function proporRemarcacao(
  aulaId: string,
  dados: { novoInicio: string; novoFim: string },
): Promise<Remarcacao> {
  const { data } = await api.post<Remarcacao>(`/aulas/${encodeURIComponent(aulaId)}/remarcacoes`, dados);
  return data;
}

/**
 * RF15: A outra parte aceita ou recusa a proposta de remarcação.
 * Se aceita: o horário antigo é liberado, o novo é ocupado e o status muda para REMARCADA.
 * Se recusada: a proposta é arquivada e o agendamento original é mantido.
 */
export async function responderRemarcacao(
  aulaId: string,
  remarcacaoId: string,
  aceita: boolean,
): Promise<AulaDetalhe> {
  const { data } = await api.patch<AulaDetalhe>(
    `/aulas/${encodeURIComponent(aulaId)}/remarcacoes/${encodeURIComponent(remarcacaoId)}`,
    { aceita },
  );
  return data;
}

/**
 * RF09: o aluno solicita a aula; ela nasce com o status "Solicitada" e o professor é notificado.
 * RF10: com recorrência, a API cria uma aula por semana (mesmo serieId) ou nenhuma, se alguma semana estiver ocupada.
 */
export async function solicitarAula(dados: DadosSolicitacao): Promise<Aula[]> {
  const { data } = await api.post<{ itens: Aula[] }>('/aulas', dados);
  return data.itens;
}
