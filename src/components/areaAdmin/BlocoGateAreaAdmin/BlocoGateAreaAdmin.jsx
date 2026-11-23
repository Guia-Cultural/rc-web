/* ============================================================
   BlocoGateAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'
import './BlocoGateAreaAdmin.css'

/* Componente BlocoGateAreaAdmin: estrutura convertida do HTML original */
function BlocoGateAreaAdmin() {
  return (
    <>
      <div className="gate" id="gate" hidden><div className="card"><h1>Acesso restrito</h1><p id="gateMsg">Entre com uma conta de administrador para abrir esta área.</p><a className="btn y" id="gateBack" href="/local">Ir para o site e entrar</a><small>Teste: admin@demo.com · senha 123</small></div></div>
    </>
  )
}

export default memo(BlocoGateAreaAdmin)
