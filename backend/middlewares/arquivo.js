// arquivo.js: verificarArquivo, o middleware que confere se o JSON existe.

const fs = require('fs');

// verificarArquivo recebe o caminho do arquivo e devolve o middleware de verdade.
// Fiz assim para usar o mesmo código com o produtos.json e com o usuarios.json:
//   verificarArquivo(CAMINHO_PRODUTOS)
//   verificarArquivo(CAMINHO_USUARIOS)
function verificarArquivo(caminho) {
    return (req, res, next) => {
        try {
            // confere se o arquivo existe e se dá para ler e escrever nele
            fs.accessSync(caminho, fs.constants.R_OK | fs.constants.W_OK);
        } catch (erro) {
            return res.status(500).json({ erro: 'Arquivo de dados indisponível no servidor' });
        }
        next();
    };
}

module.exports = { verificarArquivo };
