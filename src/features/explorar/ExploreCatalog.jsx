import { useRef } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import SmartPlaceImage from "../../components/common/SmartPlaceImage";
import { formatRatingSummary } from "../../utils/labels";
import {
  formatPlacePrice,
  groupPlacesIntoRails,
  priceKind,
  resolveCategoryTheme,
} from "./exploreHelpers";
import { getExploreFallbackImage, getPlaceGalleryUrls } from "./exploreMedia";

function PlaceCard({ place, isFav, onToggleFavorite, onInspect }) {
  const theme = resolveCategoryTheme(place.categoryName);
  const coverUrl = getPlaceGalleryUrls(place)[0];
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

        <h3 className="exp-card__title" title={place.name}>{place.name}</h3>
        <p className="exp-card__desc">{place.description}</p>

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

function CategoryRail({ rail, favoriteIds, onToggleFavorite, onInspect }) {
  const trackRef = useRef(null);

  const scrollTrack = (direction) => {
    trackRef.current?.scrollBy({ left: direction * 600, behavior: "smooth" });
  };

  return (
    <div className="exp-rail" style={{ "--c": rail.theme.color }}>
      <header className="exp-rail__head">
        <h3>
          <span className="exp-rail__icon" aria-hidden="true">
            <LegacyIcon name={rail.theme.icon} />
          </span>
          {rail.name}
          <small>({rail.items.length})</small>
        </h3>
        <div className="exp-rail__arrows">
          <button type="button" aria-label={`Rolar ${rail.name} para esquerda`} onClick={() => scrollTrack(-1)}>
            <LegacyIcon name="chev-l" />
          </button>
          <button type="button" aria-label={`Rolar ${rail.name} para direita`} onClick={() => scrollTrack(1)}>
            <LegacyIcon name="chev-r" />
          </button>
        </div>
      </header>

      <div className="exp-rail__track" ref={trackRef}>
        {rail.items.map((place) => (
          <PlaceCard
            key={`rail-${place.id}`}
            place={place}
            isFav={favoriteIds.includes(place.id)}
            onToggleFavorite={onToggleFavorite}
            onInspect={onInspect}
          />
        ))}
      </div>
    </div>
  );
}

function buildVisiblePages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }
  const pages = [0];
  const start = Math.max(1, currentPage - 1);
  const end = Math.min(totalPages - 2, currentPage + 1);
  if (start > 1) pages.push("ellipsis-left");
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 2) pages.push("ellipsis-right");
  pages.push(totalPages - 1);
  return pages;
}

export default function ExploreCatalog({
  places,
  pageInfo,
  loading,
  error,
  hasActiveFilters,
  showAllGrid,
  favoriteIds,
  onToggleGridMode,
  onPageChange,
  onRetry,
  onClearFilters,
  onToggleFavorite,
  onInspect,
}) {
  const rails = !loading && !error && places.length > 0 ? groupPlacesIntoRails(places) : [];
  const shouldShowRails =
    !loading && !error && !hasActiveFilters && pageInfo.number === 0 && !showAllGrid && rails.length > 1;

  const totalPages = Math.max(pageInfo.totalPages || 0, 1);
  const currentPage = pageInfo.number || 0;

  return (
    <section className="exp-catalog" id="catalogo">
      <div className="explorar-wrap">
        <div className="exp-sh">
          <div>
            <span className="exp-sh__badge">
              <LegacyIcon name="compass" />
              Destinos Aprovados
            </span>
            <h2 className="exp-sh__title">
              Um <span className="exp-bx">lugar</span> para <span className="exp-bx exp-bx--green">cada</span>{" "}
              <span className="exp-bx exp-bx--orange">jeito</span> de viajar
            </h2>
            <p className="exp-sh__lead" aria-live="polite">
              {loading
                ? "Consultando catálogo real no servidor..."
                : `${pageInfo.totalElements} ${pageInfo.totalElements === 1 ? "local encontrado" : "locais encontrados"} · página ${currentPage + 1} de ${totalPages}`}
            </p>
          </div>

          {!loading && !error && !hasActiveFilters && pageInfo.number === 0 && rails.length > 1 && (
            <button
              type="button"
              className="exp-btn exp-btn--ghost"
              onClick={onToggleGridMode}
            >
              <LegacyIcon name={shouldShowRails ? "grid" : "layers"} />
              {shouldShowRails ? "Ver grade completa" : "Ver por categorias"}
            </button>
          )}
        </div>

        {loading && (
          <div className="exp-skeleton-grid" role="status" aria-label="Carregando locais culturais">
            {Array.from({ length: 8 }, (_, idx) => (
              <div className="exp-skeleton-card" key={`skel-${idx}`} aria-hidden="true">
                <div className="exp-skeleton-card__media rc-skel-block" />
                <div className="exp-skeleton-card__body">
                  <span className="rc-skel-block" style={{ width: "48%", height: 14 }} />
                  <span className="rc-skel-block" style={{ width: "86%", height: 22 }} />
                  <span className="rc-skel-block" style={{ width: "100%", height: 34 }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="exp-state" role="alert">
            <strong>Erro ao carregar catálogo</strong>
            <p>{error}</p>
            <button type="button" className="exp-btn" onClick={onRetry}>
              <LegacyIcon name="refresh" />
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && places.length === 0 && (
          <div className="exp-state">
            <strong>Nenhum local cultural encontrado</strong>
            <p>Tente remover ou alterar alguns filtros para ver mais destinos aprovados.</p>
            <button type="button" className="exp-btn" onClick={onClearFilters}>
              <LegacyIcon name="x" />
              Limpar filtros
            </button>
          </div>
        )}

        {!loading && !error && places.length > 0 && (
          <>
            {shouldShowRails ? (
              <div aria-label="Trilhos por categoria">
                {rails.map((rail) => (
                  <CategoryRail
                    key={rail.name}
                    rail={rail}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={onToggleFavorite}
                    onInspect={onInspect}
                  />
                ))}
              </div>
            ) : (
              <div className="exp-grid" aria-label="Grade paginada de locais culturais">
                {places.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    isFav={favoriteIds.includes(place.id)}
                    onToggleFavorite={onToggleFavorite}
                    onInspect={onInspect}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav className="exp-pagination" aria-label="Paginação do catálogo">
                <button
                  type="button"
                  className="exp-page-btn"
                  disabled={pageInfo.first || currentPage <= 0}
                  onClick={() => onPageChange(currentPage - 1)}
                >
                  <LegacyIcon name="chev-l" />
                  Anterior
                </button>
                <div className="exp-page-nums">
                  {buildVisiblePages(currentPage, totalPages).map((item) =>
                    typeof item === "string" ? (
                      <span key={item} className="exp-page-ellipsis" aria-hidden="true">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className="exp-page-btn"
                        aria-current={item === currentPage ? "page" : undefined}
                        onClick={() => onPageChange(item)}
                      >
                        {item + 1}
                      </button>
                    ),
                  )}
                </div>
                <span className="exp-page-summary" aria-live="polite">
                  Página {currentPage + 1} de {totalPages}
                </span>
                <button
                  type="button"
                  className="exp-page-btn"
                  disabled={pageInfo.last || currentPage >= totalPages - 1}
                  onClick={() => onPageChange(currentPage + 1)}
                >
                  Próxima
                  <LegacyIcon name="chev-r" />
                </button>
              </nav>
            )}
          </>
        )}

        <div className="exp-cta">
          <div>
            <h3>Quer organizar esses destinos por dia e orçamento?</h3>
            <p>Monte um roteiro determinístico com locais reais aprovados e salve na sua conta.</p>
          </div>
          <Link className="exp-btn" to="/roteiros">
            Criar meu roteiro
            <LegacyIcon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
