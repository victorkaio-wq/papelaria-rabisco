// routes/usuarios.js: cadastro de usuário e login.
// Este arquivo é montado na raiz do servidor, por isso aqui os caminhos
// já são os completos: /usuarios e /login.

const express = require('express');
const bcrypt = require('bcryptjs');
const { CAMINHO_USUARIOS, lerJson, salvarJson } = require('../dados');
const { verificarArquivo } = require('../middlewares/arquivo');
const { validarUsuario, validarLogin } = require('../middlewares/usuarios');

const router = express.Router();
const arquivoExiste = verificarArquivo(CAMINHO_USUARIOS);

// POST /usuarios: cadastra (201). validarUsuario já barrou campo faltando e e-mail repetido.
router.post('/usuarios', arquivoExiste, validarUsuario, (req, res) => {
    const { nome, email, senha } = req.body;
    const usuarios = lerJson(CAMINHO_USUARIOS);

    const novoId = usuarios.length > 0 ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1;

    const novoUsuario = {
        id: novoId,
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        // O arquivo guarda só o hash. hashSync(senha, 10) embaralha a senha de um
        // jeito que não dá para desfazer; o 10 é o custo do cálculo.
        senha: bcrypt.hashSync(senha, 10)
    };

    usuarios.push(novoUsuario);
    salvarJson(CAMINHO_USUARIOS, usuarios);

    // a resposta nunca leva a senha
    res.status(201).json({
        mensagem: 'Usuário cadastrado!',
        usuario: { id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email }
    });
});

// POST /login: se o validarLogin deixou passar, as credenciais estão certas (200)
router.post('/login', arquivoExiste, validarLogin, (req, res) => {
    const { id, nome, email } = req.usuario;
    res.json({ mensagem: 'Login realizado!', usuario: { id, nome, email } });
});

module.exports = router;
