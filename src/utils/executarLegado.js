/* ============================================================
   Executa o comportamento legado de uma tela e remove tudo que ele registrou ao sair da rota
   ============================================================ */
/* Registro de ouvintes e temporizadores criados enquanto uma tela está montada */
let registro = null

const alvos = [window, document]
alvos.forEach((alvo) => {
  const original = alvo.addEventListener.bind(alvo)
  alvo.addEventListener = (tipo, fn, opcoes) => {
    if (tipo === 'DOMContentLoaded' || tipo === 'load') {
      setTimeout(() => fn.call(alvo, new Event(tipo)), 0)
      return
    }
    if (registro) registro.ouvintes.push([alvo, tipo, fn, opcoes])
    original(tipo, fn, opcoes)
  }
})
export const intervaloSempre = (fn, ms) => window.__setIntervalNativo(fn, ms)
const setIntervalOriginal = window.setInterval.bind(window)
window.__setIntervalNativo = setIntervalOriginal
window.setInterval = (...args) => {
  const id = setIntervalOriginal(...args)
  if (registro) registro.intervalos.push(id)
  return id
}

export function executarLegado(iniciar) {
  const meu = { ouvintes: [], intervalos: [] }
  registro = meu
  try {
    iniciar()
  } catch (erro) {
    console.error('[Rota Cultural] erro ao iniciar a tela:', erro)
  }
  return () => {
    meu.ouvintes.forEach(([alvo, tipo, fn, opcoes]) => alvo.removeEventListener(tipo, fn, opcoes))
    meu.intervalos.forEach(clearInterval)
    if (registro === meu) registro = null
  }
}

/* Ouvintes de módulos globais: __ouvir() usa o registro nativo e nunca é removido pela troca de rota */
/* Registra um ouvinte que vive durante todo o app (layout, núcleo de contas) e devolve a função de remoção */
const ouvinteNativo = EventTarget.prototype.addEventListener
export function ouvirSempre(alvo, tipo, fn, opcoes) {
  ouvinteNativo.call(alvo, tipo, fn, opcoes)
  return () => alvo.removeEventListener(tipo, fn, opcoes)
}
