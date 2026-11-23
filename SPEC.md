# SPEC — Refatoração Rota Cultural (HTML → React + Vite)

Documento que descreve o que foi feito, os padrões adotados e **o que ainda não foi feito**.

## 1. Como rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # produção
```

Importações usam apelidos com `@` (ex.: `@/components/...`, `@/utils/imagens`). Configuração em `vite.config.js` e `jsconfig.json`.

## 2. Verificação feita (e o que NÃO foi possível verificar)

O ambiente de trabalho não tinha acesso ao registro do npm, então **o projeto não foi executado nem aberto no navegador**. Foi verificado por análise estática:

- 99 arquivos JS/JSX compilam sem erro de sintaxe (esbuild);
- 84 arquivos CSS válidos;
- um bundle de teste resolveu os 167 módulos e todos os imports com `@`;
- nenhuma imagem base64 no projeto.

Trate a primeira execução como a primeira rodada de testes: erros de console em alguma tela são esperados e vêm, na maioria, do comportamento legado (seção 6).

## 3. Estrutura

```
assets/  (42 arq.)
  fontes/  (1 arq.)
    .gitkeep
  image/  (41 arq.)
    areaAdmin/  (2 arq.)
      icons/  (1 arq.)
      .gitkeep
    blog/  (8 arq.)
      icons/  (1 arq.)
      up_arco.jpg
      up_cidade.jpg
      up_historica.jpg
      up_montanha.jpg
      up_montanha2.jpg
      up_natureza.jpg
      up_praia.jpg
    explorar/  (2 arq.)
      icons/  (1 arq.)
      .gitkeep
    home/  (9 arq.)
      icons/  (1 arq.)
      card_amazonia.jpg
      card_aventura.jpg
      card_cidades.jpg
      card_historico.jpg
      card_montanhas.jpg
      card_natureza.jpg
      card_praias.jpg
      card_romanticos.jpg
    icons/  (1 arq.)
      .gitkeep
    local/  (12 arq.)
      icons/  (1 arq.)
      g_cachoeira.jpg
      g_copa_aerea.jpg
      g_copa_calcadao.jpg
      g_parapente.jpg
      g_paraquedismo.jpg
      g_paulista.jpg
      g_ponte.jpg
      g_praia_tropical.jpg
      g_selaron.jpg
      g_skyline.jpg
      g_trilha.jpg
    logos/  (1 arq.)
      logoRotaCultural.svg
    roteiros/  (6 arq.)
      icons/  (6 arq.)
components/  (92 arq.)
  areaAdmin/  (3 componentes)
  blog/  (8 componentes)
  explorar/  (6 componentes)
  footer/  (0 componentes)
  home/  (9 componentes)
  local/  (15 componentes)
  navbar/  (0 componentes)
  roteiros/  (6 componentes)
contexto/  (1 arq.)
  Autenticacao.jsx
hooks/  (1 arq.)
  .gitkeep
layout/  (2 arq.)
  LayoutPrincipal.css
  LayoutPrincipal.jsx
legado/  (7 arq.)
modals/  (44 arq.)
  modalConteudo/  (34 arq.)
    areaAdmin/  (2 componentes)
    blog/  (4 componentes)
    explorar/  (2 componentes)
    home/  (1 componentes)
    local/  (9 componentes)
    roteiros/  (1 componentes)
  modalFooter/  (6 arq.)
    centralAjuda/  (1 arq.)
      ModalCentralAjuda.jsx
    contato/  (1 arq.)
      ModalContato.jsx
    perguntasFrequentes/  (1 arq.)
      ModalPerguntasFrequentes.jsx
    termosUso/  (1 arq.)
      ModalTermosUso.jsx
    ModalFooter.css
    ModalFooter.jsx
  modalNavbar/  (4 arq.)
    administrador/  (1 arq.)
      abas.js
    moradorLocal/  (1 arq.)
      abas.js
    viajante/  (1 arq.)
      abas.js
    visitante/  (1 arq.)
      abas.js
pages/  (12 arq.)
  areaAdmin/  (2 arq.)
    PaginaAreaAdmin.css
    PaginaAreaAdmin.jsx
  blog/  (2 arq.)
    PaginaBlog.css
    PaginaBlog.jsx
  explorar/  (2 arq.)
    PaginaExplorar.css
    PaginaExplorar.jsx
  home/  (2 arq.)
    PaginaHome.css
    PaginaHome.jsx
  local/  (2 arq.)
    PaginaLocal.css
    PaginaLocal.jsx
  roteiros/  (2 arq.)
    PaginaRoteiros.css
    PaginaRoteiros.jsx
routes/  (2 arq.)
  RotaProtegida.jsx
  rotas.jsx
styles/  (18 arq.)
  global/  (4 arq.)
    animacoes.css
    contasRC.css
    fontes.css
    variaveis.css
  temas/  (13 arq.)
    areaAdmin/  (1 arq.)
      tema.css
    blog/  (1 arq.)
      tema.css
    explorar/  (1 arq.)
      tema.css
    home/  (1 arq.)
      tema.css
    local/  (1 arq.)
      tema.css
    roteiros/  (8 arq.)
      amazonia/  (1 arq.)
      aventura/  (1 arq.)
      cidades/  (1 arq.)
      historico/  (1 arq.)
      montanhas/  (1 arq.)
      natureza/  (1 arq.)
      praias/  (1 arq.)
      romanticos/  (1 arq.)
  reset.css
utils/  (3 arq.)
  executarLegado.js
  imagens.js
  permissoes.js
App.jsx
main.jsx
```

- `src/components/<tela>/<Componente>/` — cada componente tem seu `.jsx` e seu `.css` (variáveis → estrutura em cascata → responsividade).
- `src/modals/modalConteudo/<tela>/` — modais de cada tela (um componente por modal).
- `src/modals/modalFooter/` — modais do rodapé (contato, perguntas frequentes, central de ajuda, termos).
- `src/modals/modalNavbar/<perfil>/` — visitante, viajante, moradorLocal, administrador (definição das abas de cada perfil).
- `src/layout/LayoutPrincipal.jsx` — quadro fixo: Navbar + página + Footer.
- `src/legado/` — lógica original de cada tela (ver seção 6) e o núcleo de contas `rc.js`.
- `src/styles/` — `reset.css`, `global/` (fontes, variáveis, animações, contas), `temas/`.
- `src/assets/image/` — `home/`, `local/`, `blog/`, `explorar/`, `roteiros/`, `areaAdmin/` (cada uma com `icons/`), `logos/`, `icons/`.
- `src/hooks/` — vazia, reservada para a API.

## 4. Padrões

- Componentes e pastas em português, PascalCase/camelCase (`SecaoDestinosHome`, `CapaLocal`, `ModalDenunciaLocal`).
- Comentários em banner, curtos, em português, nos arquivos JSX, JS e CSS.
- Cada CSS de componente começa com variáveis (cores, tipografia, espessura, tamanho do texto). **Todos** os valores literais de cor, tamanho e espessura foram convertidos em variáveis; as famílias de fonte vêm de `styles/global/fontes.css` (`--fonte-principal` Nunito, `--fonte-destaque` Caveat Brush). A fonte Inter não aparece nos arquivos originais e não foi usada.
- Isolamento: o CSS de cada tela é escopado pela classe raiz da página (`.paginaHome`, `.paginaLocal`...), então telas diferentes não interferem entre si. Navbar e Footer têm CSS próprio, escopado em `.top` e `.ft`.
- Imagens: todas vêm de `src/utils/imagens.js` (mapa de chave → arquivo em `src/assets/image`). Chaves sem arquivo (hero-*, x-*...) caem em uma imagem existente, de forma estável. Pontos de troca têm o comentário `▓▓ TROCAR IMAGEM ▓▓`.

## 5. Rotas, perfis e navegação

| Rota | Quem acessa |
|---|---|
| `/` Home, `/explorar`, `/local` | todos |
| `/roteiros`, `/blog` | Viajante, Morador local, Admin (visitante abre o login) |
| `/admin` | só Admin (outros perfis veem "Acesso restrito") |

- Perfis internos: `visitante`, `usuario` (Viajante), `morador` (Morador local), `admin`. Regras em `src/utils/permissoes.js` (seções 4, 5 e 6.1 do spec de permissões).
- Navbar (do `local (4).html`): Home, Explorar, Sobre nós, Roteiros, Blog e Momentos. **"Momentos" aponta para `/blog#feed`** (suposição; ajuste em `Navbar.jsx`).
- Footer (da `home.html`) com modais próprios.
- Home › card de destino › modal › **"Ver local"** (alteração autorizada; antes "Adicionar ao roteiro") › `/local?local=<slug>&tema=<tema>`.
- Explorar › qualquer card › `/local?local=<slug>`. O Explorar foi reduzido de 60 para os cards que têm local correspondente na tela Local.
- Transição entre telas: `lazy()` + `Suspense` + animação `transicaoPagina`.
- Área do Administrador: antes era um HTML dentro de um iframe em `local (4).html`; agora é a rota `/admin`.

## 6. Limitações conhecidas (não escondemos nada)

1. **Lógica das telas não foi reescrita em estado/hooks.** O HTML virou componentes JSX, mas o JavaScript original (manipulação direta do DOM) foi isolado em `src/legado/<tela>.js` e roda dentro de `useEffect`, com limpeza automática de ouvintes ao sair da rota (`utils/executarLegado.js`). Funciona como no protótipo, mas não é idiomático em React.
2. **IDs, classes e seletores continuam com os nomes originais** (em inglês/abreviados). Renomear tudo para português exige alterar HTML, CSS e as strings de HTML geradas pelo JavaScript ao mesmo tempo, e fazer isso sem poder executar o projeto era arriscado demais. Só componentes, arquivos, pastas e variáveis CSS estão em português. Recomendação: renomear tela a tela, já rodando o projeto.
3. **"Minha conta" só existe na tela Local.** O modal e sua lógica estão dentro do script do Local. Nas outras telas o botão da conta leva para `/local?conta=...`, que abre o modal. O ideal é extrair esse modal para `modals/modalNavbar`.
4. **Home, Blog e Roteiros mantêm partes de sessão/dados próprias** (por exemplo `rc_perfil_v`, `rc_favs`). A Home já lê o usuário do núcleo RC; Blog e Roteiros ainda não. O bloqueio por perfil nessas duas telas é feito na rota.
5. **Pastas `styles/temas` e `modals/modalNavbar/<perfil>`** foram criadas com os arquivos-base, mas os fundos temáticos do Roteiros ainda são aplicados pelo script legado.
6. **Modais do footer** são um único conjunto para todos os perfis (não há subpastas por perfil, pois o conteúdo é igual).
7. Restam alguns `data:image/svg+xml,` (SVG pequeno codificado em URL, **não é base64**) em 3 CSS e 2 scripts, usados em ícones e imagem de reserva.
8. **Fontes:** `index.html` carrega Nunito e Caveat Brush do Google Fonts temporariamente. Coloque os arquivos em `src/assets/fontes`, descomente os `@font-face` em `styles/global/fontes.css` e remova o bloco do `index.html`.
9. Os dados de demonstração (contas de teste `viajante@demo.com`, `nativo@demo.com`, `admin@demo.com`, senha `123`) continuam vindo do núcleo RC.

## 7. Pontos de troca de imagem

- Logo: `src/assets/image/logos/logoRotaCultural.svg` (provisória).
- Fotos: `src/assets/image/home` (card_*), `local` (g_*), `blog` (up_*), `roteiros/icons` (ia_*). Trocar mantendo o nome do arquivo.
- Fundos temáticos: `src/styles/temas/**`.
