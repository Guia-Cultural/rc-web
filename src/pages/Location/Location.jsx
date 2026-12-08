import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import { useModal } from "../../context/ModalContext";
import AdminSection from "../../features/local/components/AdminSection";
import { ResidentTipsSection } from "../../features/local/components/CommunitySections";
import GallerySection from "../../features/local/components/GallerySection";
import { HoursSection, LocationSection } from "../../features/local/components/HoursLocationSections";
import InformationSection from "../../features/local/components/InformationSection";
import LocalDialogs, { Lightbox } from "../../features/local/components/LocalDialogs";
import LocalHero from "../../features/local/components/LocalHero";
import LocalNavigation from "../../features/local/components/LocalNavigation";
import OtherPlacesSection from "../../features/local/components/OtherPlacesSection";
import ReviewsSection from "../../features/local/components/ReviewsSection";
import { buildDividerMaskUrl } from "../../features/local/data/localData";
import useLocalPage from "../../features/local/hooks/useLocalPage";
import "./Location.css";

export default function Location() {
  const { openModal } = useModal();
  const page = useLocalPage();
  const rootRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);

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

  if (page.loading) {
    return (
      <main className="location-page js">
        <div id="app" data-tema="neutro" aria-busy="true" aria-label="Carregando local cultural">
          <section className="lhero lhero--skeleton" style={{ background: "#101b3b" }}>
            <div className="wrap lhero-in">
              <span className="rc-skel-block rc-skel-block--light" style={{ width: 220, height: 18 }} />
              <span className="rc-skel-block rc-skel-block--light" style={{ width: "min(560px, 88%)", height: 64, marginTop: 18 }} />
              <span className="rc-skel-block rc-skel-block--light" style={{ width: "min(480px, 80%)", height: 48, marginTop: 14 }} />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
                <span className="rc-skel-block rc-skel-block--light" style={{ width: 130, height: 32, borderRadius: 999 }} />
                <span className="rc-skel-block rc-skel-block--light" style={{ width: 150, height: 32, borderRadius: 999 }} />
                <span className="rc-skel-block rc-skel-block--light" style={{ width: 140, height: 32, borderRadius: 999 }} />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
                <span className="rc-skel-block rc-skel-block--light" style={{ width: 130, height: 44, borderRadius: 999 }} />
                <span className="rc-skel-block rc-skel-block--light" style={{ width: 150, height: 44, borderRadius: 999 }} />
              </div>
            </div>
          </section>
          <section className="lsec w" style={{ minHeight: 540 }}>
            <div className="wrap" style={{ display: "grid", gap: 18 }}>
              <span className="rc-skel-block" style={{ width: 160, height: 28, borderRadius: 999 }} />
              <span className="rc-skel-block" style={{ width: "min(440px, 85%)", height: 48 }} />
              <span className="rc-skel-block" style={{ width: "100%", height: 180, borderRadius: 24 }} />
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (page.error || !page.place) {
    return (
      <main className="location-page js">
        <div className="wrap" style={{ padding: "120px 24px 80px", textAlign: "center" }}>
          <h1>{page.notFound ? "Local não encontrado" : "Não foi possível abrir este local"}</h1>
          <p>
            {page.notFound
              ? "Não encontramos este local. Ele pode ter sido removido ou o endereço está incorreto."
              : page.error || "Nenhum local aprovado disponível."}
          </p>
          <Link className="btn" to="/explorar" style={{ marginTop: 16 }}>
            Voltar ao Explorar
          </Link>
        </div>
      </main>
    );
  }

  // A seção "Moradores" só aparece com avaliações reais de Nativos ou com ações para o usuário
  const showResidents =
    page.reviews.some((review) => review.authorLocalNative && review.commentary) ||
    page.user?.role === "NATIVO" ||
    page.user?.role === "ADMIN" ||
    Boolean(page.user && Number(page.user.id) === Number(page.place.userId));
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
          onReport={page.openReport}
          onChoosePlace={page.choosePlace}
        />
        <LocalNavigation progress={scrollPct} showResidents={showResidents} />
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
          isOwner={Boolean(page.user && Number(page.user.id) === Number(page.place.userId))}
        />
        <ResidentTipsSection
          reviews={page.reviews}
          user={page.user}
          place={page.place}
          onRegister={() => page.setModal("place")}
          onManage={() => page.setModal("manage")}
        />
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

        {/* Seletor flutuante de tema removido conforme V2: o tema vem automaticamente da categoria do local */}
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
          onDeletePlace={page.deletePlace}
          onSetCover={page.setPlaceCover}
          onReport={page.reportPlace}
          isAdmin={page.user?.role === "ADMIN"}
        />
        <div className={`gtoast ${page.toast ? "show" : ""}`} role="status" aria-live="polite">
          {page.toast}
        </div>
      </div>
    </main>
  );
}
