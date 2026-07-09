# Tezza Space

Tezza Space é um jogo educativo feito com React, TypeScript e Vite para praticar CSS Grid em uma missão espacial. A proposta é resolver fases escrevendo regras CSS no console da interface para reposicionar astronautas, robôs, módulos de energia, hangares e outros elementos da estação Tezza-1.

O projeto combina narrativa, feedback visual e validação automática para transformar propriedades de CSS Grid em desafios progressivos.

## Demo

A aplicação está disponível no GitHub Pages:

https://sthephanytezza.github.io/tezza-space/

## O Que Você Pratica

As fases cobrem conceitos fundamentais e intermediários de CSS Grid, incluindo:

- Posicionamento com `grid-row`, `grid-column`, `grid-area` e seus shorthands.
- Expansão de elementos com `span`.
- Definição de estrutura com `grid-template-columns`, `grid-template-rows` e `grid-template-areas`.
- Espaçamento com `gap`, `row-gap` e `column-gap`.
- Alinhamento com `justify-self`, `align-self`, `justify-items`, `align-items` e `justify-content`.

## Como Funciona

Cada fase apresenta uma situação da estação Tezza Space e uma regra CSS incompleta. O jogador preenche os valores esperados no console, observa o tabuleiro orbital e avança quando a solução aplicada corresponde ao estado esperado.

A interface exibe:

- Instruções narrativas da fase atual.
- Console de comandos com campos editáveis.
- Lista de regras detectadas e status de conclusão.
- Botões de dica e solução.
- Tabuleiro visual com a posição atual e a posição esperada dos módulos.

## Stack

- React 19
- TypeScript
- Vite
- CSS Modules
- Jest
- Testing Library
- ESLint
- GitHub Pages

## Requisitos

- Node.js instalado
- npm instalado

## Rodando Localmente

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Depois acesse a URL exibida pelo Vite no terminal.

## Scripts Disponíveis

```bash
npm run dev
```

Executa a aplicação em modo de desenvolvimento.

```bash
npm run build
```

Compila TypeScript e gera a versão de produção em `dist`.

```bash
npm run preview
```

Serve localmente a build de produção.

```bash
npm run lint
```

Executa o ESLint no projeto.

```bash
npm test
```

Executa a suíte de testes com Jest.

```bash
npm run test:watch
```

Executa os testes em modo observação.

```bash
npm run test:coverage
```

Gera relatório de cobertura dos testes.

```bash
npm run deploy
```

Publica o conteúdo de `dist` no GitHub Pages usando `gh-pages`.

## Estrutura Do Projeto

```text
src/
  assets/                       # Ilustrações e componentes visuais dos módulos
  components/                   # Componentes compartilhados
  constants/                    # Constantes globais, como tipos de módulos
  context/                      # Estado global do jogo e reducer
  data/                         # Narrativas, fases e estado inicial
  features/GridMission/         # Fluxo principal do jogo
  pages/                        # Páginas da aplicação
  styles/                       # Variáveis e estilos globais
  test/                         # Setup e mocks de teste
  utils/                        # Utilitários compartilhados
```

## Fases

O jogo é dividido em 20 fases progressivas:

- Fases 01 a 10: foco em posicionamento individual de itens no grid.
- Fases 11 a 20: foco em estrutura, espaçamento, alinhamento do container e áreas nomeadas.

As fases ficam centralizadas em `src/data/childNarrative.ts` e `src/data/parentNarrative.ts`.

## Testes

O projeto possui testes para componentes, contexto, reducer, hooks, utilitários e regras de validação do tabuleiro. A configuração usa `jest-environment-jsdom`, `ts-jest`, mocks para assets e CSS Modules com `identity-obj-proxy`.

Para executar tudo:

```bash
npm test
```
