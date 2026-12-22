# Portfólio de Pablo Cossan

Portfólio profissional em sete capítulos: Início, Sobre mim, Processo, SheWay, AquaMind, Habilidades e Contato.
Feito com HTML5, CSS3 e JavaScript puro, sem bibliotecas e sem etapa de build. Publicado na Netlify.

## Estrutura das pastas

```
├── index.html          conteúdo e estrutura
├── style.css           cores, layout, animações e modos de acessibilidade
├── script.js           rolagem, menus, abas, simulador, acessibilidade e narração
├── netlify.toml        configuração de publicação
├── AGENTS.md           notas de arquitetura
├── portfolio-pablo-cossan.zip   cópia do projeto inteiro
└── assets/
    ├── foto-pablo.jpg
    ├── compartilhamento.jpg     imagem exibida ao compartilhar o link
    ├── favicon.svg
    ├── fonts/                   Host Grotesk e Atkinson Hyperlegible Next (licença OFL)
    └── projetos/
        ├── sheway/
        └── aquamind/
```

## Como executar localmente

Abra `index.html` no navegador. Se preferir um servidor local, use a extensão Live Server do VS Code
ou rode `python3 -m http.server` nesta pasta e acesse `http://localhost:8000`.

## Como personalizar os textos

Todos os textos estão em `index.html`. Cada capítulo começa com um comentário, como `02 SOBRE`.
As cores ficam no início de `style.css`, em `:root` (tema claro), `.dark` (escuro) e `.contrast`.

## Como trocar fotografias

- **Foto pessoal:** substitua `assets/foto-pablo.jpg` mantendo o nome. O recorte é automático; para mudar
  o enquadramento, ajuste `object-position` em `.portrait img`. A foto atual tem 460 × 460 px;
  uma versão com pelo menos 1000 px de largura fica mais nítida. Atualize também o texto `alt`.
- **Projetos:** coloque os arquivos na pasta do projeto e atualize `src`, `width`, `height`, `alt` e a legenda.

## Como adicionar projetos

1. Copie a `<section class="chapter ch-sheway">` inteira e troque o `id`, o `data-title` e os títulos (`id="t-..."`).
2. Escreva cada parte em um `<section class="panel">`. `data-tab` é o nome da aba e `data-media` é a posição da
   imagem que a acompanha, começando em 0.
3. Adicione o link no menu Projetos e nos indicadores laterais (`.rail`), sempre com `data-nav`.
4. Atualize o total `/7` no contador do cabeçalho.

## Como ajustar as habilidades

Em cada item de `.skill-list`, altere `data-level` (0 a 5) e o número visível. As barras são geradas a partir de `data-level`.

## Como funcionam as animações

- `data-reveal` faz o elemento surgir; `data-reveal="image"` revela uma imagem.
- `data-split` anima títulos palavra por palavra; `data-words` faz o mesmo com opacidade.
- `data-parallax="0.06"` define a intensidade do parallax.

O `script.js` usa Intersection Observer para adicionar e remover a classe `in`. Como ela é removida na saída, a animação
se repete na volta. A variável `--dir` faz o elemento sair para cima ou para baixo, conforme o sentido da rolagem.
Em telas grandes, cada gesto avança um capítulo. No celular, a rolagem é contínua, com encaixe leve.

## Como utilizar a central de acessibilidade

Use o botão no canto inferior direito ou **Alt + Shift + A**. **Esc** fecha painéis e menus.

- Modo escuro, modo leitura, contraste reforçado e redução de animações (segue o sistema até você escolher).
- Tamanho da fonte, espaço entre linhas e entre letras.
- Narração do capítulo atual: iniciar, pausar, continuar, parar e velocidade. Continuar retoma do início da
  frase pausada. Depende das vozes instaladas no dispositivo.

As escolhas ficam salvas no `localStorage` do navegador.

## Como atualizar o ZIP

Depois de editar o projeto, gere o arquivo novamente. Os comandos estão em `AGENTS.md`.
