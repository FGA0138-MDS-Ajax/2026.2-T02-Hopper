import { expect, test, type Page } from '@playwright/test';
import {
  aulaConfirmada,
  capturar,
  continuaLivre,
  criarConta,
  criarProfessor,
  entrarComo,
  horariosLivres,
} from '../apoio/api';

// C05 — Remarcação e cancelamento de aula (RF15, RF16)

/** Data (AAAA-MM-DD) no horário de Brasília, alguns dias à frente: é o valor do campo "Nova data". */
function diaEmBrasilia(diasAFrente: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(
    new Date(Date.now() + diasAFrente * 24 * 60 * 60 * 1000),
  );
}

/** Instante ISO de um dia e hora em Brasília (o fuso de Brasília não tem horário de verão). */
function instante(dia: string, hora: string): string {
  return new Date(`${dia}T${hora}:00.000-03:00`).toISOString();
}

async function proporNovoHorario(page: Page, dia: string, inicio: string, fim: string): Promise<void> {
  await page.getByRole('button', { name: 'Remarcar aula' }).click();
  await page.getByLabel('Nova data').fill(dia);
  await page.getByLabel('Início').fill(inicio);
  await page.getByLabel('Término').fill(fim);
  await page.getByRole('button', { name: 'Enviar proposta' }).click();
}

test.describe('C05 — Remarcação e cancelamento', () => {
  test('CT08 — aluno propõe novo horário e o professor aceita: aula remarcada, horário antigo liberado', async ({
    page,
  }, testInfo) => {
    const professor = await criarProfessor('Professora Remarca');
    const aluno = await criarConta('ALUNO', 'Aluno Remarca');
    const { horario } = await aulaConfirmada(aluno, professor);
    const dia = diaEmBrasilia(4);

    await entrarComo(page, aluno);
    await page.goto('/minhas-aulas');
    const cartaoDoAluno = page.getByRole('article', { name: /com Professora Remarca/ });
    await expect(cartaoDoAluno).toBeVisible();
    await proporNovoHorario(page, dia, '15:00', '16:00');
    await expect(page.getByRole('status')).toContainText('Proposta de remarcação enviada ao professor');
    // Até a resposta, a aula continua no horário original.
    await expect(cartaoDoAluno.getByText('Proposta de novo horário enviada')).toBeVisible();
    await expect(cartaoDoAluno.getByText('Confirmada')).toBeVisible();
    expect(await continuaLivre(professor.professorId, horario.inicio)).toBe(false);
    await capturar(page, testInfo, 'proposta enviada pelo aluno');

    await entrarComo(page, professor);
    await page.goto('/minhas-aulas?aba=proximas');
    const cartaoDoProfessor = page.getByRole('article', { name: /Aluno: Aluno Remarca/ });
    await expect(cartaoDoProfessor.getByText('Proposta de remarcação recebida')).toBeVisible();
    await capturar(page, testInfo, 'proposta recebida pelo professor');
    await cartaoDoProfessor.getByRole('button', { name: 'Aceitar novo horário' }).click();
    await expect(page.getByRole('status')).toContainText('Proposta de remarcação aceita');
    await expect(cartaoDoProfessor.getByText('Remarcada')).toBeVisible();
    await expect(cartaoDoProfessor.getByText('15h às 16h')).toBeVisible();
    await capturar(page, testInfo, 'aula remarcada');

    // O horário antigo volta a ficar livre e o novo fica ocupado.
    expect(await continuaLivre(professor.professorId, horario.inicio)).toBe(true);
    expect(await continuaLivre(professor.professorId, instante(dia, '15:00'))).toBe(false);

    await entrarComo(page, aluno);
    await page.goto('/notificacoes');
    await expect(page.getByText(/Professora Remarca aceitou a remarcação/)).toBeVisible();
    await capturar(page, testInfo, 'aviso de remarcação para o aluno');
  });

  test('CT08.2 — professor propõe e o aluno recusa: aula e agenda continuam como estavam', async ({
    page,
  }, testInfo) => {
    const professor = await criarProfessor('Professor Proposta');
    const aluno = await criarConta('ALUNO', 'Aluna Recusa Remarcação');
    const { horario } = await aulaConfirmada(aluno, professor);
    const dia = diaEmBrasilia(5);

    await entrarComo(page, professor);
    await page.goto('/minhas-aulas?aba=proximas');
    await proporNovoHorario(page, dia, '10:00', '11:00');
    await expect(page.getByRole('status')).toContainText('Proposta de remarcação enviada ao aluno');

    await entrarComo(page, aluno);
    await page.goto('/minhas-aulas');
    const cartao = page.getByRole('article', { name: /com Professor Proposta/ });
    await expect(cartao.getByText('Proposta de remarcação recebida')).toBeVisible();
    await cartao.getByRole('button', { name: 'Recusar proposta' }).click();
    await expect(page.getByRole('status')).toContainText('Proposta de remarcação recusada');
    await expect(cartao.getByText('Confirmada')).toBeVisible();
    await capturar(page, testInfo, 'proposta recusada pelo aluno');

    // O horário original continua reservado, e o proposto continua livre.
    expect(await continuaLivre(professor.professorId, horario.inicio)).toBe(false);
    const livres = await horariosLivres(professor.professorId);
    const proposto = new Date(instante(dia, '10:00')).getTime();
    expect(livres.some((livre) => new Date(livre.inicio).getTime() === proposto)).toBe(true);
  });

  test('CT09 — aluno cancela aula confirmada com motivo: horário liberado e professor avisado', async ({
    page,
  }, testInfo) => {
    const professor = await criarProfessor('Professora Cancelada');
    const aluno = await criarConta('ALUNO', 'Aluno Cancela');
    const { horario } = await aulaConfirmada(aluno, professor);

    await entrarComo(page, aluno);
    await page.goto('/minhas-aulas');
    const cartao = page.getByRole('article', { name: /com Professora Cancelada/ });
    await cartao.getByRole('button', { name: 'Cancelar aula' }).click();
    await page.getByLabel(/Motivo do cancelamento/).fill('Imprevisto de saúde');
    await capturar(page, testInfo, 'motivo do cancelamento');
    await page.getByRole('button', { name: 'Confirmar cancelamento' }).click();
    await expect(page.getByRole('status')).toContainText(
      'Aula com Professora Cancelada cancelada. O horário foi liberado e o professor foi avisado.',
    );

    // O horário volta a ficar livre para outros alunos.
    expect(await continuaLivre(professor.professorId, horario.inicio)).toBe(true);

    await entrarComo(page, professor);
    await page.goto('/notificacoes');
    await expect(page.getByText(/Aluno Cancela cancelou a aula/)).toContainText('Motivo: Imprevisto de saúde');
    await page.goto('/minhas-aulas?aba=historico');
    await expect(page.getByRole('article', { name: /Aluno: Aluno Cancela/ }).getByText('Cancelada')).toBeVisible();
    await capturar(page, testInfo, 'aula cancelada no histórico do professor');
  });
});
