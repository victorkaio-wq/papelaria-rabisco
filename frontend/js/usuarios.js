// usuarios.js: telas de login e de cadastro de usuário.

// O checkbox "Mostrar senha" troca o tipo do campo entre password e text
function ligarMostrarSenha() {
    const caixa = document.getElementById('mostrarSenha');
    const campos = document.querySelectorAll('input[data-senha]');

    caixa.addEventListener('change', () => {
        campos.forEach((campo) => {
            campo.type = caixa.checked ? 'text' : 'password';
        });
    });
}

// ---------- Login ----------
function iniciarLogin() {
    // Quem já entrou não precisa ver o formulário de novo
    if (usuarioLogado()) {
        window.location.replace('index.html');
        return;
    }

    ligarMostrarSenha();

    const form = document.getElementById('formLogin');
    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const botao = form.querySelector('button[type="submit"]');
        const dados = {
            email: document.getElementById('email').value.trim(),
            senha: document.getElementById('senha').value
        };

        botao.disabled = true;
        const resultado = await fazerLogin(dados);

        if (!resultado.ok) {
            botao.disabled = false;
            mostrarMensagem(resultado.dados.erro, 'erro');
            return;
        }

        guardarUsuario(resultado.dados.usuario);
        mostrarMensagem(resultado.dados.mensagem);

        // Se a pessoa veio de uma página restrita, volta para ela
        const destino = sessionStorage.getItem('destinoAposLogin') || 'index.html';
        sessionStorage.removeItem('destinoAposLogin');
        setTimeout(() => {
            window.location.href = destino;
        }, 700);
    });
}

// ---------- Cadastro ----------
function iniciarCadastro() {
    if (usuarioLogado()) {
        window.location.replace('index.html');
        return;
    }

    ligarMostrarSenha();

    const form = document.getElementById('formCadastro');
    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;
        const confirmacao = document.getElementById('confirmarSenha').value;

        if (nome === '') {
            mostrarMensagem('Digite o seu nome.', 'erro');
            document.getElementById('nome').focus();
            return;
        }
        // A confirmação só existe na tela, ela não vai para a API
        if (senha !== confirmacao) {
            mostrarMensagem('As duas senhas precisam ser iguais.', 'erro');
            document.getElementById('confirmarSenha').focus();
            return;
        }

        const botao = form.querySelector('button[type="submit"]');
        botao.disabled = true;
        const resultado = await cadastrarUsuario({ nome, email, senha });

        if (!resultado.ok) {
            botao.disabled = false;
            mostrarMensagem(resultado.dados.erro, 'erro');
            return;
        }

        mostrarMensagem(`${resultado.dados.mensagem} Agora é só entrar.`);
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}

if (pagina === 'login') {
    iniciarLogin();
} else if (pagina === 'cadastro') {
    iniciarCadastro();
}
