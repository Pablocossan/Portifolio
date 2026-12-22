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

## Como utilizar a central de acessibilidade

Use o botão no canto inferior direito ou **Alt + Shift + A**. **Esc** fecha painéis e menus.

- Modo escuro, modo leitura, contraste reforçado e redução de animações (segue o sistema até você escolher).
- Tamanho da fonte, espaço entre linhas e entre letras.
- Narração do capítulo atual: iniciar, pausar, continuar, parar e velocidade. Continuar retoma do início da
  frase pausada. Depende das vozes instaladas no dispositivo.

As escolhas ficam salvas no `localStorage` do navegador.

## Como atualizar o ZIP

Depois de editar o projeto, gere o arquivo novamente. Os comandos estão em `AGENTS.md`.
