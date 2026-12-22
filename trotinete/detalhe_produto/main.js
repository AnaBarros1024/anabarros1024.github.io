import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

//8. CENA INICIAL
let cena = new THREE.Scene()
cena.background = new THREE.Color('#f4f4f6')
//let camara = new THREE.PerspectiveCamera( 70, 800 / 600, 0.1, 500 )//substituir os valores estaticos pelo tamanho total da janela
let camara = new THREE.PerspectiveCamera( 70, 800 / 600, 0.1, 500 ) //FOV, aspect ratio, 500?? dunno
let meuCanvas = document.getElementById( 'meuCanvas' )
let renderer = new THREE.WebGLRenderer( { canvas: meuCanvas } )
//document.body.appendChild( renderer.domElement ) //replaced pelo canva
//renderer.setSize( 800, 600 ) //substituir os valores estaticos pelo tamanho total da janela
renderer.setSize( 800 , 600 ) //alterar para img nao ficar weirdly stretched
renderer.shadowMap.enabled = true //ver se funfa 4

//posicao da camera
camara.position.set(1.5, 1, 2)

//11. CONTROLOS DE NAVEGAÇÃO 
let controlos = new OrbitControls( camara, renderer.domElement )

//10. GRELHA DE REFERÊNCIA
//let grelha = new THREE.GridHelper()
//cena.add( grelha )

//14. ILUMINAÇÃO  //TEM DIFERENCA COLOCAR A LUZ ANTES OU DEPOIS DE MOSTRAR A CENA????
const luzDirecional = new THREE.PointLight( "white" ); //point light?
luzDirecional.position.set( 5, 3, 5 ); //aponta na direção de (0, 0, 0)
luzDirecional.intensity= 30
luzDirecional.castShadow = true //ver se funfa

const luzAmbiente = new THREE.AmbientLight('white', 1.5)
cena.add(luzAmbiente)

//6.2 criar relocio e mixer
//construtores globais
//PORQUE QUE NAO DA
let relogio = new THREE.Clock() //se trocar de Clock() para Timer() a animacao para de funcionar
let misturador =  new THREE.AnimationMixer(cena)
let animationClip = THREE.AnimationClip

/*
//claudio: old botoes estaticos, pediu para tirar
let clipe = null //para nao der erro de not defined
let acao = null
let acao2 = null //tem como associar 2 animacoes a mesma variavel/objeto
*/

let btn_play = document.getElementById('btn_play')
let btn_pause = document.getElementById('btn_pause')
let btn_stop = document.getElementById('btn_stop')
let btn_reverse = document.getElementById('btn_reverse')
let menu_loop = document.getElementById('menu_loop')

//globais supostamente -> nao usei flags pq ninguem liga pra otimizacao lol
let flag_play = false //inicializar tudo a false bc y not
let flag_pause = false
let flag_stop = false
let flag_reverse = false
let is_paused = false //comeca parado
let timeScale = 1 //default comeca a 1
let contaIteracoesDoLoad = 0 //debug

//claudio: para gerar os botoes das diferentes animacoes
let clipes = []
let acaoAtual = null
let cenarios = {
  Andar: null,
  Circulo: null,
  Guiador50: null,
  Slide: null
}

let carregador = new GLTFLoader()
carregador.load('./blender/ficheiro_gltf/Trotinete.gltf', function (gltf) {
  cena.add(gltf.scene)

  gltf.scene.traverse(function (o) {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true }

    // Esconde logo todos os cenários extras quando a página abre
    if (o.name === 'Andar_Cenario') { cenarios.Andar = o; o.visible = false }
    if (o.name === 'Circulo_Cenario') { cenarios.Circulo = o; o.visible = false }
    if (o.name === 'Guiador50_Cenario') { cenarios.Guiador50 = o; o.visible = false }
    if (o.name === 'Slide_Cenario') { cenarios.Slide = o; o.visible = false }
  })

  clipes = gltf.animations
    let trotinete = gltf.scene.getObjectByName('00_|_TROTINETA_ROOT') || gltf.scene
    let caixa = new THREE.Box3().setFromObject(trotinete)
    let centro = caixa.getCenter(new THREE.Vector3())
    let tamanho = caixa.getSize(new THREE.Vector3())

    controlos.target.copy(centro)
    camara.position.set(
        centro.x + tamanho.x * 0.85,
        centro.y + tamanho.y * 0.25,
        centro.z + tamanho.z * 1.15
    )
    controlos.update()
})

function tocar(nome) {
  const clipe = THREE.AnimationClip.findByName(clipes, nome)
  if (acaoAtual) acaoAtual.stop()
  acaoAtual = misturador.clipAction(clipe)
  acaoAtual.play()

  // Esconde todos os cenários e só mostra o da animação atual
  if (cenarios.Andar) cenarios.Andar.visible = (nome === 'Andar')
  if (cenarios.Circulo) cenarios.Circulo.visible = (nome === 'Circulo')
  if (cenarios.Guiador50) cenarios.Guiador50.visible = (nome === 'Guiador50')
  if (cenarios.Slide) cenarios.Slide.visible = (nome === 'Slide')
}


//funcionalidade botoes funcoes
/*
//nao funfa mas ta la a ideia
function fbtn_inverter_flag(flag) { //ver se funfa
    flag = !flag //ver se funfa
}
btn_play.addEventListener('click', fbtn_inverter_flag(flag_play)) //AO CHAMAR A FUNCAO NAO COLOCAMOS OS PARENTESES
*/

//so mexem com as vars que comecam com "flag_" -> is_paused deve ser mudado dentro da funcao animar

//claudio: ainda nao meti no claudio essas funcoes old -> prolly vai estar partido por agora
function fbtn_play() { //ver se funfa //debug
    //flag_play = true //inverte flag -> nao vou mais usar flag ig
    //mal otimizado but who cares
    //todo fazer aqui em vez de dentro do animar()
    acao.paused = false
    acao2.paused = false
    acao.play() //ver de funfa -> mesmo se fizer stop logo depois de um pause nao ha "problemas de interruptor"
    acao2.play()
    //da para usar reset() para repor animacao ao estado inicial
}
//btn_play.addEventListener('click', fbtn_play) //COMENTEI POIS ESTAVA A DAR ERRO NA CONSOLA

function fbtn_pause() { //ver se funfa //debug
    //flag_pause = true //inverte flag
    acao.paused = true
    acao2.paused = true
}
//btn_pause.addEventListener('click', fbtn_pause)

function fbtn_stop() { //ver se funfa //debug
    //flag_stop = true //inverte flag
    acao.stop()
    acao2.stop()
}
//btn_stop.addEventListener('click', fbtn_stop)

function fbtn_reverse() { //ver se funfa //debug
    if (timeScale == -1) {
        timeScale = 1
        acao.timeScale = timeScale
        acao2.timeScale = timeScale
    } else if (timeScale == 1) {
        timeScale = -1
        acao.timeScale = timeScale
        acao2.timeScale = timeScale
    }
    console.log(flag_reverse) //debug
    flag_reverse = !flag_reverse //inverte flag
        
}
//btn_reverse.addEventListener('click', fbtn_reverse)

//this.value = '1'
function fmenu_loop() {
    switch (this.value) { //ver se eh assim a sintaxe de switch https://www.w3schools.com/js/js_switch.asp
        case '1' :
            acao.setLoop(THREE.LoopOnce)
            acao2.setLoop(THREE.LoopOnce)
            acao.clampWhenFinished = true
            acao2.clampWhenFinished = true
            break
        case '2':
            acao.setLoop(THREE.LoopRepeat)
            acao2.setLoop(THREE.LoopRepeat)
            acao.clampWhenFinished = false
            acao2.clampWhenFinished = false
            break
        case '3':
            acao.setLoop(THREE.LoopPingPong)
            acao2.setLoop(THREE.LoopPingPong)
            acao.clampWhenFinished = false
            acao2.clampWhenFinished = false
            break
    }
}
//menu_loop.addEventListener('change',fmenu_loop) //syntax: https://stackoverflow.com/questions/29269948/trigger-event-when-selecting-in-a-dropdown-javascript-eventlistener

cena.add( luzDirecional );

function animar() {
    contaIteracoesDoLoad++ //debug
    requestAnimationFrame( animar )
    renderer.render( cena, camara )
    misturador.update( relogio.getDelta() )
    //flags aqui pois eh esse que atualiza
    /*
    if (flag_play) {
        if (is_paused) {
            acao.paused = false
            acao2.paused = false
            is_paused = false
        } else { //problemas TODO
            acao.play() //ver de funfa -> mesmo se fizer stop logo depois de um pause nao ha "problemas de interruptor"
            acao2.play()
        }
        
        console.log(flag_play) //debug
        flag_play = false
    }
    if (!is_paused && flag_pause) { //se clicar para pausar e ainda nao estiver pausado
        acao.paused = true //ver se ao clicar play a animacao reinicia ou nao, se reiniciar temos problemas
        acao2.paused = true
        flag_pause = false
        is_paused = true //pausa
        console.log(flag_pause) //debug
        console.log(is_paused) //debug
    }
    if (flag_stop) {
        acao.stop() //ver de funfa
        acao2.stop()
        
        //se fizer com que o botao play invoque sempre o play(), independentemente do is_paused -> nao ha problemas de clicar 2x
        if (is_paused) { //para nao ter de clicar 2 vezes no proximo play
            acao.paused = false
            acao2.paused = false
            is_paused = false
        }
        
        console.log(flag_stop) //debug
        flag_stop = false
    }
    if (flag_reverse) {
        if (timeScale == -1) {
            timeScale = 1
            acao.timeScale = timeScale
            acao2.timeScale = timeScale
        } else if (timeScale == 1) {
            timeScale = -1
            acao.timeScale = timeScale
            acao2.timeScale = timeScale
        }
        console.log(flag_reverse) //debug
        flag_reverse = false
    }
    */
}
animar()

//console.log(cena) //para ver hierarquia
console.log(flag_play) //para ver o estado das flags
console.log(flag_pause)
console.log(flag_stop)
console.log(flag_reverse)
console.log(contaIteracoesDoLoad) //debug
