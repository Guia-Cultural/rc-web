/* ============================================================
   App — provedores e rotas
   ============================================================ */
import { BrowserRouter } from 'react-router-dom'
import { ProvedorAutenticacao } from '@/contexto/Autenticacao'
import Rotas from '@/routes/rotas'

function App() {
  return (
    <BrowserRouter>
      <ProvedorAutenticacao>
        <Rotas />
      </ProvedorAutenticacao>
    </BrowserRouter>
  )
}

export default App
