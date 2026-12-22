let inputPesquisa = document.getElementById('input-pesquisa');
let botoesFiltro = document.querySelectorAll('#filtros-categoria button');
let selectOrdenar = document.getElementById('ordenar');
let grelhaProdutos = document.getElementById('grelha-produtos');
let cartoesProduto = Array.from(document.querySelectorAll('.cartao-produto'));
let totalModelosSpan = document.getElementById('total-modelos');

//Carrinho
let modalCarrinho = document.getElementById('modal-carrinho');
let btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
let btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');

// Variável global para guardar o filtro ativo
let categoriaAtiva = 'todas';

//Função para filtrar e atualizar o catálogo
function atualizarCatalogo() {
  let termoPesquisa = inputPesquisa.value.toLowerCase().trim();
  let visiveis = 0;

  cartoesProduto.forEach(function (cartao) {
    let nome = cartao.dataset.nome;
    let categoria = cartao.dataset.categoria;

    let correspondePesquisa = nome.includes(termoPesquisa);
    let correspondeCategoria = (categoriaAtiva === 'todas' || categoria === categoriaAtiva);

    if (correspondePesquisa && correspondeCategoria) {
      cartao.hidden = false;
      visiveis++;
    } else {
      cartao.hidden = true;
    }
  });

  totalModelosSpan.innerHTML = visiveis;
}

//Eventos de pesquisa e botões de categoria
inputPesquisa.addEventListener('input', atualizarCatalogo);

botoesFiltro.forEach(function (botao) {
  botao.addEventListener('click', function () {
    categoriaAtiva = botao.dataset.categoria;

    botoesFiltro.forEach(function (b) {
      b.classList.remove('btn-primary');
      b.classList.add('btn-outline-secondary');
    });
    botao.classList.remove('btn-outline-secondary');
    botao.classList.add('btn-primary');

    atualizarCatalogo();
  });
});

//Ordenar por preço
selectOrdenar.addEventListener('change', function () {
  let criterio = selectOrdenar.value;
  let cartoesOrdenados = cartoesProduto.slice(); // cópia do vetor

  if (criterio === 'preco-asc') {
    cartoesOrdenados.sort(function (a, b) {
      return Number(a.dataset.preco) - Number(b.dataset.preco);
    });
  } else if (criterio === 'preco-desc') {
    cartoesOrdenados.sort(function (a, b) {
      return Number(b.dataset.preco) - Number(a.dataset.preco);
    });
  }

  cartoesOrdenados.forEach(function (cartao) {
    grelhaProdutos.appendChild(cartao);
  });
});

//Abrir e fechar o modelo do carrinho
btnAbrirCarrinho.addEventListener('click', function () {
  modalCarrinho.showModal();
});

btnFecharCarrinho.addEventListener('click', function () {
  modalCarrinho.close();
});