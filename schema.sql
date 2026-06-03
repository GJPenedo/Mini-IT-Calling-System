-- =============================================================
-- schema.sql
-- =============================================================
-- Este arquivo mostra a estrutura da tabela principal do sistema.
-- Ele NÃO é obrigatório para rodar o projeto, porque o servidor.js
-- já cria a tabela automaticamente.
--
-- Mesmo assim, ele é útil para estudo e documentação.
-- =============================================================

CREATE TABLE IF NOT EXISTS chamados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  solicitante TEXT NOT NULL,
  setor TEXT NOT NULL,
  prioridade TEXT NOT NULL,
  categoria TEXT NOT NULL,
  email TEXT NOT NULL,
  telefone TEXT NOT NULL,
  descricao TEXT NOT NULL,
  data_hora TEXT NOT NULL
);
