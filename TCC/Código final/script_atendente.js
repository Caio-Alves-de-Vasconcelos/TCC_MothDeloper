// Base de dados dos produtos fixos
const produtosFixos = {
    101: { nome: 'X-Tudo', preco: 15.90, categoria: 'Hambúrgueres' },
    102: { nome: 'X-Bacon', preco: 15.90, categoria: 'Hambúrgueres' },
    103: { nome: 'X-Salada', preco: 15.90, categoria: 'Hambúrgueres' },
    104: { nome: 'X-Costela', preco: 15.90, categoria: 'Hambúrgueres' },
    201: { nome: 'Dogão Mostarda', preco: 13.90, categoria: 'HotDog' },
    202: { nome: 'Dogão Acebolado', preco: 13.90, categoria: 'HotDog' },
    203: { nome: 'Dogão c/ calabresa', preco: 13.90, categoria: 'HotDog' },
    301: { nome: 'Suco de Laranja', preco: 10.00, categoria: 'Bebidas' },
    302: { nome: 'Refrigerante Cola', preco: 6.50, categoria: 'Bebidas' },
    303: { nome: 'Refrigerante Guaraná', preco: 6.50, categoria: 'Bebidas' }
};

// Base de dados completa (será preenchida ao carregar)
let produtos = { ...produtosFixos };

// Estado do pedido atual
let pedidoAtual = {
    produtos: {},
    nomeCliente: '',
    formaPagamento: '',
    restricoes: '',
    total: 0
};

let formaPagamentoSelecionada = null;

// --- FUNÇÕES PRINCIPAIS ---

/**
 * Carrega produtos cadastrados do localStorage e os mescla com os produtos fixos.
 */
function carregarProdutosCadastrados() {
    const produtosCadastrados = JSON.parse(localStorage.getItem('produtosCadastrados')) || [];
    const produtosAtendente = JSON.parse(localStorage.getItem('produtosAtendente')) || {};

    // Adiciona produtos do localStorage 'produtosAtendente'
    Object.keys(produtosAtendente).forEach(cod => {
        produtos[parseInt(cod)] = produtosAtendente[cod];
    });

    // Adiciona produtos do localStorage 'produtosCadastrados'
    produtosCadastrados.forEach(produto => {
        if (produto.ativo !== false && produto.cod) {
            produtos[produto.cod] = {
                nome: produto.nome,
                preco: produto.preco || produto.valor,
                categoria: produto.categoria
            };
        }
    });
    console.log(`Produtos carregados: ${Object.keys(produtos).length}`);
    atualizarProdutosDinamicos();
}

/**
 * Adiciona um produto ao pedido com base no código inserido.
 */
function adicionarProdutoPorCodigo() {
    const codigoInput = document.getElementById('codigo');
    const codigo = parseInt(codigoInput.value);

    if (!codigo || !produtos[codigo]) {
        mostrarNotificacao('Código de produto inválido!', 'erro');
        codigoInput?.classList.add('shake');
        setTimeout(() => codigoInput?.classList.remove('shake'), 500);
        return;
    }

    // Adiciona ou incrementa o produto no pedido atual
    if (pedidoAtual.produtos[codigo]) {
        pedidoAtual.produtos[codigo].quantidade++;
    } else {
        pedidoAtual.produtos[codigo] = {
            ...produtos[codigo],
            quantidade: 1
        };
    }
    
    atualizarListaProdutos();
    calcularTotal();
    mostrarNotificacao(`${produtos[codigo].nome} adicionado!`);

    if (codigoInput) {
        codigoInput.value = '';
        codigoInput.focus();
    }
}

/**
 * ✅ FUNÇÃO CENTRAL CORRIGIDA
 * Finaliza o pedido, valida os dados e salva de forma consistente.
 */
function finalizarPedidoCompleto() {
    // 1. Validar o pedido
    const nomeClienteInput = document.getElementById('nome-cliente');
    const restricoesInput = document.getElementById('observacoes');

    const nomeCliente = nomeClienteInput ? nomeClienteInput.value.trim() : '';
    const restricoes = restricoesInput ? restricoesInput.value.trim() : '';

    const btnFinalizar = document.getElementById('btnFinalizar');
    if (btnFinalizar) {
        btnFinalizar.style.background = '#f33022ff';
        btnFinalizar.style.color = 'white';
    }
    setTimeout(() => {
        if (btnFinalizar) {
            btnFinalizar.style.background = '';
            btnFinalizar.style.color = '';
            btnFinalizar.textContent = 'FINALIZAR';
        }
    }, 1000);

    if (Object.keys(pedidoAtual.produtos).length === 0) {
        mostrarNotificacao('Adicione pelo menos um produto!', 'erro');
        return;
    }
    if (!nomeCliente) {
        mostrarNotificacao('Informe o nome do cliente!', 'erro');
        nomeClienteInput?.focus();
        return;
    }
    if (!formaPagamentoSelecionada) {
        mostrarNotificacao('Selecione a forma de pagamento!', 'erro');
        return;
    }

    // 2. Montar o objeto do pedido completo com um ID único
    const pedidoId = Date.now(); // Gera um ID único baseado no tempo
    const pedidoFinalizado = {
        ...pedidoAtual,
        id: pedidoId,
        nomeCliente: nomeCliente,
        formaPagamento: formaPagamentoSelecionada,
        restricoes: restricoes,
        timestamp: new Date().toISOString()
    };

    // 3. Animação do botão
    if (btnFinalizar) {
        btnFinalizar.style.background = '#4caf50';
        btnFinalizar.style.color = 'white';
    }

    // 4. Simular processamento e salvar
    setTimeout(() => {
        // Salva o mesmo objeto de pedido em ambos os locais
        salvarPedidoNoHistoricoDoAtendente(pedidoFinalizado);
        salvarPedidoParaPaginaDePedidos(pedidoFinalizado);

        mostrarNotificacao('Pedido realizado com sucesso!');
        resetarPedido();

        if (btnFinalizar) {
            btnFinalizar.style.background = '';
            btnFinalizar.style.color = '';
            btnFinalizar.textContent = 'FINALIZAR';
        }
    }, 1000);
}


// --- FUNÇÕES DE SALVAMENTO (CORRIGIDAS) ---

/**
 * Salva o pedido no histórico específico do atendente.
 * @param {object} pedido - O objeto completo do pedido.
 */
function salvarPedidoNoHistoricoDoAtendente(pedido) {
    const historico = JSON.parse(localStorage.getItem('historicoPedidos')) || [];
    historico.push(pedido);
    localStorage.setItem('historicoPedidos', JSON.stringify(historico));
    console.log("Pedido salvo no histórico do atendente:", pedido);
}

/**
 * Converte e salva o pedido no formato esperado pela página de "Pedidos".
 * @param {object} pedido - O objeto completo do pedido.
 */
function salvarPedidoParaPaginaDePedidos(pedido) {
    try {
        // Converte o formato dos produtos para o da página de pedidos
        const itensPorCategoria = { hamburgueres: [], hotdogs: [], bebidas: [] };
        for (const produto of Object.values(pedido.produtos)) {
            const item = {
                nome: produto.nome,
                quantidade: produto.quantidade,
                valor: produto.preco,
                total: produto.preco * produto.quantidade,
                restricoes: produto.restricoes
            };
            // ✅ CORREÇÃO APLICADA AQUI
            if (produto.categoria === 'Hambúrgueres') {
                itensPorCategoria.hamburgueres.push(item);
            } else if (produto.categoria === 'HotDog') { // Corrigido de 'HotDogs' para 'HotDog'
                itensPorCategoria.hotdogs.push(item);
            } else if (produto.categoria === 'Bebidas') {
                itensPorCategoria.bebidas.push(item);
            }
        }

        // Cria o objeto no formato final
        const pedidoFormatado = {
            id: pedido.id, // Usa o mesmo ID
            fonte: 'atendente',
            nome: pedido.nomeCliente,
            itens: itensPorCategoria,
            pagamento: obterNomePagamento(pedido.formaPagamento),
            restricoes: pedido.restricoes,
            total: pedido.total,
            timestamp: pedido.timestamp,
            data: new Date(pedido.timestamp).toLocaleDateString('pt-BR'),
            hora: new Date(pedido.timestamp).toLocaleTimeString('pt-BR')
        };

        const pedidosSalvos = JSON.parse(localStorage.getItem("pedidosSalvos")) || [];

        // Adiciona apenas se não existir (segurança extra)
        if (!pedidosSalvos.some(p => p.id === pedidoFormatado.id)) {
            pedidosSalvos.push(pedidoFormatado);
            localStorage.setItem("pedidosSalvos", JSON.stringify(pedidosSalvos));
            console.log("Pedido salvo para a página de Pedidos:", pedidoFormatado);
        }

    } catch (error) {
        console.error("Erro ao salvar pedido para a página de Pedidos:", error);
    }
}


// --- FUNÇÕES AUXILIARES E DE INTERFACE (sem alterações críticas) ---

function atualizarListaProdutos() {
    const listaProdutos = document.getElementById('lista-produtos');
    if (!listaProdutos) return;

    if (Object.keys(pedidoAtual.produtos).length === 0) {
        listaProdutos.innerHTML = '<div class="lista-vazia">Nenhum produto adicionado ainda</div>';
        return;
    }

    listaProdutos.innerHTML = Object.entries(pedidoAtual.produtos).map(([codigo, produto]) => `
        <div class="produto-adicionado">
            <div class="produto-adicionado-info">
                <div class="produto-adicionado-nome">${produto.nome}</div>
                <div class="produto-adicionado-codigo">COD ${codigo} - R$${produto.preco.toFixed(2).replace('.', ',')}</div>
            </div>
            <div class="produto-adicionado-quantidade">
                <button class="btn-quantidade" onclick="alterarQuantidade(${codigo}, -1)">−</button>
                <span class="quantidade-display">${produto.quantidade}</span>
                <button class="btn-quantidade" onclick="alterarQuantidade(${codigo}, 1)">+</button>
            </div>
        </div>
    `).join('');
    
}

function alterarQuantidade(codigo, delta) {
    if (pedidoAtual.produtos[codigo]) {
        pedidoAtual.produtos[codigo].quantidade += delta;
        if (pedidoAtual.produtos[codigo].quantidade <= 0) {
            delete pedidoAtual.produtos[codigo];
        }
        atualizarListaProdutos();
        calcularTotal();
    }
}

function calcularTotal() {
    pedidoAtual.total = Object.values(pedidoAtual.produtos).reduce((total, produto) => {
        return total + (produto.preco * produto.quantidade);
    }, 0);

    const totalElement = document.getElementById('total');
    if (totalElement) {
        totalElement.textContent = `R$${pedidoAtual.total.toFixed(2).replace('.', ',')}`;
    }
}

function selecionarPagamento(tipo) {
    document.querySelectorAll(".pagamento-btn").forEach(btn => btn.classList.remove("selected"));
    const btnSelecionado = document.querySelector(`[data-pagamento="${tipo}"]`);
    if (btnSelecionado) {
        btnSelecionado.classList.add("selected");
    }
    formaPagamentoSelecionada = tipo;
}

function resetarPedido() {
    pedidoAtual = { produtos: {}, nomeCliente: '', formaPagamento: '', restricoes: '', total: 0 };
    formaPagamentoSelecionada = null;

    const nomeClienteInput = document.getElementById('nome-cliente');
    if (nomeClienteInput) nomeClienteInput.value = '';
    const restricoesInput = document.getElementById('observacoes');
    if (restricoesInput) restricoesInput.value = '';


    document.querySelectorAll('.pagamento-btn').forEach(btn => btn.classList.remove('selected'));

    atualizarListaProdutos();
    calcularTotal();
}

function mostrarNotificacao(mensagem, tipo = 'sucesso') {
    const notificacao = document.getElementById('notificacao');
    if (notificacao) {
        notificacao.textContent = mensagem;
        notificacao.className = `notificacao ${tipo} show`;
        setTimeout(() => notificacao.classList.remove('show'), 3000);
    } else {
        alert(mensagem);
    }
}

function obterNomePagamento(tipo) {
    const nomes = {
        "pix": "PIX",
        "debito": "Cartão de Débito",
        "credito": "Cartão de Crédito",
        "dinheiro": "Dinheiro"
    };
    return nomes[tipo] || tipo;
}

function atualizarProdutosDinamicos() {
    // Esta função adiciona produtos cadastrados dinamicamente à interface
    document.querySelectorAll('.categoria').forEach(categoriaElement => {
        const tituloCategoria = categoriaElement.querySelector('h2').textContent;
        let categoriaNormalizada = tituloCategoria.replace('S', '').replace('-', '');

        Object.entries(produtos).forEach(([cod, produto]) => {
            if (!produtosFixos[cod] && produto.categoria.toLowerCase() === categoriaNormalizada.toLowerCase()) {
                if (!categoriaElement.querySelector(`[data-codigo="${cod}"]`)) {
                    const produtoElement = document.createElement('div');
                    produtoElement.className = 'produto';
                    produtoElement.dataset.codigo = cod;
                    produtoElement.innerHTML = `
                        <div class="produto-codigo">COD ${cod}</div>
                        <div class="produto-info">
                            <span>${produto.nome}</span>
                            <div class="pontos"></div>
                            <span>R$${produto.preco.toFixed(2).replace('.', ',')}</span>
                        </div>`;
                    categoriaElement.appendChild(produtoElement);
                }
            }
        });
    });
}

// --- INICIALIZAÇÃO ---

document.addEventListener('DOMContentLoaded', () => {
    console.log('Sistema de atendimento carregado!');
    carregarProdutosCadastrados();

    const codigoInput = document.getElementById('codigo');
    if (codigoInput) {
        codigoInput.focus();
        codigoInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                adicionarProdutoPorCodigo();
            }
        });
    }

    document.getElementById('btnFinalizar')?.addEventListener('click', finalizarPedidoCompleto);
});
