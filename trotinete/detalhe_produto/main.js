import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/RGBELoader.js';

// CENA INICIAL
let cena = new THREE.Scene();
cena.background = new THREE.Color('#f4f4f6'); // Cor de fundo inicial (Claro)

let camara = new THREE.PerspectiveCamera(70, 800 / 600, 0.1, 500);
let meuCanvas = document.getElementById('meuCanvas');
let renderer = new THREE.WebGLRenderer({ canvas: meuCanvas });
renderer.setSize(800, 600);
renderer.shadowMap.enabled = true;

// Posição da câmara
camara.position.set(1.5, 1, 2);

// CONTROLOS DE NAVEGAÇÃO 
let controlos = new OrbitControls(camara, renderer.domElement);
let modeloTrotinete = null;

let posicaoCamaraInicial = new THREE.Vector3();
let alvoInicial = new THREE.Vector3();
let corSelecionada = 'Grafite metalizado'; // Cor inicial/padrão

// ILUMINAÇÃO
// ILUMINAÇÃO (podes ajustar assim para destacar melhor a trotinete)
const luzDirecional = new THREE.PointLight('white', 40);
luzDirecional.position.set(5, 3, 5);
luzDirecional.castShadow = true;
cena.add(luzDirecional);

// Luz extra por trás para dar brilho nas arestas (rim light)
const luzTraseira = new THREE.DirectionalLight('white', 1.5);
luzTraseira.position.set(-5, 4, -5);
cena.add(luzTraseira);

const luzAmbiente = new THREE.AmbientLight('white', 1.5);
cena.add(luzAmbiente);

// RELÓGIO E MIXER DE ANIMAÇÃO
let relogio = new THREE.Clock();
let misturador = new THREE.AnimationMixer(cena);

// VARIÁVEIS DE ANIMAÇÃO
let clipes = [];
let acaoAtual = null;
let cenarios = {
  Andar: null,
  Circulo: null,
  Guiador50: null,
  Slide: null
};

// Chão invisível para apanhar a sombra da trotinete
let chaoGeometria = new THREE.PlaneGeometry(10, 10);
let chaoMaterial = new THREE.ShadowMaterial({ opacity: 0.35 });
let chao = new THREE.Mesh(chaoGeometria, chaoMaterial);
chao.rotation.x = -Math.PI / 2;
chao.position.y = 0; // Se as rodas estiverem a flutuar ou enterradas, ajusta este valor
chao.receiveShadow = true;
cena.add(chao);

//função para voltar pro fundo principal
function voltarEstudio() {
    if (selectAmbiente && selectAmbiente.value !== 'estudio') {
        selectAmbiente.value = 'estudio';
    }

    const modoEscuro = htmlElement.getAttribute('data-bs-theme') === 'dark';

    if (modoEscuro) {
        cena.background = new THREE.Color('#dde1e6');
        luzAmbiente.intensity = 1.6;
        luzTraseira.intensity = 1.5;
    } else {
        cena.background = new THREE.Color('#f4f4f6');
        luzAmbiente.intensity = 1.5;
        luzTraseira.intensity = 1.5;
    }

    cena.environment = null;
    cena.backgroundBlurriness = 0;
}

// CARREGAMENTO DO MODELO GLTF
let carregador = new GLTFLoader();
let rgbeLoader = new RGBELoader();

carregador.load('./blender/ficheiro_gltf/Trotinete.gltf', function (gltf) {
  cena.add(gltf.scene);

  gltf.scene.traverse(function (o) {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; console.log('Peça:', o.name, '| Material:', o.material.name);}

    // Esconde todos os cenários extras quando a página abre
    if (o.name === 'Andar_Cenario') { cenarios.Andar = o; o.visible = false; }
    if (o.name === 'Circulo_Cenario') { cenarios.Circulo = o; o.visible = false; }
    if (o.name === 'Guiador50_Cenario') { cenarios.Guiador50 = o; o.visible = false; }
    if (o.name === 'Slide_Cenario') { cenarios.Slide = o; o.visible = false; }
  });

  clipes = gltf.animations;
  for (let i = 0; i < clipes.length; i++) {
    console.log('Animação:', clipes[i].name);
  }

  let trotinete = gltf.scene.getObjectByName('00_|_TROTINETA_ROOT') || gltf.scene;
  modeloTrotinete = trotinete;
  let caixa = new THREE.Box3().setFromObject(trotinete);
  let centro = caixa.getCenter(new THREE.Vector3());
  let tamanho = caixa.getSize(new THREE.Vector3());

  controlos.target.copy(centro);
  camara.position.set(
      centro.x + tamanho.x * 0.85,
      centro.y + tamanho.y * 0.25,
      centro.z + tamanho.z * 1.15
  );
  controlos.update();

  posicaoCamaraInicial.copy(camara.position);
  alvoInicial.copy(controlos.target);
});

//funcão para parar animações
function pararAnimacoes() {
  if (acaoAtual) {
    acaoAtual.stop();
    acaoAtual = null;
  }

  // Volta a repor todas as peças à posição original (frame 0)
  misturador.stopAllAction();

  // Esconde todos os cenários das animações
  if (cenarios.Andar) cenarios.Andar.visible = false;
  if (cenarios.Circulo) cenarios.Circulo.visible = false;
  if (cenarios.Guiador50) cenarios.Guiador50.visible = false;
  if (cenarios.Slide) cenarios.Slide.visible = false;
}

// FUNÇÃO PARA TOCAR ANIMAÇÕES
function tocar(nome) {
  let clipe = THREE.AnimationClip.findByName(clipes, nome);
  if (!clipe) {
    console.warn('Animação não encontrada:', nome);
    return;
  }

  pararAnimacoes();
  voltarEstudio();

  acaoAtual = misturador.clipAction(clipe);
  acaoAtual.reset();
  acaoAtual.play();

  // Mostra só o cenário da animação atual
  if (cenarios.Andar) cenarios.Andar.visible = (nome === 'Andar');
  if (cenarios.Circulo) cenarios.Circulo.visible = (nome === 'Circulo');
  if (cenarios.Guiador50) cenarios.Guiador50.visible = (nome === 'Guiador50');
  if (cenarios.Slide) cenarios.Slide.visible = (nome === 'Slide');

  // Enquadra a câmara automaticamente ao cenário da animação
  if (nome === 'Guiador50') {
    // Na animação do guiador, foca na trotinete e não nas linhas guia
    controlos.target.copy(alvoInicial);
    camara.position.copy(posicaoCamaraInicial);
    controlos.update();
  } else {
    let alvo = cenarios[nome] || modeloTrotinete;
    if (alvo) {
      let caixa = new THREE.Box3().setFromObject(alvo);
      let centro = caixa.getCenter(new THREE.Vector3());
      let tamanho = caixa.getSize(new THREE.Vector3());

      let distancia = Math.max(tamanho.x, tamanho.y, tamanho.z) * 1.2;

      controlos.target.copy(centro);
      camara.position.set(
        centro.x + distancia * 0.7,
        centro.y + distancia * 0.5,
        centro.z + distancia * 0.9
      );
      controlos.update();
    }
  }
}

const btnTema = document.getElementById('btn-tema');
const htmlElement = document.documentElement;

btnTema.addEventListener('click', () => {
    const temaAtual = htmlElement.getAttribute('data-bs-theme');
    
    if (temaAtual === 'light') {
        // Mudar para Dark
        htmlElement.setAttribute('data-bs-theme', 'dark');
        btnTema.textContent = 'Modo claro';
    } else {
        // Mudar para Light
        htmlElement.setAttribute('data-bs-theme', 'light');
        btnTema.textContent = 'Modo escuro';
    }

    // Só aplica a cor e luz do estúdio se não estiver num ambiente 360º
    if (selectAmbiente.value === 'estudio') {
        voltarEstudio();
    }
});

//mudar a cor
function mudarCor(corHex) {
  if (modeloTrotinete == null) return;

  let novaCor = new THREE.Color(corHex);

  modeloTrotinete.traverse(function (elemento) {
    if (elemento.isMesh && elemento.material && elemento.material.name.includes('Grafite metalizado')) {
      elemento.material.color = novaCor;
    }
  });
}

let botoesCor = document.querySelectorAll('.btn-cor');

for (let i = 0; i < botoesCor.length; i++) {
  botoesCor[i].addEventListener('click', function () {
    let corEscolhida = this.getAttribute('data-cor');
    corSelecionada = this.getAttribute('title') || corEscolhida;
    mudarCor(corEscolhida);
  });
}

//mudar a posição da camara(guiador, rodas, repor 360º)
function focarPeca(nomePeca, offsetX, offsetY, offsetZ) {
  if (modeloTrotinete == null) return;
  voltarEstudio();

  let peca = modeloTrotinete.getObjectByName(nomePeca);
  if (!peca) return;

  let caixa = new THREE.Box3().setFromObject(peca);
  let centro = caixa.getCenter(new THREE.Vector3());

  controlos.target.copy(centro);
  camara.position.set(
    centro.x + offsetX,
    centro.y + offsetY,
    centro.z + offsetZ
  );
  controlos.update();
}

let btnCamaraGeral = document.getElementById('btn-camara-geral');
let btnCamaraGuiador = document.getElementById('btn-camara-guiador');
let btnCamaraRodas = document.getElementById('btn-camara-rodas');

btnCamaraGeral.addEventListener('click', function () {
  if (modeloTrotinete == null) return;

  pararAnimacoes();
  voltarEstudio();

  controlos.target.copy(alvoInicial);
  camara.position.copy(posicaoCamaraInicial);
  controlos.update();
});

btnCamaraGuiador.addEventListener('click', function () {
  focarPeca('Guiador_|_visor', 0.4, 0.2, 0.5);
});

btnCamaraRodas.addEventListener('click', function () {
  focarPeca('Dianteira_|_pneu', 0.5, 0.2, 0.6);
});

//botoes das animações
let btnDobrar = document.getElementById('btn-dobrar');
let btnCirculo = document.getElementById('btn-circulo');
let btnAndar = document.getElementById('btn-andar');
let btnVirar = document.getElementById('btn-virar');
let btnManobra = document.getElementById('btn-manobra');

btnDobrar.addEventListener('click', function () {
  tocar('Circulo');
});

btnCirculo.addEventListener('click', function () {
  tocar('Circulo');
});

btnAndar.addEventListener('click', function () {
  tocar('Andar');
});

btnVirar.addEventListener('click', function () {
  tocar('Guiador50');
});

btnManobra.addEventListener('click', function () {
  tocar('Slide');
});

//mudar o ambiente
function mudarAmbienteHDR(caminho) {
  rgbeLoader.load(caminho, function (textura) {
    textura.mapping = THREE.EquirectangularReflectionMapping;
    cena.background = textura;
    cena.environment = textura;
  });
}

let selectAmbiente = document.getElementById('select-ambiente');

selectAmbiente.addEventListener('change', function () {
  let escolha = this.value;

  if (escolha === 'estudio') {
    cena.background = new THREE.Color('#f4f4f6');
    cena.environment = null;
  } else if (escolha === 'cidade') {
    mudarAmbienteHDR('../assets/city.hdr');
  } else if (escolha === 'parque') {
    mudarAmbienteHDR('../assets/park.hdr');
  } else if (escolha === 'praia') {
    mudarAmbienteHDR('../assets/beach.hdr');
  }
});

//função de adicionar ao carrinho
let btnAdicionarCarrinho = document.getElementById('btn-adicionar-carrinho');

if (btnAdicionarCarrinho) {
  btnAdicionarCarrinho.addEventListener('click', function () {
    let produto = {
      nome: 'VoltX Trotinete Elétrica',
      preco: 499, // Ajusta para o preço real da tua trotinete
      detalhes: `Cor: ${corSelecionada}`
    };

    if (typeof adicionarAoCarrinho === 'function') {
      adicionarAoCarrinho(produto);

      // Feedback visual rápido no botão
      let textoOriginal = btnAdicionarCarrinho.textContent;
      btnAdicionarCarrinho.textContent = 'Adicionado ao carrinho ✓';
      btnAdicionarCarrinho.disabled = true;

      setTimeout(function () {
        btnAdicionarCarrinho.textContent = textoOriginal;
        btnAdicionarCarrinho.disabled = false;
      }, 1500);
    } else {
      console.error('Função adicionarAoCarrinho não encontrada. Verifica se o carrinho.js está carregado no HTML.');
    }
  });
}

// LOOP DE RENDERIZAÇÃO
function animar() {
    requestAnimationFrame(animar);
    renderer.render(cena, camara);
    misturador.update(relogio.getDelta());
}
animar();