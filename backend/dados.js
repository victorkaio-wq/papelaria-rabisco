// dados.js: onde ficam os arquivos JSON e como ler eles.
//
// Em vez de './data/produtos.json' (que muda de lugar conforme a pasta onde
// o node foi iniciado), uso path.join(__dirname, ...). __dirname é a pasta
// deste arquivo, então o caminho funciona mesmo se você rodar o servidor
// de outra pasta no PowerShell.

const fs = require('fs');
const path = require('path');

const CAMINHO_PRODUTOS = path.join(__dirname, 'data', 'produtos.json');
const CAMINHO_USUARIOS = path.join(__dirname, 'data', 'usuarios.json');
if (!fs.existsSync(CAMINHO_USUARIOS)) fs.writeFileSync(CAMINHO_USUARIOS, '[]', 'utf8');

// Lê o arquivo do disco toda vez que é chamada.
// Não uso require() porque ele guarda o conteúdo na memória na primeira
// leitura: se o arquivo mudasse ou sumisse, o servidor nem ia perceber.
function lerJson(caminho) {
    const texto = fs.readFileSync(caminho, 'utf-8');
    // alguns editores do Windows gravam um caractere invisível (BOM) no começo
    return JSON.parse(texto.replace(/^\uFEFF/, ''));
}

// Grava a lista inteira de volta no arquivo. O (lista, null, 2) deixa o JSON
// com recuo de 2 espaços, do mesmo jeito que usamos nas aulas.
function salvarJson(caminho, lista) {
    fs.writeFileSync(caminho, JSON.stringify(lista, null, 2) + '\n');
}

module.exports = { CAMINHO_PRODUTOS, CAMINHO_USUARIOS, lerJson, salvarJson };
