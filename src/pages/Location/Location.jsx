import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSection from "../../features/local/components/AdminSection";
import { ResidentTipsSection, VisitorRoutesSection } from "../../features/local/components/CommunitySections";
import GallerySection from "../../features/local/components/GallerySection";
import { HoursSection, LocationSection } from "../../features/local/components/HoursLocationSections";
import InformationSection from "../../features/local/components/InformationSection";
import LocalDialogs, { Lightbox } from "../../features/local/components/LocalDialogs";
import LocalHero from "../../features/local/components/LocalHero";
import LocalNavigation from "../../features/local/components/LocalNavigation";
import OtherPlacesSection from "../../features/local/components/OtherPlacesSection";
import ReviewsSection from "../../features/local/components/ReviewsSection";
import { themes } from "../../features/local/data/localData";
import useLocalPage from "../../features/local/hooks/useLocalPage";
import LegacyIcon from "../../components/common/LegacyIcon";
import { useModal } from "../../context/ModalContext";
import useRevealOnScroll from "../../hooks/useRevealOnScroll";
import "./Location.css";

export default function Location() {
  const rootRef = useRef(null);
  const page = useLocalPage();
  const { openModal } = useModal();
  const navigate = useNavigate();
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);

  useRevealOnScroll(rootRef, page.place?.id || "loading");

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollPct(Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
      setShowTop(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (page.loading) {
    return (
      <div className="location-page js" style={{ padding: "120px 20px", textAlign: "center" }}>
        <h2>Carregando local cultural...</h2>
        <p>Buscando informações reais no servidor.</p>
      </div>
    );
  }

  if (page.error || !page.place) {
    return (
      <div className="location-page js" style={{ padding: "120px 20px", textAlign: "center" }}>
        <h2>{page.error ? "Não foi possível carregar este local" : "Nenhum local aprovado encontrado"}</h2>
        <p>{page.error || "Explore outros locais disponíveis na plataforma."}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 18 }}>
          <button type="button" className="btn" onClick={() => navigate("/explorar")}>
            Ir para Explorar
          </button>
          <button type="button" className="btn ghost" onClick={page.reload}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const theme = page.place.themeObj;
  const style = {
    "--t": theme.color,
    "--td": theme.dark,
    "--ts": theme.soft,
    "--tb": theme.background,
    "--tx": theme.accent,
    "--tc": theme.contrast,
    "--tm": theme.text,
  };

  return (
    <div className="location-page js" id="app" data-tema={page.place.theme} style={style} ref={rootRef}>
      <LocalHero
        place={page.place}
        allPlaces={page.allPlaces}
        isFavorite={page.isFavorite}
        onFavorite={page.toggleFavorite}
        onShare={page.share}
        onChoosePlace={page.choosePlace}
      />
      <LocalNavigation progress={scrollPct} />
      <InformationSection place={page.place} />
      <GallerySection place={page.place} onOpen={page.setLightbox} />
      <HoursSection place={page.place} />
      <LocationSection place={page.place} />
      <ReviewsSection
        reviews={page.reviews}
        sort={page.reviewSort}
        onSort={page.setReviewSort}
        user={page.user}
        onOpenAuth={() => openModal("entrar")}
        onSaveReview={page.saveReview}
        onDeleteReview={page.deleteReview}
      />
      <ResidentTipsSection
        tips={page.sampleTips}
        user={page.user}
        place={page.place}
        onRegister={() => page.setModal("place")}
        onManage={() => page.setModal("manage")}
      />
      <VisitorRoutesSection routes={page.sampleRoutes} place={page.place} />
      <OtherPlacesSection
        places={page.visiblePlaces}
        allPlaces={page.allPlaces}
        filters={page.filters}
        onFilters={page.setFilters}
        onChoose={page.choosePlace}
      />
      {page.user?.role === "ADMIN" && (
        <AdminSection
          place={page.place}
          onUpdateStatus={page.updatePlaceStatus}
          onManage={() => page.setModal("manage")}
          onRegister={() => page.setModal("place")}
        />
      )}
      <aside className="loc-style-panel" aria-label="Temas visuais">
        <button
          type="button"
          className="btn sm"
          onClick={() => setStyleOpen((v) => !v)}
          aria-expanded={styleOpen}
        >
          <LegacyIcon name="palette" />
          Tema: {themes[page.place.theme]?.label || "Padrão"}
        </button>
        {styleOpen && (
          <div className="loc-style-panel__grid">
            {Object.entries(themes).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className="loc-style-panel__chip"
                style={{ "--chip-c": item.color, "--chip-d": item.dark }}
                aria-pressed={page.place.theme === key}
                onClick={() => {
                  page.setThemeOverride(key);
                  setStyleOpen(false);
                }}
              >
                <i />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </aside>
      {showTop && (
        <button
          type="button"
          id="toTop"
          aria-label="Voltar ao topo"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <LegacyIcon name="chev-r" />
        </button>
      )}
      {page.lightbox !== null && (
        <Lightbox
          place={page.place}
          index={page.lightbox}
          onIndex={page.setLightbox}
          onClose={() => page.setLightbox(null)}
        />
      )}
      <LocalDialogs
        modal={page.modal}
        place={page.place}
        categories={page.categories}
        onClose={() => page.setModal(null)}
        onCreatePlace={page.createPlace}
        onUpdatePlace={page.updatePlace}
        onDeleteImage={page.deletePlaceImage}
      />
      <div className={`gtoast ${page.toast ? "show" : ""}`} role="status" aria-live="polite">
        {page.toast}
      </div>
    </div>
  );
}
