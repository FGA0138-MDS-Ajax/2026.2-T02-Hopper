import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatarTelefone } from '../utils/formatacao';
import { removerToken, salvarToken } from '../services/api';
import { obterUsuarioAtual, type Usuario } from '../services/auth';
import { listarNotificacoes, marcarComoLidas, type Notificacao } from '../services/notificacoes';
import {
  aceitarAula,
  cancelarAula,
  listarAulas,
  obterAula,
  proporRemarcacao,
  recusarAula,
  responderRemarcacao,
  type Aula,
  type AulaDetalhe,
  type FiltrosAulas,
} from '../services/aulas';
import { renderizar } from '../test/renderizar';
import { PaginaMinhasAulas } from './minhas-aulas';

vi.mock('../services/auth', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../services/auth')>()),
  obterUsuarioAtual: vi.fn(),
}));
vi.mock('../services/aulas', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../services/aulas')>()),
  listarAulas: vi.fn(),
  obterAula: vi.fn(),
  aceitarAula: vi.fn(),
  recusarAula: vi.fn(),
  cancelarAula: vi.fn(),
  proporRemarcacao: vi.fn(),
  responderRemarcacao: vi.fn(),
}));

const usuarioMock = vi.mocked(obterUsuarioAtual);
const listarMock = vi.mocked(listarAulas);
const obterMock = vi.mocked(obterAula);
const aceitarMock = vi.mocked(aceitarAula);
const recusarMock = vi.mocked(recusarAula);
const cancelarMock = vi.mocked(cancelarAula);
const proporMock = vi.mocked(proporRemarcacao);
const responderMock = vi.mocked(responderRemarcacao);
const listarNotificacoesMock = vi.mocked(listarNotificacoes);
const marcarLidasMock = vi.mocked(marcarComoLidas);

// "Agora" nos testes: segunda-feira, 09/11/2026, 09:00 em Brasília.
const AGORA = new Date('2026-11-09T09:00:00.000-03:00');

const CAIO: Usuario = { id: 'u1', nome: 'Caio Alves', email: 'caio@email.com', telefone: null, perfil: 'ALUNO' };
const ANA_USUARIO: Usuario = {
  id: 'up1',
  nome: 'Ana Souza',
  email: 'ana@email.com',
  telefone: null,
  perfil: 'PROFESSOR',
};

function aula(campos: Partial<Aula> = {}): Aula {
  return {
    id: 'a1',
    inicio: '2026-11-12T14:00:00.000-03:00',
    fim: '2026-11-12T15:00:00.000-03:00',
    modalidade: 'ONLINE',
    objetivo: 'Revisar funções',
    status: 'CONFIRMADA',
    serieId: null,
    motivoCancelamento: null,
    criadoEm: '2026-11-09T08:00:00.000-03:00',
    materia: { id: 'm2', nome: 'Matemática', nivel: 'Ensino Médio' },
    aluno: { id: 'u1', nome: 'Caio Alves' },
    professor: { id: 'p1', usuarioId: 'up1', nome: 'Ana Souza' },
    ...campos,
  };
}

function pagina(itens: Aula[]) {
  return { itens, total: itens.length, pagina: 1 };
}

function erroApi(status: number, codigo: string, mensagem: string): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  return new AxiosError('falha', 'ERR', config, undefined, {
    status,
    statusText: '',
    headers: {},
    config,
    data: { erro: { codigo, mensagem, detalhes: null } },
  });
}

function abrir(url = '/minhas-aulas') {
  return renderizar(<PaginaMinhasAulas />, { url, caminho: '/minhas-aulas' });
}

/** Responde a listagem conforme o status pedido. */
/** Responde como a API: com vários status, junta as aulas de cada um. */
function listarPorStatus(porStatus: Partial<Record<string, Aula[]>>) {
  listarMock.mockImplementation(async (filtros: FiltrosAulas) =>
    pagina([filtros.status ?? 'TODAS'].flat().flatMap((status) => porStatus[status] ?? [])),
  );
}

describe('PaginaMinhasAulas', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
    salvarToken('token');
  });

  afterEach(() => {
    vi.useRealTimers();
    removerToken();
  });

  describe('como aluno', () => {
    beforeEach(() => usuarioMock.mockResolvedValue(CAIO));

    it('abre nas próximas aulas confirmadas, a partir de agora', async () => {
      listarPorStatus({ CONFIRMADA: [aula()] });
      abrir();

      const cartao = await screen.findByRole('article', { name: /Aula de Matemática, com Ana Souza/ });
      // Uma consulta só para confirmadas e remarcadas, na ordem do calendário.
      expect(listarMock).toHaveBeenCalledWith({
        status: ['CONFIRMADA', 'REMARCADA'],
        de: AGORA.toISOString(),
        ordem: 'asc',
        pagina: 1,
        limite: 10,
      });
      expect(listarMock).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'REMARCADA' }));
      expect(screen.getByRole('tab', { name: 'Próximas' })).toHaveAttribute('aria-selected', 'true');
      expect(within(cartao).getByText('Confirmada')).toBeInTheDocument();
      expect(within(cartao).getByText('14h às 15h')).toBeInTheDocument();
      expect(within(cartao).getByText('“Revisar funções”')).toBeInTheDocument();
      expect(within(cartao).queryByText('Aula semanal')).not.toBeInTheDocument();
    });

    it('também exibe aulas futuras remarcadas na aba Próximas e permite cancelá-las', async () => {
      listarPorStatus({
        REMARCADA: [aula({ id: 'a-rem', status: 'REMARCADA' })],
      });
      cancelarMock.mockResolvedValue({
        ...aula({ id: 'a-rem', status: 'CANCELADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir();

      const cartao = await screen.findByRole('article', { name: /Aula de Matemática, com Ana Souza/ });
      expect(within(cartao).getByText('Remarcada')).toBeInTheDocument();

      await userEvent.click(within(cartao).getByRole('button', { name: 'Cancelar aula' }));
      expect(screen.getByLabelText(/Motivo do cancelamento/)).toHaveFocus();
      await userEvent.type(screen.getByLabelText(/Motivo do cancelamento/), 'Conflito de horário');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(cancelarMock).toHaveBeenCalledWith('a-rem', 'Conflito de horário');
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Aula com Ana Souza cancelada. O horário foi liberado e o professor foi avisado.',
      );
    });

    it('identifica as aulas que fazem parte de uma série semanal (RF10)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ serieId: 's1' })] });
      abrir();

      const cartao = await screen.findByRole('article', { name: /Aula de Matemática/ });
      expect(within(cartao).getByText('Aula semanal')).toBeInTheDocument();
    });

    it('mostra as próximas aulas na ordem do calendário, confirmadas e remarcadas juntas', async () => {
      // A API devolve na ordem pedida (ordem: 'asc'); a página mantém essa ordem entre as páginas.
      listarPorStatus({
        CONFIRMADA: [
          aula({ id: 'cedo', inicio: '2026-11-10T08:00:00.000-03:00', fim: '2026-11-10T09:00:00.000-03:00' }),
        ],
        REMARCADA: [
          aula({
            id: 'tarde',
            status: 'REMARCADA',
            inicio: '2026-11-20T14:00:00.000-03:00',
            fim: '2026-11-20T15:00:00.000-03:00',
          }),
        ],
      });
      abrir();

      const cartoes = await screen.findAllByRole('article');
      expect(cartoes).toHaveLength(2);
      expect(within(cartoes[0]).getByText('8h às 9h')).toBeInTheDocument();
      expect(within(cartoes[1]).getByText('14h às 15h')).toBeInTheDocument();
      expect(within(cartoes[1]).getByText('Remarcada')).toBeInTheDocument();
      expect(listarMock).toHaveBeenCalledWith(expect.objectContaining({ ordem: 'asc' }));
    });

    it('troca de aba e guarda a escolha na URL', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      abrir();
      await screen.findByText(/Nenhuma aula confirmada/);

      await userEvent.click(screen.getByRole('tab', { name: 'Aguardando resposta' }));

      expect(await screen.findByText('Solicitada')).toBeInTheDocument();
      expect(screen.getByTestId('local-atual')).toHaveTextContent('/minhas-aulas?aba=pendentes');
      // Aluno não vê os botões de responder.
      expect(screen.queryByRole('button', { name: 'Aceitar' })).not.toBeInTheDocument();
    });

    it('as setas do teclado movem entre as abas', async () => {
      listarPorStatus({});
      abrir();
      const proximas = await screen.findByRole('tab', { name: 'Próximas' });
      proximas.focus();

      await userEvent.keyboard('{ArrowRight}');

      expect(screen.getByRole('tab', { name: 'Aguardando resposta' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tab', { name: 'Aguardando resposta' })).toHaveFocus();
    });

    it('sem aulas, explica e sugere encontrar professores', async () => {
      listarPorStatus({});
      abrir();

      expect(await screen.findByText(/Nenhuma aula confirmada por enquanto/)).toBeInTheDocument();
      const painel = screen.getByRole('tabpanel');
      expect(within(painel).getByRole('link', { name: 'Encontrar professores' })).toHaveAttribute(
        'href',
        '/professores',
      );
    });

    it('nos detalhes de uma aula confirmada, mostra o contato do professor e o histórico', async () => {
      listarPorStatus({ CONFIRMADA: [aula()] });
      const detalhe: AulaDetalhe = {
        ...aula(),
        anotacoes: null,
        contato: { nome: 'Ana Souza', email: 'ana@email.com', telefone: '61991110001' },
        historico: [
          { status: 'SOLICITADA', dataHora: '2026-11-09T08:00:00.000-03:00', motivo: null, autorId: 'u1' },
          { status: 'CONFIRMADA', dataHora: '2026-11-09T08:30:00.000-03:00', motivo: null, autorId: 'up1' },
        ],
      };
      obterMock.mockResolvedValue(detalhe);
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Ver detalhes' }));

      expect(await screen.findByRole('link', { name: 'ana@email.com' })).toHaveAttribute(
        'href',
        'mailto:ana@email.com',
      );
      expect(screen.getByRole('link', { name: '(61) 99111-0001' })).toHaveAttribute('href', 'tel:+5561991110001');
      const historico = screen.getByRole('region', { name: 'Histórico da aula' });
      expect(within(historico).getByText('em 09/11 às 8h30')).toBeInTheDocument();
    });

    it('nos detalhes de um pedido, avisa que o contato só aparece depois da confirmação', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      obterMock.mockResolvedValue({ ...aula({ status: 'SOLICITADA' }), anotacoes: null, contato: null, historico: [] });
      abrir('/minhas-aulas?aba=pendentes');

      await userEvent.click(await screen.findByRole('button', { name: 'Ver detalhes' }));

      expect(await screen.findByText('O contato aparece depois que a aula for confirmada.')).toBeInTheDocument();
    });

    it('cancela um pedido pendente informando o motivo (CT09.4)', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      cancelarMock.mockResolvedValue({
        ...aula({ status: 'CANCELADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir('/minhas-aulas?aba=pendentes');

      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido' }));
      await userEvent.type(screen.getByLabelText(/Motivo do cancelamento/), 'Mudança de planos');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(cancelarMock).toHaveBeenCalledWith('a1', 'Mudança de planos');
      expect(await screen.findByRole('status')).toHaveTextContent('Pedido de aula cancelado.');
    });

    it('cancela uma aula confirmada informando o motivo (CT09)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      cancelarMock.mockResolvedValue({
        ...aula({ status: 'CANCELADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar aula' }));
      await userEvent.type(screen.getByLabelText(/Motivo do cancelamento/), 'Imprevisto de saúde');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(cancelarMock).toHaveBeenCalledWith('a1', 'Imprevisto de saúde');
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Aula com Ana Souza cancelada. O horário foi liberado e o professor foi avisado.',
      );
    });

    it('avisa que o motivo é obrigatório caso tente submeter em branco ou só com espaços (CT09.1)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar aula' }));
      const campoMotivo = screen.getByLabelText(/Motivo do cancelamento/);
      expect(campoMotivo).toHaveFocus();
      await userEvent.type(campoMotivo, '   ');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(cancelarMock).not.toHaveBeenCalled();
      expect(await screen.findByRole('alert')).toHaveTextContent('Informe o motivo do cancelamento');
    });

    it('exibe erro da API ao falhar o cancelamento da aula', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      cancelarMock.mockRejectedValue(erroApi(409, 'TRANSICAO_INVALIDA', 'Esta aula não pode mais ser cancelada.'));
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar aula' }));
      await userEvent.type(screen.getByLabelText(/Motivo do cancelamento/), 'Imprevisto');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(await screen.findByRole('alert')).toHaveTextContent('Esta aula não pode mais ser cancelada.');
    });

    it('propõe remarcação de aula confirmada informando novo horário (CT08.1)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      proporMock.mockResolvedValue({
        id: 'r1',
        aulaId: 'a1',
        propostoPorId: 'u1',
        novoInicio: '2026-11-20T14:00:00.000-03:00',
        novoFim: '2026-11-20T15:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Remarcar aula' }));
      await userEvent.click(screen.getByRole('button', { name: 'Enviar proposta' }));

      expect(proporMock).toHaveBeenCalledWith('a1', {
        novoInicio: '2026-11-10T17:00:00.000Z',
        novoFim: '2026-11-10T18:00:00.000Z',
      });
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação enviada ao professor Ana Souza.',
      );
    });

    it('valida novo horário no passado e término menor ou igual ao início ao remarcar', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Remarcar aula' }));

      const campoData = screen.getByLabelText('Nova data');
      const campoInicio = screen.getByLabelText('Início');
      const campoFim = screen.getByLabelText('Término');

      await userEvent.clear(campoData);
      await userEvent.type(campoData, '2026-11-09');
      await userEvent.clear(campoInicio);
      await userEvent.type(campoInicio, '08:00');
      await userEvent.click(screen.getByRole('button', { name: 'Enviar proposta' }));

      expect(proporMock).not.toHaveBeenCalled();
      expect(await screen.findByRole('alert')).toHaveTextContent('O novo horário deve ser no futuro.');

      await userEvent.clear(campoData);
      await userEvent.type(campoData, '2026-11-10');
      await userEvent.clear(campoInicio);
      await userEvent.type(campoInicio, '15:00');
      await userEvent.clear(campoFim);
      await userEvent.type(campoFim, '15:00');
      await userEvent.click(screen.getByRole('button', { name: 'Enviar proposta' }));

      expect(proporMock).not.toHaveBeenCalled();
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'O horário de término deve ser posterior ao horário de início.',
      );
    });

    it('exibe erro da API ao falhar envio ou resposta de proposta de remarcação', async () => {
      const remarcacaoPendente = {
        id: 'r1',
        aulaId: 'a1',
        propostoPorId: 'up1',
        novoInicio: '2026-11-20T10:00:00.000-03:00',
        novoFim: '2026-11-20T11:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({
        CONFIRMADA: [
          aula({ id: 'a1', status: 'CONFIRMADA' }),
          aula({ id: 'a2', status: 'CONFIRMADA', remarcacaoPendente }),
        ],
      });
      proporMock.mockRejectedValue(erroApi(409, 'CONFLITO', 'Horário indisponível para remarcação.'));
      responderMock.mockRejectedValue(erroApi(409, 'CONFLITO', 'Conflito ao aceitar remarcação.'));
      abrir();

      const cartoes = await screen.findAllByRole('article');
      await userEvent.click(within(cartoes[0]).getByRole('button', { name: 'Remarcar aula' }));
      await userEvent.click(within(cartoes[0]).getByRole('button', { name: 'Enviar proposta' }));
      expect(await within(cartoes[0]).findByRole('alert')).toHaveTextContent('Horário indisponível para remarcação.');

      await userEvent.click(within(cartoes[1]).getByRole('button', { name: 'Aceitar novo horário' }));
      expect(await within(cartoes[1]).findByRole('alert')).toHaveTextContent('Conflito ao aceitar remarcação.');
    });

    it('aceita proposta de remarcação recebida do professor (CT08)', async () => {
      const remarcacaoPendente = {
        id: 'r1',
        aulaId: 'a1',
        propostoPorId: 'up1',
        novoInicio: '2026-11-20T10:00:00.000-03:00',
        novoFim: '2026-11-20T11:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA', remarcacaoPendente })] });
      responderMock.mockResolvedValue({
        ...aula({ status: 'REMARCADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir();

      expect(await screen.findByText('Proposta de remarcação recebida')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Aceitar novo horário' }));

      expect(responderMock).toHaveBeenCalledWith('a1', 'r1', true);
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação aceita. O novo horário foi reservado.',
      );
    });

    it('recusa proposta de remarcação recebida do professor (CT08.2)', async () => {
      const remarcacaoPendente = {
        id: 'r1',
        aulaId: 'a1',
        propostoPorId: 'up1',
        novoInicio: '2026-11-20T10:00:00.000-03:00',
        novoFim: '2026-11-20T11:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA', remarcacaoPendente })] });
      responderMock.mockResolvedValue({
        ...aula({ status: 'CONFIRMADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Recusar proposta' }));

      expect(responderMock).toHaveBeenCalledWith('a1', 'r1', false);
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação recusada. O horário original foi mantido.',
      );
    });

    it('vê aviso de proposta enviada quando o próprio aluno propôs a remarcação', async () => {
      const remarcacaoPendente = {
        id: 'r1',
        aulaId: 'a1',
        propostoPorId: 'u1',
        novoInicio: '2026-11-20T10:00:00.000-03:00',
        novoFim: '2026-11-20T11:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA', remarcacaoPendente })] });
      abrir();

      expect(await screen.findByText('Proposta de novo horário enviada')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Remarcar aula' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Cancelar aula' })).not.toBeInTheDocument();
    });

    it('filtra o histórico por status e período combinados e limpa filtros (RF18)', async () => {
      listarMock.mockResolvedValue(pagina([aula({ id: 'a1', status: 'REALIZADA' })]));
      abrir('/minhas-aulas?aba=historico');

      await screen.findByRole('region', { name: 'Filtros do histórico' });
      expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeDisabled();

      await userEvent.selectOptions(screen.getByLabelText('Status'), 'REALIZADA');
      await waitFor(() =>
        expect(listarMock).toHaveBeenLastCalledWith({
          status: 'REALIZADA',
          pagina: 1,
          limite: 10,
        }),
      );

      await userEvent.type(screen.getByLabelText('Data inicial'), '2026-11-01');
      await userEvent.type(screen.getByLabelText('Data final'), '2026-11-15');
      await waitFor(() =>
        expect(listarMock).toHaveBeenLastCalledWith({
          status: 'REALIZADA',
          de: '2026-11-01T00:00:00.000-03:00',
          ate: '2026-11-15T23:59:59.999-03:00',
          pagina: 1,
          limite: 10,
        }),
      );

      await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
      await waitFor(() =>
        expect(listarMock).toHaveBeenLastCalledWith({
          pagina: 1,
          limite: 10,
        }),
      );
      expect(screen.getByLabelText('Status')).toHaveValue('');
      expect(screen.getByLabelText('Data inicial')).toHaveValue('');
      expect(screen.getByLabelText('Data final')).toHaveValue('');
    });

    it('volta para a página 1 ao alterar um filtro do histórico e exibe mensagem quando vazio', async () => {
      listarMock.mockImplementation(async (filtros: FiltrosAulas) => {
        if (filtros.status === 'CANCELADA') {
          return pagina([]);
        }
        return {
          itens: [aula({ id: `a-${filtros.pagina ?? 1}` })],
          total: 15,
          pagina: filtros.pagina ?? 1,
        };
      });
      abrir('/minhas-aulas?aba=historico');

      await userEvent.click(await screen.findByRole('button', { name: 'Próxima' }));
      await waitFor(() =>
        expect(listarMock).toHaveBeenLastCalledWith({
          pagina: 2,
          limite: 10,
        }),
      );

      await userEvent.selectOptions(screen.getByLabelText('Status'), 'CANCELADA');
      await waitFor(() =>
        expect(listarMock).toHaveBeenLastCalledWith({
          status: 'CANCELADA',
          pagina: 1,
          limite: 10,
        }),
      );
      expect(await screen.findByText('Nenhuma aula encontrada para os filtros selecionados.')).toBeInTheDocument();
    });

    it('avisa quando a data inicial é maior que a data final no histórico', async () => {
      listarMock.mockResolvedValue(pagina([]));
      abrir('/minhas-aulas?aba=historico');

      await screen.findByRole('region', { name: 'Filtros do histórico' });
      await userEvent.type(screen.getByLabelText('Data inicial'), '2026-11-20');
      await userEvent.type(screen.getByLabelText('Data final'), '2026-11-10');

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'A data inicial deve ser anterior ou igual à data final.',
      );
    });
  });

  describe('como professor', () => {
    beforeEach(() => usuarioMock.mockResolvedValue(ANA_USUARIO));

    it('abre nos pedidos para responder, com a contagem na aba', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      abrir();

      const aba = await screen.findByRole('tab', { name: /Pedidos para responder/ });
      expect(aba).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => expect(aba).toHaveTextContent('1 pendentes'));
      expect(await screen.findByRole('article', { name: /Aluno: Caio Alves/ })).toBeInTheDocument();
    });

    it('aceita um pedido e confirma com uma mensagem', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      aceitarMock.mockResolvedValue({ ...aula(), anotacoes: null, contato: null, historico: [] });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Aceitar' }));

      expect(aceitarMock).toHaveBeenCalledWith('a1');
      expect(screen.queryByRole('button', { name: 'Aceitar a série inteira' })).not.toBeInTheDocument();
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Aula com Caio Alves confirmada. O horário ficou reservado e o aluno foi avisado.',
      );
    });

    it('numa aula semanal, aceita a série inteira de uma vez (RF10)', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA', serieId: 's1' })] });
      aceitarMock.mockResolvedValue({ ...aula(), anotacoes: null, contato: null, historico: [] });
      abrir();

      expect(await screen.findByRole('button', { name: 'Aceitar esta aula' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Aceitar a série inteira' }));

      expect(aceitarMock).toHaveBeenCalledWith('a1', { serie: true });
      expect(await screen.findByRole('status')).toHaveTextContent('Aulas semanais com Caio Alves confirmadas.');
    });

    it('recusa um pedido informando o motivo', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      recusarMock.mockResolvedValue({ ...aula({ status: 'RECUSADA' }), anotacoes: null, contato: null, historico: [] });
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Recusar' }));
      await userEvent.type(screen.getByLabelText(/Motivo da recusa/), 'Sem disponibilidade nesse dia');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar recusa' }));

      expect(recusarMock).toHaveBeenCalledWith('a1', 'Sem disponibilidade nesse dia');
      expect(await screen.findByRole('status')).toHaveTextContent('Pedido de Caio Alves recusado.');
    });

    it('mostra o conflito quando o horário já foi confirmado para outro aluno', async () => {
      listarPorStatus({ SOLICITADA: [aula({ status: 'SOLICITADA' })] });
      aceitarMock.mockRejectedValue(erroApi(409, 'CONFLITO_DE_HORARIO', 'Já existe uma aula confirmada neste horário'));
      abrir();

      await userEvent.click(await screen.findByRole('button', { name: 'Aceitar' }));

      expect(await screen.findByRole('alert')).toHaveTextContent('Já existe uma aula confirmada neste horário');
    });

    it('cancela uma aula confirmada com motivo (CT09)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      cancelarMock.mockResolvedValue({
        ...aula({ status: 'CANCELADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir('/minhas-aulas?aba=proximas');

      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar aula' }));
      await userEvent.type(screen.getByLabelText(/Motivo do cancelamento/), 'Compromisso acadêmico urgente');
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

      expect(cancelarMock).toHaveBeenCalledWith('a1', 'Compromisso acadêmico urgente');
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Aula com Caio Alves cancelada. O horário foi liberado e o aluno foi avisado.',
      );
    });

    it('professor propõe remarcação de aula confirmada (CT08.1)', async () => {
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA' })] });
      proporMock.mockResolvedValue({
        id: 'r2',
        aulaId: 'a1',
        propostoPorId: 'up1',
        novoInicio: '2026-11-21T15:00:00.000-03:00',
        novoFim: '2026-11-21T16:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      });
      abrir('/minhas-aulas?aba=proximas');

      await userEvent.click(await screen.findByRole('button', { name: 'Remarcar aula' }));
      await userEvent.click(screen.getByRole('button', { name: 'Enviar proposta' }));

      expect(proporMock).toHaveBeenCalledWith('a1', {
        novoInicio: '2026-11-10T17:00:00.000Z',
        novoFim: '2026-11-10T18:00:00.000Z',
      });
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação enviada ao aluno Caio Alves.',
      );
    });

    it('professor recusa proposta de remarcação recebida do aluno (CT08.2)', async () => {
      const remarcacaoPendente = {
        id: 'r3',
        aulaId: 'a1',
        propostoPorId: 'u1',
        novoInicio: '2026-11-20T16:00:00.000-03:00',
        novoFim: '2026-11-20T17:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA', remarcacaoPendente })] });
      responderMock.mockResolvedValue({
        ...aula({ status: 'CONFIRMADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir('/minhas-aulas?aba=proximas');

      await userEvent.click(await screen.findByRole('button', { name: 'Recusar proposta' }));

      expect(responderMock).toHaveBeenCalledWith('a1', 'r3', false);
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação recusada. O horário original foi mantido.',
      );
    });

    it('professor aceita proposta de remarcação recebida do aluno (CT08)', async () => {
      const remarcacaoPendente = {
        id: 'r3',
        aulaId: 'a1',
        propostoPorId: 'u1',
        novoInicio: '2026-11-20T16:00:00.000-03:00',
        novoFim: '2026-11-20T17:00:00.000-03:00',
        aceita: null,
        criadoEm: '2026-11-09T09:00:00.000-03:00',
      };
      listarPorStatus({ CONFIRMADA: [aula({ status: 'CONFIRMADA', remarcacaoPendente })] });
      responderMock.mockResolvedValue({
        ...aula({ status: 'REMARCADA' }),
        anotacoes: null,
        contato: null,
        historico: [],
      });
      abrir('/minhas-aulas?aba=proximas');

      expect(await screen.findByText('Proposta de remarcação recebida')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Aceitar novo horário' }));

      expect(responderMock).toHaveBeenCalledWith('a1', 'r3', true);
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Proposta de remarcação aceita. O novo horário foi reservado.',
      );
    });
  });

  it('administrador não tem aulas', async () => {
    usuarioMock.mockResolvedValue({ ...CAIO, perfil: 'ADMIN' });
    abrir();
    expect(await screen.findByText('Contas de administrador não participam de aulas.')).toBeInTheDocument();
  });

  describe('lembretes das próximas 24 h (RF19)', () => {
    const LEMBRETE_ALUNO: Notificacao = {
      id: 'l1',
      aulaId: 'a1',
      tipo: 'LEMBRETE',
      mensagem: 'Lembrete: sua aula de Matemática com Ana Souza começa amanhã às 08:00.',
      lida: false,
      criadoEm: '2026-11-09T09:00:00.000-03:00',
    };

    const CONFIRMACAO_COMUM: Notificacao = {
      id: 'c1',
      aulaId: 'a2',
      tipo: 'CONFIRMACAO',
      mensagem: 'Ana Souza confirmou a sua aula de Física.',
      lida: false,
      criadoEm: '2026-11-09T08:30:00.000-03:00',
    };

    it('não exibe a seção de lembretes quando não há lembretes não lidos', async () => {
      usuarioMock.mockResolvedValue(CAIO);
      listarPorStatus({ CONFIRMADA: [aula()] });
      listarNotificacoesMock.mockResolvedValue({
        itens: [CONFIRMACAO_COMUM],
        total: 1,
        pagina: 1,
        naoLidas: 1,
      });

      abrir();
      await screen.findByRole('article', { name: /Aula de Matemática/ });

      expect(screen.queryByRole('region', { name: 'Lembretes das próximas 24 h' })).not.toBeInTheDocument();
    });

    it('exibe lembretes das próximas 24 h para o aluno e permite marcar como lido', async () => {
      usuarioMock.mockResolvedValue(CAIO);
      listarPorStatus({ CONFIRMADA: [aula()] });
      listarNotificacoesMock.mockResolvedValue({
        itens: [LEMBRETE_ALUNO, CONFIRMACAO_COMUM],
        total: 2,
        pagina: 1,
        naoLidas: 2,
      });
      marcarLidasMock.mockResolvedValue(1);

      abrir();

      const regiao = await screen.findByRole('region', { name: 'Lembretes das próximas 24 h' });
      expect(within(regiao).getByText(LEMBRETE_ALUNO.mensagem)).toBeInTheDocument();
      expect(within(regiao).queryByText(CONFIRMACAO_COMUM.mensagem)).not.toBeInTheDocument();

      await userEvent.click(within(regiao).getByRole('button', { name: 'Marcar como lido' }));
      expect(marcarLidasMock).toHaveBeenCalledWith(['l1']);
    });

    it('exibe lembretes das próximas 24 h para o professor', async () => {
      usuarioMock.mockResolvedValue(ANA_USUARIO);
      listarPorStatus({ SOLICITADA: [] });
      const lembreteProfessor: Notificacao = {
        ...LEMBRETE_ALUNO,
        id: 'l2',
        mensagem: 'Lembrete: sua aula de Matemática com Caio Alves começa amanhã às 08:00.',
      };
      listarNotificacoesMock.mockResolvedValue({
        itens: [lembreteProfessor],
        total: 1,
        pagina: 1,
        naoLidas: 1,
      });

      abrir();

      const regiao = await screen.findByRole('region', { name: 'Lembretes das próximas 24 h' });
      expect(within(regiao).getByText(lembreteProfessor.mensagem)).toBeInTheDocument();
    });

    it('destaca no cartão aulas confirmadas nas próximas 24 h e omite para aulas mais distantes', async () => {
      usuarioMock.mockResolvedValue(CAIO);
      listarPorStatus({
        CONFIRMADA: [
          aula({
            id: 'em-breve',
            inicio: '2026-11-10T08:00:00.000-03:00',
            fim: '2026-11-10T09:00:00.000-03:00',
          }),
          aula({
            id: 'distante',
            inicio: '2026-11-12T14:00:00.000-03:00',
            fim: '2026-11-12T15:00:00.000-03:00',
          }),
        ],
      });

      abrir();

      const cartoes = await screen.findAllByRole('article', { name: /Aula de Matemática/ });
      expect(cartoes).toHaveLength(2);
      expect(within(cartoes[0]).getByText('Nas próximas 24 h')).toBeInTheDocument();
      expect(within(cartoes[1]).queryByText('Nas próximas 24 h')).not.toBeInTheDocument();
    });
  });
});

describe('formatarTelefone', () => {
  it('formata celular e fixo com DDD', () => {
    expect(formatarTelefone('61991110001')).toBe('(61) 99111-0001');
    expect(formatarTelefone('6133334444')).toBe('(61) 3333-4444');
  });
});
