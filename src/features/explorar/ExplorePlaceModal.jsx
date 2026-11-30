import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { feedbacksService } from "../../services/feedbacksService";
import { formatPlacePrice, resolveCategoryTheme } from "./exploreHelpers";
import { getPlaceGalleryUrls } from "./exploreMedia";

export default function ExplorePlaceModal({
  place,
  isFav,
  isAuthenticated,
  onClose,
  onToggleFavorite,
  onOpenFull,
  onOpenAuth,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [commentary, setCommentary] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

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
      setReviewSuccess("Avaliação registrada no banco com sucesso.");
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
      <div className="exp-modal" style={{ "--c": theme.color, "--cb": theme.badge }}>
        <button type="button" className="exp-modal__close" aria-label="Fechar detalhes" onClick={onClose}>
          ×
        </button>

        <div className="exp-modal__media">
          <img src={photos[safeSlide]} alt={`${place.name} — foto ${safeSlide + 1}`} />
          {photos.length > 1 && (
            <div className="exp-modal__nav">
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => setSlideIndex((i) => (i - 1 + photos.length) % photos.length)}
              >
                ‹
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
                ›
              </button>
            </div>
          )}
        </div>

        <div className="exp-modal__info">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingRight: 42 }}>
            <span className="exp-sh__badge" style={{ background: theme.badge }}>
              {place.categoryName || "Cultural"}
            </span>
            <span className="exp-sh__badge" style={{ background: "#fff3c4" }}>
              ★ {Number(place.averageRating || 0).toFixed(1)} ({place.reviewCount || reviews.length})
            </span>
            <span className="exp-sh__badge" style={{ background: "#e5f6e8" }}>
              {formatPlacePrice(place)}
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: "clamp(1.5rem, 2.6vw, 2rem)", fontWeight: 900 }}>
            {place.name}
          </h2>
          <div style={{ fontWeight: 800, color: "#ff7a1a" }}>
            {place.city}, {place.state} {place.country ? `· ${place.country}` : ""}
          </div>
          <p style={{ margin: 0, color: "#3a4561", fontWeight: 600 }}>{place.description}</p>

          <div className="exp-modal__facts">
            <div>
              <strong>Endereço:</strong> {place.address || "Consulte na página do local"}
            </div>
            <div>
              <strong>Horários:</strong> {place.businessHours || "Não informado"}
            </div>
            {place.contact && (
              <div>
                <strong>Contato:</strong> {place.contact}
              </div>
            )}
            {place.officialWebsite && (
              <div>
                <strong>Site oficial:</strong>{" "}
                <a href={place.officialWebsite} target="_blank" rel="noopener noreferrer">
                  {place.officialWebsite}
                </a>
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="exp-btn" onClick={() => onOpenFull(place.id)}>
              Ver página completa
            </button>
            <button
              type="button"
              className="exp-btn exp-btn--dark"
              aria-pressed={isFav}
              onClick={() => onToggleFavorite(place.id)}
            >
              {isFav ? "♥ Favoritado" : "♡ Favoritar"}
            </button>
            <Link
              className="exp-btn exp-btn--ghost"
              to={`/roteiros?destino=${encodeURIComponent(place.city || place.name)}`}
              onClick={onClose}
            >
              Planejar roteiro
            </Link>
          </div>

          <div className="exp-modal__reviews">
            <h4 style={{ margin: 0, fontWeight: 900 }}>Avaliações reais ({reviews.length})</h4>
            {reviewsLoading && <p style={{ margin: 0 }}>Carregando avaliações...</p>}
            {!reviewsLoading && reviews.length === 0 && (
              <p style={{ margin: 0, color: "#5b6478", fontWeight: 700 }}>
                Este local ainda não possui avaliações. Seja o primeiro a opinar!
              </p>
            )}
            {reviews.slice(0, 4).map((rev) => (
              <div className="exp-review-item" key={rev.id}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                  <span>{rev.userName || "Viajante"}</span>
                  <span>★ {Number(rev.assessment || 0).toFixed(1)}</span>
                </div>
                {rev.commentary && <p style={{ margin: "4px 0 0" }}>{rev.commentary}</p>}
              </div>
            ))}

            <form className="exp-review-form" onSubmit={handleSubmitReview}>
              {reviewError && <div style={{ color: "#b91c1c", fontWeight: 700 }}>{reviewError}</div>}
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
          </div>
        </div>
      </div>
    </div>
  );
}
