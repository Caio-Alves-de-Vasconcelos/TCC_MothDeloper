// Variáveis globais
let pedidoAtualIndex = 0;
let todosPedidos = [];

/**
 * ✅ FUNÇÃO PRINCIPAL CORRIGIDA E SIMPLIFICADA
 * Carrega todos os pedidos de uma única fonte confiável.
 */
function carregarPedidos() {
    try {
        console.log("🔄 Carregando pedidos...");
        
        // 1. Acessa a lista principal de pedidos salvos. Esta é nossa única fonte de verdade.
        const pedidosSalvos = JSON.parse(localStorage.getItem("pedidosSalvos")) || [];
        console.log(`📋 Encontrados ${pedidosSalvos.length} pedidos em 'pedidosSalvos'.`);

        // 2. Ordena os pedidos por data (o mais recente primeiro)
        pedidosSalvos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // 3. Remove duplicatas por ID (medida de segurança final)
        // Isso garante que cada pedido seja único, mesmo que tenha sido salvo incorretamente.
        todosPedidos = pedidosSalvos.filter((pedido, index, self) =>
            index === self.findIndex((p) => p.id === pedido.id)
        );

        console.log(`✅ Total de pedidos únicos carregados: ${todosPedidos.length}`);
        
        // 4. Exibe o pedido mais recente ou a tela de vazio
        if (todosPedidos.length > 0) {
            pedidoAtualIndex = 0;
            exibirPedido(todosPedidos[pedidoAtualIndex]);
            atualizarNavegacao();
            atualizarContador();
        } else {
            mostrarPedidoVazio();
        }

    } catch (error) {
        console.error("Erro ao carregar pedidos:", error);
        mostrarErro();
    }
}

/**
 * Exibe os detalhes de um pedido na tela.
 * @param {object} pedido O objeto do pedido a ser exibido.
 */
function exibirPedido(pedido) {
    if (!pedido) return;

    console.log("📄 Exibindo pedido:", pedido);
    
    document.getElementById('loading').style.display = 'none';
    document.getElementById('erro').style.display = 'none';
    document.getElementById('pedido-vazio').style.display = 'none';
    document.getElementById('pedido-content').style.display = 'block';

    // Preenche os dados do pedido
    document.getElementById('nome-cliente').textContent = pedido.nome || 'Não informado';
    document.getElementById('forma-pagamento').textContent = pedido.pagamento || 'Não informado';
    document.getElementById('restricoes').textContent = pedido.restricoes || 'Nenhuma';
    document.getElementById('total-valor').textContent = `R$ ${(pedido.total || 0).toFixed(2).replace('.', ',')}`;
    document.getElementById('timestamp').textContent = `Pedido realizado em ${pedido.data} às ${pedido.hora}`;

    // Preenche o badge da fonte (Atendente ou App)
    const fonteBadge = document.getElementById('fonte-badge');
    if (fonteBadge) {
        fonteBadge.textContent = pedido.fonte === 'atendente' ? 'Atendente' : 'App Cliente';
        fonteBadge.className = `fonte-pedido fonte-${pedido.fonte}`;
    }

    // Preenche as listas de itens
    preencherCategoria('hamburgueres-lista', pedido.itens?.hamburgueres || []);
    preencherCategoria('hotdogs-lista', pedido.itens?.hotdogs || []);
    preencherCategoria('bebidas-lista', pedido.itens?.bebidas || []);
}

/**
 * Preenche a lista de itens de uma determinada categoria.
 * @param {string} elementId O ID do elemento da lista (ul/div).
 * @param {Array} itens A lista de itens da categoria.
 */
function preencherCategoria(elementId, itens) {
    const container = document.getElementById(elementId);
    if (!container) return;
    
    container.innerHTML = ''; // Limpa a lista anterior

    if (itens.length === 0) {
        container.innerHTML = '<div class="item-pedido">Nenhum item</div>';
        return;
    }

    itens.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item-pedido';
        const quantidadeTexto = item.quantidade > 1 ? `${item.quantidade}un` : '1un';
        itemDiv.textContent = `${item.nome || 'Item sem nome'} - ${quantidadeTexto}`;
        container.appendChild(itemDiv);
    });
}


// --- FUNÇÕES DE INTERFACE E NAVEGAÇÃO ---

function mostrarPedidoVazio() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('pedido-content').style.display = 'none';
    document.getElementById('pedido-vazio').style.display = 'block';
}

function mostrarErro() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('pedido-content').style.display = 'none';
    document.getElementById('erro').style.display = 'block';
}

function atualizarNavegacao() {
    const btnAnterior = document.getElementById('btn-anterior');
    const btnProximo = document.getElementById('btn-proximo');

    if (btnAnterior) btnAnterior.disabled = pedidoAtualIndex <= 0;
    if (btnProximo) btnProximo.disabled = pedidoAtualIndex >= todosPedidos.length - 1;
}

function atualizarContador() {
    const contadorElement = document.getElementById('contador-pedidos');
    if (!contadorElement) return;

    if (todosPedidos.length > 1) {
        contadorElement.style.display = 'block';
        document.getElementById('pedido-atual').textContent = pedidoAtualIndex + 1;
        document.getElementById('total-pedidos').textContent = todosPedidos.length;
    } else {
        contadorElement.style.display = 'none';
    }
}

function pedidoAnterior() {
    if (pedidoAtualIndex > 0) {
        pedidoAtualIndex--;
        exibirPedido(todosPedidos[pedidoAtualIndex]);
        atualizarNavegacao();
        atualizarContador();
    }
}

function proximoPedido() {
    if (pedidoAtualIndex < todosPedidos.length - 1) {
        pedidoAtualIndex++;
        exibirPedido(todosPedidos[pedidoAtualIndex]);
        atualizarNavegacao();
        atualizarContador();
    }
}

function imprimirPedido() {
    window.print();
}

function limparHistorico() {
    if (confirm('Deseja limpar todo o histórico de pedidos? Esta ação não pode ser desfeita.')) {
        localStorage.removeItem("pedidosSalvos");
        localStorage.removeItem("historicoPedidos"); // Limpa o backup antigo também
        console.log("🗑️ Histórico de pedidos limpo.");
        todosPedidos = [];
        mostrarPedidoVazio();
        atualizarNavegacao();
        atualizarContador();
    }
}

// --- INICIALIZAÇÃO ---

document.addEventListener('DOMContentLoaded', function () {
    console.log("Página de pedidos carregada.");
    carregarPedidos();

    // Adiciona os listeners aos botões
    document.getElementById('btn-anterior')?.addEventListener('click', pedidoAnterior);
    document.getElementById('btn-proximo')?.addEventListener('click', proximoPedido);
    document.getElementById('btn-imprimir')?.addEventListener('click', imprimirPedido);
    document.getElementById('btn-limpar')?.addEventListener('click', limparHistorico);
    document.getElementById('btn-recarregar')?.addEventListener('click', carregarPedidos);
});
