/* ============================================================
   Imagens — todas as telas usam os arquivos de src/assets/image
   ▓▓ TROCAR IMAGEM ▓▓ substitua os arquivos mantendo o nome, ou ajuste o mapa abaixo
   ============================================================ */
import logoUrl from '@/assets/image/logos/logoRotaCultural.svg'
import logoEscuroUrl from '@/assets/image/logos/logoRotaCulturalEscuro.svg'

const arquivos = import.meta.glob('../assets/image/**/*.{jpg,jpeg,png,webp,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/* Normaliza nomes: 'card-natureza.jpg' e 'card_natureza' viram 'card_natureza' */
const normalizar = (chave) => String(chave).toLowerCase().replace(/\.(jpe?g|png|webp|svg)$/, '').replace(/-/g, '_')

const porNome = {}
Object.entries(arquivos).forEach(([caminho, url]) => {
  porNome[normalizar(caminho.split('/').pop())] = url
})
/* Só fotos entram no sorteio estável: ícones .svg (check, seta, ia_*) nunca viram imagem de card */
const lista = Object.entries(porNome)
  .filter(([nome]) => /^(card|up|g)_/.test(nome))
  .map(([, url]) => url)

/* ▓▓ TROCAR IMAGEM ▓▓ chaves antigas do protótipo (antes eram imagens embutidas) -> foto existente em arquivo */
const apelidos = {
  surf: 'g_parapente', surf2: 'g_paraquedismo', boat: 'card_amazonia', macaw: 'card_amazonia',
  dogs: 'card_natureza', dogcar: 'card_cidades', paw: 'g_trilha', vendor: 'g_copa_calcadao',
  stairs: 'g_selaron', x_church: 'card_historico', x_colonial: 'card_romanticos', x_fall: 'g_cachoeira',
  x_hiker: 'g_trilha', x_poster: 'g_praia_tropical', x_rio: 'g_ponte', x_river: 'card_amazonia',
  x_street: 'g_paulista',
}

/* Quando a chave pedida não existe (hero_*, x_*, av*...), escolhe uma imagem existente de forma estável */
function resolver(chave) {
  const k = normalizar(chave)
  if (porNome[k]) return porNome[k]
  if (apelidos[k] && porNome[apelidos[k]]) return porNome[apelidos[k]]
  if (k.startsWith('hero_') && porNome['card_' + k.slice(5)]) return porNome['card_' + k.slice(5)]
  let h = 0
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return lista[h % lista.length]
}

/* Objeto compatível com o código legado: IMG['card-natureza'] ou IMG['x-rio.jpg'] */
export const IMG = new Proxy({}, {
  get: (_, chave) => (typeof chave === 'string' ? resolver(chave) : undefined),
  has: () => true,
})
export const imagem = (chave) => resolver(chave)
export const logo = logoUrl
export const logoEscuro = logoEscuroUrl
let sequencia = 0
export const imagemSequencial = () => lista[sequencia++ % lista.length]
