import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import AuthAccountModal from "./components/AccountModal/AuthAccountModal";
import Footer from "./components/Footer/Footer";
import Header from "./components/Header/Header";
import AppRoutes from "./routes/AppRoutes";

// Título da aba por rota. A página de local define o próprio título (nome do local) em useLocalPage.
const PAGE_TITLES = {
  "/": "Rota Cultural | Descubra o Brasil",
  "/explorar": "Explorar – Rota Cultural",
  "/roteiros": "Roteiros – Rota Cultural",
  "/comunidade": "Comunidade – Rota Cultural",
  "/admin": "Administração – Rota Cultural",
};

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/local")) return;
    document.title = PAGE_TITLES[pathname] || "Rota Cultural";
  }, [pathname]);
  useEffect(() => {
    if (hash) {
      window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [hash, pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Header />
      <AppRoutes />
      <Footer />
      <AuthAccountModal />
    </BrowserRouter>
  );
}
