/* ============================================================
   Rotas do Rota Cultural — Suspense + lazy dão a transição suave entre telas
   ============================================================ */
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import LayoutPrincipal from '@/layout/LayoutPrincipal'
import RotaProtegida from '@/routes/RotaProtegida'

const PaginaHome = lazy(() => import('@/pages/home/PaginaHome'))
const PaginaExplorar = lazy(() => import('@/pages/explorar/PaginaExplorar'))
const PaginaLocal = lazy(() => import('@/pages/local/PaginaLocal'))
const PaginaBlog = lazy(() => import('@/pages/blog/PaginaBlog'))
const PaginaRoteiros = lazy(() => import('@/pages/roteiros/PaginaRoteiros'))
const PaginaAreaAdmin = lazy(() => import('@/pages/areaAdmin/PaginaAreaAdmin'))

const carregando = <div className="carregando-pagina">Carregando…</div>

function Rotas() {
  return (
    <Suspense fallback={carregando}>
      <Routes>
        <Route element={<LayoutPrincipal />}>
          <Route index element={<PaginaHome />} />
          <Route path="explorar" element={<PaginaExplorar />} />
          <Route path="local" element={<PaginaLocal />} />
          <Route path="blog" element={<RotaProtegida pagina="blog"><PaginaBlog /></RotaProtegida>} />
          <Route path="roteiros" element={<RotaProtegida pagina="roteiros"><PaginaRoteiros /></RotaProtegida>} />
          <Route path="*" element={<PaginaHome />} />
        </Route>
        {/* Área do administrador: página exclusiva, com menu próprio e sem a navbar do site */}
        <Route path="admin" element={<RotaProtegida pagina="admin"><PaginaAreaAdmin /></RotaProtegida>} />
      </Routes>
    </Suspense>
  )
}

export default Rotas
