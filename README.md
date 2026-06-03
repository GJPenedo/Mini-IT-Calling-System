# Mini Sistema de Chamados de TI - SQLite + Git

## 1) O que este projeto ensina
Este projeto mostra como evoluir um sistema front-end simples para um sistema com:
- **interface web** (HTML + CSS + JavaScript)
- **servidor Node.js com Express**
- **banco de dados SQLite**
- **versionamento com Git**

---

## 2) Estrutura do projeto
```text
projeto_chamados_sqlite_git/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── servidor.js
├── schema.sql
├── package.json
├── .gitignore
└── README.md
```

---

## 3) Como tudo funciona
### Front-end
Os arquivos da pasta **public/** rodam no navegador:
- `index.html` monta a página
- `styles.css` cuida do visual
- `app.js` lê o formulário, valida os dados e conversa com o servidor

### Back-end
O arquivo `servidor.js` roda no Node.js:
- inicia um servidor com Express
- conecta no banco SQLite
- cria a tabela `chamados`
- recebe requisições do navegador
- grava, lista ou apaga os dados no banco

### Banco de dados
O SQLite cria um arquivo chamado `banco_chamados.db`.
Esse arquivo guarda os chamados mesmo depois de fechar o navegador.

---

## 4) Como instalar e rodar
### Passo 1 - instalar o Node.js
Instale o Node.js no computador.
Depois abra o terminal na pasta do projeto.

### Passo 2 - instalar as dependências
```bash
npm install
```

### Passo 3 - iniciar o servidor
```bash
npm start
```

### Passo 4 - abrir no navegador
Abra este endereço:
```text
http://localhost:3000
```

---

## 5) Fluxo do cadastro
1. O usuário preenche o formulário.
2. O `app.js` valida os dados.
3. O `app.js` envia os dados com `fetch()` para `POST /api/chamados`.
4. O `servidor.js` valida novamente.
5. O servidor salva no SQLite.
6. O front-end chama `GET /api/chamados`.
7. A tabela é atualizada com o conteúdo do banco.

---

## 6) Fluxo do botão de exemplos
1. O usuário clica em **Inserir 5 exemplos**.
2. O navegador chama `POST /api/chamados/exemplos`.
3. O servidor gera e salva 5 registros aleatórios.
4. O front-end recarrega a lista com `GET /api/chamados`.

---

## 7) Como o Git entra no projeto
O Git **não substitui o SQLite**.
Eles têm papéis diferentes:
- **SQLite** guarda os dados do sistema
- **Git** guarda o histórico do código

### Fluxo inicial sugerido com Git
```bash
git init
git status
git add .
git commit -m "versao inicial com sqlite e express"
```

### Exemplo de commits futuros
```bash
git add .
git commit -m "adiciona filtro por setor"

git add .
git commit -m "melhora layout da tabela"

git add .
git commit -m "adiciona validacao de email e telefone"
```

---

## 8) O que colocar no Git e o que não colocar
### Pode ir para o Git
- código-fonte
- HTML
- CSS
- JS
- `package.json`
- `README.md`
- `schema.sql`

### Melhor não versionar
- `node_modules/`
- arquivo do banco local `banco_chamados.db`

Por isso existe o arquivo `.gitignore`.

---

## 9) Como fazer funcionar corretamente
1. Coloque todos os arquivos nas pastas corretas.
2. Rode `npm install`.
3. Rode `npm start`.
4. Abra `http://localhost:3000`.
5. Verifique o terminal do Node para ver mensagens do servidor.
6. Verifique o console do navegador (F12) para ver logs do front-end.
7. Se nada aparecer, confira:
   - se o servidor está rodando
   - se a porta 3000 está livre
   - se o navegador abriu no endereço certo
   - se os arquivos estão com os nomes corretos

---

## 10) Próximas evoluções possíveis
- login de usuários
- status do chamado
- histórico de atualizações
- comentários
- migração futura para PostgreSQL
- uso de branches no Git para novas features
