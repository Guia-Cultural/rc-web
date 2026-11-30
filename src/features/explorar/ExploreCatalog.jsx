import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  formatPlacePrice,
  groupPlacesIntoRails,
  resolveCategoryTheme,
} from "./exploreHelpers";
import { getPlaceGalleryUrls } from "./exploreMedia";

function PlaceCard({ place, isFav, onToggleFavorite, onInspect, onOpenFull }) {
  const theme = resolveCategoryTheme(place.categoryName);
  const coverUrl = getPlaceGalleryUrls(place)[0];

  return (
    <article
      className="exp-card"
      style={{ "--c": theme.color, "--cs": theme.soft, "--cb": theme.badge }}
    >
      <div className="exp-card__media">
        <img src={coverUrl} alt={place.name} loading="lazy" />
        <span className="exp-card__tag">{place.categoryName || "Cultural"}</span>
        <span
          className={`exp-card__price ${place.price !== "GRATUITO" ? "exp-card__price--paid" : ""}`}
        >
          {formatPlacePrice(place)}
        </span>
      </div>

      <div className="exp-card__body">
        <div className="exp-card__meta">
          <span>
            {place.city}, {place.state}
          </span>
          <span>
            ★ {Number(place.averageRating || 0).toFixed(1)} ({place.reviewCount || 0})
          </span>
        </div>

        <h3 className="exp-card__title">{place.name}</h3>
        <p className="exp-card__desc">{place.description}</p>

        <div className="exp-card__actions">
          <button
            type="button"
            className="exp-btn"
            style={{ padding: "0.48rem 0.95rem", fontSize: "0.86rem" }}
            onClick={() => onInspect(place)}
          >
            Visualização rápida
          </button>
          <button
            type="button"
            className="exp-btn exp-btn--dark"
            style={{ padding: "0.48rem 0.95rem", fontSize: "0.86rem" }}
            onClick={() => onOpenFull(place.id)}
          >
            Ver página
          </button>
          <button
            type="button"
            className="exp-btn exp-btn--ghost"
            style={{ padding: "0.48rem 0.85rem", fontSize: "0.86rem" }}
            aria-label={isFav ? `Remover ${place.name} dos favoritos` : `Favoritar ${place.name}`}
            aria-pressed={isFav}
            onClick={() => onToggleFavorite(place.id)}
          >
            {isFav ? "♥" : "♡"}
          </button>
        </div>
      </div>
    </article>
  );
}

function CategoryRail({ rail, favoriteIds, onToggleFavorite, onInspect, onOpenFull }) {
  const trackRef = useRef(null);

  const scrollTrack = (direction) => {
    trackRef.current?.scrollBy({ left: direction * 310, behavior: "smooth" });
  };

  return (
    <div className="exp-rail" style={{ "--c": rail.theme.color }}>
      <header className="exp-rail__head">
        <h3>
          <span className="exp-rail__dot" />
          {rail.name}
          <small>({rail.items.length})</small>
        </h3>
        <div className="exp-rail__arrows">
          <button type="button" aria-label={`Rolar ${rail.name} para esquerda`} onClick={() => scrollTrack(-1)}>
            ‹
          </button>
          <button type="button" aria-label={`Rolar ${rail.name} para direita`} onClick={() => scrollTrack(1)}>
            ›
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
            onOpenFull={onOpenFull}
          />
        ))}
      </div>
    </div>
  );
}

export default function ExploreCatalog({
  places,
  pageInfo,
  loading,
  error,
  hasActiveFilters,
  favoriteIds,
  onPageChange,
  onRetry,
  onClearFilters,
  onToggleFavorite,
  onInspect,
  onOpenFull,
}) {
  const showRails = !loading && !error && !hasActiveFilters && pageInfo.number === 0 && places.length > 0;
  const rails = showRails ? groupPlacesIntoRails(places) : [];

  const totalPages = Math.max(pageInfo.totalPages || 0, 1);
  const currentPage = pageInfo.number || 0;

  return (
    <section className="exp-catalog" id="catalogo">
      <div className="explorar-wrap">
        <div className="exp-sh">
          <div>
            <span className="exp-sh__badge">Destinos Aprovados</span>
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
        </div>

        {loading && (
          <div className="exp-state" role="status">
            <strong>Carregando locais culturais...</strong>
            <p>Buscando página atual no banco de dados.</p>
          </div>
        )}

        {!loading && error && (
          <div className="exp-state" role="alert">
            <strong>Erro ao carregar catálogo</strong>
            <p>{error}</p>
            <button type="button" className="exp-btn" onClick={onRetry}>
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && places.length === 0 && (
          <div className="exp-state">
            <strong>Nenhum local cultural encontrado</strong>
            <p>Tente remover ou alterar alguns filtros para ver mais destinos aprovados.</p>
            <button type="button" className="exp-btn" onClick={onClearFilters}>
              Limpar filtros
            </button>
          </div>
        )}

        {!loading && !error && places.length > 0 && (
          <>
            {rails.length > 1 && (
              <div aria-label="Destaques por categoria nesta página">
                {rails.map((rail) => (
                  <CategoryRail
                    key={rail.name}
                    rail={rail}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={onToggleFavorite}
                    onInspect={onInspect}
                    onOpenFull={onOpenFull}
                  />
                ))}
              </div>
            )}

            <div className="exp-grid" aria-label="Grade paginada de locais culturais">
              {places.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  isFav={favoriteIds.includes(place.id)}
                  onToggleFavorite={onToggleFavorite}
                  onInspect={onInspect}
                  onOpenFull={onOpenFull}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="exp-pagination" aria-label="Paginação do catálogo">
                <button
                  type="button"
                  className="exp-page-btn"
                  disabled={pageInfo.first || currentPage <= 0}
                  onClick={() => onPageChange(currentPage - 1)}
                >
                  ← Anterior
                </button>
                <div className="exp-page-nums">
                  {Array.from({ length: totalPages }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      className="exp-page-btn"
                      aria-current={index === currentPage ? "page" : undefined}
                      onClick={() => onPageChange(index)}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="exp-page-btn"
                  disabled={pageInfo.last || currentPage >= totalPages - 1}
                  onClick={() => onPageChange(currentPage + 1)}
                >
                  Próxima →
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
            Criar meu roteiro →
          </Link>
        </div>
      </div>
    </section>
  );
}
