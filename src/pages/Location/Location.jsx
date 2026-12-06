import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import { useModal } from "../../context/ModalContext";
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
import { buildDividerMaskUrl, themes } from "../../features/local/data/localData";
import useLocalPage from "../../features/local/hooks/useLocalPage";
import "./Location.css";

export default function Location() {
  const { openModal } = useModal();
  const page = useLocalPage();
  const rootRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);

  useEffect(() => {
    if (!page.place) return;
    document.title = `${page.place.name} – Rota Cultural`;
  }, [page.place]);

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0);
      setShowTop(window.scrollY > 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const els = root.querySelectorAll(".rv, .an");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page.place?.id, page.visiblePlaces.length, page.reviews.length]);

  const handleSelectTheme = (key, event) => {
    setStyleOpen(false);
    const chosen = themes[key];
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduced && chosen && event?.clientX) {
      const wipe = document.createElement("div");
      wipe.className = "wipe";
      wipe.style.background = chosen.color;
      rootRef.current?.appendChild(wipe);
      const x = event.clientX;
      const y = event.clientY;
      wipe.animate(
        [{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)` }],
        { duration: 550, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards" }
      );
      window.setTimeout(() => page.setThemeOverride(key), 340);
      window.setTimeout(() => {
        const anim = wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" });
        anim.onfinish = () => wipe.remove();
      }, 560);
      return;
    }
    page.setThemeOverride(key);
  };

  if (page.loading) {
    return (
      <main className="location-page js">
        <div className="wrap" style={{ padding: "120px 24px 80px", textAlign: "center" }}>
          <h1>Carregando local cultural...</h1>
          <p>Buscando informações, imagens e avaliações reais no servidor.</p>
        </div>
      </main>
    );
  }

  if (page.error || !page.place) {
    return (
      <main className="location-page js">
        <div className="wrap" style={{ padding: "120px 24px 80px", textAlign: "center" }}>
          <h1>Não foi possível abrir este local</h1>
          <p>{page.error || "Nenhum local aprovado disponível."}</p>
          <Link className="btn" to="/explorar" style={{ marginTop: 16 }}>
            Voltar ao Explorar
          </Link>
        </div>
      </main>
    );
  }

  const theme = page.place.themeObj;
  const dividerMask = buildDividerMaskUrl(theme.div);
  const style = {
    "--t": theme.color,
    "--td": theme.dark,
    "--ts": theme.soft,
    "--tb": theme.background,
    "--tx": theme.accent,
    "--tc": theme.contrast,
    "--tm": theme.text,
    "--bp": theme.bp || "50% 50%",
    "--div": dividerMask,
  };

  return (
    <main className="location-page js" ref={rootRef}>
      <div id="app" data-tema={page.place.theme} style={style}>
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
          favoriteIds={page.favoriteIds}
          onFilters={page.setFilters}
          onChoose={page.choosePlace}
          onToggleFavorite={page.toggleFavoriteById}
        />
        {page.user?.role === "ADMIN" && (
          <AdminSection
            place={page.place}
            onUpdateStatus={page.updatePlaceStatus}
            onManage={() => page.setModal("manage")}
            onRegister={() => page.setModal("place")}
          />
        )}

        <div id="styleP" aria-label="Estilo visual do local">
          <button
            type="button"
            className="sp-t"
            onClick={() => setStyleOpen((v) => !v)}
            aria-expanded={styleOpen}
          >
            <LegacyIcon name="sparkles" />
            <span>Estilo: {themes[page.place.theme]?.label || "Padrão"}</span>
            <i className="sp-dot" />
          </button>
          <div className="sp-l" hidden={!styleOpen}>
            <b>Clima e paleta da página</b>
            {Object.entries(themes).map(([key, item]) => (
              <button
                key={key}
                type="button"
                aria-pressed={page.place.theme === key}
                onClick={(event) => handleSelectTheme(key, event)}
              >
                <i style={{ background: item.color }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          id="toTop"
          className={showTop ? "show" : ""}
          aria-label="Voltar ao topo"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <LegacyIcon name="chev-r" />
        </button>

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
          onSetCover={page.setPlaceCover}
        />
        <div className={`gtoast ${page.toast ? "show" : ""}`} role="status" aria-live="polite">
          {page.toast}
        </div>
      </div>
    </main>
  );
}
