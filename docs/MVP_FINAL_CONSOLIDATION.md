# Rota Cultural — Consolidação Final Visual + API (`integration/mvp-visual-api-final`)

## 1. Resumo Executivo

A branch `integration/mvp-visual-api-final` (baseada em `origin/main` `adec586`) consolida a identidade visual e controles de experiência das branches `refatoracaoFiel` (`41c0a8c`) e `integration/mvp-consolidado` (`c70b12f`) sobre a arquitetura React 19 + Vite 8 + React Router 7 + `AuthContext` + `src/services/*` da `main`, integrada aos endpoints reais do `rc-service`.

- **Branch frontend**: `integration/mvp-visual-api-final` (PR draft para `main`, sem auto-merge)
- **Branch backend complementar**: `fix/places-mysql-pagination` (`d5a2658`, Draft PR [#13](https://github.com/Guia-Cultural/rc-service/pull/13))
- **Ambiente de validação**: build local `vite preview` (`http://127.0.0.1:4173`) integrado ao `rc-service` local (`http://localhost:8081` + MySQL dev local), sem alterações em produção (Vercel/Azure).

---

## 2. Auditoria de Branches e Limpeza Segura

| Repositório | Branch / Tag | Estado final | Observação |
|---|---|---|---|
| `rc-web` | `main` (`1e7ffbc`) / `origin/main` (`adec586`) | Preservada intacta | Base técnica usada para `integration/mvp-visual-api-final` |
| `rc-web` | `feat/mvp-integration` (local e remota) | Removida (`964edcb`) | Duplicata exata de `origin/main` (`adec586`), sem PRs abertos ou workflows exclusivos |
| `rc-web` | `integration/mvp-consolidado` (`c70b12f`) | Preservada intacta | Incorporados deltas exclusivos (`ImageFilePreviews`, navegação de teclado/foco no Lightbox) |
| `rc-web` | `refatoracaoFiel` (`41c0a8c`) | Preservada intacta | Portados os recursos visuais e de UX para React `StrictMode` sem `src/legado/*.js` ou mocks |
| `rc-web` | `feat/migrate-legacy-pages` (`be9fab9`) | Preservada intacta | Sem ancestral comum com `main`; mantida para histórico |
| `rc-service` | `origin/main` (`4a4c84f`) | Preservada intacta | Referência oficial dos 65 endpoints e contratos DTO |
| `rc-service` | `fix/places-mysql-pagination` (`d5a2658`) | Draft PR [#13](https://github.com/Guia-Cultural/rc-service/pull/13) | Paginação/filtro no MySQL em `/places/paged` e eliminação de N+1 |

---

## 3. Melhorias Visuais e de UX Preservadas (`refatoracaoFiel` + `integration/mvp-consolidado`)

- **Identidade visual e ativos compartilhados**: extraídos os 5 SVGs exclusivos de categoria (`src/assets/images/categories/ia_{comida,cultura,fazenda,parque,pet}.svg`), lazy-loading por rota com `React.lazy` + `Suspense` em `src/routes/AppRoutes.jsx` e accordions institucionais (`<details>`) + avisos transparentes no `Footer` / `AuthAccountModal`.
- **Pré-visualização e busca de endereço**: componente `ImageFilePreviews` (de `c70b12f`) reutilizado em `AuthAccountModal` e `LocalDialogs`; utilitário ViaCEP (`src/utils/viacep.js`) integrado ao cadastro de usuário e cadastro de locais.
- **Explorar (`/explorar`)**: hero escuro com aurora, mural fotográfico em 3 colunas, faixa animada por categoria, barra sticky de filtros (busca textual, UF, cidade, faixa de preço, ordenação), trilhos por categoria + grade paginada via `GET /places/paged`, favoritos e modal rápido com carrossel (`src/features/explorar/*`, `src/pages/Explorar/Explorar.jsx`).
- **Detalhe do Local (`/local/:id`)**: barra de progresso de leitura no topo, painel flutuante com 8 paletas temáticas sem script legado, botão voltar ao topo (`LocalNavigation.jsx` / `Location.jsx`), Lightbox acessível com foco automático e atalhos `ArrowLeft`/`ArrowRight`/`Escape`, carregamento direto por `GET /places/:id` e `GET /feedbacks/place/:id` sem depender do catálogo `/places` completo (`useLocalPage.js`), e status dinâmico de funcionamento (`HoursLocationSections.jsx`).
- **Roteiros (`/roteiros`)**: dock inferior com progresso em tempo real, edição inline de paradas (`PUT /itineraries/:id`), remoção de parada (`DELETE /itineraries/:id`), exclusão de viagem salva (`DELETE /trip/:id`), simulação visual `"Simular meu dia"` no mapa SVG e scrubber interativo de horário (24h) `StrictMode`-safe (`ItineraryResults.jsx`, `useItineraryBuilder.js`).
- **Painel Admin (`/admin`)**: sidebar lateral dedicada sem colisão de `#nav`, abas responsivas no mobile, 6 cards KPI, 2 gráficos SVG donut e gráfico de barras de avaliação (`src/features/Admin/AdminCharts.jsx`), modais dedicados de rejeição com justificativa e confirmação (`src/features/Admin/AdminModals.jsx`), filtro de solicitantes a `NATIVO`, renomeação inline de categorias (`PUT /categories/:id`), guarda contra autoexclusão, exportação CSV de locais e usuários (`adminMetrics.js`).

---

## 4. Arquitetura Técnica e Segurança Preservadas (`origin/main`)

- Mantida a stack pura: React 19, Vite 8, React Router 7, CSS modular/semântico por página/feature, sem TypeScript, Next.js, Tailwind ou Redux.
- Nenhuma importação ativa de `src/legado/*.js`; sem dados fictícios nas jornadas principais e sem bypass de autenticação via `localStorage`.
- Todas as rotas autenticadas e papéis (`USUARIO`, `NATIVO`, `ADMIN`) seguem o `AuthContext` hidratado por JWT (`GET /auth/me`).
- Diretório `src/features/Admin/` padronizado com capitalização exata em todos os imports (`AdminPage.jsx` e `tests/frontend-utils.test.mjs`) para compatibilidade estrita com builds Linux/Vercel.

---

## 5. Paginação Real e Contrato Backend (`rc-service` Draft PR #13)

- Em `F:\rotaCultural\.worktrees\rc-service-pagination` (`fix/places-mysql-pagination`, commit `d5a2658`), `PlacesService`, `PlacesRepository`, `PlaceImageRepository` e `FeedbacksRepository` foram atualizados para executar filtragem (`Specification`) e paginação (`PageRequest`) diretamente em MySQL com consultas em lote para imagens e médias de avaliações.
- Suíte backend executada e aprovada após a alteração (`JAVA_HOME=C:\Users\rhuan\.jdks\openjdk-26.0.2 .\mvnw.cmd -B test`: 13 testes, 0 falhas, 0 erros, 0 ignorados).

---

## 6. Lacunas de Contrato Backend Documentadas Explicitamente na UI

Os seguintes fluxos visuais das branches antigas não possuem endpoint no `rc-service` atual (`origin/main` `4a4c84f`) e exibem aviso transparente ao usuário em vez de simular persistência falsa no banco:

1. **Denúncias (`/admin`, aba Denúncias)**: não existe controlador/tabela de denúncias no backend; a moderação permanece ativa em **Locais** e **Avaliações**.
2. **Recuperação / Alteração de Senha**: `UserUpdateReq` aceita apenas `name`, `email`, `cep` e `bio`.
3. **Solicitação pós-cadastro de perfil `NATIVO`**: o flag `requestNative` existe apenas no endpoint de criação (`POST /user`); solicitações após o cadastro precisam de promoção por um `ADMIN`.
4. **Comunidade (`/comunidade`)**: área declarada em banner como demonstrativa (`evolução P2`) com estado local isolado por conta, protegida por login JWT real.
5. **Formulário de contato institucional**: sinalizado explicitamente como demonstrativo por não haver endpoint de envio de e-mail na API.

---

## 7. Defeitos Identificados e Corrigidos Durante a Verificação

1. **Overflow horizontal na Home (desktop/mobile)**: `.marquee { margin: 0 -3% }` vazava do viewport (`scrollWidth: 1468` vs `1440`); corrigido envolvendo `Home.jsx` em `.home-page` com `overflowX: "clip"` (`560b845`).
2. **Tela em branco no mobile em `/admin` e `/comunidade`**: listeners herdados em `communityInteractions.js` desreferenciavam IDs removidos do navbar (`#navav`, `#navnm`, `#burger`, `#abtn`, `#login`, `#dlg`); corrigido com checagens nulas e cleanup idempotente de `StrictMode` (`560b845`).
3. **Hero do `/explorar` invisível sob `prefers-reduced-motion`**: a animação `expUp` estendia `opacity: 0 -> 1` para `120s`; corrigido em `src/features/explorar/explorar.css` forçando `animation: none !important; opacity: 1 !important` no media query e `z-index: 2` em `.explorar-wrap` (`25ab683`).
4. **Modais da Comunidade abertos no carregamento inicial**: `hidden=""` em React 19 era avaliado como falso em `CommunityOverlays.jsx`; corrigido para atributo booleano `hidden` (`25ab683`).
5. **Case sensitivity de `src/features/Admin`**: arquivos novos estavam em `src/features/Admin/` enquanto imports apontavam para `../../features/admin/`; padronizados os imports para `../../features/Admin/` e versionados em Git (`25ab683`).

---

## 8. Evidências de Testes e Capturas de Tela

- **Lint, Build e Testes Unitários** (executados após o último ajuste de código em `25ab683`):
  - `npm run lint` (`eslint .`): aprovado (código `0`).
  - `npm run build` (`vite build`): 298 módulos transformados em `10.28s`, código `0`.
  - `node --test tests/frontend-utils.test.mjs`: **5/5 aprovados** (`resolveAssetUrl`, `apiRequest`, `viacep`, `exploreHelpers`, `adminMetrics`).
- **Suíte E2E no Navegador via Edge Headless + CDP** (`http://127.0.0.1:4173` + `http://localhost:8081` local):
  - Executados os cenários 1–15 integrados (`Home`, `Explorar` com `/places/paged` e filtros, paginação real, detalhe `/local/1` sem `/places` completo, login `401`/reload `/auth/me`/logout, cadastro `requestNative` + bloqueio de rota `/admin`, favoritos `POST`/`DELETE`, avaliações `POST`/`409`/`PUT`/`DELETE`, roteiros `POST /trip` + `POST /itineraries/generate` + simulação + `PUT /itineraries/:id` + `DELETE /trip/:id`, criação/prévia/upload `/places/:id/images` -> `/uploads/places/` HTTP 200 + `PUT /places/:id`, moderação admin rejeição com justificativa + aprovação + CRUD/renomeação de categoria + CSV + verificação mobile em `/admin` e `/comunidade`).
  - **Resultado**: todos os blocos (`1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12`) retornaram `PASS` com `unexpectedErrors: []` e limpeza automática dos registros temporários no MySQL dev.
- **Capturas Before/After (1440x900 e 390x844)**:
  - `docs/screenshots/before/` e `docs/screenshots/after/` para `home`, `explorar`, `local`, `roteiros`, `admin` e `comunidade` (`-desktop.png` e `-mobile.png`), todas as 12 capturas finais com `consoleErrors: []`, `failedRequests: []` e `scrollWidth <= innerWidth`.

---

## 9. Próximos Passos (Fora do Escopo desta Entrega)

1. Revisar e aprovar os Draft PRs (`Guia-Cultural/rc-service#13` e o PR desta branch em `Guia-Cultural/rc-web`).
2. Só após aprovação explícita do time, realizar merge em `main` e disparar o deploy coordenado (Azure Container Apps + Vercel).
