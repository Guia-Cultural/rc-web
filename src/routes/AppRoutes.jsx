/* ==========================================================================
   ROTAS DA APLICAÇÃO — React Router
   Inclui todas as rotas integradas do MVP Rota Cultural com lazy loading nas telas secundárias.
   ========================================================================== */
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home/Home";

const Explorar = lazy(() => import("../pages/Explorar/Explorar"));
const Location = lazy(() => import("../pages/Location/Location"));
const Roteiros = lazy(() => import("../pages/Roteiros/Roteiros"));
const Community = lazy(() => import("../pages/Community/Community"));
const AdminPage = lazy(() => import("../pages/Admin/AdminPage"));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));

function RouteFallback() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "120px 20px 60px",
        textAlign: "center",
        fontFamily: "var(--body, 'Nunito', sans-serif)",
        color: "#0e1a3d",
      }}
    >
      <p style={{ margin: 0, fontWeight: 700, fontSize: "1.05rem" }}>Carregando página...</p>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explorar" element={<Explorar />} />
        <Route path="/local" element={<Location />} />
        <Route path="/local/:id" element={<Location />} />
        <Route path="/location" element={<Navigate to="/local" replace />} />
        <Route path="/roteiros" element={<Roteiros />} />
        <Route path="/comunidade" element={<Community />} />
        <Route path="/blog" element={<Navigate to="/comunidade" replace />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
