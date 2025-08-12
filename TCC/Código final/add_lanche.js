// Array para armazenar os produtos cadastrados
let produtos = [];

// Função para voltar (simula navegação)
function goBack() {
    if (confirm('Tem certeza que deseja voltar? Os dados não salvos serão perdidos.')) {
        window.history.back();
    }
}

// Função para preview da imagem
function previewImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('imagePreview');
    const uploadArea = document.querySelector('.image-upload-area');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            if (uploadArea) uploadArea.style.display = 'none';
        };
        reader.readAsDataURL(file);
    } else {
        if (preview) preview.style.display = 'none';
        if (uploadArea) uploadArea.style.display = 'flex';
    }
}

// Função para formatar o preço
function formatPrice(input) {
    let value = input.value.replace(/\D/g, '');
    if (value) {
        value = (parseInt(value) / 100).toFixed(2);
        input.value = 'R$ ' + value.replace('.', ',');
    }
}

// Função para converter preço string para número
function parsePrice(priceString) {
    if (!priceString) return 0;
    return parseFloat(priceString.replace(/[R$\s]/g, '').replace(',', '.')) || 0;
}

// Função para validar o formulário
function validateForm(formData) {
    const errors = [];
    if (!formData.cod || formData.cod.trim() === '') errors.push('COD é obrigatório');
    if (!formData.categoria || formData.categoria === '') errors.push('Categoria é obrigatória');
    if (!formData.nome || formData.nome.trim() === '') errors.push('Nome do lanche é obrigatório');
    if (!formData.preco || formData.preco.trim() === '') errors.push('Preço é obrigatório');
    // Valida se a imagem não é a padrão
    if (!formData.imagem || formData.imagem.endsWith('#') || formData.imagem.includes('placeholder')) {
        errors.push('Imagem é obrigatória');
    }
    return errors;
}

// Função para limpar o formulário
function clearForm() {
    document.getElementById('formulario').reset();
    const preview = document.getElementById('imagePreview');
    const uploadArea = document.querySelector('.image-upload-area');
    if (preview) {
        preview.src = '#';
        preview.style.display = 'none';
    }
    if (uploadArea) {
        uploadArea.style.display = 'flex';
    }
}

// Função para salvar produto
function saveProduct(productData) {
    const timestamp = Date.now();
    const productId = `${productData.nome.toLowerCase().replace(/[^a-z0-9]/g, '')}-${timestamp}`;
    const precoNumerico = parsePrice(productData.preco);
    
    const produtoFormatado = {
        id: productId,
        cod: parseInt(productData.cod),
        nome: productData.nome,
        categoria: productData.categoria,
        ingredientes: productData.ingredientes,
        preco: precoNumerico,
        valor: precoNumerico,
        imagem: productData.imagem,
        createdAt: new Date().toISOString(),
        ativo: true
    };
    
    produtos.push(produtoFormatado);
    localStorage.setItem('produtosCadastrados', JSON.stringify(produtos));
    
    salvarParaAtendente(produtoFormatado);
    
    console.log('Produto salvo:', produtoFormatado);
}

// Função para salvar no formato do atendente.js
function salvarParaAtendente(produto) {
    let produtosAtendente = JSON.parse(localStorage.getItem('produtosAtendente')) || {};
    produtosAtendente[produto.cod] = {
        nome: produto.nome,
        preco: produto.preco,
        categoria: produto.categoria
    };
    localStorage.setItem('produtosAtendente', JSON.stringify(produtosAtendente));
}

/**
 * ✅ FUNÇÃO CORRIGIDA
 * Cria o elemento <div>, adiciona as classes corretas para a animação
 * e o remove após alguns segundos.
 */
function showSuccessMessage() {
    // 1. Cria um elemento <div>, não <notificacao>
    const notification = document.createElement('div');
    notification.className = 'notificacao';
    notification.textContent = 'Produto cadastrado com sucesso!';
    document.body.appendChild(notification);

    // 2. Adiciona a classe 'show' para ativar a animação de entrada do CSS
    // Usamos um pequeno timeout para garantir que o navegador aplique a transição
    setTimeout(() => {
        notification.classList.add('show');
    }, 10); // 10 milissegundos é suficiente

    // 3. Remove a notificação após 3 segundos
    setTimeout(() => {
        notification.classList.remove('show'); // Animação de saída
        // Espera a animação de saída terminar antes de remover o elemento do DOM
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 500); // 500ms (tempo da transição + margem)
    }, 3000);
}


// Event listener para o formulário
document.addEventListener('DOMContentLoaded', function() {
    const savedProducts = localStorage.getItem('produtosCadastrados');
    if (savedProducts) {
        try {
            produtos = JSON.parse(savedProducts);
        } catch (e) {
            console.error("Erro ao carregar produtos salvos:", e);
            produtos = [];
        }
    }
    
    const precoInput = document.getElementById('preco');
    if (precoInput) {
        precoInput.addEventListener('input', () => formatPrice(precoInput));
    }
    
    const formulario = document.getElementById('formulario');
    if (formulario) {
        formulario.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                cod: document.getElementById('cod').value,
                categoria: document.getElementById('categoria').value,
                nome: document.getElementById('nome').value,
                ingredientes: document.getElementById('ingredientes').value,
                preco: document.getElementById('preco').value,
                imagem: document.getElementById('imagePreview').src
            };
            
            const errors = validateForm(formData);
            if (errors.length > 0) {
                alert('Erros encontrados:\n' + errors.join('\n'));
                return;
            }
            
            if (produtos.some(p => p.cod == formData.cod)) {
                alert('Já existe um produto com este COD. Por favor, use um COD diferente.');
                return;
            }
            
            saveProduct(formData);
            showSuccessMessage(); // Agora esta função funcionará corretamente
            clearForm();
        });
    }
});