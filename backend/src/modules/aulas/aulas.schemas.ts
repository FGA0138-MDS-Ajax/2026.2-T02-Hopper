import { z } from 'zod';
import { esquemaPaginacao } from '../../shared/utils/paginacao';
import { esquemaDataHora, esquemaId } from '../../shared/utils/validacoes';
import { esquemaModalidade } from '../usuarios/usuarios.schemas';

const DURACAO_MINIMA_MINUTOS = 30;
const DURACAO_MAXIMA_MINUTOS = 240;
const TAMANHO_MAXIMO_OBJETIVO = 500;
const TAMANHO_MAXIMO_MOTIVO = 300;
const MS_POR_MINUTO = 60_000;
const MINIMO_DE_SEMANAS = 2;
const MAXIMO_DE_SEMANAS = 12;

const esquemaStatusAula = z.enum([
  'SOLICITADA',
  'CONFIRMADA',
  'RECUSADA',
  'REMARCADA',
  'CANCELADA',
  'REALIZADA',
]);

const MENSAGEM_DURACAO = `A aula deve durar entre ${DURACAO_MINIMA_MINUTOS} e ${DURACAO_MAXIMA_MINUTOS} minutos`;

function duracaoValida(inicio: Date, fim: Date): boolean {
  const minutos = (fim.getTime() - inicio.getTime()) / MS_POR_MINUTO;
  return minutos >= DURACAO_MINIMA_MINUTOS && minutos <= DURACAO_MAXIMA_MINUTOS;
}

export const esquemaCriarAula = z
  .object({
    professorId: esquemaId,
    materiaId: esquemaId,
    inicio: esquemaDataHora,
    fim: esquemaDataHora,
    modalidade: esquemaModalidade,
    objetivo: z.string().trim().min(1).max(TAMANHO_MAXIMO_OBJETIVO).optional(),
    recorrencia: z
      .object({ semanas: z.number().int().min(MINIMO_DE_SEMANAS).max(MAXIMO_DE_SEMANAS) })
      .optional(),
  })
  .refine((aula) => aula.inicio.getTime() < aula.fim.getTime(), {
    message: 'O início deve ser anterior ao fim',
    path: ['fim'],
  })
  .refine((aula) => duracaoValida(aula.inicio, aula.fim), {
    message: MENSAGEM_DURACAO,
    path: ['fim'],
  });

/**
 * Um ou mais status, separados por vírgula (?status=CONFIRMADA,REMARCADA) ou repetidos
 * (?status=CONFIRMADA&status=REMARCADA). A aba "Próximas" pede as confirmadas e as remarcadas juntas.
 */
const esquemaFiltroDeStatus = z.preprocess(
  (valor) =>
    (Array.isArray(valor) ? valor.join(',') : String(valor))
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  z.array(esquemaStatusAula).min(1),
);

export const esquemaListarAulas = esquemaPaginacao
  .extend({
    status: esquemaFiltroDeStatus.optional(),
    /** desc (padrão): da mais recente para a mais antiga; asc: na ordem do calendário. */
    ordem: z.enum(['asc', 'desc']).default('desc'),
    de: esquemaDataHora.optional(),
    ate: esquemaDataHora.optional(),
  })
  .refine(
    (consulta) => !consulta.de || !consulta.ate || consulta.de.getTime() <= consulta.ate.getTime(),
    {
      message: 'A data inicial deve ser anterior à data final',
      path: ['ate'],
    },
  );

export const esquemaAceitarAula = z.object({ serie: z.boolean().optional() }).default({});

export const esquemaRecusarAula = z
  .object({ motivo: z.string().trim().min(1).max(TAMANHO_MAXIMO_MOTIVO).optional() })
  .default({});

const MINIMO_MOTIVO_CANCELAMENTO = 3;

export const esquemaCancelarAula = z.object({
  motivo: z.string().trim().min(MINIMO_MOTIVO_CANCELAMENTO).max(TAMANHO_MAXIMO_MOTIVO),
});

/** RF15: novo horário proposto para a aula, com as mesmas regras de duração do pedido. */
export const esquemaProporRemarcacao = z
  .object({ novoInicio: esquemaDataHora, novoFim: esquemaDataHora })
  .refine((proposta) => proposta.novoInicio.getTime() < proposta.novoFim.getTime(), {
    message: 'O início deve ser anterior ao fim',
    path: ['novoFim'],
  })
  .refine((proposta) => duracaoValida(proposta.novoInicio, proposta.novoFim), {
    message: MENSAGEM_DURACAO,
    path: ['novoFim'],
  });

export const esquemaResponderRemarcacao = z.object({ aceita: z.boolean() });

export const esquemaParametrosRemarcacao = z.object({ id: esquemaId, rid: esquemaId });

export type EntradaCriarAula = z.infer<typeof esquemaCriarAula>;
export type EntradaListarAulas = z.infer<typeof esquemaListarAulas>;
export type EntradaAceitarAula = z.infer<typeof esquemaAceitarAula>;
export type EntradaRecusarAula = z.infer<typeof esquemaRecusarAula>;
export type EntradaCancelarAula = z.infer<typeof esquemaCancelarAula>;
export type EntradaProporRemarcacao = z.infer<typeof esquemaProporRemarcacao>;
export type EntradaResponderRemarcacao = z.infer<typeof esquemaResponderRemarcacao>;
