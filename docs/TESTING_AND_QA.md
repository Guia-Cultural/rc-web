# Guia de Testes, Capturas e Limitações Conhecidas (`rc-web`)

Este documento descreve como os integrantes podem reproduzir os testes unitários, fluxos E2E em navegador headless, auditoria de responsividade/acessibilidade, capturas visuais e checagem somente leitura de Preview Vercel — além de registrar com transparência a ordenação parcial do catálogo e os recursos demonstrativos sem backend.

---

## 1. Pré-requisitos

- **Node.js 20+** (Node 22+ recomendado, pois os scripts utilizam `fetch` e `WebSocket` nativos sem dependências extras)
- **Navegador Chromium/Edge/Chrome** instalado (detectado automaticamente em Windows/macOS/Linux; caso use caminho customizado, defina `BROWSER_PATH`)
- Para `test:e2e` e `screenshots:capture` autenticados: backend `rc-service` rodando localmente (ex.: `http://localhost:8081` com profile `dev` ativo) e frontend compilado rodando em `npm run preview` (`http://127.0.0.1:4173`)

---

## 2. Variáveis de Ambiente (Sem Credenciais Versionadas)

Os scripts em `scripts/` **não** contêm e-mails, senhas ou tokens fixos. Use `.env.e2e.example` como referência e passe os valores apenas na sua sessão local (sem versionar arquivos `.env`):

| Variável | Uso | Padrão |
|---|---|---|
| `E2E_BASE_URL` | URL do frontend servido localmente | `http://127.0.0.1:4173` |
| `E2E_API_URL` | URL da API `rc-service` local | `http://localhost:8081` |
| `E2E_ADMIN_EMAIL` | E-mail de conta `ADMIN` local (consulte o `DataInitializer` de dev) | obrigatório no `test:e2e` |
| `E2E_ADMIN_PASSWORD` | Senha da conta `ADMIN` local | obrigatório no `test:e2e` |
| `E2E_USER_EMAIL` | E-mail de conta `USUARIO` local para validar login/401 | obrigatório no `test:e2e` |
| `E2E_USER_PASSWORD` | Senha da conta `USUARIO` local | obrigatório no `test:e2e` |
| `BROWSER_PATH` | Caminho explícito de Edge/Chrome (opcional) | autodetecção por SO |
| `PREVIEW_URL` | URL de Preview da Vercel para checagem somente leitura | argumento ou env |
| `VERCEL_OIDC_TOKEN` | Token temporário OIDC caso o Preview use Vercel Deployment Protection | opcional |

---

## 3. Comandos Documentados

Execute sempre dentro de `rc-web/`:

```bash
# 1. Qualidade estática, build e testes unitários (sem precisar de backend)
npm run lint
npm run build
npm test
```

Para executar a suíte E2E e as capturas locais, suba `rc-service` na porta `8081` e `npm run preview -- --host 127.0.0.1 --port 4173`, e então rode:

### Windows PowerShell

```powershell
$env:E2E_ADMIN_EMAIL="<admin-dev-email>"
$env:E2E_ADMIN_PASSWORD="<admin-dev-password>"
$env:E2E_USER_EMAIL="<user-dev-email>"
$env:E2E_USER_PASSWORD="<user-dev-password>"

npm run test:e2e
npm run screenshots:capture
# Opcional: atualizar também docs/screenshots/after/
npm run screenshots:capture -- --mirror-after
```

### Linux / macOS (Bash)

```bash
E2E_ADMIN_EMAIL="<admin-dev-email>" \
E2E_ADMIN_PASSWORD="<admin-dev-password>" \
E2E_USER_EMAIL="<user-dev-email>" \
E2E_USER_PASSWORD="<user-dev-password>" \
npm run test:e2e
```

### Validação somente leitura da Preview Vercel

```powershell
# Não realiza login nem requisições POST/PUT/PATCH/DELETE na nuvem
npx vercel env run -- npm run verify:preview https://<sua-preview>.vercel.app
```

> **O que `test:e2e` e `screenshots:capture` verificam automaticamente:**
> - **Responsividade real:** mede `documentElement.clientWidth`, `documentElement.scrollWidth`, `body.scrollWidth`, `visualViewport.width` e `getBoundingClientRect()` em Desktop (`1440×900`), Tablet (`768×1024`) e Mobile (`390×844`) — incluindo todas as **7 abas do `/admin`** (`Visão geral`, `Locais`, `Usuários e Nativos`, `Categorias`, `Avaliações`, `Denúncias`, `Relatórios`).
> - **Acessibilidade:** verifica landmarks (`<main>`, `<header>`, `<nav>`), presença de `<h1>`, `alt` em imagens visíveis, imagens carregadas (`naturalWidth > 0`) e controles com rótulo acessível (`<label>`, `aria-label`, `aria-labelledby` ou `title`).
> - **Persistência real:** cria usuário temporário, favoritar/desfavoritar, avaliação (`POST`/`409`/`PUT`/`DELETE`), roteiro (`POST /trip`, `POST /itineraries/generate`, `PUT /itineraries/:id`, `DELETE /trip/:id`), cadastro e upload multipart de local (`NATIVO`), moderação no `/admin` (`REJEITADO` com motivo / `APROVADO`), CRUD de categorias — limpando todos os dados temporários no `finally`.

---

## 4. Limitações Conhecidas e Recursos Demonstrativos

### 4.1 Ordenação Parcial do Catálogo (`/explorar`)

- O endpoint paginado `GET /places/paged` no `rc-service` aceita os parâmetros `q`, `city`, `state`, `catId`, `price`, `page` e `size`, **sem parâmetro `sort` no backend**.
- Por esse motivo, a função cliente `sortExplorarPlaces()` ordena **apenas os registros da página atual já carregada** (`24` itens por página).
- Quando `totalPages > 1`, essa limitação é sinalizada diretamente na interface com o prefixo `"Página: ..."` no seletor de ordenação (ex.: `"Página: Melhor avaliação"`, `"Página: Mais avaliados"`, `"Página: Nome (A–Z)"`) para não induzir o usuário a acreditar em ordenação global de todo o banco.
- A ordenação global de todas as páginas depende da adição futura de parâmetro `sort` (ou `Sort`) no `PlacesController` e `PlacesService` do `rc-service`.

### 4.2 Funcionalidades Demonstrativas Ainda Sem Backend

| Área | Escopo atual no Frontend | Status de Backend (`rc-service`) | Comportamento / Sinalização na UI |
|---|---|---|---|
| **Comunidade (`/comunidade` e `/blog`)** | Feed de relatos, artigos editoriais, tópicos, favoritos locais e modais de leitura/compositor | Sem endpoints de posts, comentários sociais ou blog no `rc-service` | Exige sessão autenticada real (`AuthContext`), preserva fidelidade visual completa e exibe banner explícito **“Área demonstrativa”** informando que publicações não persistem no servidor. |
| **Admin — Aba `Denúncias` (`/admin`)** | Item de navegação e painel informativo dedicados | Sem entidade ou endpoints de denúncias no `rc-service` | Exibe aviso transparente informando a ausência do endpoint no backend e orienta o uso das abas reais **Locais** e **Avaliações** para moderação ativa. |
| **Roteiros — Seção `#rguia` (`/roteiros`)** | Cartões ilustrativos de transporte, compras/mercados (filtros VR/VA/Pix/Cartão), saúde e telefones úteis `.sos` (`190/192/193`) | Viagens (`/trip`), preferências e roteiros (`/itineraries`) são reais; cartões do guia são estáticos | Separado na seção **Guia local**, com indicação explícita de conteúdo ilustrativo complementar ao roteiro salvo no MySQL. |
| **Home — Seções editoriais (`SobreNos`, `Momentos`, `Blog`)** | Estatísticas editoriais, galeria estática de momentos e prévias editoriais | Locais em destaque, categorias, favoritos e recomendações usam API real (`GET /places`, `GET /categories`, `POST /recommendations/preview`) | Dados dinâmicos vêm da API real; cards editoriais permanecem estáticos conforme o escopo do MVP. |
