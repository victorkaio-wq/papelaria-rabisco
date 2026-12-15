# Prints dos testes

Esta pasta guarda as capturas de tela do Thunder Client (ou Postman) e do terminal,
como pede o item 9 da atividade. As imagens são tiradas por quem testou, na própria máquina.
O roteiro com todos os casos está em `testes/roteiro-de-testes.md`.

Em cada print precisa aparecer o método, a URL, o corpo enviado (quando houver) e o
status da resposta com o corpo que voltou.

## Lista do que tirar

| Arquivo sugerido | O que mostrar |
|---|---|
| `01-listar-produtos-200.png` | GET /produtos com status 200 |
| `02-buscar-produto-200.png` | GET /produtos/1 com status 200 |
| `03-cadastrar-produto-201.png` | POST /produtos com um produto válido, status 201 |
| `04-atualizar-produto-200.png` | PUT /produtos/6 com status 200 |
| `05-excluir-produto-204.png` | DELETE /produtos/6 com status 204 |
| `06-cadastrar-usuario-201.png` | POST /usuarios com os dados do integrante, status 201 |
| `07-login-200.png` | POST /login com os dados do integrante, status 200 |
| `08-preco-negativo-400.png` | POST /produtos com preço negativo, status 400 |
| `09-estoque-negativo-400.png` | POST /produtos com estoque negativo, status 400 (middleware validarEstoque, o do tema) |
| `10-id-invalido-400.png` | GET /produtos/abc, status 400 (validarId) |
| `11-cadastro-incompleto-400.png` | POST /usuarios sem a senha, status 400 (validarUsuario) |
| `12-login-invalido-401.png` | POST /login com a senha errada, status 401 |
| `13-email-duplicado-409.png` | POST /usuarios repetindo o e-mail, status 409 |
| `14-terminal-log.png` | o terminal do `npm start` com as linhas de log mostrando o nome do projeto e do integrante |

Para os prints 06 e 07 usarem os dados do integrante, siga a seção "Antes de começar" do roteiro.
