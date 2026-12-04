/* ============================================================
   ContainerAdminLocal (Local)
   ============================================================ */
import { memo } from 'react'


/* O que faz: Contêiner de conteúdo carregado sob demanda. */
function ContainerAdminLocal() {
  return (
    <>
      <div id="adm-area" hidden style={{position:'fixed',inset:'0',zIndex:'99999',background:'#fff'}}></div>
    </>
  )
}

export default memo(ContainerAdminLocal)
