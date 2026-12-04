# SPEC — Rota Cultural (HTML → React + Vite) · rodada 2

## 1. Como rodar
```bash
npm install
npm run dev      # desenvolvimento
npm run build    # produção
```
Importações usam o apelido `@` (ex.: `@/components/...`, `@/utils/imagens`), configurado em `vite.config.js` e `jsconfig.json`.

## 2. Como foi verificado (e o que não foi)
Nesta rodada o projeto foi **empacotado com esbuild e aberto em um Chromium real**, com navegação entre as telas, em quatro perfis (visitante, viajante, morador, admin). Resultado: nenhum erro de console nas telas testadas. Também foram conferidos: sintaxe de 102 arquivos JS/JSX, 84 CSS válidos e nenhuma imagem base64 ou `data:`.
**Não foi possível** rodar o Vite e o `react-router-dom` oficiais (sem acesso ao npm); no teste usei um roteador mínimo equivalente. Se algo se comportar diferente no `npm run dev`, é aí que procurar primeiro.

## 3. O que foi corrigido nesta rodada
| Problema relatado | Causa encontrada | Correção |
|---|---|---|
| Retângulo azul e "Estilo: Natureza" no Local | CSS da Área do administrador (embutida em um bloco de texto do `local (4).html`) vazava para a página Local; o painel flutuante era o próprio elemento | CSS do admin separado; painel e menu "Escolha o estilo" removidos |
| Tema do Local | Era escolhido na própria tela | Vem do card (`?tema=`), da Home e do Explorar |
| Imagens sumiam ao voltar para a Home | Script do Local/Roteiros sobrescrevia `window.__IMG` com valores vazios | Script removido; mapa de imagens único |
| Navbar transparente / botões e ícones sem estilo | Regras compartilhadas (`.btn`, `.i`) ficavam presas ao CSS de uma página | CSS base global e navbar/footer extraídos por seletor; navbar sempre azul sólida |
| Footer quebrado e links sublinhados | Mesmo problema acima | CSS do footer refeito a partir da Home; `a` sem sublinhado no reset |
| Modais de conta com ícones gigantes | `.i` sem tamanho fora da página | `base.css` global |
| Modal da conta só no Local | Lógica dentro do script do Local | Extraída para `legado/contaGlobal.js` + `modals/modalNavbar/`; abre em qualquer página |
| Não rolava o menu da conta | Menu lateral maior que o modal | `overflow` no menu lateral |
| Favoritos, histórias e roteiros não salvavam | Cada tela gravava em chaves próprias | Ponte única (`utils/meusDados.js` + núcleo RC): Home e Explorar favoritam em "Lugares para conhecer"; o Blog grava em "Minhas histórias"; Roteiros salva em "Meus roteiros" |
| Blog mostrava roteiros de exemplo | Lista fixa no código | Mostra só os roteiros criados pelo usuário |
| Pino do mapa tremendo | `@keyframes float` com o mesmo nome em várias telas (uma sobrescrevia a outra) | Todas as animações prefixadas com o nome da tela |
| Lightbox | Botão X na barra | X no canto superior direito |
| Área do administrador | Era um iframe dentro do Local | Página exclusiva em `/admin` (sem a navbar do site) |
| data:/SVG inline | CSS e scripts | 4 SVGs viraram arquivos; máscaras usam `blob:` (`utils/svgParaUrl.js`) |

## 4. Estrutura
```
assets/  (104 arq.)
  fontes/  (1 arq.)
    .gitkeep
  image/  (103 arq.)
    areaAdmin/  (5 arq.)
    blog/  (17 arq.)
    explorar/  (16 arq.)
    footer/  (1 arq.)
    home/  (19 arq.)
    icons/  (1 arq.)
    local/  (26 arq.)
    logos/  (2 arq.)
    navbar/  (1 arq.)
    roteiros/  (14 arq.)
components/  (90 arq.)
  areaAdmin/  (6 arq.)
  blog/  (15 arq.)
  explorar/  (11 arq.)
  footer/  (2 arq.)
  home/  (17 arq.)
  local/  (26 arq.)
  navbar/  (2 arq.)
  roteiros/  (11 arq.)
contexto/  (1 arq.)
  Autenticacao.jsx
hooks/  (1 arq.)
  .gitkeep
layout/  (2 arq.)
  LayoutPrincipal.css
  LayoutPrincipal.jsx
legado/  (8 arq.)
modals/  (45 arq.)
  modalConteudo/  (28 arq.)
    areaAdmin/  (3 arq.)
    blog/  (8 arq.)
    explorar/  (4 arq.)
    home/  (2 arq.)
    local/  (9 arq.)
    roteiros/  (2 arq.)
  modalFooter/  (6 arq.)
    centralAjuda/  (1 arq.)
    contato/  (1 arq.)
    perguntasFrequentes/  (1 arq.)
    termosUso/  (1 arq.)
    ModalFooter.css
    ModalFooter.jsx
  modalNavbar/  (11 arq.)
    administrador/  (1 arq.)
    ajuda/  (2 arq.)
    cadastrarLocal/  (2 arq.)
    minhaConta/  (2 arq.)
    moradorLocal/  (1 arq.)
    viajante/  (1 arq.)
    visitante/  (1 arq.)
    ModaisConta.jsx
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
styles/  (19 arq.)
  global/  (5 arq.)
    animacoes.css
    base.css
    contasRC.css
    fontes.css
    variaveis.css
  temas/  (13 arq.)
    areaAdmin/  (1 arq.)
    blog/  (1 arq.)
    explorar/  (1 arq.)
    home/  (1 arq.)
    local/  (1 arq.)
    roteiros/  (8 arq.)
  reset.css
utils/  (5 arq.)
  executarLegado.js
  imagens.js
  meusDados.js
  permissoes.js
  svgParaUrl.js
App.jsx
main.jsx
```
- `components/<tela>/<Componente>/` — um `.jsx` e um `.css` por componente (variáveis → estrutura → responsividade).
- `modals/modalNavbar/` — janelas da conta (Minha conta, Cadastrar local, Ajuda), válidas em todas as telas; subpastas por perfil com as abas permitidas.
- `modals/modalFooter/` — contato, perguntas frequentes, central de ajuda e termos.
- `modals/modalConteudo/<tela>/` — modais de cada tela.
- `legado/` — lógica original de cada tela (ver limitações) e `rc.js`, o núcleo de contas.
- `assets/image/<tela>/<Seção>/icons` — imagens por tela e por seção; `logos/`.
- `styles/` — `reset.css`, `global/` (fontes, variáveis, base, contas, animações) e `temas/`.

## 5. Padrões
- Componentes, pastas e variáveis CSS em português; comentários curtos em português nos JSX, CSS e funções (os das funções do código antigo foram **gerados automaticamente a partir do nome** — revise os que ficaram genéricos).
- Todo valor de cor, tamanho e espessura de texto é variável; as famílias de fonte vêm de `styles/global/fontes.css`.
- CSS de cada tela escopado pela classe raiz (`.paginaHome`, `.paginaLocal`...); `@keyframes` prefixados pela tela.
- Acessibilidade: link "Pular para o conteúdo", foco visível, respeito a movimento reduzido, seções com `aria-labelledby`, janelas com nome acessível, avisos com `role="status"`, imagens decorativas com `alt=""`, ícones `aria-hidden`.
- Fontes: coloque os arquivos em `src/assets/fontes`, descomente os `@font-face` em `styles/global/fontes.css` e remova o bloco do Google Fonts do `index.html`. Nenhum outro arquivo precisa mudar.

## 6. Rotas e perfis
| Rota | Quem acessa |
|---|---|
| `/`, `/explorar`, `/local` | todos |
| `/roteiros`, `/blog` | viajante, morador local, admin (visitante abre o login) |
| `/admin` | só admin |

Home › card › "Ver local" › `/local?local=<slug>&tema=<tema>` (única mudança de comportamento autorizada). Explorar › "Ver detalhes do local" › o mesmo formato de URL. O Explorar mostra só os cards que têm local correspondente.

## 7. Limitações conhecidas
1. **Seletores (IDs e classes) ainda têm os nomes originais**, sem BEM em português. Renomear exige trocar HTML, CSS e os textos que o JavaScript monta de uma vez; fazer isso em massa sem testes por tela quebraria funções. Recomendação: renomear tela a tela, usando o teste em navegador.
2. **A lógica das telas ainda não está em estado/hooks.** O que mudou: o que era compartilhado (conta, dados do usuário, imagens, navegação, rotas) agora é módulo próprio. As telas Home, Explorar, Local, Blog e Roteiros ainda executam o script original isolado em `legado/`.
3. **Fundos temáticos dos Roteiros** ainda são aplicados pelo script antigo; `styles/temas/` tem os arquivos-base, ainda não ligados.
4. **Blog:** a janela de perfil própria do Blog ficou sem acesso (o perfil agora é o da conta) e permanece oculta no código; remova-a ao migrar o Blog. Rascunhos e comentários do Blog e do Explorar continuam em chaves próprias (não aparecem no modal da conta).
5. **Home:** o plano "Receba recomendações" ainda grava em chave própria (`rc_plan`).
6. Os rótulos "Momentos" → `/blog#feed` e as contas de teste (`viajante@demo.com`, `nativo@demo.com`, `admin@demo.com`, senha `123`) continuam como suposição/demonstração.
