/* ============================================================
   Contexto de autenticação — lê o perfil da sessão mantida pelo núcleo RC
   ============================================================ */
import { createContext, useContext, useEffect, useState } from 'react'

const ContextoAutenticacao = createContext({ perfil: 'visitante', pronto: false })

function lerPerfil() {
  try {
    return window.RC?.role?.() || 'visitante'
  } catch {
    return 'visitante'
  }
}

export function ProvedorAutenticacao({ children }) {
  const [estado, setEstado] = useState({ perfil: 'visitante', pronto: false })

  useEffect(() => {
    let vivo = true
    const atualizar = () => vivo && setEstado({ perfil: lerPerfil(), pronto: true })
    Promise.resolve(window.RC?.ready).then(atualizar)
    window.addEventListener('storage', atualizar)
    window.addEventListener('rc:mudou', atualizar)
    const intervalo = setInterval(atualizar, 1500)
    return () => {
      vivo = false
      window.removeEventListener('storage', atualizar)
      window.removeEventListener('rc:mudou', atualizar)
      clearInterval(intervalo)
    }
  }, [])

  return <ContextoAutenticacao.Provider value={estado}>{children}</ContextoAutenticacao.Provider>
}

export const useAutenticacao = () => useContext(ContextoAutenticacao)
