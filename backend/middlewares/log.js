// log.js: middleware global. Roda em TODA requisição e escreve uma linha no terminal.

const NOME_PROJETO = 'Papelaria Rabisco';
const INTEGRANTES = 'Kaio Victor do Nascimento Costa, Thaissa Ketlyn Costa Linhares, Nicolas de Souza Gomes Araújo e Thomás Henrique Cabral da Silveira';

function logGlobal(req, res, next) {
    const horario = new Date().toLocaleString('pt-BR');
    console.log(`[${NOME_PROJETO} | ${INTEGRANTES}] ${horario} ${req.method} ${req.originalUrl}`);

    // next() passa a requisição para o próximo middleware ou rota.
    // Sem ele a requisição ficava parada aqui e o cliente esperando.
    next();
}

module.exports = { logGlobal, NOME_PROJETO, INTEGRANTES };
