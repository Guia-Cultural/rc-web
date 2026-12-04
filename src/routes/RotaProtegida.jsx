/* ============================================================
   Rota protegida por perfil — visitante abre o login; perfil sem nível vê "Acesso restrito"
   ============================================================ */
import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAutenticacao } from '@/contexto/Autenticacao'
import { podeAcessarPagina } from '@/utils/permissoes'

function RotaProtegida({ pagina, children }) {
  const { perfil, pronto } = useAutenticacao()
  const permitido = podeAcessarPagina(perfil, pagina)

  useEffect(() => {
    if (pronto && !permitido && perfil === 'visitante') {
      setTimeout(() => window.RC?.openAuth?.('entrar', 'acessar esta página'), 120)
    }
  }, [pronto, permitido, perfil])

  if (!pronto) return null
  if (permitido) return children
  if (perfil === 'visitante') return <Navigate to="/" replace />
  return (
    <section className="acesso-restrito" role="alert">
      <h1>Acesso restrito</h1>
      <p>Seu perfil não tem permissão para abrir esta área.</p>
      <a href="/">Voltar para a Home</a>
    </section>
  )
}

export default RotaProtegida
