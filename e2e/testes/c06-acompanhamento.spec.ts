import { expect, test } from '@playwright/test';
import {
  aceitarAula,
  aulaConfirmada,
  cancelarAula,
  capturar,
  criarConta,
  criarProfessor,
  entrarComo,
  horarioLivreComFolga,
  recusarAula,
  solicitarAula,
} from '../apoio/api';
import { moverAula } from '../apoio/banco';

// C06 — Acompanhamento das aulas: status, histórico e lembretes (RF17, RF18, RF19)

const HORA = 60 * 60 * 1000;

test.describe('C06 — Acompanhamento', () => {
  test('CT10 — o aluno acompanha status e histórico, com filtro por status', async ({ page }, testInfo) => {
    const professor = await criarProfessor('Professora Histórico');
    const aluno = await criarConta('ALUNO', 'Aluno Histórico');

    // Uma aula em cada situação: confirmada, recusada, cancelada e realizada.
    await aulaConfirmada(aluno, professor);
    const livre = await horarioLivreComFolga(professor.professorId);
    await recusarAula(professor, await solicitarAula(aluno, professor, livre));
    const cancelada = await solicitarAula(aluno, professor, livre);
    await aceitarAula(professor, cancelada);
    await cancelarAula(aluno, cancelada, 'Mudança de planos');
    const realizada = await solicitarAula(aluno, professor, livre);
    await aceitarAula(professor, realizada);
    // A aula "acontece": leva para três horas atrás. Ao consultar, o sistema a registra como realizada.
    await moverAula(realizada, new Date(Date.now() - 3 * HORA));

    await entrarComo(page, aluno);
    await page.goto('/minhas-aulas?aba=historico');
    const cartoes = page.getByRole('article', { name: /com Professora Histórico/ });
    await expect(cartoes).toHaveCount(4);
    for (const rotulo of ['Confirmada', 'Recusada', 'Cancelada', 'Realizada']) {
      await expect(cartoes.getByText(rotulo, { exact: true })).toHaveCount(1);
    }
    await capturar(page, testInfo, 'histórico com todos os status');

    await page.getByLabel('Status').selectOption('REALIZADA');
    await expect(cartoes).toHaveCount(1);
    await expect(cartoes.getByText('Realizada', { exact: true })).toBeVisible();
    await cartoes.getByRole('button', { name: 'Ver detalhes' }).click();
    const historico = cartoes.getByRole('region', { name: 'Histórico da aula' });
    await expect(historico.getByRole('listitem')).toHaveText([/^Solicitada em/, /^Confirmada em/, /^Realizada em/]);
    await capturar(page, testInfo, 'linha do tempo da aula realizada');
  });

  test('RF19 — lembrete da aula das próximas 24 h para o aluno e para o professor', async ({ page }, testInfo) => {
    const professor = await criarProfessor('Professor Lembrete');
    const aluno = await criarConta('ALUNO', 'Aluna Lembrete');
    const { aulaId } = await aulaConfirmada(aluno, professor);
    await moverAula(aulaId, new Date(Date.now() + 5 * HORA));

    await entrarComo(page, aluno);
    await page.goto('/minhas-aulas');
    const lembretes = page.getByRole('region', { name: 'Lembretes das próximas 24 h' });
    await expect(lembretes).toBeVisible();
    await expect(lembretes.getByRole('listitem')).toHaveCount(1);
    await expect(lembretes).toContainText(
      new RegExp(`Lembrete: aula de ${professor.materia.nome} com Professor Lembrete em`),
    );
    await capturar(page, testInfo, 'lembrete em destaque para o aluno');
    await lembretes.getByRole('button', { name: 'Marcar como lido' }).click();
    await expect(lembretes).toBeHidden();

    await entrarComo(page, professor);
    await page.goto('/notificacoes');
    await expect(page.getByText(/Lembrete: aula de .+ com Aluna Lembrete em/)).toBeVisible();
    await capturar(page, testInfo, 'lembrete nas notificações do professor');
  });
});
