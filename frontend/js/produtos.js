// produtos.js: as telas que mexem com produtos (início, catálogo, gerenciar e estoque).
// Todas usam as funções do api.js (listarProdutos, cadastrarProduto...) e
// as de apoio do script.js (mostrarMensagem, formatarPreco...).

// O mesmo card aparece no início e no catálogo
function montarCard(produto) {
    const situacao = situacaoEstoque(produto.quantidadeEstoque);
    const cor = corDaCategoria(produto.categoria);
    const inicial = produto.nome.charAt(0).toUpperCase();

    return `
        <article class="card-produto cor-${cor}">
            <div class="card-capa">
                <span class="card-categoria">${escaparHtml(produto.categoria)}</span>
                <span class="card-inicial" aria-hidden="true">${escaparHtml(inicial)}</span>
            </div>
            <div class="card-corpo">
                <h3>${escaparHtml(produto.nome)}</h3>
                <p class="card-preco">${formatarPreco(produto.preco)}</p>
                <p class="estoque estoque-${situacao.classe}">${situacao.texto}</p>
            </div>
            <a class="card-link" href="gerenciar.html?id=${produto.id}">Editar produto</a>
        </article>`;
}

// ---------- Início ----------
async function carregarInicio() {
    const destaques = document.getElementById('destaques');
    const listaCategorias = document.getElementById('listaCategorias');

    const resultado = await listarProdutos();
    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        destaques.innerHTML = '<p class="vazio">Não deu para carregar os produtos agora.</p>';
        listaCategorias.innerHTML = '';
        return;
    }

    const produtos = resultado.dados;
    const totalUnidades = produtos.reduce((soma, p) => soma + p.quantidadeEstoque, 0);
    const paraRepor = produtos.filter((p) => p.quantidadeEstoque <= ESTOQUE_BAIXO).length;

    document.getElementById('numProdutos').textContent = produtos.length;
    document.getElementById('numUnidades').textContent = totalUnidades;
    document.getElementById('numRepor').textContent = paraRepor;

    // Os 4 últimos cadastrados: ordena pelo id do maior para o menor e corta
    const recentes = [...produtos].sort((a, b) => b.id - a.id).slice(0, 4);
    destaques.innerHTML = recentes.length > 0
        ? recentes.map(montarCard).join('')
        : '<p class="vazio">Ainda não há produtos cadastrados.</p>';

    // Conta quantos produtos tem em cada categoria
    const contagem = {};
    produtos.forEach((p) => {
        contagem[p.categoria] = (contagem[p.categoria] || 0) + 1;
    });
    listaCategorias.innerHTML = Object.keys(contagem).sort().map((nome) => `
        <li>
            <a href="produtos.html?categoria=${encodeURIComponent(nome)}">
                ${escaparHtml(nome)} <span>${contagem[nome]}</span>
            </a>
        </li>`).join('');
}

// ---------- Catálogo ----------
let todosProdutos = [];

async function carregarCatalogo() {
    const grade = document.getElementById('catalogo');
    const campoBusca = document.getElementById('busca');
    const filtroCategoria = document.getElementById('filtroCategoria');

    const resultado = await listarProdutos();
    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        grade.innerHTML = '<p class="vazio">Não deu para carregar os produtos agora.</p>';
        return;
    }
    todosProdutos = resultado.dados;

    const categorias = [...new Set(todosProdutos.map((p) => p.categoria))].sort();
    filtroCategoria.innerHTML = '<option value="">Todas</option>' + categorias.map((nome) =>
        `<option value="${escaparHtml(nome)}">${escaparHtml(nome)}</option>`).join('');

    // Vindo da página inicial: produtos.html?categoria=Cadernos
    const categoriaDaUrl = new URLSearchParams(window.location.search).get('categoria');
    if (categoriaDaUrl) {
        filtroCategoria.value = categoriaDaUrl;
    }

    campoBusca.addEventListener('input', desenharCatalogo);
    filtroCategoria.addEventListener('change', desenharCatalogo);
    // Enter dentro do campo de busca não pode recarregar a página
    document.getElementById('filtros').addEventListener('submit', (evento) => evento.preventDefault());

    desenharCatalogo();
}

function desenharCatalogo() {
    const grade = document.getElementById('catalogo');
    const texto = normalizar(document.getElementById('busca').value.trim());
    const categoria = document.getElementById('filtroCategoria').value;

    const filtrados = todosProdutos.filter((p) =>
        normalizar(p.nome).includes(texto) && (categoria === '' || p.categoria === categoria));

    document.getElementById('contagem').textContent =
        `${filtrados.length} ${plural(filtrados.length, 'produto', 'produtos')}`;

    grade.innerHTML = filtrados.length > 0
        ? filtrados.map(montarCard).join('')
        : '<p class="vazio">Nenhum produto com esse filtro.</p>';
}

// ---------- Gerenciar ----------
const formProduto = document.getElementById('formProduto');

async function iniciarGerenciar() {
    if (!exigirLogin()) {
        return;
    }

    formProduto.addEventListener('submit', salvarProduto);
    document.getElementById('botaoCancelar').addEventListener('click', limparFormulario);
    document.getElementById('corpoTabela').addEventListener('click', cliqueNaTabela);

    await carregarTabela();

    // Vindo do catálogo ou do estoque: gerenciar.html?id=3 já abre o produto para editar
    const idDaUrl = new URLSearchParams(window.location.search).get('id');
    if (idDaUrl) {
        await prepararEdicao(idDaUrl);
    }
}

async function carregarTabela() {
    const corpo = document.getElementById('corpoTabela');
    const resultado = await listarProdutos();

    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        corpo.innerHTML = '<tr><td colspan="6">Não deu para carregar os produtos agora.</td></tr>';
        return;
    }

    const produtos = resultado.dados;
    document.getElementById('contadorTabela').textContent =
        `(${produtos.length})`;

    // Sugestões de categoria no campo do formulário
    const categorias = [...new Set(produtos.map((p) => p.categoria))].sort();
    document.getElementById('sugestoesCategoria').innerHTML =
        categorias.map((nome) => `<option value="${escaparHtml(nome)}"></option>`).join('');

    if (produtos.length === 0) {
        corpo.innerHTML = '<tr><td colspan="6">Nenhum produto cadastrado ainda.</td></tr>';
        return;
    }

    corpo.innerHTML = produtos.map((p) => `
        <tr>
            <td data-label="ID">${p.id}</td>
            <td data-label="Nome">${escaparHtml(p.nome)}</td>
            <td data-label="Categoria">${escaparHtml(p.categoria)}</td>
            <td data-label="Preço" class="num">${formatarPreco(p.preco)}</td>
            <td data-label="Estoque" class="num">${p.quantidadeEstoque}</td>
            <td class="acoes">
                <div class="acoes-botoes">
                    <button class="botao botao-secundario botao-pequeno" type="button"
                        data-acao="editar" data-id="${p.id}">Editar</button>
                    <button class="botao botao-perigo botao-pequeno" type="button"
                        data-acao="excluir" data-id="${p.id}" data-nome="${escaparHtml(p.nome)}">Excluir</button>
                </div>
            </td>
        </tr>`).join('');
}

// Um listener só na tabela. Cada botão diz o que quer em data-acao e data-id.
function cliqueNaTabela(evento) {
    const botao = evento.target.closest('button[data-acao]');
    if (!botao) {
        return;
    }
    if (botao.dataset.acao === 'editar') {
        prepararEdicao(botao.dataset.id);
    } else if (botao.dataset.acao === 'excluir') {
        pedirExclusao(botao.dataset.id, botao.dataset.nome);
    }
}

async function prepararEdicao(id) {
    const resultado = await buscarProduto(id);
    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        return;
    }

    const produto = resultado.dados;
    document.getElementById('id').value = produto.id;
    document.getElementById('nome').value = produto.nome;
    document.getElementById('categoria').value = produto.categoria;
    document.getElementById('preco').value = produto.preco;
    document.getElementById('quantidadeEstoque').value = produto.quantidadeEstoque;

    document.getElementById('tituloForm').textContent = `Editando o produto ${produto.id}`;
    document.getElementById('botaoSalvar').textContent = 'Salvar alterações';
    document.getElementById('botaoCancelar').hidden = false;
    document.getElementById('painelForm').classList.add('editando');

    // No celular o formulário fica acima da tabela, então leva a tela até ele
    document.getElementById('painelForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('nome').focus({ preventScroll: true });
}

function limparFormulario() {
    formProduto.reset();
    document.getElementById('id').value = '';
    document.getElementById('tituloForm').textContent = 'Novo produto';
    document.getElementById('botaoSalvar').textContent = 'Cadastrar produto';
    document.getElementById('botaoCancelar').hidden = true;
    document.getElementById('painelForm').classList.remove('editando');

    // tira o ?id= da barra de endereço para um F5 não reabrir a edição
    if (window.location.search) {
        window.history.replaceState(null, '', window.location.pathname);
    }
}

// Converte o texto de um campo em número. Campo vazio vira NaN, que vai como
// null no JSON e a API recusa. Uso Number() e não parseInt/parseFloat porque eles
// cortam o que vem depois do ponto: "2.5" viraria 2 e passaria sem ninguém avisar.
function lerNumero(idCampo) {
    const texto = document.getElementById(idCampo).value.trim();
    return texto === '' ? NaN : Number(texto);
}

async function salvarProduto(evento) {
    evento.preventDefault();

    const id = document.getElementById('id').value;
    const nome = document.getElementById('nome').value.trim();
    const categoria = document.getElementById('categoria').value.trim();

    // Campo só com espaços passa no "required" do navegador, então confiro aqui
    if (nome === '') {
        mostrarMensagem('Digite o nome do produto.', 'erro');
        document.getElementById('nome').focus();
        return;
    }
    if (categoria === '') {
        mostrarMensagem('Digite a categoria do produto.', 'erro');
        document.getElementById('categoria').focus();
        return;
    }

    const dados = {
        nome: nome,
        preco: lerNumero('preco'),
        categoria: categoria,
        quantidadeEstoque: lerNumero('quantidadeEstoque')
    };

    const botaoSalvar = document.getElementById('botaoSalvar');
    botaoSalvar.disabled = true;

    // Com id no campo escondido é edição (PUT), sem id é cadastro (POST)
    const resultado = id ? await atualizarProduto(id, dados) : await cadastrarProduto(dados);

    botaoSalvar.disabled = false;

    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        return;
    }

    mostrarMensagem(resultado.dados.mensagem);
    limparFormulario();
    await carregarTabela();
}

async function pedirExclusao(id, nome) {
    if (!confirm(`Excluir "${nome}"? Isso não pode ser desfeito.`)) {
        return;
    }

    const resultado = await excluirProduto(id);
    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        return;
    }

    // A resposta do DELETE é 204, sem corpo, então a frase vem daqui
    mostrarMensagem(`"${nome}" foi excluído.`);
    if (document.getElementById('id').value === String(id)) {
        limparFormulario();
    }
    await carregarTabela();
}

// ---------- Estoque ----------
let produtosDoEstoque = [];

async function carregarEstoque() {
    const lista = document.getElementById('listaEstoque');
    document.getElementById('limiteBaixo').textContent = ESTOQUE_BAIXO;

    const resultado = await listarProdutos();
    if (!resultado.ok) {
        mostrarMensagem(resultado.dados.erro, 'erro');
        lista.innerHTML = '<li class="vazio">Não deu para carregar o estoque agora.</li>';
        return;
    }
    produtosDoEstoque = resultado.dados;

    const total = produtosDoEstoque.length;
    const unidades = produtosDoEstoque.reduce((soma, p) => soma + p.quantidadeEstoque, 0);
    const baixos = produtosDoEstoque.filter((p) => p.quantidadeEstoque > 0 && p.quantidadeEstoque <= ESTOQUE_BAIXO).length;
    const esgotados = produtosDoEstoque.filter((p) => p.quantidadeEstoque === 0).length;

    document.getElementById('resumoProdutos').textContent = total;
    document.getElementById('resumoUnidades').textContent = unidades;
    document.getElementById('resumoBaixos').textContent = baixos;
    document.getElementById('resumoEsgotados').textContent = esgotados;
    document.getElementById('cartaoBaixos').classList.toggle('alerta', baixos > 0);
    document.getElementById('cartaoEsgotados').classList.toggle('alerta', esgotados > 0);

    document.getElementById('soRepor').addEventListener('change', desenharEstoque);
    desenharEstoque();
}

function desenharEstoque() {
    const lista = document.getElementById('listaEstoque');
    const soRepor = document.getElementById('soRepor').checked;

    let produtos = [...produtosDoEstoque];
    if (soRepor) {
        produtos = produtos.filter((p) => p.quantidadeEstoque <= ESTOQUE_BAIXO);
    }
    // Quem tem menos unidades aparece primeiro
    produtos.sort((a, b) => a.quantidadeEstoque - b.quantidadeEstoque);

    if (produtos.length === 0) {
        lista.innerHTML = soRepor
            ? '<li class="vazio">Nenhum produto precisa de reposição agora.</li>'
            : '<li class="vazio">Ainda não há produtos cadastrados.</li>';
        return;
    }

    // A barra é proporcional ao maior estoque da loja
    const maior = Math.max(...produtosDoEstoque.map((p) => p.quantidadeEstoque), 1);

    lista.innerHTML = produtos.map((p) => {
        const situacao = situacaoEstoque(p.quantidadeEstoque);
        const largura = p.quantidadeEstoque === 0 ? 0 : Math.max(3, Math.round((p.quantidadeEstoque / maior) * 100));
        const textoLink = situacao.classe === 'ok' ? 'Editar' : 'Repor';

        return `
            <li class="item-estoque">
                <div class="item-info">
                    <strong>${escaparHtml(p.nome)}</strong>
                    <span class="etiqueta cor-${corDaCategoria(p.categoria)}">${escaparHtml(p.categoria)}</span>
                </div>
                <div class="item-barra">
                    <div class="barra" role="img" aria-label="${p.quantidadeEstoque} de ${maior} unidades, em relação ao maior estoque">
                        <span class="barra-preenchida barra-${situacao.classe}" style="width: ${largura}%"></span>
                    </div>
                </div>
                <div class="item-qtd">
                    <span class="qtd">${p.quantidadeEstoque}</span>
                    <span class="estoque estoque-${situacao.classe}">${situacao.rotulo}</span>
                </div>
                <div class="item-acao">
                    <a class="botao botao-secundario botao-pequeno" href="gerenciar.html?id=${p.id}">${textoLink}</a>
                </div>
            </li>`;
    }).join('');
}

// ---------- Começa pela página certa ----------
if (pagina === 'inicio') {
    carregarInicio();
} else if (pagina === 'catalogo') {
    carregarCatalogo();
} else if (pagina === 'gerenciar') {
    iniciarGerenciar();
} else if (pagina === 'estoque') {
    carregarEstoque();
}
