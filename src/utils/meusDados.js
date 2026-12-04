/* ============================================================
   Meus dados — armazenamento ÚNICO do que o usuário cria no site.
   Home, Explorar, Blog, Roteiros e o modal "Minha conta" leem e gravam aqui.
   ============================================================ */

/* Chave de armazenamento por usuário (visitante usa "anonimo") */
const chaveRoteiros = () => {
  const usuario = window.RC?.user?.()
  return 'rc_roteiros_' + (usuario ? usuario.id : 'anonimo')
}

/* Lista os roteiros criados pelo usuário atual */
export function listarRoteiros() {
  try {
    return JSON.parse(localStorage.getItem(chaveRoteiros()) || '[]')
  } catch {
    return []
  }
}

/* Salva um roteiro criado na tela Roteiros (máximo de 50) */
export function salvarRoteiro(roteiro) {
  const lista = listarRoteiros()
  lista.unshift({ ...roteiro, id: roteiro.id || Date.now(), criadoEm: new Date().toISOString() })
  localStorage.setItem(chaveRoteiros(), JSON.stringify(lista.slice(0, 50)))
  window.dispatchEvent(new Event('rc:mudou'))
}

/* Remove um roteiro pelo id */
export function removerRoteiro(id) {
  const lista = listarRoteiros().filter((r) => String(r.id) !== String(id))
  localStorage.setItem(chaveRoteiros(), JSON.stringify(lista))
  window.dispatchEvent(new Event('rc:mudou'))
}

/* Converte um roteiro salvo no formato que o Blog usa para anexar paradas */
export function roteiroParaBlog(roteiro) {
  const titulo = roteiro.titulo || 'Roteiro para ' + (roteiro.destino || 'minha viagem')
  const paradas = (roteiro.atracoes || []).map((nome) => ({ p: nome, d: '' }))
  if (roteiro.hospedagem) paradas.push({ p: roteiro.hospedagem, d: 'Hospedagem' })
  return { t: titulo, paradas }
}

/* Registra uma história publicada no Blog para aparecer em "Minhas histórias" */
export function registrarHistoria({ id, titulo, texto }) {
  const usuario = window.RC?.user?.()
  if (!usuario) return
  const historias = window.RC.stories()
  historias.unshift({ id: String(id), uid: usuario.id, autor: usuario.nome, titulo, texto, ts: Date.now() })
  window.RC.saveStories(historias)
}
