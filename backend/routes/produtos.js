// routes/produtos.js: as cinco rotas do recurso /produtos.
// O server.js monta este arquivo em /produtos, então aqui o caminho '/'
// quer dizer /produtos e '/:id' quer dizer /produtos/3, por exemplo.
//
// Todas seguem o roteiro das aulas: receber, validar, salvar, responder.
// Os middlewares ficam entre o caminho e a função final, na ordem em que rodam.

const express = require('express');
const { CAMINHO_PRODUTOS, lerJson, salvarJson } = require('../dados');
const { verificarArquivo } = require('../middlewares/arquivo');
const { validarId, validarProduto, validarEstoque } = require('../middlewares/validacoes');

const router = express.Router();
const arquivoExiste = verificarArquivo(CAMINHO_PRODUTOS);

// GET /produtos: lista todos
router.get('/', arquivoExiste, (req, res) => {
    const produtos = lerJson(CAMINHO_PRODUTOS);
    res.json(produtos);
});

// GET /produtos/:id: busca um produto
router.get('/:id', arquivoExiste, validarId, (req, res) => {
    const produtos = lerJson(CAMINHO_PRODUTOS);
    const produto = produtos.find((p) => p.id === req.idNumerico);

    if (!produto) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json(produto);
});

// POST /produtos: cadastra um produto novo (201)
router.post('/', arquivoExiste, validarProduto, validarEstoque, (req, res) => {
    const { nome, preco, categoria, quantidadeEstoque } = req.body;
    const produtos = lerJson(CAMINHO_PRODUTOS);

    // id automático: o maior id que existe + 1 (ou 1 se a lista estiver vazia)
    const novoId = produtos.length > 0 ? Math.max(...produtos.map((p) => p.id)) + 1 : 1;

    // Monto o objeto campo a campo. Assim, se alguém mandar um "id" ou qualquer
    // campo a mais no corpo, ele é ignorado.
    const novoProduto = {
        id: novoId,
        nome: nome.trim(),
        preco: preco,
        categoria: categoria.trim(),
        quantidadeEstoque: quantidadeEstoque
    };

    produtos.push(novoProduto);
    salvarJson(CAMINHO_PRODUTOS, produtos);

    res.status(201).json({ mensagem: 'Produto cadastrado!', produto: novoProduto });
});

// PUT /produtos/:id: troca os dados de um produto (200 ou 404)
router.put('/:id', arquivoExiste, validarId, validarProduto, validarEstoque, (req, res) => {
    const { nome, preco, categoria, quantidadeEstoque } = req.body;
    const produtos = lerJson(CAMINHO_PRODUTOS);

    // findIndex devolve a posição na lista, ou -1 se não achar
    const posicao = produtos.findIndex((p) => p.id === req.idNumerico);
    if (posicao === -1) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    // o id continua o da URL, mesmo que venha outro no corpo
    produtos[posicao] = {
        id: req.idNumerico,
        nome: nome.trim(),
        preco: preco,
        categoria: categoria.trim(),
        quantidadeEstoque: quantidadeEstoque
    };
    salvarJson(CAMINHO_PRODUTOS, produtos);

    res.json({ mensagem: 'Produto atualizado!', produto: produtos[posicao] });
});

// DELETE /produtos/:id: remove um produto (204 sem corpo, ou 404)
router.delete('/:id', arquivoExiste, validarId, (req, res) => {
    const produtos = lerJson(CAMINHO_PRODUTOS);

    const posicao = produtos.findIndex((p) => p.id === req.idNumerico);
    if (posicao === -1) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    // splice(posição, 1) tira 1 item da lista a partir dessa posição
    produtos.splice(posicao, 1);
    salvarJson(CAMINHO_PRODUTOS, produtos);

    // 204 quer dizer "deu certo e não tenho nada para devolver"
    res.status(204).send();
});

module.exports = router;
