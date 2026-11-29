-- RF13: aviso ao aluno e ao professor quando a aula passa automaticamente para REALIZADA (RF17).
ALTER TYPE "TipoNotificacao" ADD VALUE IF NOT EXISTS 'REALIZACAO';
