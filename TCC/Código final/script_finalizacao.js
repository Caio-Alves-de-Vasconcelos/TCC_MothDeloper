// script_finalizacao.js (CORRIGIDO E VALIDADO)

let carrinhoAtual = { itens: [], total: 0 };
let formaPagamentoSelecionada = null;

// --- FUNÇÕES DE CARREGAMENTO E EXIBIÇÃO DO CARRINHO ---

function carregarDadosCarrinho() {
    const dadosSalvos = localStorage.getItem("carrinhoFinalizacao");
    if (!dadosSalvos) {
        mostrarCarrinhoVazio();
        return;
    }
    try {
        carrinhoAtual = JSON.parse(dadosSalvos);
        if (!carrinhoAtual.itens || carrinhoAtual.itens.length === 0) {
            mostrarCarrinhoVazio();
            return;
        }
        exibirItensCarrinho(carrinhoAtual.itens);
        exibirTotal(carrinhoAtual.total);
    } catch (erro) {
        console.error("Erro ao carregar dados do carrinho:", erro);
        mostrarCarrinhoVazio();
    }
}

function mostrarCarrinhoVazio() {
    document.getElementById("carregando").style.display = "none";
    document.getElementById("carrinho-vazio").style.display = "block";
    document.getElementById("itens-carrinho").style.display = "none";
    document.getElementById("total").textContent = "R$0,00";
    const btnFinalizar = document.getElementById("btnFinalizar");
    if (btnFinalizar) btnFinalizar.disabled = true;
}

function exibirItensCarrinho(itens) {
    const container = document.getElementById("itens-carrinho");
    container.innerHTML = "";
    itens.forEach((item, indice) => {
        container.appendChild(criarElementoItemCarrinho(item, indice));
    });
    document.getElementById("carregando").style.display = "none";
    container.style.display = "flex";
}

function criarElementoItemCarrinho(item, indice) {
    const divItem = document.createElement("div");
    divItem.className = "produto";
    divItem.style.animationDelay = `${indice * 0.1}s`;
    const descricao = item.ingredientes || "";
    const imagemSrc = item.imagem || "imagens/produto_default.png";
    divItem.innerHTML = `
        <img src="${imagemSrc}" alt="${item.nome}" onerror="this.src='imagens/produto_default.png'">
        <div class="produto-info">
            <div class="produto-descricao">
                <span>${item.nome}</span>
                <div class="pontos"></div>
                <span>R$${item.valor.toFixed(2).replace(".", ",")}</span>
            </div>
            <p>${descricao}</p>
        </div>
        <div class="quantidade">
            <span class="quant-display">${item.quantidade}</span>
        </div>
    `;
    return divItem;
}

function exibirTotal(total) {
    const elementoTotal = document.getElementById("total");
    if (elementoTotal) {
        elementoTotal.textContent = `R$${(total || 0).toFixed(2).replace(".", ",")}`;
    }
}

// --- LÓGICA DE DETALHAMENTO E FINALIZAÇÃO ---

function selecionarPagamento(tipo) {
    document.querySelectorAll(".pagamento-btn").forEach(btn => btn.classList.remove("selected"));
    document.querySelector(`[data-pagamento="${tipo}"]`).classList.add("selected");
    formaPagamentoSelecionada = tipo;
    validarFormulario();
}

function validarFormulario() {
    const nome = document.getElementById("nome").value.trim();
    const btnFinalizar = document.getElementById("btnFinalizar");
    const temItens = carrinhoAtual.itens && carrinhoAtual.itens.length > 0;
    btnFinalizar.disabled = !(nome && formaPagamentoSelecionada && temItens);
}

/**
 * ✅ FUNÇÃO PRINCIPAL CORRIGIDA
 * Valida, salva o pedido e apenas mostra a notificação.
 */
function finalizarPedido() {
    const nome = document.getElementById("nome").value.trim();
    const restricoes = document.getElementById("retirar-pedido").value.trim();

    if (!nome) { alert("Por favor, informe como gostaria de ser chamado."); return; }
    if (!formaPagamentoSelecionada) { alert("Por favor, selecione uma forma de pagamento."); return; }
    if (!carrinhoAtual.itens || carrinhoAtual.itens.length === 0) { alert("Seu carrinho está vazio!"); return; }

    const btnFinalizar = document.getElementById("btnFinalizar");
    btnFinalizar.disabled = true;

    btnFinalizar.style.background = '#4caf50';
    btnFinalizar.style.color = 'white';

    const pedidoParaSalvar = {
        id: Date.now(),
        fonte: 'App Cliente',
        nome: nome,
        itens: {
            hamburgueres: carrinhoAtual.itens.filter(i => i.categoria === 'Hambúrgueres'),
            hotdogs: carrinhoAtual.itens.filter(i => i.categoria === 'HotDog'),
            bebidas: carrinhoAtual.itens.filter(i => i.categoria === 'Bebidas')
        },
        pagamento: obterNomePagamento(formaPagamentoSelecionada),
        restricoes: restricoes || "Nenhuma",
        total: carrinhoAtual.total,
        timestamp: new Date().toISOString(),
        data: new Date().toLocaleDateString('pt-BR'),
        hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    const pedidosSalvos = JSON.parse(localStorage.getItem("pedidosSalvos") || "[]");
    pedidosSalvos.push(pedidoParaSalvar);
    localStorage.setItem("pedidosSalvos", JSON.stringify(pedidosSalvos));
    console.log("Pedido salvo com sucesso:", pedidoParaSalvar);

    localStorage.removeItem('carrinhoFinalizacao');

    // 1. Atualiza o campo da forma de pagamento dentro da notificação.
    const spanFormaPagamento = document.querySelector("#notification #forma-pagamento");
    spanFormaPagamento.textContent = obterNomePagamento(formaPagamentoSelecionada);

    // 2. Atualiza o campo do total dentro da notificação.
    const spanTotalNotificacao = document.querySelector("#notification #total");
    spanTotalNotificacao.textContent = `R$${carrinhoAtual.total.toFixed(2).replace(".", ",")}`;

    // Mostra a notificação de sucesso
    document.getElementById("notification").style.display = "block";
    // O formulário NÃO é limpo aqui.


}

// Função para atualizar interface com dados do pedido
function atualizarInterface() {
    const valorTotalElement = document.getElementById("total");
    const formaPagamentoElement = document.getElementById("forma-pagamento");
    
    // Atualizar total
    if (dadosPedido && dadosPedido.total > 0) {
        valorTotalElement.textContent = `R$${dadosPedido.total.toFixed(2).replace(".", ",")}`;
    } else {
        valorTotalElement.textContent = "R$0,00";
    }

    // Atualizar forma de pagamento
    if (formaPagamento) {
        formaPagamentoElement.textContent = formaPagamento;
    }

}

/**
 * Limpa todos os campos da página, preparando-a para o próximo pedido.
 */
function resetarPaginaFinalizacao() {
    carrinhoAtual = { itens: [], total: 0 };
    document.getElementById("nome").value = "";
    document.getElementById("retirar-pedido").value = "";
    document.querySelectorAll(".pagamento-btn").forEach(btn => btn.classList.remove("selected"));
    formaPagamentoSelecionada = null;
    const btnFinalizar = document.getElementById("btnFinalizar");
    btnFinalizar.textContent = "FINALIZAR";
    btnFinalizar.disabled = true;
     btnFinalizar.style.background = '';
    btnFinalizar.style.color = '';
    document.getElementById("notification").style.display = "none";
    mostrarCarrinhoVazio();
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

/**
 * ✅ FUNÇÃO CORRIGIDA
 * Esta função é chamada pelo 'onclick' do HTML e agora é a única
 * responsável por iniciar a limpeza da página.
 */
function closeNotification() {
    resetarPaginaFinalizacao();
    window.location.href = "index.html";
}

// --- INICIALIZAÇÃO ---

document.addEventListener("DOMContentLoaded", function () {
    console.log("Página de finalização carregada!");
    carregarDadosCarrinho();
    document.getElementById("nome").addEventListener("input", validarFormulario);
    document.getElementById("btnFinalizar").addEventListener("click", finalizarPedido);

    // IMPORTANTE: Associe a função ao evento de clique do botão 'X' aqui também,
    // para garantir que funcione corretamente.
    const closeButton = document.querySelector("#notification .close-button");
    if (closeButton) {
        closeButton.addEventListener("click", closeNotification);
    }
    
    validarFormulario();
});
