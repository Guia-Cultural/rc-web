/* ============================================================
   svgParaUrl — transforma um SVG gerado em código numa URL temporária (blob:),
   sem recorrer a imagens embutidas no código. Usado nas divisórias temáticas das telas.
   ============================================================ */
const cache = new Map()

export function svgParaUrl(svg) {
  if (!cache.has(svg)) {
    cache.set(svg, URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })))
  }
  return cache.get(svg)
}
