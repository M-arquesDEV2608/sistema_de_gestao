# Sistema Clínica Veterinária - SAEP

## Estrutura do Projeto
- `index.js`: Servidor principal Express, rotas de API, autenticação com expiração e criptografia de CPF.
- `seed.js`: Script que lê o `saep_db.sql`, cria o banco `saep.db` e popula com os registros iniciais.
- `saep_db.sql`: Script SQL de criação das tabelas e dados iniciais.
- `public/`: Arquivos de interface front-end (HTML, CSS e JS).

## Como Executar
1. Instale as dependências (se necessário): `npm install`
2. Crie e popule o banco de dados: `node seed.js`
3. Inicie o servidor: `node index.js`
4. Acesse no navegador: `http://localhost:3000`
