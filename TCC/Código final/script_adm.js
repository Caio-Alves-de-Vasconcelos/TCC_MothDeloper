// Variáveis globais
let tentativasLogin = 0;
const maxTentativas = 3;

// Credenciais de acesso (em produção, isso seria validado no servidor)
const credenciaisValidas = {
    login: "adm",
    senha: "adm123"
};

// Função para realizar login
function realizarLogin(event) {
    event.preventDefault();

    const login = document.getElementById('login').value.trim();
    const senha = document.getElementById('senha').value;
    const btnAcessar = document.getElementById('btnAcessar');
    const inputLogin = document.getElementById('login');
    const inputSenha = document.getElementById('senha');

    // Limpar estados anteriores
    inputLogin.classList.remove('error', 'success');
    inputSenha.classList.remove('error', 'success');

    // Validar campos vazios
    if (!login || !senha) {
        mostrarErro('Por favor, preencha todos os campos.');
        if (!login) inputLogin.classList.add('error');
        if (!senha) inputSenha.classList.add('error');
        return;
    }

    // Simular verificação (em produção seria uma requisição ao servidor)
    setTimeout(() => {
        if (login === credenciaisValidas.login && senha === credenciaisValidas.senha) {
            // Login bem-sucedido
            inputLogin.classList.add('success');
            inputSenha.classList.add('success');

            btnAcessar.style.background = 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)';
            btnAcessar.style.color = 'white';

            mostrarSucesso('Login realizado com sucesso!');

            // Redirecionar após 2 segundos
            setTimeout(() => {
                window.location.href = 'opcoes.html'; // Página do painel administrativo
            }, 2000);

        } else {
            // Login falhou
            tentativasLogin++;
            inputLogin.classList.add('error');
            inputSenha.classList.add('error');

            btnAcessar.textContent = 'Acessar';

            mostrarErro(`Credenciais inválidas!`);

            // Limpar senha
            inputSenha.value = '';
        }
    }, 1500);
}

// Função para mostrar mensagem de erro
function mostrarErro(mensagem) {
    // Remover alertas anteriores
    const alertaAnterior = document.querySelector('.alerta');
    if (alertaAnterior) {
        alertaAnterior.remove();
    }

    const alerta = document.createElement('div');
    alerta.className = 'alerta';
    alerta.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #F6A811;
                color: white;
                padding: 15px 20px;
                border-radius: 10px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                z-index: 1000;
                animation: slideInRight 0.5s ease-out;
                max-width: 300px;
            `;
    alerta.textContent = mensagem;

    document.body.appendChild(alerta);

    // Remover após 5 segundos
    setTimeout(() => {
        if (alerta.parentNode) {
            alerta.style.animation = 'slideOutRight 0.5s ease-in';
            setTimeout(() => alerta.remove(), 500);
        }
    }, 5000);
}

// Função para mostrar mensagem de sucesso
function mostrarSucesso(mensagem) {
    const alertaAnterior = document.querySelector('.alerta');
    if (alertaAnterior) {
        alertaAnterior.remove();
    }

    const alerta = document.createElement('div');
    alerta.className = 'alerta';
    alerta.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #4CAF50;
                color: white;
                padding: 15px 20px;
                border-radius: 10px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                z-index: 1000;
                animation: slideInRight 0.5s ease-out;
                max-width: 300px;
            `;
    alerta.textContent = mensagem;

    document.body.appendChild(alerta);
}


// Inicialização
document.addEventListener('DOMContentLoaded', function () {
    console.log('Página de administração carregada!');

    // Focar no campo de senha (login já está preenchido)
    document.getElementById('senha').focus();

    // Iniciar efeitos visuais
    criarEfeitosVisuais();

    // Adicionar listener para Enter nos campos
    document.getElementById('login').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            document.getElementById('senha').focus();
        }
    });

    document.getElementById('senha').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            document.querySelector('.botao-acessar').click();
        }
    });
});

// Prevenir inspeção de elementos (segurança básica)
document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
    }
});