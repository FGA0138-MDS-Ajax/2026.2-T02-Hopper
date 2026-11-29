import { Client } from 'pg';
import { URL_BANCO_DE_TESTE, urlParaClientePg } from '../../backend/tests/helpers/banco-de-teste';

/**
 * Acesso direto ao banco de teste, só para o que a interface não permite fazer, como levar uma
 * aula para o passado e ver o sistema registrá-la como realizada (RF17).
 */
export async function moverAula(aulaId: string, inicio: Date, minutos = 60): Promise<void> {
  const cliente = new Client({ connectionString: urlParaClientePg(URL_BANCO_DE_TESTE) });
  await cliente.connect();
  try {
    const fim = new Date(inicio.getTime() + minutos * 60_000);
    await cliente.query('UPDATE "Aula" SET inicio = $2, fim = $3 WHERE id = $1', [aulaId, inicio, fim]);
  } finally {
    await cliente.end();
  }
}
