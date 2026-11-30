import request from 'supertest';
import { prisma } from '../../src/infra/prisma';
import {
  autorizado,
  cadastrarELogar,
  criarAppDeTeste,
  encerrarConexoes,
  limparBanco,
  type UsuarioDeTeste,
} from '../helpers/app';
import { criarMateria, horario, prepararProfessor } from '../helpers/cenarios';

const { app } = criarAppDeTeste();

let professor: UsuarioDeTeste;
let aluno: UsuarioDeTeste;
let professorId: string;
let materiaId: string;

async function solicitarAula(diasAFrente: number): Promise<string> {
  const resposta = await request(app)
    .post('/api/v1/aulas')
    .set(autorizado(aluno.token))
    .send({ professorId, materiaId, modalidade: 'ONLINE', ...horario(diasAFrente, 9) });
  if (resposta.status !== 201) throw new Error(JSON.stringify(resposta.body));
  return resposta.body.itens[0].id;
}

function listar(usuario: UsuarioDeTeste, consulta = ''): request.Test {
  return request(app).get(`/api/v1/notificacoes${consulta}`).set(autorizado(usuario.token));
}

beforeEach(async () => {
  await limparBanco();
  professor = await cadastrarELogar(app, {
    nome: 'Prof Ana',
    email: 'ana@exemplo.com',
    perfil: 'PROFESSOR',
  });
  aluno = await cadastrarELogar(app, {
    nome: 'Aluno Caio',
    email: 'caio@exemplo.com',
    perfil: 'ALUNO',
  });
  const materia = await criarMateria();
  materiaId = materia.id;
  ({ professorId } = await prepararProfessor(app, professor, [materiaId]));
});

afterAll(encerrarConexoes);

describe('GET /notificacoes', () => {
  it('comeca vazia e acumula notificacoes a cada mudanca de status', async () => {
    const vazia = await listar(professor);
    expect(vazia.status).toBe(200);
    expect(vazia.body).toEqual({ itens: [], total: 0, pagina: 1, naoLidas: 0 });

    const aulaId = await solicitarAula(2);
    const segundaAula = await solicitarAula(3);
    await request(app).patch(`/api/v1/aulas/${aulaId}/aceitar`).set(autorizado(professor.token));
    await request(app)
      .patch(`/api/v1/aulas/${segundaAula}/recusar`)
      .set(autorizado(professor.token))
      .send({ motivo: 'Sem horário' });

    const doProfessor = await listar(professor);
    expect(doProfessor.body.total).toBe(2);
    expect(
      doProfessor.body.itens.every((item: { tipo: string }) => item.tipo === 'SOLICITACAO'),
    ).toBe(true);

    const doAluno = await listar(aluno);
    expect(doAluno.body.total).toBe(2);
    expect(doAluno.body.naoLidas).toBe(2);
    expect(doAluno.body.itens.map((item: { tipo: string }) => item.tipo).sort()).toEqual([
      'CONFIRMACAO',
      'RECUSA',
    ]);
    expect(doAluno.body.itens[0]).toEqual({
      id: expect.any(String),
      aulaId: expect.any(String),
      tipo: expect.any(String),
      mensagem: expect.any(String),
      lida: false,
      criadoEm: expect.any(String),
    });
  });

  it('pagina, filtra nao lidas e nunca mostra notificacoes de outro usuario', async () => {
    await solicitarAula(2);
    await solicitarAula(3);
    await solicitarAula(4);

    const primeira = await listar(professor, '?limite=2&pagina=1');
    const segunda = await listar(professor, '?limite=2&pagina=2');
    expect(primeira.body.itens).toHaveLength(2);
    expect(segunda.body.itens).toHaveLength(1);
    expect(primeira.body.total).toBe(3);

    await request(app)
      .patch('/api/v1/notificacoes')
      .set(autorizado(professor.token))
      .send({ ids: [primeira.body.itens[0].id] });
    const naoLidas = await listar(professor, '?apenasNaoLidas=true');
    expect(naoLidas.body.total).toBe(2);
    expect(naoLidas.body.naoLidas).toBe(2);

    const doAluno = await listar(aluno);
    expect(doAluno.body.total).toBe(0);
  });

  it('valida os parametros e exige login', async () => {
    expect((await listar(professor, '?apenasNaoLidas=talvez')).status).toBe(422);
    expect((await listar(professor, '?limite=1000')).status).toBe(422);
    expect((await request(app).get('/api/v1/notificacoes')).status).toBe(401);
  });
});

describe('PATCH /notificacoes', () => {
  it('marca ids especificos como lidos', async () => {
    await solicitarAula(2);
    await solicitarAula(3);
    const antes = await listar(professor);
    const [primeira] = antes.body.itens;

    const resposta = await request(app)
      .patch('/api/v1/notificacoes')
      .set(autorizado(professor.token))
      .send({ ids: [primeira.id] });

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ atualizadas: 1 });
    const depois = await listar(professor);
    expect(depois.body.naoLidas).toBe(1);
    const marcada = depois.body.itens.find((item: { id: string }) => item.id === primeira.id);
    expect(marcada.lida).toBe(true);

    const repetida = await request(app)
      .patch('/api/v1/notificacoes')
      .set(autorizado(professor.token))
      .send({ ids: [primeira.id] });
    expect(repetida.body).toEqual({ atualizadas: 0 });
  });

  it('marca todas como lidas', async () => {
    await solicitarAula(2);
    await solicitarAula(3);

    const resposta = await request(app)
      .patch('/api/v1/notificacoes')
      .set(autorizado(professor.token))
      .send({ todas: true });

    expect(resposta.body).toEqual({ atualizadas: 2 });
    expect((await listar(professor)).body.naoLidas).toBe(0);
  });

  it('nao altera notificacoes de outro usuario', async () => {
    await solicitarAula(2);
    const [notificacao] = (await listar(professor)).body.itens;

    const resposta = await request(app)
      .patch('/api/v1/notificacoes')
      .set(autorizado(aluno.token))
      .send({ ids: [notificacao.id] });

    expect(resposta.body).toEqual({ atualizadas: 0 });
    expect((await listar(professor)).body.naoLidas).toBe(1);
  });

  it('rejeita corpo invalido com 422 e exige login', async () => {
    const enviar = (corpo: unknown) =>
      request(app)
        .patch('/api/v1/notificacoes')
        .set(autorizado(aluno.token))
        .send(corpo as object);
    expect((await enviar({})).status).toBe(422);
    expect((await enviar({ ids: [], todas: undefined })).status).toBe(422);
    expect((await enviar({ ids: ['x'] })).status).toBe(422);
    expect(
      (await enviar({ ids: ['11111111-1111-4111-8111-111111111111'], todas: true })).status,
    ).toBe(422);
    expect((await request(app).patch('/api/v1/notificacoes').send({ todas: true })).status).toBe(
      401,
    );
  });
});

describe('lembretes das próximas 24 h (RF19)', () => {
  const MS_POR_HORA = 60 * 60 * 1000;

  async function confirmar(diasAFrente: number): Promise<string> {
    const aulaId = await solicitarAula(diasAFrente);
    const resposta = await request(app)
      .patch(`/api/v1/aulas/${aulaId}/aceitar`)
      .set(autorizado(professor.token));
    if (resposta.status !== 200) throw new Error(JSON.stringify(resposta.body));
    return aulaId;
  }

  /** Leva a aula para um horário relativo a agora, direto no banco. */
  async function moverAula(
    aulaId: string,
    horas: number,
    dados: { status?: 'REMARCADA' | 'CANCELADA' } = {},
  ): Promise<void> {
    const inicio = new Date(Date.now() + horas * MS_POR_HORA);
    await prisma.aula.update({
      where: { id: aulaId },
      data: { inicio, fim: new Date(inicio.getTime() + MS_POR_HORA), ...dados },
    });
  }

  async function lembretes(
    usuario: UsuarioDeTeste,
  ): Promise<{ aulaId: string; mensagem: string }[]> {
    const resposta = await listar(usuario);
    expect(resposta.status).toBe(200);
    return resposta.body.itens.filter((item: { tipo: string }) => item.tipo === 'LEMBRETE');
  }

  it('cria o lembrete para o aluno e para o professor ao consultarem as notificações', async () => {
    const aulaId = await confirmar(2);
    await moverAula(aulaId, 3);

    const doAluno = await lembretes(aluno);
    const doProfessor = await lembretes(professor);

    expect(doAluno).toHaveLength(1);
    expect(doAluno[0].aulaId).toBe(aulaId);
    expect(doAluno[0].mensagem).toMatch(/^Lembrete: aula de Matemática com Prof Ana em /);
    expect(doProfessor).toHaveLength(1);
    expect(doProfessor[0].mensagem).toMatch(/com Aluno Caio em /);
  });

  it('consultas repetidas não duplicam o lembrete', async () => {
    const aulaId = await confirmar(2);
    await moverAula(aulaId, 3);

    await lembretes(aluno);
    await lembretes(aluno);
    const resposta = await listar(aluno);

    expect(
      resposta.body.itens.filter((item: { tipo: string }) => item.tipo === 'LEMBRETE'),
    ).toHaveLength(1);
    expect(
      await prisma.notificacao.count({ where: { tipo: 'LEMBRETE', usuarioId: aluno.id } }),
    ).toBe(1);
  });

  it('ignora pedido pendente, aula cancelada, aula além de 24 h e aula que já começou', async () => {
    const pendente = await solicitarAula(2);
    await moverAula(pendente, 3);
    const cancelada = await confirmar(3);
    await moverAula(cancelada, 4, { status: 'CANCELADA' });
    await confirmar(4); // continua daqui a 4 dias
    const comecou = await confirmar(5);
    await moverAula(comecou, -0.5);

    expect(await lembretes(aluno)).toEqual([]);
  });

  it('a aula remarcada para outro horário nas próximas 24 h gera um lembrete novo', async () => {
    const aulaId = await confirmar(2);
    await moverAula(aulaId, 3);
    expect(await lembretes(aluno)).toHaveLength(1);

    await moverAula(aulaId, 6, { status: 'REMARCADA' });

    expect(await lembretes(aluno)).toHaveLength(2);
  });

  /** Lembretes ainda não lidos: os que aparecem em destaque em "Minhas aulas". */
  async function lembretesEmDestaque(
    usuario: UsuarioDeTeste,
  ): Promise<{ aulaId: string; mensagem: string }[]> {
    const resposta = await listar(usuario, '?apenasNaoLidas=true');
    expect(resposta.status).toBe(200);
    return resposta.body.itens.filter((item: { tipo: string }) => item.tipo === 'LEMBRETE');
  }

  it('depois da remarcação, só o lembrete do novo horário fica em destaque (DEF-C06-01)', async () => {
    const aulaId = await confirmar(2);
    await moverAula(aulaId, 3);
    const [antigo] = await lembretesEmDestaque(aluno);
    expect(antigo).toBeDefined();

    await moverAula(aulaId, 6, { status: 'REMARCADA' });
    const emDestaque = await lembretesEmDestaque(aluno);

    expect(emDestaque).toHaveLength(1);
    expect(emDestaque[0].aulaId).toBe(aulaId);
    expect(emDestaque[0].mensagem).not.toBe(antigo.mensagem);
  });

  it('depois do cancelamento, o lembrete da aula sai do destaque para os dois (DEF-C06-01)', async () => {
    const aulaId = await confirmar(2);
    await moverAula(aulaId, 3);
    expect(await lembretesEmDestaque(aluno)).toHaveLength(1);
    expect(await lembretesEmDestaque(professor)).toHaveLength(1);

    const resposta = await request(app)
      .patch(`/api/v1/aulas/${aulaId}/cancelar`)
      .set(autorizado(aluno.token))
      .send({ motivo: 'Tenho consulta no dia' });
    expect(resposta.status).toBe(200);

    expect(await lembretesEmDestaque(aluno)).toEqual([]);
    expect(await lembretesEmDestaque(professor)).toEqual([]);
    expect(
      await prisma.notificacao.count({ where: { tipo: 'LEMBRETE', aulaId, lida: false } }),
    ).toBe(0);
  });

  it('não descarta o lembrete de outra aula que continua valendo', async () => {
    const mantida = await confirmar(2);
    await moverAula(mantida, 3);
    const cancelada = await confirmar(3);
    await moverAula(cancelada, 5);
    expect(await lembretesEmDestaque(aluno)).toHaveLength(2);

    await moverAula(cancelada, 5, { status: 'CANCELADA' });
    const emDestaque = await lembretesEmDestaque(aluno);

    expect(emDestaque).toHaveLength(1);
    expect(emDestaque[0].aulaId).toBe(mantida);
  });
});
