// server.js: o motor da API da Papelaria Rabisco.
// Para ligar: npm start  (ou node server.js)

const express = require('express');
const cors = require('cors');

const { logGlobal, NOME_PROJETO, INTEGRANTES } = require('./middlewares/log');
const rotasProdutos = require('./routes/produtos');
const rotasUsuarios = require('./routes/usuarios');

const app = express();
const PORTA = 3000;

// ---------- Middlewares globais ----------
// O log vem primeiro de propósito: assim até a requisição com JSON quebrado
// aparece no terminal.
app.use(logGlobal);
// cors libera o front-end (Live Server, porta 5500) a chamar esta API (porta 3000)
app.use(cors());
// express.json() lê o corpo da requisição e coloca em req.body
app.use(express.json());

// ---------- Rotas ----------
// Só as rotas da atividade: toda rota da API passa por pelo menos um middleware
// específico (verificarArquivo, validarId, validarProduto...), então não deixei
// uma rota solta tipo GET / só para "ver se está no ar".
app.use('/produtos', rotasProdutos);
app.use('/', rotasUsuarios);

// ---------- Rota que não existe ----------
app.use((req, res) => {
    res.status(404).json({ erro: 'Rota não encontrada' });
});

// ---------- Tratamento de erros ----------
// Express reconhece este middleware pelos 4 parâmetros (erro, req, res, next).
// Qualquer erro lançado dentro de uma rota ou middleware cai aqui.
app.use((erro, req, res, next) => {
    // JSON quebrado no corpo da requisição (aspas faltando, vírgula sobrando...)
    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
    }
    console.error(erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
});

// ---------- Liga o servidor ----------
const servidor = app.listen(PORTA, '0.0.0.0', (erro) => {
    // No Express 5 este callback também é chamado quando o servidor não consegue
    // ligar. Se for o caso, quem avisa é o servidor.on('error') logo abaixo.
    if (erro) {
        return;
    }
    console.log(`Servidor da ${NOME_PROJETO} rodando em http://localhost:${PORTA}`);
    console.log(`Integrante: ${INTEGRANTES}`);
});

// Erro comum no Windows: o servidor antigo ainda está aberto em outro terminal
servidor.on('error', (erro) => {
    if (erro.code === 'EADDRINUSE') {
        console.error(`A porta ${PORTA} já está em uso. Feche o outro terminal com o servidor e tente de novo.`);
    } else {
        console.error(erro);
    }
    process.exit(1);
});
