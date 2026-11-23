/* ============================================================
   Imagens — todas as telas usam os arquivos de src/assets/image (sem base64)
   ▓▓ TROCAR IMAGEM ▓▓ substitua os arquivos mantendo o nome, ou ajuste o mapa abaixo
   ============================================================ */
import logoUrl from '@/assets/image/logos/logoRotaCultural.svg'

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
const lista = Object.values(porNome).filter((u) => !/ia_.*\.svg$/.test(u))

/* Quando a chave pedida não existe (hero_*, x_*, av*...), escolhe uma imagem existente de forma estável */
function resolver(chave) {
  const k = normalizar(chave)
  if (porNome[k]) return porNome[k]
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
let sequencia = 0
export const imagemSequencial = () => lista[sequencia++ % lista.length]
