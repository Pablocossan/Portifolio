# Notas para quem for alterar este projeto

Site estático em português do Brasil. HTML, CSS e JavaScript puros são requisito do dono: não adicionar framework, bibliotecas ou build.
A Netlify publica a raiz do repositório.

## Arquitetura
- `index.html` traz todo o conteúdo aberto e legível sem JavaScript.
- `script.js` é carregado no `<head>` sem `defer` de propósito: aplica preferências antes da primeira pintura; o resto roda no `DOMContentLoaded`.
- Estado visual em classes do `<html>`: `js`, `paged`, `dark`, `reading`, `contrast`, `reduce`, `large-text`.
- `paged` (tela grande em relação ao tamanho da fonte) ativa scroll snap obrigatório, roda/teclado por capítulo, abas e painéis. Fora dele tudo volta a ficar empilhado e visível.
- Capítulo maior que a tela rola normalmente antes de avançar (`nextFrom`), e os elementos animam um a um (`refreshReveals`).
- Cores: `.tone-navy` e `.tone-blue` redefinem as mesmas variáveis. Componentes devem usar só as variáveis.
- Pausar a narração cancela a fala e guarda a frase, porque `speechSynthesis.pause()` falha no Android.

## Regras de conteúdo
- Não inventar dados, métricas, instituições ou resultados. Recurso planejado não é apresentado como pronto.
- Habilidades são autoavaliação: não alterar valores sem pedido do dono.
- Sem verde como cor de destaque.
- O simulador do AquaMind usa a calibração (21,17 cm e 6,94 cm) e as faixas do código publicado no repositório do projeto.
- Fatos dos projetos vieram dos READMEs e códigos públicos do SheWay e do AquaMind.

## Gerar o ZIP
O arquivo contém uma pasta `portfolio-pablo-cossan/`. Gere de novo após qualquer alteração:

```bash
rm -f portfolio-pablo-cossan.zip
d=$(mktemp -d) && mkdir "$d/portfolio-pablo-cossan"
cp -r index.html style.css script.js README.md AGENTS.md netlify.toml assets "$d/portfolio-pablo-cossan/"
(cd "$d" && zip -qr - portfolio-pablo-cossan) > portfolio-pablo-cossan.zip
```
