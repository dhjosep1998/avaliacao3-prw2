# Avaliação 3 — Programação para Web II

## Instalação

Clone o repositório:

```bash
git clone https://github.com/dhjosep1998/avaliacao3-prw2.git
```

Entre na pasta:

```bash
cd avaliacao3-prw2
```

Instale as dependências:

```bash
npm install
```

## Configuração

Configure o arquivo `.env` com as seguintes variáveis:

```env
JWT_SECRET=avaliacao3_prw2_segredo
PORT=3000
```

## Execução

Inicie o servidor:

```bash
node server.js
```

O servidor estará disponível em:

`http://localhost:3000`

## Endpoints

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | /register | Cadastrar usuário |
| POST | /login | Realizar login e obter JWT |

### Alunos (requer autenticação JWT)

| Método | Rota | Descrição |
|---|---|---|
| GET | /alunos | Listar alunos |
| GET | /alunos/:id | Buscar aluno por ID |
| GET | /alunos/medias | Consultar médias |
| GET | /alunos/aprovados | Consultar situação dos alunos |
| POST | /alunos | Cadastrar aluno |
| PUT | /alunos/:id | Alterar aluno |
| DELETE | /alunos/:id | Excluir aluno |

## Observações

Os dados de usuários e alunos são armazenados em arrays em memória, conforme permitido no enunciado da avaliação. Os dados são reiniciados quando o servidor é encerrado.