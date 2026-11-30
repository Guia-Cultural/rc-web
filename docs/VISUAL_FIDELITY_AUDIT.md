# Auditoria de Fidelidade Visual — `refatoracaoFiel` (`41c0a8c`) vs `integration/mvp-visual-api-final` (`6b6531e`)

> Metodologia: inspeção direta de DOM, CSS, ativos e capturas reais em navegador headless Edge nos viewports **Desktop (`1440×900`)**, **Tablet (`768×1024`)** e **Mobile (`390×844`)** comparando `origin/refatoracaoFiel` (`41c0a8c`) isolada contra `integration/mvp-visual-api-final` (`6b6531e`) conectada ao `rc-service` dev (`localhost:8081`). Nenhuma pontuação arbitrária foi inventada; todas as divergências estão classificadas por evidência objetiva em **P0**, **P1** e **P2**.

---

## 1. Evidências de Referência e Baseline (`Etapa 2`)

- **Referência (`origin/refatoracaoFiel`, `41c0a8c`)**: `docs/screenshots/refatoracao-fiel/` (`20` capturas: Desktop, Tablet, Mobile, scrolls intermediários e modal rápido).
- **Baseline Consolidada (`6b6531e`)**: `docs/screenshots/etapa2-before/` (`20` capturas antes das evoluções visuais da Etapa 2, com `0` erros de console, `0` falhas HTTP 5xx e `scrollWidth <= innerWidth` em todos os viewports).
- **Observações de infraestrutura da referência (`41c0a8c`)**:
  - Em `refatoracaoFiel`, a área `/admin` vazava CSS de `.top`/ícones globais no cabeçalho e `/local` sofria vazamento de estilos de `aside` (corrigido pelo escopo `@scope (.location-page)` e pelas páginas isoladas em HEAD).
  - Em `refatoracaoFiel`, os relatos em `/blog` usavam imagens quebradas por caminho antigo, já resolvidas em HEAD com os 18 ativos locais em `src/assets/images/blog/`.
  - Logo o alvo da Etapa 2 é **preservar toda a riqueza visual de `refatoracaoFiel`** sem reimportar vazamentos globais de CSS ou dados/contas mockadas.

---

## 2. Matriz Geral de Fidelidade por Página

### 2.1 Chrome Global (`Header`, `Footer`, `Reset.css`, `Global.css`, Modais)

| Dimensão | Referência (`41c0a8c`) | Consolidada (`6b6531e`) | Classificação |
|---|---|---|---|
| `.section-heading` (`Global.css:328`) | Flex apenas em `.exp .sh` e `.rt-hd` | `display: flex; flex-wrap: wrap` global quebra pilhas verticais em `SobreNos`, `Momentos` e `Blog` | **P0** |
| `.text-highlight` (`Global.css:358,574`) | `font: inherit; background: none` em cascata normal | Reset preso em `@media (prefers-reduced-motion: reduce)`; deixa títulos da Home em `Caveat Brush` + tarja amarela em `Roteiros` | **P0** |
| `.marquee` sobreposição vertical (`Global.css:557`) | `-1.2rem` vertical em todos os viewports | Preso dentro de `@media (max-width: 640px)`; desktop fica com vãos visuais | **P1** |
| `Header` (`Header.css`, `ButtonAccount.css`) | `76px`, `1380px`, sublinhado `#FFC107` no `:hover`, pílula translúcida com avatar amarelo + cargo, SVG burger | `~92px` na Home, sem `:hover` em `.header__link`, falta link `Sobre nós`, avatar verde + botão `Sair` extra, burger `"☰"`, `#ffcc00` | **P1** |
| `Footer` (`Footer.css`, `Footer.jsx`) | Sem linha tracejada; 3 círculos `#101B3A` `36px` com SVG inline (`Instagram, Facebook, WhatsApp`); `Inter`; `#FFC107` `"Fale conosco"` | Linha tracejada extra; 3 imagens SVG de `1.35 MB` cada (`instaIcon/zapIcon/faceIcon`) em ordem diferente; alinhamento à esquerda no mobile | **P1** |
| `Reset.css` + Modais globais | Zero margens padrão em `h1..h6, p, ul, ol, figure, dialog`; títulos de modal em `Caveat Brush` | Falta reset de margens; modais com títulos `Inter` e borda `#cbd5e1` | **P1** |

- **Serviços API envolvidos**: `AuthContext` (`POST /auth/login`, `POST /user`, `GET /auth/me`, `PUT /user/:id`), `placesService.getMyPlaces()`, ViaCEP.
- **Critério de aceitação**: Header unificado `76px` sobre `AuthContext`/`ModalContext`, `.section-heading` e `.text-highlight` corrigidos, Footer sem ícones raster pesados, `0` quebras de contraste e contraste AAA/AA preservado.

---

### 2.2 HOME (`/`)

- **Seções presentes em `refatoracaoFiel`**: `CapaHome`, `SecaoDestinosHome`, `SecaoSobreNosHome`, `SecaoRoteirosHome`, `SecaoChamadaHome`, `SecaoBlogComunidadeHome`, `SecaoCriarRoteiroHome`, `ModalDialogoHome`, `AvisoHome`, além de **6 faixas `.rib`**.
- **Diferenças e defeitos encontrados**:
  1. **P0**: Quebra vertical em `SobreNos`, `Momentos` e `Blog` causada pelo `.section-heading` flex global.
  2. **P0**: Estatísticas de `"O Brasil em números"` (`17,1% / 18,1% / 24,5%`) renderizam na mesma linha do texto porque `.sobre-nos__stat b` e `span` perderam `display: block`.
  3. **P0**: Fontes e cores de `.text-highlight` erradas em 5 seções por cascade bug em `Global.css`.
  4. **P0**: **Falta a 6ª faixa azul final** (`Descubra · Explore · Planeje · Viva · Compartilhe · Volte`) entre `Recomendacao` e `Footer`.
  5. **P1**: Card azul (`Para quem mora`) usa gradiente mais claro (`#168DF0`), botão branco em vez de amarelo gradiente e sem `object-position: 78% 50%`.
  6. **P1**: Cabeçalho de `SecaoRoteirosHome` sem `align-items: center` e nota cursiva sem alinhamento à direita; grade `.destinos__categories` fixa em 5 colunas mesmo quando a API retorna contagem diferente.
  7. **P2**: `#i-chat` ausente no sprite (usar `#i-comment`), transição abrupta de `#btLive`, confete não disparado no submit de `Recomendacao`, toast sem slide vertical, rotação das fotos em `Momentos`.
- **Serviços API envolvidos**: `placesService.getPublicPlaces()`, `categoriesService.getAll()`, `recommendationsService.preview()`, `tripsService` / `itinerariesService`.
- **Adaptação honesta com dados reais**: quando `categoriesService.getAll()` retornar `!== 5` categorias, adaptar a grade com `auto-fit` preservando o visual inclinado sem fabricar categorias fictícias.

---

### 2.3 EXPLORAR (`/explorar`)

- **Estado atual**: já consome `GET /places/paged`, filtros por UF/cidade/categoria/preço, favoritos reais e modal rápido com carrossel; `explorar-desktop.png` após o fix de `prefers-reduced-motion` corrigiu a visibilidade do hero.
- **Diferenças e defeitos encontrados**:
  1. **P0 (Visual — Faixa rotativa)**: `ExploreMarquee` renderiza barra branca translúcida em vez da faixa amarela `#FFC107` inclinada (`-1.2deg`, borda `3px solid #101B3B`, sobreposição `-3.6rem`) com ícones SVG e `#i-star`.
  2. **P0 (Estrutural/Visual — Duplicação)**: Na página `0` sem filtros, `ExploreCatalog` exibe **trilhos E grade completa simultaneamente**, duplicando todos os cards na tela; na referência, trilhos e grade são mutuamente exclusivos (alternável via *"Ver grade completa"*).
  3. **P0 (Visual — Cards e Ícones)**: Nenhum componente de `Explorar` importa `LegacyIcon` (`legacy-sprite.svg`); cards perderam borda superior colorida `4px solid var(--c)` em `.bd`, substituíram rodapé `.ft2` (`★ nota` + `Ver mais →`) por 3 botões empilhados, aumentando ruído e altura.
  4. **P0 (Contrato / Ordenação `GET /places/paged`)**:
     - `rc-service` `origin/main` e PR #13 aceitam `q, city, state, catId, price, page, size` — **não há parâmetro `sort` no backend**.
     - `Explorar.jsx` ordena (`sortExplorarPlaces`) apenas os itens da página atual no cliente. Quando `totalPages > 1`, isso **não ordena globalmente o catálogo**. Deve ser rotulado com transparência na UI (*"Ordenar página atual"*) enquanto não existir `sort` no `PlacesController`.
  5. **P1**: Proporções do hero (`min-height`, `max-width: 1380px`, `h1`, `:focus-within` amarelo na busca), mural de 24 fotos estável sem pular a cada filtro, nomes completos dos estados no `<select>` (mantendo `value` UF de 2 letras), cabeçalhos de trilho com círculo colorido + setas `40px` com hover preenchido, modal rápido (`ExplorePlaceModal`) sem vignette/preço na foto, sem `.ib` coloridos por categoria, sem CTA na cor da categoria e lista de avaliações truncada em 4 itens; falta toast `#gtoast` ao favoritar.
  6. **P2**: Círculo decorativo `.xs2::before` e remoção do CSS órfão `src/pages/Explorar/Explorar.css`.
- **Serviços API envolvidos**: `placesService.getPagedPlaces()`, `categoriesService.getAll()`, `favoritesService`, `feedbacksService.getByPlace()`.

---

### 2.4 LOCAL (`/local/:id`)

- **Diagnóstico chave**: `src/features/local/styles/local-legacy.css` já preserva quase todo o CSS avançado de `refatoracaoFiel` dentro de `@scope (.location-page)`, **mas os componentes JSX perderam os nomes de classe/atributos esperados**, causando falhas severas de renderização:
  1. **P0 (Divisores SVG `--div` e `.js #app .hl`)**: `Location.jsx` combina `className="location-page js"` e `id="app"` no mesmo elemento (impedindo `.js #app .hl` de casar) e nunca define `--div` para os 8 divisores SVG (`hills, arches, wave, skyline, dunes, peaks, hills2, scallop`).
  2. **P0 (Botão `#toTop`, Painel de Tema e Ícone Quebrado)**: `<LegacyIcon name="palette" />` aponta para símbolo inexistente (`#i-palette`); `.loc-style-panel` (amarelo no canto esquerdo) colide com cabeçalhos em tablet (`etapa2-before/local-tablet.png`), ignorando o seletor escuro `#styleP`/`.sp-t`/`.sp-l` já estilizado; `#toTop` nunca recebe `.show` e fica invisível.
  3. **P0 (`DialogShell` e `Lightbox` sem `showModal()` e sem `id="lb"`)**: `<dialog open>` sem `.showModal()` impede `::backdrop` e top-layer; falta `id="lb"` no Lightbox.
  4. **P0 (Partículas do Hero e Ribbons)**: `.fx .pt` e `.rib .trk` estão vazios (sem `<svg><use>` nem `<span>`).
  5. **P0 (Contratos CSS quebrados nas seções)**:
     - `InformationSection`: `.icard`, `.ficha dl` (sem `.ib`), `.stats4` (sem `.st4`), ausência de `.l2b` (medidores de experiência, público-alvo, checklist) e `.tipbox`.
     - `HoursSection`: sem `.dotp`, sem contagem regressiva `#lvT`, `.lvp`, barra 24h `.bar24` nem tabela semanal `<table class="hrs">`.
     - `ReviewsSection`: linhas do histograma sem `className="rbar"` (barras ficam com `0px`!), cards com `.av`/`.rhd` indefinidos em vez de `.av2`/`<header>`, e `.rate` ilumina só 1 estrela em vez de `1..N`.
     - `ResidentTipsSection` e `VisitorRoutesSection`: usam `.fb`/`.rct` indefinidos em vez de `.fbc`/`.tipt` e `.rcard`/`.rh`/`.rsteps`.
     - `OtherPlacesSection`: usa `.dcard`/`.dim`/`.db` indefinidos em vez de `.plc`/`.im`/`.fv`/`.pr`/`.bd`/`.ct`/`<h4>`/`.lc` e falta `.dfil` de estilos.
  6. **P1**: Scrollspy `IntersectionObserver` em `LocalNavigation`, crossfade `#bgA`/`#bgB` + `--bp`, 5 estrelas no hero + status `.lchip.no` real quando fechado, paginação *"Ver mais avaliações"* / *"Ver mais locais"*.
  7. **P2**: Detalhes do SVG do mapa (3 `<rect>`s e `<animate>` pulso radar), contador `i/total` nas fotos da galeria.
- **Serviços API envolvidos**: `placesService.getById(id)` (carregamento direto, sem exigir `/places` completo), `placesService.getPagedPlaces()` para sugestões, `placesService.{update,uploadImages,deleteImage}`, `feedbacksService`, `favoritesService`.

---

### 2.5 ROTEIROS (`/roteiros`)

- **Diagnóstico chave**: os componentes atuais vieram do protótipo anterior de rolagem contínua (v3), enquanto `refatoracaoFiel` usa o assistente animado v4 + vista de resultados enriquecida.
  1. **P0 (Arquitetura do Construtor e Mapa do Brasil)**: Falta o mapa SVG geográfico do Brasil (`#brmap` com os 27 estados + inset de estados pequenos DF/SE/AL/RN/PB/ES), cenários regionais (`data-reg` + SVG `#scene` com céu/nuvens/solo), cards de cidade com foto e barra superior de etapas/recap (`.wz-top`, `.wz-bar`, `.recap`) navegável sem perder `#custom-destination` e os destinos reais da API.
  2. **P0 (Modais e Toasts quebrados)**: `DetailModal` usa `<dialog open>` sem `showModal()` nem layout 2 colunas `.md`; `Roteiros.jsx` alterna `.rtoast.show` enquanto `roteiros-legacy.css` escuta `.rtoast.on` (toasts invisíveis); `.rdock` e `--div` também falham na sincronia CSS.
  3. **P0/P1 (Resultado do Roteiro)**: Faltam `#scene2`, nav sticky `<nav className="lnav">`, faixa 4-KPI `.stats4`, 4 cards `.rc3` em `#rcustos` (incluindo card `"Pelas suas escolhas"` e veredito `p.vd`), mapa `.rmap2` em 2 colunas com ruas/rio/parques/bússola/Catmull-Rom/`.mstops` + viagem animada, relógio analógico SVG `.clk`/`.adial` + barra 24h `.b24` + `"Agora"` + tabela `.hrt` aberto/fechado, e `#rguia` com cartões SVG (Mercados + filtros VR/VA/Alelo/Sodexo/Flash/Pix/Cartão, Saúde, Segurança) + barra `.sos` `190/192/193` + `.tipbox`.
  4. **P1**: Expandir de 7 para 10 estilos (incluindo `gastronomia`, `festas`, `bemestar`) com transição circular wipe, seleção de orçamento preenchendo inputs `.cost`, e opções de hospedagem com selo de orçamento `.ok`/`.ok.no`.
- **Serviços API envolvidos**: `tripsService.{create,getMyTrips,getById,remove}`, `itinerariesService.{generateForTrip,getByTrip,update,remove}`, `recommendationsService.preview()`, `placesService.getPublicPlaces()`, `categoriesService.getAll()`.

---

### 2.6 ADMIN (`/admin`)

- **Estado atual**: funcionalidades 100% integradas à API real (`APROVADO`/`REJEITADO` com justificativa, CRUD completo de categorias, lista e filtro de solicitantes `NATIVO`, guarda contra autoexclusão, exportação CSV, aviso explícito na aba `Denúncias`).
- **Diferenças visuais em relação a `refatoracaoFiel`**:
  1. **P1**: Ícones SVG ausentes em todos os 7 botões da sidebar; ausência do círculo amarelo decorativo `aside::before`, destaque amarelo em `"Cultural"`, badges amarelos nos contadores pendentes e botão `"Sair"` no rodapé da sidebar (e rodapé oculto `<=860px`).
  2. **P1**: Cards KPI sem círculos coloridos `.ic`, sem manchas de canto, sem fonte `Caveat Brush` nem animação count-up dos números reais.
  3. **P1**: Gráficos donut menores (`128px` vs `170px`), sem porcentagem na legenda, sem gráfico `"Usuários por perfil"` na Visão Geral nem no Relatório, e falta de filtro de período + gráfico de barras verticais agrupadas nos Relatórios (implementar sobre `dateCreate` real de locais/usuários/avaliações, sem fabricar números).
  4. **P2**: `main::before`, barra amarela `h2::before`, ícone de escudo no badge, avatar `Caveat Brush`, tela `#gate` em azul-marinho cheio, avatares `.av` nos usuários, toast flutuante `#toast`, `@media (prefers-reduced-motion: reduce)` e remoção de arquivos mortos `src/features/Admin/templates/*`.
- **Serviços API envolvidos**: `placesService.{getAdminPlaces,updateStatus,remove}`, `categoriesService.{getAll,create,update,remove}`, `usersService.{getAll,updateRole,remove}`, `feedbacksService.{getAll,remove}`.

---

### 2.7 BLOG / COMUNIDADE (`/comunidade` e `/blog`)

- **Avaliação `/blog` vs `/comunidade`**:
  - Comparação linha a linha confirmou que `PaginaBlog.jsx` (`origin/refatoracaoFiel`) e `Community.jsx` (`HEAD`) são **a mesma página 1:1** (mesmas 5 seções, 4 marquees, 14 histórias seed, compositor em 3 passos, destaques, filtros e modais). `PaginaBlog.jsx` não possui nenhuma seção ausente em `Community.jsx`.
  - Mantemos `/comunidade` como rota canônica e `/blog` redirecionando para `/comunidade`, evitando duplicação artificial e preservando o banner demonstrativo P2 explícito + gate de autenticação real (`AuthContext`).
- **Bugs de portagem encontrados**:
  1. **P0**: Falta espaço antes de `<span className="community-highlight">` nos 5 títulos principais (`CommunityHero.jsx:14`, `CommunityRules.jsx:13`, `StoryComposer.jsx:13`, `CommunityHighlights.jsx:14`, `CommunityFeed.jsx:13`) e em 2 rótulos (`StoryComposer.jsx:38,61`) — renderizando `"Blogs dacomunidade"`, `"Regras dacomunidade"`, etc.
  2. **P1**: Namespace XML corrompido `xmlns='http://www.community-w3.community-org/2000/svg'` em `Community.css:173` quebra a seta do `<select id="sort">`.
  3. **P2**: `communityInteractions.js:234` aplica `--t/--on/--band/--soft` em vez de `--community-*` no seletor de cores da conta; colagem de fotos sobrepõe CTA no mobile `390px` (`CommunityHero.css`); arquivos órfãos `CommunityHeader`/`CommunityFooter`.

---

## 3. Verificação Pós-Implementação (`Etapa 2 After` — 30/11/2026)

Todas as fases visuais e funcionais da Etapa 2 foram implementadas na branch `integration/mvp-visual-api-final`, validadas localmente contra `rc-service` (`fix/places-mysql-pagination` na porta `8081`) e capturadas em `docs/screenshots/etapa2-after/` (`20` capturas em Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`, scrolls intermediários e modais).

### Status de Resolução (P0 / P1 / P2)

- **Chrome Global & Home (`934048a`)**: **Resolvido**.
  - Removido `display: flex` global em `.section-heading` e destravado o reset `.text-highlight` em `Global.css`; restauradas as 6 faixas `.rib` incluindo `#endRib`, gradiente `#0a5fec -> #0770f0` + CTAs amarelos em `SobreNos`, alinhamento `Roteiros`/`Momentos`, confetti e confetes `#i-comment` + SVG leves no Footer + Header unificado `76px`/`1380px`.
- **Explorar (`/explorar`, `99f7239`)**: **Resolvido**.
  - Restaurada faixa amarela inclinada `-1.2deg` com ícones `#i-star`, exclusividade entre trilhos e grade (`"Ver grade completa"`), cards `.dc`-style (`24px` + `4px solid var(--c)` + coração flutuante), círculo decorativo `.exp-catalog::before`, rótulo transparente `"Página: ..."` quando `totalPages > 1` (ausência de `sort` no backend), modal rápido 2 colunas com categorias e lista completa de avaliações.
- **Local (`/local/:id`, `c456c51`)**: **Resolvido**.
  - Separados `#app` e `.location-page.js` com `--div` dinâmico para os 8 divisores SVG; substituído `#i-palette` quebrado pelo seletor `#styleP` com `#i-sparkles`; restaurado `#toTop.show`; `DialogShell` e `Lightbox` (`#lb`) usando `.showModal()`; contratos CSS completos (`.fx .pt`, `.rib .trk`, `.icard`, `.ficha`, `.stats4`, `.l2b`, `.live`/`.dotp`/`#lvT`/`.bar24`/`table.hrs`, `.rbar`/`.av2`/1..N `.rate`, `.fbc`/`.rcard`, `.plc`/`.dfil`).
- **Roteiros (`/roteiros`, `33e4645`)**: **Resolvido**.
  - Implementado assistente v4 em 9 etapas sobre `#wiz > .rhero#topo`, mapa SVG interativo do Brasil com 27 UFs (`#brmap`), cenários SVG regionais (`ne`, `sul`, `lit`, `norte`, `centro`) e 10 temas com transição `.wipe`, `DetailModal` 2 colunas (`showModal()`), `.rtoast.on`, nav sticky `.lnav`, `.stats4`, 4 cards `.rc3` + veredito `p.vd`, mapa de trajeto `.rmap2` + simulação animada, relógio analógico SVG `.clk`/`.adial` + barra 24h `.b24` + tabela `.hrt`, e guia local `#rguia` com ilustrações SVG e barra `.sos`, preservando `Trip` + `Itinerary` no MySQL.
- **Admin (`/admin`, `9ee8a4f` + polish CSS)**: **Resolvido**.
  - Restaurados ícones SVG dos 7 botões da sidebar, `aside::before`, destaque amarelo `"Cultural"`, contadores amarelos, rodapé mobile/tablet visível (`.admin-nav` com `flex-wrap`), `main::before`, `h2::before`, avatares `Caveat Brush`, tela `#gate` em azul-marinho, KPIs com `.ic`/manchas/`Caveat Brush`, donuts `170px` com `%` (`Locais por status`, `Usuários por perfil`, `Locais por categoria`), filtros de período (`7/30/90d/Tudo`) + barras de atividade sobre `dateCreate` real; removidos arquivos mortos em `src/features/Admin/templates/`.
- **Comunidade (`/comunidade` e `/blog`, `9ee8a4f`)**: **Resolvido**.
  - Corrigidos os 5 espaçamentos nos títulos com `.community-highlight` e 2 rótulos `(opcional)`, namespace `www.w3.org` do `<select>` em `Community.css`, prefixo `--community-*` em `communityInteractions.js`, colagem mobile `<=640px` em `CommunityHero.css` e removidos diretórios órfãos `Community/Header` e `Community/Footer`.

### Evidências de Build, Testes e E2E
- `npm ci`: concluído sem vulnerabilidades.
- `npm run lint`: **0 erros e 0 warnings**.
- `npm run build`: concluído em `7.16s` sem erros.
- `node --test tests/frontend-utils.test.mjs`: **7/7 testes aprovados** (incluindo `localHours.js`, `brazilMapData.js` e `computeActivityTimeline`).
- `capture-etapa2.mjs` (`etapa2-after/`): `20` screenshots capturados com `consoleErrors: []` e `failedRequests: []`.
- `e2e-15-flows.mjs`: todos os cenários executados contra `127.0.0.1:4173` + `localhost:8081` com status **PASS** e `unexpectedErrors: []`.

---

## 4. Auditoria de Overflow do Admin, Scripts Reproduzíveis, Limitações e Preview Vercel (`30/11/2026` — Pós-Auditoria)

### 4.1 Causa Raiz e Correção Real do Overflow no `/admin` (`768px` e `390px`)
- **Diagnóstico real no DOM/CSS (`AdminPage.css`)**:
  - No breakpoint `@media (max-width: 860px)`, `.admin-sidebar` alterava `position: sticky` para `position: static`. Ao deixar de ser *containing block*, `.admin-sidebar::before` (`position: absolute; right: -90px; top: -90px; width: 240px`) passava a se posicionar em relação ao bloco inicial (`<html>`), projetando `90px` para fora da borda direita (`scrollWidth = 843` no tablet `768px`, `innerWidth = 481` no mobile `390px`).
  - Riscos secundários identificados: `.admin-page` usava `overflow-x: clip` (camuflagem parcial), `.adm-item__info` tinha `flex: 1 1 360px` sem `min-width: 0`, inputs `.adm-input` carregavam `minWidth: 220/240` inline em `AdminPage.jsx`, e `.adm-timeline` (`min-width: 28px` por coluna) podia estourar cards estreitos em `390px`.
- **Correção estrutural aplicada (`AdminPage.css` e `AdminPage.jsx`)**:
  - Removido `overflow-x: clip` de `.admin-page` (sem mascarar layout quebrado).
  - Substituídos `.admin-sidebar::before` e `.admin-main::before` (offsets negativos) por `background-image: radial-gradient(...)` contidos nos próprios blocos; mantido `.admin-sidebar` com `position: relative` em `<= 860px`.
  - Aplicado `min-width: 0; max-width: 100%; overflow-wrap: anywhere` em `.adm-card`, `.adm-item`, `.adm-item__info`, `.adm-topbar > div`, `.adm-legend` e `.adm-item__user-row`; colunas responsivas em `.adm-kpis`, `.adm-two`, `.adm-three` (`minmax(min(..., 100%), 1fr)`) e `.adm-timeline` (`clamp(...)`).
  - Removidos estilos inline `minWidth` em `AdminPage.jsx`, substituídos por `.adm-input--search` (`width: 100%` em `<= 640px`), além de `<main>` e `<h1>` semânticos nos estados de gate e `aria-label` nos campos.
  - Adicionado `<main>` semântico também como elemento raiz de `Explorar.jsx`, `Location.jsx` e `Roteiros.jsx` após a auditoria de acessibilidade apontar ausência de `<main>` em `/explorar`.
- **Métricas reais medidas após a correção (todas as 7 abas do Admin em headless Edge/CDP)**:

| Viewport | `innerWidth` | `clientWidth` | `scrollWidth` | `visualViewport.width` | Elementos com `getBoundingClientRect` fora | Resultado |
|---|---:|---:|---:|---:|---:|---|
| Desktop (`1440×900`) — 7/7 abas | `1440` | `1425` | `1425` | `1425` | `0` | **PASS** |
| Tablet (`768×1024`) — 7/7 abas | `768` | `753` | `753` *(antes `843`)* | `753` | `0` | **PASS** |
| Mobile (`390×844`) — 7/7 abas | `390` *(antes `481`)* | `390` | `390` | `390` | `0` | **PASS** |

### 4.2 Scripts Versionados e Comandos Reproduzíveis (Sem Credenciais)
- Versionados em `scripts/`: `cdp-browser.mjs`, `e2e-verify.mjs`, `capture-screenshots.mjs`, `check-preview.mjs` + `.env.e2e.example` e guia completo em [TESTING_AND_QA.md](./TESTING_AND_QA.md).
- Comandos em `package.json`: `npm test`, `npm run test:e2e`, `npm run screenshots:capture`, `npm run verify:preview`.
- **Resultados atuais após o último build**:
  - `npm run lint`: **0 erros e 0 warnings**;
  - `npm run build`: **aprovado** (`7.08s`);
  - `npm test`: **7/7** testes unitários aprovados;
  - `npm run test:e2e`: **12/12** fluxos aprovados + **21/21** checagens de abas/viewports no `/admin` + acessibilidade (`unlabeledControls: 0`, `missingImgAlts: 0`, `unexpectedErrors: []`);
  - `npm run screenshots:capture -- --mirror-after`: **26** capturas atualizadas em `docs/screenshots/etapa2-after/` (espelhadas em `docs/screenshots/after/`), com `overflowFailureCount: 0`, `brokenImageRoutes: 0`, `consoleErrors: []`, `failedRequests: []`.
- **Recomparação visual (`etapa2-after/` vs `refatoracao-fiel/`)**:
  - **Admin**: layout e hierarquia visual preservados (KPIs `Caveat Brush`, 3 donuts, círculos radiais decorativos, 7 abas com ícones), eliminando tanto o vazamento global de `aside`/ícones da `refatoracaoFiel` quanto os overflows em `768px` e `390px`.
  - **Home / Explorar / Local / Roteiros**: paridade visual preservada (faixa `.rib` amarela inclinada, trilhos vs grade, modal 2 colunas, `#styleP`, divisores `--div`, mapa SVG `#brmap` e relógio `.adial`), sem regressões visuais após conversão para `<main>`.

### 4.3 Ordenação Parcial do Catálogo e Funcionalidades Demonstrativas
- Documentado formalmente em [TESTING_AND_QA.md](./TESTING_AND_QA.md#4-limita%C3%A7%C3%B5es-conhecidas-e-recursos-demonstrativos):
  - **Ordenação parcial em `/explorar`**: `GET /places/paged` não possui parâmetro `sort` no backend; a ordenação cliente atua somente na página atual (sinalizada na UI como `"Página: ..."` quando `totalPages > 1`).
  - **Recursos demonstrativos sem backend**: `/comunidade` (feed e compositor locais com banner `"Área demonstrativa"`), aba `Denúncias` no `/admin` (aviso explícito sem endpoints no `rc-service`), seção `#rguia` ilustrativa em `/roteiros`, e blocos editoriais estáticos da `Home` (`Momentos`/`SobreNos`/`Blog`).

### 4.4 Validação Somente Leitura da Preview Vercel (API, CORS e Imagens)
- **Diagnóstico inicial (pré-liberação)**: `npm run verify:preview` em `https://rota-cultural-kvk8ogmwy-rhu4ns-projects.vercel.app` confirmou SPA `200`, zero overflow e zero `brokenImgs` estáticos, mas todas as chamadas `fetch()` para `rc-service-api` falhavam com CORS (`403 Invalid CORS request` / `net::ERR_FAILED`) porque o Container App permitia apenas `https://rota-cultural-eight.vercel.app`.
- **Liberação autorizada de CORS (`30/11/2026`)**:
  - Atualizada a variável `CORS_ALLOWED_ORIGINS` em `rc-service-api` (via ARM `PATCH`, sem rebuild de imagem nem alteração de banco/segredos) incluindo a URL estável da branch Preview (`https://rota-cultural-git-integration-mvp-visual-32d381-rhu4ns-projects.vercel.app`), os deployments recentes (`https://rota-cultural-7akpcd5nd-rhu4ns-projects.vercel.app`, `https://rota-cultural-kvk8ogmwy-rhu4ns-projects.vercel.app`) e `https://rota-cultural-rhu4n.vercel.app`, mantendo `https://rota-cultural-eight.vercel.app` e mantendo origens externas não confiáveis bloqueadas com `HTTP 403 Invalid CORS request` (`curl OPTIONS`).
  - `GET /health` confirmado em `HTTP 200 UP` (`storageProvider: "azure"`).
- **Revalidação completa pós-liberação (`npm run verify:preview` em `https://rota-cultural-git-integration-mvp-visual-32d381-rhu4ns-projects.vercel.app`)**:
  - **Rotas SPA (`1440×900` e `390×844`)**: `/`, `/explorar`, `/local/1`, `/roteiros`, `/admin` e `/comunidade` com `docStatus: 200`, `hasHorizontalOverflow: false`, `hasErrorBanner: false` e `consoleErrors: []`.
  - **Endpoints reais da API (`HTTP 200`, zero falhas CORS)**: `/places`, `/categories`, `/places/paged?page=0&size=12`, `/places/1` e `/feedbacks/place/1` responderam `200 application/json` renderizando dados reais (`Chapada Diamantina`, `QA Auditoria e120bf0d - MASP`).
  - **Imagens reais (Azure Blob via `/uploads/places/...`)**: carregadas no navegador com `HTTP 200 image/jpeg` e `brokenImgs: []` em todas as rotas.
  - **Nota estrutural pendente no backend (`rc-service`)**: `SecurityConfig.java` utiliza `setAllowedOrigins` exato; novos deployments com hash aleatório futuro exigirão listar o novo host em `CORS_ALLOWED_ORIGINS` ou adotar `setAllowedOriginPatterns` no `rc-service`.
