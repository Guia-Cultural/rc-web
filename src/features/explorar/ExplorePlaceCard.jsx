import LegacyIcon from "../../components/common/LegacyIcon";
import SmartPlaceImage from "../../components/common/SmartPlaceImage";
import { cardImageUrl } from "../../services/apiClient";
import { formatRatingSummary } from "../../utils/labels";
import { formatPlacePrice, priceKind, resolveCategoryTheme } from "./exploreHelpers";
import { getExploreFallbackImage, getPlaceGalleryUrls } from "./exploreMedia";
import "./explorePlaceCard.css";

// Card de local reutilizado na grade do Explorar e nas vitrines por categoria da Home.
// `imageLoading="eager"` só para os primeiros cards visíveis; os demais carregam sob demanda.
export default function ExplorePlaceCard({ place, isFav, onToggleFavorite, onInspect, imageLoading = "lazy" }) {
  const theme = resolveCategoryTheme(place.categoryName);
  // Miniatura de 500 px (Wikimedia) no card; a galeria do modal continua com a imagem grande
  const coverUrl = cardImageUrl(getPlaceGalleryUrls(place)[0]);
  const rating = formatRatingSummary(place.averageRating, place.reviewCount);

  return (
    <article
      className="exp-card"
      style={{ "--c": theme.color, "--cs": theme.soft, "--cb": theme.badge }}
      onClick={() => onInspect(place)}
    >
      <div className="exp-card__media">
        <SmartPlaceImage
          src={coverUrl}
          fallbackSrc={getExploreFallbackImage(place.categoryName)}
          alt={place.name}
          loading={imageLoading}
        />
        <div className="exp-card__badges">
          <span className="exp-card__tag" title={place.categoryName || "Cultural"}>
            <LegacyIcon name={theme.icon} />
            <span className="exp-card__tag-text">{place.categoryName || "Cultural"}</span>
          </span>
          <span className={`exp-card__price exp-card__price--${priceKind(place)}`}>
            {formatPlacePrice(place)}
          </span>
        </div>
        <button
          type="button"
          className={`exp-card__fav ${isFav ? "is-fav" : ""}`}
          aria-label={isFav ? `Remover ${place.name} dos favoritos` : `Favoritar ${place.name}`}
          aria-pressed={isFav}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(place.id);
          }}
        >
          <LegacyIcon name="heart" />
        </button>
      </div>

      <div className="exp-card__body">
        <div className="exp-card__meta">
          <LegacyIcon name="pin" />
          <span>
            {place.city}, {place.state}
          </span>
        </div>

        <h3 className="exp-card__title" title={place.name}>
          <span>{place.name}</span>
        </h3>
        <p className="exp-card__desc">
          <span>{place.description}</span>
        </p>

        <footer className="exp-card__footer">
          <span className={`exp-card__rating ${rating.hasReviews ? "" : "is-unrated"}`.trim()}>
            <LegacyIcon name="star" />
            {rating.hasReviews ? (
              <>
                {rating.scoreText}
                <small>({place.reviewCount})</small>
              </>
            ) : (
              <small>{rating.compactText}</small>
            )}
          </span>
          <button
            type="button"
            className="exp-card__more"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(place);
            }}
          >
            Ver mais
            <LegacyIcon name="arrow" />
          </button>
        </footer>
      </div>
    </article>
  );
}
