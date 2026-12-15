// usuarios.js: middlewares do cadastro de usuário e do login.

const bcrypt = require('bcryptjs');
const { CAMINHO_USUARIOS, lerJson } = require('../dados');

// Aceita qualquer coisa no formato texto@texto, sem espaços
function emailValido(email) {
    return /^[^\s@]+@[^\s@]+$/.test(email);
}

// validarUsuario: campos obrigatórios (400), @ no e-mail (400) e e-mail repetido (409)
function validarUsuario(req, res, next) {
    const { nome, email, senha } = req.body || {};

    if (typeof nome !== 'string' || nome.trim() === '' ||
        typeof email !== 'string' || email.trim() === '' ||
        typeof senha !== 'string' || senha.trim() === '') {
        return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios' });
    }
    if (!emailValido(email.trim())) {
        return res.status(400).json({ erro: 'E-mail inválido: precisa ter o @' });
    }

    // some() devolve true se algum usuário da lista tem o mesmo e-mail.
    // Comparo em minúsculas para "Kaio@x.com" e "kaio@x.com" contarem como o mesmo.
    const usuarios = lerJson(CAMINHO_USUARIOS);
    const emailNovo = email.trim().toLowerCase();
    if (usuarios.some((u) => u.email.toLowerCase() === emailNovo)) {
        return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }
    next();
}

// validarLogin: exige os dois campos (400) e confere as credenciais (401).
// Se estiver tudo certo, guarda o usuário em req.usuario e a rota responde 200.
function validarLogin(req, res, next) {
    const { email, senha } = req.body || {};

    if (typeof email !== 'string' || email.trim() === '' ||
        typeof senha !== 'string' || senha === '') {
        return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });
    }

    const usuarios = lerJson(CAMINHO_USUARIOS);
    const usuario = usuarios.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());

    // A senha no arquivo é um hash, então a comparação é feita pelo bcrypt.
    // A mesma mensagem para "e-mail não existe" e "senha errada": quem tenta
    // adivinhar não descobre quais e-mails estão cadastrados.
    if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
        return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    }

    req.usuario = usuario;
    next();
}

module.exports = { validarUsuario, validarLogin };
