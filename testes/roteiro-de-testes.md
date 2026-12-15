# Roteiro de testes da API

Este roteiro tem todos os casos para testar a API da Papelaria Rabisco no Thunder Client
ou no Postman, cada um com o status e a mensagem que devem voltar. Os prints pedidos na
atividade saem daqui (lista em `prints/LEIA-ME.md`).

O endereço base é `http://localhost:3000` e o servidor precisa estar ligado:

```powershell
cd backend
npm start
```

## Antes de começar

Os testes mudam os arquivos JSON, então vale deixar um jeito de voltar atrás. A forma mais
simples é fazer o primeiro commit do projeto no git antes de testar. Depois dos testes,
`git restore backend/data` devolve os JSON ao que estavam.

O estado esperado no começo é este:

- `produtos.json` com os 5 produtos originais (ids de 1 a 5).
- `usuarios.json` com a lista vazia, só `[]`. Isso é para o teste de cadastro de usuário
  dar 201 usando os dados do integrante. Se o Kaio já estiver no arquivo, o mesmo pedido
  devolve 409 (que também é um teste pedido, o do e-mail duplicado). Para refazer o 201,
  coloque `[]` no arquivo de novo e salve.

Depois de cadastrar o Kaio pela API, o `usuarios.json` fica com ele e a senha em hash.
Esse pode ser o arquivo que vai para o GitHub, já que o enunciado pede os integrantes lá.

## Como montar uma requisição

No Thunder Client (extensão do VS Code): New Request, escolher o método, colar a URL,
abrir a aba Body, escolher JSON, colar o corpo e clicar em Send. O status e a resposta
aparecem do lado direito.

No Postman: New, HTTP Request, escolher o método, colar a URL, aba Body, marcar raw,
trocar o tipo para JSON, colar o corpo e clicar em Send.

Os números precisam ir sem aspas. `"preco": 4.5` está certo, `"preco": "4.5"` dá 400.

### Importar tudo de uma vez

O arquivo `testes/papelaria.postman_collection.json` tem 22 requisições prontas, com o
status esperado conferido em cada uma. No Postman, use Import e escolha o arquivo. Rodei
essa coleção com a ferramenta de linha de comando do Postman (newman) e as 44 conferências
passaram, mas não consegui testar a importação no Thunder Client. Se lá a variável
`{{baseUrl}}` não vier junto, crie uma variável de ambiente com esse nome e o valor
`http://localhost:3000`, ou troque `{{baseUrl}}` pelo endereço direto.

## Corpos usados nos testes

Produto válido, chamado de V nas tabelas:

```json
{
  "nome": "Régua 30 cm",
  "preco": 4.5,
  "categoria": "Acessórios",
  "quantidadeEstoque": 12
}
```

Os casos de erro usam o V com um campo trocado, e a tabela diz qual.

## Produtos

Rode na ordem. O teste P5 cria o produto 6 e os testes P11 a P15 usam ele.

| # | Caso | Requisição | Corpo | Esperado |
|---|---|---|---|---|
| P1 | Listar produtos | `GET /produtos` | sem corpo | 200 e uma lista com os produtos |
| P2 | Buscar produto existente | `GET /produtos/1` | sem corpo | 200 e o Caderno universitário |
| P3 | Buscar produto inexistente | `GET /produtos/999` | sem corpo | 404, `Produto não encontrado` |
| P4 | Buscar com id inválido | `GET /produtos/abc` | sem corpo | 400, `ID inválido: use um número inteiro maior que zero` |
| P5 | Cadastrar produto válido | `POST /produtos` | V | 201, `Produto cadastrado!` e o produto com `id` 6 |
| P6 | Nome vazio | `POST /produtos` | V com `"nome": ""` | 400, `O nome é obrigatório` |
| P7 | Preço negativo | `POST /produtos` | V com `"preco": -5` | 400, `O preço deve ser maior que zero` |
| P8 | Preço zero | `POST /produtos` | V com `"preco": 0` | 400, `O preço deve ser maior que zero` |
| P9 | Sem categoria | `POST /produtos` | V sem o campo `categoria` | 400, `A categoria é obrigatória` |
| P10 | Estoque negativo | `POST /produtos` | V com `"quantidadeEstoque": -1` | 400, `A quantidade em estoque não pode ser negativa` (validarEstoque) |
| P10b | Estoque decimal | `POST /produtos` | V com `"quantidadeEstoque": 1.5` | 400, `A quantidade em estoque é obrigatória e deve ser um número inteiro` |
| P11 | Atualizar produto | `PUT /produtos/6` | V com `"nome": "Régua 30 cm transparente"` | 200, `Produto atualizado!` |
| P12 | Atualizar produto inexistente | `PUT /produtos/999` | V | 404, `Produto não encontrado` |
| P13 | Atualizar com estoque negativo | `PUT /produtos/6` | V com `"quantidadeEstoque": -3` | 400 |
| P14 | Excluir produto | `DELETE /produtos/6` | sem corpo | 204, sem corpo na resposta |
| P15 | Excluir de novo | `DELETE /produtos/6` | sem corpo | 404, `Produto não encontrado` |

Depois de P5, P11 e P14, abra `backend/data/produtos.json` e confira que o arquivo mudou:
ganhou o item 6, depois o item 6 com os dados novos, depois voltou a ter 5 itens.
Depois de qualquer 400 ou 404, o arquivo não pode ter mudado.

## Usuários e login

Os dados do integrante são o nome completo do Kaio, o e-mail e a senha que você escolher. Abaixo uso `kaio@papelaria.com` e `SenhaExemplo123!`, que são os da conta de teste
que já vem no projeto. Pode trocar, só mantenha os mesmos nos pedidos seguintes. Chame
esse corpo de K:

```json
{
  "nome": "Kaio Victor do Nascimento Costa",
  "email": "kaio@papelaria.com",
  "senha": "SenhaExemplo123!"
}
```

| # | Caso | Requisição | Corpo | Esperado |
|---|---|---|---|---|
| U1 | Cadastrar usuário | `POST /usuarios` | K | 201, `Usuário cadastrado!`, e a resposta não traz a senha |
| U2 | E-mail duplicado | `POST /usuarios` | K de novo | 409, `E-mail já cadastrado` |
| U3 | Sem senha | `POST /usuarios` | K sem o campo `senha` | 400, `Nome, e-mail e senha são obrigatórios` |
| U4 | E-mail sem @ | `POST /usuarios` | K com `"email": "kaio.papelaria.com"` | 400, `E-mail inválido: precisa ter o @` |
| L1 | Login correto | `POST /login` | `{ "email": "kaio@papelaria.com", "senha": "SenhaExemplo123!" }` | 200, `Login realizado!` e o usuário sem a senha |
| L2 | Senha errada | `POST /login` | o mesmo e-mail com `"senha": "errada"` | 401, `E-mail ou senha incorretos` |
| L3 | E-mail que não existe | `POST /login` | `{ "email": "ninguem@x.com", "senha": "SenhaExemplo123!" }` | 401, a mesma mensagem do L2 |
| L4 | Sem senha | `POST /login` | `{ "email": "kaio@papelaria.com" }` | 400, `E-mail e senha são obrigatórios` |

Depois do U1, abra `backend/data/usuarios.json`: o usuário está lá e a senha é um texto
começando com `$2`, que é o hash, e não `SenhaExemplo123!`.

## Arquivo de dados ausente (500)

Com o servidor ligado, renomeie `backend/data/produtos.json` para `produtos.off` e faça
`GET /produtos`. Deve voltar 500 com `Arquivo de dados indisponível no servidor`. Devolva o
nome original do arquivo e repita: volta a dar 200. O mesmo vale para o `usuarios.json`
nas rotas `POST /usuarios` e `POST /login`.

## JSON quebrado no corpo

Mande `POST /produtos` com o corpo `{"nome": "x",` (faltando fechar). Deve voltar 400 com
`JSON inválido no corpo da requisição`.

## Log no terminal

Olhe o terminal onde o `npm start` está rodando. Cada requisição feita acima aparece
como uma linha neste formato:

```text
[Papelaria Rabisco | Kaio Victor do Nascimento Costa, Thaissa Ketlyn Costa Linhares, Nicolas de Souza Gomes Araújo e Thomás Henrique Cabral da Silveira] 14/12/2026, 18:30:22 GET /produtos
```

Esse é o print do terminal pedido no item 9.

## Testando pela interface

Com o servidor e o Live Server ligados, e depois de entrar com a conta de teste:

1. Cadastre um produto na página Gerenciar. A linha aparece na tabela e o `produtos.json` ganha o item.
2. Clique em Editar nessa linha, mude o estoque para 0 e salve. A página Estoque passa a mostrar 1 esgotado.
3. Clique em Excluir e confirme. A linha some e o item sai do `produtos.json`.
4. Tente salvar um produto só com espaços no nome. A tela avisa e nada é gravado.
5. Pare o servidor com Ctrl+C e recarregue o catálogo. A tela avisa que não conseguiu falar com o servidor.
6. Em Criar conta, cadastre um e-mail que já existe. A tela mostra `E-mail já cadastrado`.
