// script_cardapio.js (CORRIGIDO)

// Produtos fixos originais do cardápio
const produtosFixos = [
    { id: 'xtudo', nome: 'X-Tudo', valor: 15.90, imagem: 'imagens/Img_x_tudo.png', categoria: 'Hambúrgueres', ingredientes: 'Pão, carne de hambúrguer, maionese, salada, bacon, costela e ovo.' },
    { id: 'xbacon', nome: 'X-Bacon', valor: 15.90, imagem: 'imagens/Img_x_bacon.png', categoria: 'Hambúrgueres', ingredientes: 'Pão, carne de hambúrguer, salada e maionese.' },
    { id: 'xsalada', nome: 'X-Salada', valor: 15.90, imagem: 'imagens/Img_x_salada.png', categoria: 'Hambúrgueres', ingredientes: 'Pão, carne de hambúrguer, maionese e bacon.' },
    { id: 'xcostela', nome: 'X-Costela', valor: 15.90, imagem: 'imagens/Img_x_costela.png', categoria: 'Hambúrgueres', ingredientes: 'Pão, carne de hambúrguer, maionese e costela.' },
    { id: 'dogMostarda', nome: 'Dogão Mostarda', valor: 13.90, imagem: 'imagens/Img_Dog_mostard.png', categoria: 'HotDog', ingredientes: 'Pão de hotdog, salsicha e mostarda.' },
    { id: 'dogAcebolado', nome: 'Dogão Acebolado', valor: 13.90, imagem: 'imagens/Img_Dog_Acebo.png', categoria: 'HotDog', ingredientes: 'Pão de hotdog, salsicha e cebola.' },
    { id: 'dogCalabresa', nome: 'Dogão c/ Calabresa', valor: 13.90, imagem: 'imagens/Img_Dog_calabr.png', categoria: 'HotDog', ingredientes: 'Pão de hotdog, salsicha e calabresa.' },
    { id: 'sucLaranja', nome: 'Suco de Laranja', valor: 10.00, imagem: 'imagens/Img_suco.png', categoria: 'Bebidas', ingredientes: '' },
    { id: 'refriCola', nome: 'Refrigerante de Cola', valor: 6.50, imagem: 'imagens/Img_refri_cola.png', categoria: 'Bebidas', ingredientes: '' },
    { id: 'refriGuara', nome: 'Refrigerante de Guaraná', valor: 6.50, imagem: 'imagens/Img_refri_guara.png', categoria: 'Bebidas', ingredientes: '' }
];

// Array completo de produtos (fixos + cadastrados)
let produtos = [...produtosFixos];
// Mapeamento de IDs de produtos para seus índices no array `produtos`
let produtoIdToIndex = {};
// Estado das quantidades
let quantidades = [];

// --- FUNÇÕES DE INICIALIZAÇÃO E RENDERIZAÇÃO ---

function carregarProdutosCadastrados() {
    const produtosCadastrados = JSON.parse(localStorage.getItem('produtosCadastrados')) || [];
    produtos = [...produtosFixos]; // Reseta para evitar duplicação ao recarregar

    produtosCadastrados.forEach(produto => {
        if (produto.ativo !== false && !produtos.some(p => p.id === produto.id)) {
            produtos.push({
                id: produto.id || gerarIdUnico(produto.nome),
                nome: produto.nome,
                valor: parseFloat(produto.preco || produto.valor || 0),
                imagem: produto.imagem || 'imagens/produto_default.png',
                categoria: produto.categoria,
                ingredientes: produto.ingredientes || produto.descricao || ''
            });
        }
    });
    atualizarMapeamento();
}

function gerarIdUnico(nome) {
    return nome.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 10) + Date.now().toString().slice(-5);
}

function atualizarMapeamento() {
    produtoIdToIndex = {};
    produtos.forEach((produto, index) => {
        produtoIdToIndex[produto.id] = index;
    });
    quantidades = new Array(produtos.length).fill(0);
}

/**
 * ✅ FUNÇÃO CORRIGIDA
 * Renderiza os produtos cadastrados nas categorias corretas.
 */
function renderizarProdutos() {
    // Limpa apenas os produtos dinâmicos para não recriar os fixos
    document.querySelectorAll('.produto.dinamico').forEach(el => el.remove());

    // Mapeamento explícito das categorias para os IDs dos contêineres no HTML
    const categoriaParaId = {
        'Hambúrgueres': 'hamburgueres',
        'HotDog': 'hotdogs',
        'Bebidas': 'bebidas'
    };

    produtos.forEach(produto => {
        const isFixo = produtosFixos.some(p => p.id === produto.id);
        if (!isFixo) {
            // Encontra o ID do contêiner usando o mapeamento
            const containerId = categoriaParaId[produto.categoria];
            
            if (containerId) {
                const container = document.getElementById(containerId);
                if (container) {
                    const produtoElement = criarElementoProduto(produto);
                    produtoElement.classList.add('dinamico');
                    container.appendChild(produtoElement);
                } else {
                    console.warn(`Contêiner com ID '${containerId}' não encontrado para a categoria '${produto.categoria}'.`);
                }
            } else {
                console.warn(`Categoria '${produto.categoria}' não tem um contêiner mapeado.`);
            }
        }
    });
}


function criarElementoProduto(produto) {
    const produtoDiv = document.createElement('div');
    produtoDiv.className = 'produto';
    const temDescricao = produto.ingredientes && produto.ingredientes.trim().length > 0;

    produtoDiv.innerHTML = `
        <img src="${produto.imagem}" alt="${produto.nome}" onerror="this.src='imagens/produto_default.png'">
        <div class="produto-info">
            <div class="produto-descricao">
                <span>${produto.nome}</span>
                <div class="pontos"></div>
                <span>R$${produto.valor.toFixed(2).replace('.', ',')}</span>
            </div>
            ${temDescricao ? `<p>${produto.ingredientes}</p>` : ''}
        </div>
        <div class="quantidade">
            <button class="quant-btn" onclick="subtrairQuant('${produto.id}')">−</button>
            <span class="quant-display" id="${produto.id}-quant">0</span>
            <button class="quant-btn" onclick="adicionarQuant('${produto.id}')">+</button>
        </div>
    `;
    return produtoDiv;
}

// --- FUNÇÕES DE INTERAÇÃO (CARRINHO) ---

function adicionarQuant(produtoId) {
    const index = produtoIdToIndex[produtoId];
    if (index !== undefined) {
        quantidades[index]++;
        atualizarDisplay(produtoId, index);
        mostrarNotificacao(`${produtos[index].nome} adicionado!`);
    }
}

function subtrairQuant(produtoId) {
    const index = produtoIdToIndex[produtoId];
    if (index !== undefined && quantidades[index] > 0) {
        quantidades[index]--;
        atualizarDisplay(produtoId, index);
    }
}

function atualizarDisplay(produtoId, index) {
    const display = document.getElementById(`${produtoId}-quant`);
    if (display) {
        display.textContent = quantidades[index];
        display.classList.add('atualizado');
        setTimeout(() => display.classList.remove('atualizado'), 200);
    }
    atualizarTotal();
}

function atualizarTotal() {
    const total = produtos.reduce((acc, produto, index) => acc + (produto.valor * quantidades[index]), 0);
    document.getElementById('total').textContent = `R$${total.toFixed(2).replace('.', ',')}`;
    return total;
}

function enviarCarrinho(event) {
    const itensParaEnviar = [];
    
    for (let i = 0; i < produtos.length; i++) {
        if (quantidades[i] > 0) {
            itensParaEnviar.push({
                id: produtos[i].id,
                nome: produtos[i].nome,
                valor: produtos[i].valor,
                imagem: produtos[i].imagem,
                ingredientes: produtos[i].ingredientes,
                quantidade: quantidades[i],
                categoria: produtos[i].categoria // Importante para a página de finalização
            });
        }
    }

    if (itensParaEnviar.length === 0) {
        alert("Seu carrinho está vazio! Adicione pelo menos um item.");
        event.preventDefault();
        return;
    }

    const carrinhoParaSalvar = {
        itens: itensParaEnviar,
        total: atualizarTotal()
    };

    localStorage.setItem('carrinhoFinalizacao', JSON.stringify(carrinhoParaSalvar));
    console.log("Carrinho enviado para finalização:", carrinhoParaSalvar);
}


// --- FUNÇÕES AUXILIARES E DE CICLO DE VIDA ---

function mostrarNotificacao(mensagem) {
    const notificacao = document.getElementById('notificacao');
    notificacao.textContent = mensagem;
    notificacao.classList.add('show');
    setTimeout(() => notificacao.classList.remove('show'), 2000);
}

function carregarDadosSalvos() {
    const dadosSalvos = JSON.parse(localStorage.getItem('carrinhoFinalizacao') || '{}');
    if (dadosSalvos.itens) {
        quantidades.fill(0);
        dadosSalvos.itens.forEach(item => {
            const index = produtoIdToIndex[item.id];
            if (index !== undefined) {
                quantidades[index] = item.quantidade;
                atualizarDisplay(item.id, index);
            }
        });
    }
    atualizarTotal();
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('Cardápio carregado!');
    carregarProdutosCadastrados();
    renderizarProdutos();
    carregarDadosSalvos();
    
    const botaoCarrinho = document.querySelector('.carrinho');
    botaoCarrinho.addEventListener('click', enviarCarrinho);
});

window.addEventListener('beforeunload', (event) => {
    const itensNoCarrinho = quantidades.some(q => q > 0);
    if (itensNoCarrinho) {
        enviarCarrinho(event);
    }
});
