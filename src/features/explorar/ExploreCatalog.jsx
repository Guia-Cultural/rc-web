import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import ExplorePlaceCard from "./ExplorePlaceCard";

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
  favoriteIds,
  onPageChange,
  onRetry,
  onClearFilters,
  onToggleFavorite,
  onInspect,
}) {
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
            <div className="exp-grid" aria-label="Grade paginada de locais culturais">
              {places.map((place, index) => (
                <ExplorePlaceCard
                  key={place.id}
                  place={place}
                  isFav={favoriteIds.includes(place.id)}
                  onToggleFavorite={onToggleFavorite}
                  onInspect={onInspect}
                  imageLoading={index < 4 ? "eager" : "lazy"}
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
