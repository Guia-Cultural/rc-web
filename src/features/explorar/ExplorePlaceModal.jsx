import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import SmartPlaceImage from "../../components/common/SmartPlaceImage";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { useModalFocus } from "../../hooks/useModalFocus";
import { feedbacksService } from "../../services/feedbacksService";
import { formatRatingSummary, formatScoreBR, reviewAuthorBadge } from "../../utils/labels";
import { formatPlacePrice, priceKind, resolveCategoryTheme } from "./exploreHelpers";
import { getExploreFallbackImage, getPlaceGalleryUrls } from "./exploreMedia";
import "./ExplorePlaceModal.css";

export default function ExplorePlaceModal({
  place,
  isFav,
  isAuthenticated,
  currentUserId = null,
  onClose,
  onToggleFavorite,
  onOpenFull,
  onOpenAuth,
  onNotify,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [commentary, setCommentary] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const reviewsRef = useRef(null);
  const modalRef = useRef(null);

  useBodyScrollLock(Boolean(place));
  useModalFocus(modalRef, Boolean(place));

  useEffect(() => {
    if (!place) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, place]);

  useEffect(() => {
    if (!place?.id) return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      setReviewsLoading(true);
      try {
        const list = await feedbacksService.getByPlace(place.id);
        if (active) setReviews(Array.isArray(list) ? list : []);
      } catch {
        if (active) setReviews([]);
      } finally {
        if (active) setReviewsLoading(false);
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [place?.id]);

  if (!place) return null;

  const photos = getPlaceGalleryUrls(place);
  const safeSlide = slideIndex % photos.length;
  const theme = resolveCategoryTheme(place.categoryName);
  const kind = priceKind(place);
  const isOwner = currentUserId !== null && Number(currentUserId) === Number(place.userId);
  const ratingSummary = formatRatingSummary(place.averageRating, place.reviewCount || reviews.length);

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }
    setReviewError("");
    setReviewSuccess("");
    setReviewBusy(true);
    try {
      const created = await feedbacksService.create({
        locId: place.id,
        assessment: Number(rating),
        commentary: commentary.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setCommentary("");
      setReviewSuccess("Avaliação publicada!");
      onNotify?.("Avaliação publicada!");
    } catch (err) {
      setReviewError(err.message || "Não foi possível publicar sua avaliação.");
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div
      className="exp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${place.name}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={modalRef}
        className="exp-modal"
        style={{ "--c": theme.color, "--cs": theme.soft, "--cb": theme.badge }}
      >
        <button type="button" className="exp-modal__close" aria-label="Fechar detalhes" onClick={onClose}>
          <LegacyIcon name="x" />
        </button>

        <div className="exp-modal__media">
          <SmartPlaceImage
            key={photos[safeSlide]}
            src={photos[safeSlide]}
            fallbackSrc={getExploreFallbackImage(place.categoryName)}
            alt={`${place.name} — foto ${safeSlide + 1}`}
            loading="eager"
          />
          <span className={`exp-modal__price is-${kind}`}>
            {formatPlacePrice(place)}
          </span>
          {photos.length > 1 && (
            <div className="exp-modal__nav">
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => setSlideIndex((i) => (i - 1 + photos.length) % photos.length)}
              >
                <LegacyIcon name="chev-l" />
              </button>
              <div className="exp-modal__dots">
                {photos.map((url, idx) => (
                  <i key={`${url}-${idx}`} className={idx === safeSlide ? "on" : ""} />
                ))}
              </div>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => setSlideIndex((i) => (i + 1) % photos.length)}
              >
                <LegacyIcon name="chev-r" />
              </button>
            </div>
          )}
        </div>

        <div className="exp-modal__info">
          <div className="exp-modal__badges">
            <span className="exp-sh__badge exp-modal__cat">
              <LegacyIcon name={theme.icon} />
              {place.categoryName || "Cultural"}
            </span>
            <span className="exp-sh__badge exp-modal__rating">
              <LegacyIcon name="star" />
              {ratingSummary.compactText}
            </span>
          </div>

          <h2 className="exp-modal__title">{place.name}</h2>
          <div className="exp-modal__loc">
            <LegacyIcon name="pin" />
            <span>
              {place.city}, {place.state} {place.country ? `· ${place.country}` : ""}
            </span>
          </div>
          <p className="exp-modal__desc">{place.description}</p>

          <div className="exp-modal__cards">
            <div className="exp-modal__ib">
              <small>
                <LegacyIcon name="dollar" /> Entrada e custo
              </small>
              <strong>
                {formatPlacePrice(place)}
                {kind === "free" ? " · Acesso livre" : kind === "paid" ? " · Consulte bilheteria" : ""}
              </strong>
            </div>

            <div className="exp-modal__ib">
              <small>
                <LegacyIcon name="clock" /> Horário de funcionamento
              </small>
              <strong>{place.businessHours || "Consulte antes de visitar"}</strong>
            </div>

            <div className="exp-modal__ib">
              <small>
                <LegacyIcon name="pin" /> Endereço
              </small>
              <strong>{place.address || "Disponível na página completa"}</strong>
            </div>

            {(place.contact || place.officialWebsite) && (
              <div className="exp-modal__ib">
                <small>
                  <LegacyIcon name="home" /> Informações oficiais
                </small>
                <strong>
                  {place.contact || ""}{" "}
                  {place.officialWebsite && (
                    <a href={place.officialWebsite} target="_blank" rel="noopener noreferrer">
                      Site oficial
                    </a>
                  )}
                </strong>
              </div>
            )}
          </div>

          <div className="exp-modal__cta-stack">
            <button type="button" className="exp-btn exp-btn--cat" onClick={() => onOpenFull(place.id)}>
              Ver detalhes do local
              <LegacyIcon name="arrow" />
            </button>
            <button
              type="button"
              className="exp-btn exp-btn--ghost"
              onClick={() => reviewsRef.current?.scrollIntoView({ behavior: "smooth" })}
            >
              <LegacyIcon name="send" />
              Ver comentários ({reviews.length})
            </button>
            <button
              type="button"
              className={`exp-btn exp-btn--ghost ${isFav ? "is-fav" : ""}`}
              aria-pressed={isFav}
              onClick={() => onToggleFavorite(place.id)}
            >
              <LegacyIcon name="heart" />
              {isFav ? "Salvo nos favoritos" : "Salvar nos favoritos"}
            </button>
            <Link
              className="exp-btn exp-btn--ghost"
              to={`/roteiros?destino=${encodeURIComponent(place.city || place.name)}`}
              onClick={onClose}
            >
              <LegacyIcon name="map" />
              Planejar roteiro neste destino
            </Link>
          </div>

          <div className="exp-modal__reviews" ref={reviewsRef}>
            <h4>Avaliações reais ({reviews.length})</h4>
            {reviewsLoading && <p>Carregando avaliações...</p>}
            {!reviewsLoading && reviews.length === 0 && (
              <p className="exp-modal__empty-rev">
                Este local ainda não possui avaliações. Seja o primeiro a opinar!
              </p>
            )}
            {reviews.map((rev) => {
              const badge = reviewAuthorBadge(rev);
              return (
              <div className="exp-review-item" key={rev.id}>
                <div className="exp-review-item__head">
                  <span>
                    {rev.userName || "Viajante"}
                    {badge && (
                      <>
                        {" "}
                        <span className={`rc-author-badge rc-author-badge--${badge.kind}`}>{badge.text}</span>
                      </>
                    )}
                  </span>
                  <span>
                    <LegacyIcon name="star" /> {formatScoreBR(rev.assessment || 0)}
                  </span>
                </div>
                {rev.commentary && <p>{rev.commentary}</p>}
              </div>
              );
            })}

            {isOwner ? (
              <p className="exp-modal__empty-rev">Este local foi cadastrado por você. Quem cadastrou um local não pode avaliá-lo.</p>
            ) : (
            <form className="exp-review-form" onSubmit={handleSubmitReview}>
              {reviewError && <div style={{ color: "var(--rc-danger)", fontWeight: 700 }}>{reviewError}</div>}
              {reviewSuccess && <div style={{ color: "#047857", fontWeight: 700 }}>{reviewSuccess}</div>}
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <label style={{ fontWeight: 800, fontSize: "0.86rem" }}>
                  Nota:
                  <select
                    style={{ width: "auto", marginLeft: 8 }}
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} estrelas
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <textarea
                aria-label="Comentário"
                rows={2}
                maxLength={500}
                placeholder={
                  isAuthenticated
                    ? "Compartilhe sua experiência neste local..."
                    : "Entre na sua conta para publicar uma avaliação real."
                }
                value={commentary}
                onChange={(e) => setCommentary(e.target.value)}
              />
              <div>
                <button type="submit" className="exp-btn exp-btn--ghost" disabled={reviewBusy}>
                  {isAuthenticated ? (reviewBusy ? "Publicando..." : "Publicar avaliação") : "Entrar para avaliar"}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
