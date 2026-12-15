# Papelaria Rabisco

Sistema de gerenciamento de uma papelaria, feito como atividade final da disciplina de
Desenvolvimento Web. Tem uma API REST em Node.js e Express que guarda tudo em arquivos JSON,
e um site em HTML, CSS e JavaScript que usa essa API.

## Integrantes
- Kaio Victor do Nascimento Costa
- Thaissa Ketlyn Costa Linhares
- Nicolas de Souza Gomes Araújo
- Thomás Henrique Cabral da Silveira

## Tema

Papelaria. A rota principal é `/produtos` e os dois campos próprios do tema, além de `id`,
`nome` e `preco`, são `categoria` e `quantidadeEstoque`.

## Descrição e objetivo

A Rabisco é uma papelaria fictícia. O sistema mostra o catálogo, permite cadastrar, editar e
excluir produtos, mostra quantas unidades há de cada um e destaca o que está com estoque baixo
(5 unidades ou menos). Também tem cadastro de usuário e login.

O objetivo do trabalho é praticar o que foi visto nas aulas: criar rotas REST, validar os dados
com middlewares, devolver o código HTTP certo em cada situação, guardar os dados em JSON e ligar
um front-end à API com `fetch()`.

## Tecnologias

- Node.js 18.11 ou mais novo
- Express 5 e cors
- bcryptjs, para guardar as senhas em hash
- HTML, CSS e JavaScript puro, sem framework
- Arquivos JSON no lugar de banco de dados
- Fontes Young Serif e Figtree, do Google Fonts (precisam de internet; sem ela o site usa as fontes do sistema)

## Estrutura de pastas

```text
papelaria/
├── backend/
│   ├── data/
│   │   ├── produtos.json
│   │   └── usuarios.json
│   ├── middlewares/
│   │   ├── arquivo.js          verificarArquivo
│   │   ├── log.js              log global
│   │   ├── usuarios.js         validarUsuario e validarLogin
│   │   └── validacoes.js       validarId, validarProduto e validarEstoque
│   ├── routes/
│   │   ├── produtos.js
│   │   └── usuarios.js         /usuarios e /login
│   ├── dados.js                caminhos dos JSON, lerJson e salvarJson
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── index.html
│   ├── produtos.html
│   ├── gerenciar.html
│   ├── estoque.html
│   ├── login.html
│   ├── cadastro.html
│   ├── css/style.css
│   ├── js/
│   │   ├── script.js           menu, aviso, sessão e funções de apoio
│   │   ├── api.js              todas as chamadas fetch()
│   │   ├── produtos.js         início, catálogo, gerenciar e estoque
│   │   └── usuarios.js         login e cadastro
│   └── assets/favicon.svg
├── testes/
│   ├── roteiro-de-testes.md
│   └── papelaria.postman_collection.json
├── prints/
└── README.md
```

## Como rodar

### Back-end

No PowerShell, a partir da pasta do projeto:

```powershell
cd backend
npm install
npm start
```

O terminal mostra `Servidor da Papelaria Rabisco rodando em http://localhost:3000`. Para o servidor
reiniciar sozinho quando o código muda, use `npm run dev` no lugar de `npm start`.

### Front-end

Abra a pasta `frontend` no VS Code e clique em Go Live (extensão Live Server). O site abre em
`http://127.0.0.1:5500`. Deixe o back-end ligado, senão as páginas avisam que não conseguiram
falar com o servidor.

Evite abrir o `index.html` com duplo clique. Em alguns navegadores o login se perde ao trocar de página.

### Conta de teste

O arquivo `usuarios.json` é criado automaticamente pelo back-end na primeira inicialização e começa vazio. Para utilizar o sistema, cadastre um usuário pela tela de cadastro ou pela rota `POST /usuarios`.
## Rotas

Todas as rotas passam antes pelos middlewares globais: log (com o nome do projeto e do integrante),
`cors()` e `express.json()`.

| Método | Rota | Middlewares da rota | Respostas |
|---|---|---|---|
| GET | `/produtos` | verificarArquivo | 200, 500 |
| GET | `/produtos/:id` | verificarArquivo, validarId | 200, 400, 404, 500 |
| POST | `/produtos` | verificarArquivo, validarProduto, validarEstoque | 201, 400, 500 |
| PUT | `/produtos/:id` | verificarArquivo, validarId, validarProduto, validarEstoque | 200, 400, 404, 500 |
| DELETE | `/produtos/:id` | verificarArquivo, validarId | 204, 400, 404, 500 |
| POST | `/usuarios` | verificarArquivo, validarUsuario | 201, 400, 409, 500 |
| POST | `/login` | verificarArquivo, validarLogin | 200, 400, 401, 500 |

## O que cada middleware faz

| Middleware | Função |
|---|---|
| log global | escreve no terminal o nome do projeto, o integrante, data e hora, método e rota |
| verificarArquivo | confere se o JSON existe e pode ser lido e gravado; se não, responde 500 |
| validarId | só aceita id inteiro maior que zero (`abc`, `-1`, `0` e `1.5` dão 400) |
| validarProduto | nome preenchido, preço numérico maior que zero e categoria preenchida |
| validarEstoque | regra de negócio da papelaria: a quantidade em estoque precisa ser um número inteiro e não pode ser negativa |
| validarUsuario | nome, e-mail e senha preenchidos, e-mail com `@` (400) e e-mail ainda não cadastrado (409) |
| validarLogin | e-mail e senha preenchidos (400) e credenciais certas (401 se não) |

Qualquer erro inesperado cai no tratador do `server.js` e vira 500. Uma rota que não existe
devolve 404 e um JSON quebrado no corpo devolve 400.

## Regras de negócio

- O id é numérico, gerado pelo servidor (maior id existente mais 1) e não muda na edição.
- O nome não pode ficar vazio nem ter só espaços.
- O preço precisa ser um número maior que zero.
- A categoria é obrigatória.
- A quantidade em estoque precisa ser um número inteiro maior ou igual a zero.
- Produto que não existe não pode ser atualizado nem excluído.
- Não pode haver dois usuários com o mesmo e-mail (maiúsculas e minúsculas contam como iguais).
- Preço e estoque precisam ir como número no JSON, sem aspas.

## Exemplos de requisições

Cadastrar produto, `POST /produtos`:

```json
{
  "nome": "Caderno universitário",
  "preco": 25.9,
  "categoria": "Cadernos",
  "quantidadeEstoque": 30
}
```

Resposta, status 201:

```json
{
  "mensagem": "Produto cadastrado!",
  "produto": {
    "id": 6,
    "nome": "Caderno universitário",
    "preco": 25.9,
    "categoria": "Cadernos",
    "quantidadeEstoque": 30
  }
}
```

Estoque negativo, status 400:

```json
{ "erro": "A quantidade em estoque não pode ser negativa" }
```

Cadastrar usuário, `POST /usuarios`:

```json
{
  "nome": "Maria Souza",
  "email": "maria@exemplo.com",
  "senha": "minhasenha"
}
```

Resposta, status 201 (a senha nunca volta):

```json
{
  "mensagem": "Usuário cadastrado!",
  "usuario": { "id": 2, "nome": "Maria Souza", "email": "maria@exemplo.com" }
}
```

Login, `POST /login`, com `email` e `senha`. Status 200 se estiver certo e 401 com
`{ "erro": "E-mail ou senha incorretos" }` se não estiver.

Um teste rápido pelo PowerShell, com o servidor ligado:

```powershell
Invoke-RestMethod http://localhost:3000/produtos

$corpo = '{"nome":"Régua 30 cm","preco":4.5,"categoria":"Acessórios","quantidadeEstoque":12}'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/produtos -ContentType 'application/json; charset=utf-8' -Body $corpo
```

## Como testar

O roteiro completo está em [`testes/roteiro-de-testes.md`](testes/roteiro-de-testes.md): todos os casos de
sucesso e de erro, com o status e a mensagem esperados, para fazer no Thunder Client ou no Postman.
Em `testes/papelaria.postman_collection.json` estão as mesmas requisições prontas para importar no Postman.

As capturas de tela dos testes ficam na pasta [`prints/`](prints/LEIA-ME.md).

## Pontos de atenção

- As senhas ficam no `usuarios.json` em hash (bcryptjs), nunca em texto. Por isso, para criar um usuário
  é preciso usar a rota `POST /usuarios` ou a tela de cadastro. Escrever um usuário à mão no arquivo,
  com a senha em texto puro, não funciona no login.
- O login não usa token. O site guarda o usuário no `sessionStorage` só para mostrar o nome e liberar a página
  Gerenciar. Isso controla a tela, não protege a API: as rotas de produtos respondem para qualquer
  requisição. Proteger de verdade exigiria autenticação no servidor, que a atividade não pede.
- Ao excluir o último produto, o próximo cadastro reaproveita o número dele.
- O servidor lê o JSON do disco a cada requisição, então editar o arquivo à mão funciona sem reiniciar.
