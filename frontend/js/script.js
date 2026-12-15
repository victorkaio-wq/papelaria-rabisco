// script.js: tudo que as seis páginas usam em comum.
// Os outros arquivos (api.js, produtos.js, usuarios.js) dependem destas funções.

const NOME_LOJA = 'Papelaria Rabisco';
const ESTOQUE_BAIXO = 5; // até 5 unidades já conta como estoque baixo

// Cada página diz quem ela é no <body data-pagina="...">
const pagina = document.body.dataset.pagina;

// ---------- Menu (gaveta no celular) ----------
const botaoMenu = document.getElementById('botaoMenu');
const menu = document.getElementById('menu');
const fundoMenu = document.getElementById('fundoMenu');

function alternarMenu() {
    // toggle devolve true se a classe ficou ligada
    const aberto = menu.classList.toggle('menu-aberto');
    fundoMenu.classList.toggle('visivel', aberto);
    botaoMenu.setAttribute('aria-expanded', aberto);
    botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}

function fecharMenu() {
    if (menu.classList.contains('menu-aberto')) {
        alternarMenu();
    }
}

botaoMenu.addEventListener('click', alternarMenu);
fundoMenu.addEventListener('click', fecharMenu);

// Um listener só no menu inteiro: pega também os links criados pelo JavaScript
menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) {
        fecharMenu();
    }
});

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
        fecharMenu();
    }
});

// Se a janela crescer e o menu voltar para o topo, a gaveta precisa fechar
window.matchMedia('(min-width: 901px)').addEventListener('change', fecharMenu);

// ---------- Usuário logado ----------
// Atenção: o sessionStorage só serve para a tela saber quem entrou (mostrar o
// nome e liberar a página Gerenciar). Não é segurança de verdade, porque o
// back-end não confere nenhum token. Quem protege de verdade seria a API,
// e esta atividade não pede isso.

function usuarioLogado() {
    try {
        return JSON.parse(sessionStorage.getItem('usuarioLogado'));
    } catch (erro) {
        return null;
    }
}

function guardarUsuario(usuario) {
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
}

function sair() {
    sessionStorage.removeItem('usuarioLogado');
    window.location.href = 'index.html';
}

// Páginas restritas chamam isto no começo. Se não tem ninguém logado,
// lembra para onde a pessoa queria ir e manda para o login.
function exigirLogin() {
    if (usuarioLogado()) {
        return true;
    }
    const arquivoAtual = window.location.pathname.split('/').pop() || 'index.html';
    sessionStorage.setItem('destinoAposLogin', arquivoAtual + window.location.search);
    window.location.replace('login.html');
    return false;
}

function montarConta() {
    const area = document.getElementById('conta');
    const usuario = usuarioLogado();

    if (usuario) {
        const primeiroNome = usuario.nome.split(' ')[0];
        area.innerHTML = `
            <span class="saudacao">Olá, ${escaparHtml(primeiroNome)}</span>
            <button class="botao botao-secundario botao-pequeno" type="button" id="botaoSair">Sair</button>`;
        document.getElementById('botaoSair').addEventListener('click', sair);
    } else {
        area.innerHTML = `
            <a class="link-conta" href="login.html">Entrar</a>
            <a class="botao botao-pequeno" href="cadastro.html">Criar conta</a>`;
    }
}

// ---------- Aviso de sucesso ou erro ----------
let temporizadorMensagem;

function mostrarMensagem(texto, tipo = 'sucesso') {
    const caixa = document.getElementById('mensagem');
    document.getElementById('mensagemTexto').textContent = texto;
    caixa.className = `mensagem mensagem-${tipo}`;
    caixa.hidden = false;

    clearTimeout(temporizadorMensagem);
    if (tipo === 'sucesso') {
        // aviso de erro fica na tela até a pessoa fechar
        temporizadorMensagem = setTimeout(() => {
            caixa.hidden = true;
        }, 5000);
    }
}

document.getElementById('mensagemFechar').addEventListener('click', () => {
    document.getElementById('mensagem').hidden = true;
});

// ---------- Funções pequenas de apoio ----------
function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// O nome do produto vem de quem digitou. Antes de colocar dentro de um
// innerHTML, troco os símbolos do HTML para a pessoa não conseguir injetar tag.
function escaparHtml(texto) {
    const trocas = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(texto).replace(/[&<>"']/g, (letra) => trocas[letra]);
}

function plural(quantidade, singular, pluralTexto) {
    return quantidade === 1 ? singular : pluralTexto;
}

// Tira acento e põe em minúsculas, para "lapis" achar "Lápis"
function normalizar(texto) {
    return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function situacaoEstoque(quantidade) {
    if (quantidade === 0) {
        return { classe: 'esgotado', rotulo: 'Esgotado', texto: 'Esgotado' };
    }
    if (quantidade <= ESTOQUE_BAIXO) {
        return { classe: 'baixo', rotulo: 'Estoque baixo', texto: `Estoque baixo: ${quantidade}` };
    }
    return { classe: 'ok', rotulo: 'Normal', texto: `${quantidade} em estoque` };
}

// Soma as letras do nome da categoria e usa o resto da divisão por 5.
// Assim a mesma categoria sempre cai na mesma cor (de 1 a 5).
function corDaCategoria(categoria) {
    let soma = 0;
    for (const letra of String(categoria)) {
        soma += letra.charCodeAt(0);
    }
    return (soma % 5) + 1;
}

montarConta();
