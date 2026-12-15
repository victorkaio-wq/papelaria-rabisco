// api.js: tudo que "conversa com o servidor" fica neste arquivo.
// O resto do front-end só chama estas funções e não sabe nada de fetch.
//
// Toda função devolve { ok, status, dados }:
//   ok     true quando o status é 2xx
//   status o código HTTP (200, 201, 204, 400, 401, 404, 409...)
//   dados  o corpo da resposta (lista, produto, { mensagem } ou { erro })

// Endereço da API. Se mudar a porta no server.js, muda aqui também.
const API_URL = `http://${window.location.hostname}:3000`;

// Função base: monta a requisição, manda e devolve o resultado no formato acima.
async function pedir(caminho, metodo = 'GET', corpo) {
    const opcoes = { method: metodo, headers: {} };

    // Só POST e PUT levam corpo. O Content-Type avisa o servidor que é JSON.
    if (corpo !== undefined) {
        opcoes.headers['Content-Type'] = 'application/json';
        opcoes.body = JSON.stringify(corpo);
    }

    let resposta;
    try {
        resposta = await fetch(API_URL + caminho, opcoes);
    } catch (erro) {
        // fetch só falha assim quando nem chegou no servidor (desligado, porta errada...)
        return {
            ok: false,
            status: 0,
            dados: { erro: 'Não consegui falar com o servidor. Confira se ele está ligado (npm start na pasta backend).' }
        };
    }

    // O DELETE responde 204, que não tem corpo. Chamar .json() nele dá erro.
    let dados = null;
    if (resposta.status !== 204) {
        try {
            dados = await resposta.json();
        } catch (erro) {
            dados = { erro: `O servidor respondeu com o status ${resposta.status}` };
        }
    }

    return { ok: resposta.ok, status: resposta.status, dados };
}

// ---------- Produtos ----------
function listarProdutos() {
    return pedir('/produtos');
}

function buscarProduto(id) {
    return pedir(`/produtos/${encodeURIComponent(id)}`);
}

function cadastrarProduto(dados) {
    return pedir('/produtos', 'POST', dados);
}

function atualizarProduto(id, dados) {
    return pedir(`/produtos/${encodeURIComponent(id)}`, 'PUT', dados);
}

function excluirProduto(id) {
    return pedir(`/produtos/${encodeURIComponent(id)}`, 'DELETE');
}

// ---------- Usuários ----------
function cadastrarUsuario(dados) {
    return pedir('/usuarios', 'POST', dados);
}

function fazerLogin(dados) {
    return pedir('/login', 'POST', dados);
}
