//Ler os produtos guardados no localStorage (se não houver nada, começa lista vazia)
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

let btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
let modalCarrinho = document.getElementById('modal-carrinho');
let btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');

function guardarCarrinho() {
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function atualizarContadorCarrinho() {
  if (btnAbrirCarrinho) {
    btnAbrirCarrinho.textContent = `Carrinho (${carrinho.length})`;
  }
}

if (btnAbrirCarrinho) {
  btnAbrirCarrinho.addEventListener('click', function () {
    if (carrinho.length === 0) {
      if (modalCarrinho) {
        modalCarrinho.showModal();
      }
    } else {
      if (window.location.pathname.includes('/detalhe-produto/')) {
        window.location.href = '../carrinho.html';
      } else {
        window.location.href = './carrinho.html';
      }
    }
  });
}

if (btnFecharCarrinho && modalCarrinho) {
  btnFecharCarrinho.addEventListener('click', function () {
    modalCarrinho.close();
  });
}

let listaCarrinho = document.getElementById('lista-carrinho');
let totalCarrinho = document.getElementById('total-carrinho');
let btnFinalizar = document.getElementById('btn-finalizar');
let modalPagamento = document.getElementById('modal-pagamento');

function renderizarPaginaCarrinho() {
  if (!listaCarrinho) return;

  listaCarrinho.innerHTML = '';

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = `
      <div id="carrinho-vazio" class="card border-0 shadow-sm rounded-4 p-5 text-center">
        <h2 class="h5 fw-bold mb-2">O teu carrinho está vazio</h2>
        <p class="text-body-secondary small mb-4">Escolhe a tua trotinete e personaliza-a em 3D antes de avançar.</p>
        <div>
          <a href="./index.html" class="btn btn-primary btn-sm px-4">Explorar catálogo</a>
        </div>
      </div>
    `;
    if (totalCarrinho) totalCarrinho.textContent = '0 €';
    if (btnFinalizar) btnFinalizar.disabled = true;
    return;
  }

  let total = 0;

  carrinho.forEach(function (item, indice) {
    total += Number(item.preco) || 0;

    let cartao = document.createElement('div');
    cartao.className = 'card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-3';
    cartao.innerHTML = `
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 class="h6 fw-bold mb-1">${item.nome}</h3>
          <p class="text-body-secondary small mb-0">${item.detalhes || 'Configuração personalizada'}</p>
        </div>
        <div class="d-flex align-items-center gap-3">
          <span class="fw-bold fs-5">${item.preco} €</span>
          <button type="button" class="btn btn-outline-danger btn-sm btn-remover" data-indice="${indice}">Remover</button>
        </div>
      </div>
    `;
    listaCarrinho.appendChild(cartao);
  });

  if (totalCarrinho) totalCarrinho.textContent = `${total} €`;
  if (btnFinalizar) btnFinalizar.disabled = false;

  // Ligar o clique a cada botão "Remover"
  let botoesRemover = listaCarrinho.querySelectorAll('.btn-remover');
  botoesRemover.forEach(function (botao) {
    botao.addEventListener('click', function () {
      let indice = Number(botao.getAttribute('data-indice'));
      carrinho.splice(indice, 1);
      guardarCarrinho();
      atualizarContadorCarrinho();
      renderizarPaginaCarrinho();
    });
  });
}

//Finalizar compra
if (btnFinalizar && modalPagamento) {
  btnFinalizar.addEventListener('click', function () {
    if (carrinho.length === 0) return;

    carrinho = [];
    guardarCarrinho();
    atualizarContadorCarrinho();
    renderizarPaginaCarrinho();
    modalPagamento.showModal();
  });
}

function adicionarAoCarrinho(produto) {
  carrinho.push(produto);
  guardarCarrinho();
  atualizarContadorCarrinho();
}

atualizarContadorCarrinho();
renderizarPaginaCarrinho();