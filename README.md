# [View live page](https://anabarros1024.github.io/trotinete/)
# github stuff
1. [vid - baby steps guide for page hosting on github](https://youtu.be/o5g-lUuFgpg?si=IY351B_K5bnUBQK9)
2. ver se tem problemas com a file que estava hidden (node_modules/.package-lock.json -> node_modules/package-lock.json)
## Git clone
``` bash
cd /caminho/da/pasta
git clone URL_DO_REPOSITORIO
cd NOME_DA_PASTA
code .
git config --global user.name "O Teu Nome"
git config --global user.email "o_teu_email@exemplo.com"
```
## Git funfando
``` bash
git status
git pull
#se tiver "overwrite local changes" claudio disse para fazer:
#`git stash`, `git pull`, `git stash pop` and fix any conflicts it reports.
git commit -m "Update trotinete animations"
git push
```

# Análise de utilizadores e tarefas 12.5%
responsável: Ana
ficha 5
questionario com ponto de partida nas 11 perguntas AUT

[[SGI PL 9]] fizemos o questionario

O questionário deverá ser composto por 3 blocos:
1. Caracterização dos utilizadores
2. Situação atual 3
3. Tarefas desejáveis

Vamos supor que o resultado do questionario é a necessidade de uma interface 3D:
* fazer lista de requisitos funcionais a implementar (aka o que iremos fazer para o resto do projeto)

# Protótipo de Alta-Fidelidade 17.5%
responsável: Simão
figma

# Interface Web 3D
interação com um produto
ficheiros blender no moodle
objetivos:
1. mudar a sua cor (preto, rosa choque, verde claro) ver a ficha do cubo grande e dos cubos pequenos
2. visualizar diferentes posições e ângulos (orbitcontrols type shi com live server -> a partir do ponto 6 da ficha 3)
3. ver o produto em diferentes estados (dobrado, montado, a conduzir)
4. pré-visualizar o produto em diferentes possíveis utilizações (animações blender com pessoinha maybe)

"Fica ao critério dos estudantes a forma de integrar as animações na interface e se incluem, ou não, mais elementos tridimensionais à cena." -> da para adicionar uma pessoinha na trotinete

## Design da interface 10.0%
no minimo duas paginas web (em HTML/Javascript/WebGL):
1. Página de listagem de produtos
	1. trotinete
	2. outros produtos gerados por script AI que crie outros modelos a partir da trotinete original
2. Página com o detalhe do produto
	1. "é despoletada quando o utilizador seleciona o produto indicado como caso de estudo na página de listagem de produtos" -> whatever that means

## Construção do cenário 3D 5.0%

## Animações/simulações 15.0%

## Interação 20.0%

# Avaliação da usabilidade do sistema 15.0%
objetivos:
1. avaliação da interface com recurso a ferramentas validadas para o efeito -> que ferramentas??
2. mínimo de 10 utilizadores a testarem a sua interface
3. questionário SUS - System Usability Scale, calculo dos resultados e analise
	1. a nota do SUS nao precisa ser alta, o que importa para a nota eh justificar como retificar os erros encontrados

# Entrega do projeto
## Materiais a entregar
1. questionario AUT em pdf (e link no relatorio)
2. ficheiro Figma (.fig) que contenha o Protótipo de Alta-Fidelidade(e link no relatorio)
3. ficheiro(s) de trabalho em formato nativo do Blender (.blend) que contenha(m) as animações/simulações efetuadas
4. pasta que contenha todos os ficheiros necessários à correta utilização da interface web 3D (exceto a pasta “node_modules”)
	1. a interface 3D deve funcionar sem problemas independentemente do local do servidor (virtual) onde for colocada;
5. relatorio (described below)
## Relatório 5.0%
template relatorio no moodle
objetivos relatorio:
1. Identificação dos autores (nome e número de estudante)
2. questionário AUT
	1. endereço web
	2. e a lista de requisitos funcionais
3. questionário SUS (10 users)
	1. cálculos efetuados
	2. qual a usabilidade do sistema obtida nos testes recolhidos
	3. uma discussão/análise aos resultados obtidos
4. Justificação das principais opções tomadas no desenvolvimento da interface

