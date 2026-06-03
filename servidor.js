// =============================================================
// servidor.js
// =============================================================
// ESTE ARQUIVO É O BACK-END DO PROJETO.
//
// O que ele faz?
// 1) Cria um servidor web com Express.
// 2) Conecta em um banco SQLite (arquivo .db).
// 3) Cria a tabela chamados, se ela ainda não existir.
// 4) Expõe rotas da API para o front-end:
//    - GET    /api/chamados           -> lista os chamados
//    - POST   /api/chamados           -> cadastra um chamado
//    - DELETE /api/chamados           -> apaga todos os chamados
//    - POST   /api/chamados/exemplos  -> insere 5 chamados aleatórios
// 5) Entrega os arquivos da pasta public/ para o navegador.
//
// IMPORTANTE PARA OS ALUNOS:
// - O front-end (HTML/CSS/JS) roda no navegador.
// - O back-end roda no Node.js.
// - O SQLite salva os dados no arquivo banco_chamados.db.
// =============================================================

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORTA = 3000;

// -------------------------------------------------------------
// (1) MIDDLEWARES
// -------------------------------------------------------------
// express.json() permite que o servidor leia JSON enviado pelo navegador.
app.use(express.json());

// express.static() entrega arquivos da pasta public, como index.html, CSS e JS.
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------------------------------------
// (2) CONEXÃO COM O SQLITE
// -------------------------------------------------------------
// O banco será um arquivo físico salvo na pasta do projeto.
const caminhoBanco = path.join(__dirname, 'banco_chamados.db');
const db = new sqlite3.Database(caminhoBanco, (erro) => {
  if (erro) {
    console.error('Erro ao conectar no SQLite:', erro.message);
    return;
  }

  console.log('SQLite conectado com sucesso.');
  console.log('Arquivo do banco:', caminhoBanco);
});

// -------------------------------------------------------------
// (3) CRIAÇÃO DA TABELA
// -------------------------------------------------------------
// CREATE TABLE IF NOT EXISTS evita erro caso a tabela já exista.
db.serialize(() => {
  db.run(`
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
    )
  `, (erro) => {
    if (erro) {
      console.error('Erro ao criar tabela chamados:', erro.message);
      return;
    }

    console.log('Tabela chamados pronta para uso.');
  });
});

// -------------------------------------------------------------
// (4) FUNÇÕES AUXILIARES DO SERVIDOR
// -------------------------------------------------------------
function dataHoraAtual() {
  return new Date().toLocaleString('pt-BR');
}

function emailValido(email) {
  return email.includes('@') && email.includes('.');
}

function somenteNumeros(texto) {
  return texto.replace(/\D/g, '');
}

// Esta função valida os dados antes de gravar no banco.
function validarChamado(dados) {
  if (!dados.solicitante) return 'Informe o solicitante.';
  if (!dados.setor) return 'Informe o setor.';
  if (!dados.prioridade) return 'Selecione a prioridade.';
  if (!dados.categoria) return 'Selecione a categoria.';
  if (!dados.email) return 'Informe o e-mail.';
  if (!emailValido(dados.email)) return 'Informe um e-mail válido.';
  if (!dados.telefone) return 'Informe o telefone.';

  const tel = somenteNumeros(dados.telefone);
  if (tel.length !== 11) return 'O telefone deve ter 11 dígitos (DDD + número).';

  if (!dados.descricao) return 'Descreva o problema.';
  return '';
}

// -------------------------------------------------------------
// (5) ROTA: LISTAR CHAMADOS
// -------------------------------------------------------------
// O front-end chama esta rota para carregar a tabela.
app.get('/api/chamados', (req, res) => {
  const sql = `
    SELECT
      id,
      solicitante,
      setor,
      prioridade,
      categoria,
      email,
      telefone,
      descricao,
      data_hora AS dataHora
    FROM chamados
    ORDER BY id DESC
  `;

  db.all(sql, [], (erro, linhas) => {
    if (erro) {
      console.error('Erro ao listar chamados:', erro.message);
      return res.status(500).json({ erro: 'Erro ao buscar chamados.' });
    }

    console.log('Chamados carregados do banco:', linhas.length);
    res.json(linhas);
  });
});

// -------------------------------------------------------------
// (6) ROTA: CADASTRAR CHAMADO
// -------------------------------------------------------------
app.post('/api/chamados', (req, res) => {
  const dados = req.body;
  const erroValidacao = validarChamado(dados);

  if (erroValidacao !== '') {
    return res.status(400).json({ erro: erroValidacao });
  }

  const sql = `
    INSERT INTO chamados (
      solicitante,
      setor,
      prioridade,
      categoria,
      email,
      telefone,
      descricao,
      data_hora
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const valores = [
    dados.solicitante,
    dados.setor,
    dados.prioridade,
    dados.categoria,
    dados.email,
    dados.telefone,
    dados.descricao,
    dataHoraAtual()
  ];

  db.run(sql, valores, function (erro) {
    if (erro) {
      console.error('Erro ao inserir chamado:', erro.message);
      return res.status(500).json({ erro: 'Erro ao salvar chamado.' });
    }

    console.log('Novo chamado salvo no banco. ID:', this.lastID);
    res.status(201).json({ mensagem: 'Chamado salvo com sucesso.', id: this.lastID });
  });
});

// -------------------------------------------------------------
// (7) ROTA: APAGAR TODOS OS CHAMADOS
// -------------------------------------------------------------
app.delete('/api/chamados', (req, res) => {
  db.serialize(() => {
    db.run('DELETE FROM chamados', (erro) => {
      if (erro) {
        console.error('Erro ao apagar chamados:', erro.message);
        return res.status(500).json({ erro: 'Erro ao apagar chamados.' });
      }
    });

    // Esta linha zera o contador do AUTOINCREMENT.
    db.run("DELETE FROM sqlite_sequence WHERE name = 'chamados'", (erro) => {
      if (erro) {
        console.error('Erro ao resetar sequência:', erro.message);
        return res.status(500).json({ erro: 'Erro ao resetar sequência.' });
      }

      console.log('Todos os chamados foram removidos do banco.');
      res.json({ mensagem: 'Todos os chamados foram apagados.' });
    });
  });
});

// -------------------------------------------------------------
// (8) ROTA OPCIONAL: INSERIR 5 EXEMPLOS
// -------------------------------------------------------------
// Esta rota ajuda o professor a popular a tabela rapidamente.
app.post('/api/chamados/exemplos', (req, res) => {
  const nomes = ['Ana Souza', 'Carlos Lima', 'Marina Costa', 'João Pedro', 'Fernanda Alves'];
  const setores = ['Financeiro', 'RH', 'Compras', 'TI', 'Vendas'];
  const prioridades = ['Baixa', 'Média', 'Alta'];
  const categorias = ['Hardware', 'Software', 'Rede', 'Acesso', 'Impressora'];
  const descricoes = [
    'Impressora não está funcionando.',
    'Sistema não abre no computador.',
    'Internet caiu no setor.',
    'Não consigo acessar meu e-mail.',
    'Computador está muito lento.'
  ];
  const emails = [
    'ana@empresa.com',
    'carlos@empresa.com',
    'marina@empresa.com',
    'joao@empresa.com',
    'fernanda@empresa.com'
  ];
  const telefones = [
    '(16) 99711-2233',
    '(16) 99822-3344',
    '(16) 99933-4455',
    '(16) 99644-5566',
    '(16) 99555-6677'
  ];

  function sortear(lista) {
    const indice = Math.floor(Math.random() * lista.length);
    return lista[indice];
  }

  const sql = `
    INSERT INTO chamados (
      solicitante,
      setor,
      prioridade,
      categoria,
      email,
      telefone,
      descricao,
      data_hora
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const stmt = db.prepare(sql);

  for (let i = 0; i < 5; i++) {
    stmt.run([
      sortear(nomes),
      sortear(setores),
      sortear(prioridades),
      sortear(categorias),
      sortear(emails),
      sortear(telefones),
      sortear(descricoes),
      dataHoraAtual()
    ]);
  }

  stmt.finalize((erro) => {
    if (erro) {
      console.error('Erro ao inserir exemplos:', erro.message);
      return res.status(500).json({ erro: 'Erro ao inserir exemplos.' });
    }

    console.log('5 chamados aleatórios foram inseridos no banco.');
    res.json({ mensagem: '5 chamados de exemplo foram inseridos.' });
  });
});

// -------------------------------------------------------------
// (9) INICIAR SERVIDOR
// -------------------------------------------------------------
app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
