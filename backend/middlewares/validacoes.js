// validacoes.js: middlewares das rotas de produtos.
// Cada um confere uma coisa. Se estiver tudo certo chama next() e a requisição
// segue. Se não, responde 400 na hora e a rota nem chega a rodar.

// validarId: o :id da URL precisa ser um número inteiro maior que zero.
// A expressão /^[1-9]\d*$/ aceita só dígitos, sem começar por zero.
// Assim "abc", "-1", "1.5", "0" e "1e2" são barrados.
function validarId(req, res, next) {
    if (!/^[1-9]\d*$/.test(req.params.id)) {
        return res.status(400).json({ erro: 'ID inválido: use um número inteiro maior que zero' });
    }
    // guarda já convertido em número, para a rota não precisar converter de novo
    req.idNumerico = Number(req.params.id);
    next();
}

// validarProduto: validação padrão (nome, preço e categoria).
// O "|| {}" evita erro quando a requisição chega sem corpo nenhum.
function validarProduto(req, res, next) {
    const { nome, preco, categoria } = req.body || {};

    if (typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O nome é obrigatório' });
    }
    // typeof: o preço tem que chegar como número (25.9) e não como texto ("25.9")
    if (typeof preco !== 'number' || !Number.isFinite(preco)) {
        return res.status(400).json({ erro: 'O preço deve ser um número' });
    }
    if (preco <= 0) {
        return res.status(400).json({ erro: 'O preço deve ser maior que zero' });
    }
    if (typeof categoria !== 'string' || categoria.trim() === '') {
        return res.status(400).json({ erro: 'A categoria é obrigatória' });
    }
    next();
}

// validarEstoque: a regra de negócio da papelaria.
// A quantidade precisa ser um número inteiro e não pode ser negativa.
// Number.isInteger já devolve false para texto, para 1.5 e para campo ausente.
function validarEstoque(req, res, next) {
    const { quantidadeEstoque } = req.body || {};

    if (!Number.isInteger(quantidadeEstoque)) {
        return res.status(400).json({ erro: 'A quantidade em estoque é obrigatória e deve ser um número inteiro' });
    }
    if (quantidadeEstoque < 0) {
        return res.status(400).json({ erro: 'A quantidade em estoque não pode ser negativa' });
    }
    next();
}

module.exports = { validarId, validarProduto, validarEstoque };
