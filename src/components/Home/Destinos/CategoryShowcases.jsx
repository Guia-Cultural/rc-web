/* ==========================================================================
   VITRINES POR CATEGORIA (Home > Locais em destaque)
   Um carrossel horizontal por categoria real da API, com os cards do catálogo
   (ExplorePlaceCard). Cada vitrine mostra poucos locais; "Ver todos" abre o Explorar
   com a categoria selecionada (/explorar?categoria=ID).
========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../common/LegacyIcon";
import ExplorePlaceCard from "../../../features/explorar/ExplorePlaceCard";
import { resolveCategoryTheme } from "../../../features/explorar/exploreHelpers";
import "./CategoryShowcases.css";

const SKELETON_CARDS = 4;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function ShowcaseHeader({ category, theme, total, children }) {
  return (
    <header className="vitrine__head">
      <h4 className="vitrine__title">
        <span className="vitrine__icon" aria-hidden="true">
          <LegacyIcon name={theme.icon} />
        </span>
        <span className="vitrine__name">{category.name}</span>
        {total > 0 && <small className="vitrine__count">({total})</small>}
      </h4>
      {children}
    </header>
  );
}

function ShowcaseSkeleton({ category, theme }) {
  return (
    <section
      className="vitrine"
      style={{ "--c": theme.color, "--cs": theme.soft }}
      aria-busy="true"
      aria-label={`Carregando locais de ${category.name}`}
    >
      <ShowcaseHeader category={category} theme={theme} total={0} />
      <div className="vitrine__viewport">
        <ul className="vitrine__track vitrine__track--skeleton">
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <li className="vitrine__item" key={index} aria-hidden="true">
              <div className="exp-skeleton-card vitrine__skeleton-card">
                <div className="exp-skeleton-card__media rc-skel-block" />
                <div className="exp-skeleton-card__body">
                  <span className="rc-skel-block" style={{ width: "48%", height: 14 }} />
                  <span className="rc-skel-block" style={{ width: "86%", height: 22 }} />
                  <span className="rc-skel-block" style={{ width: "100%", height: 34 }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ShowcaseError({ category, theme, message, retrying, onRetry }) {
  return (
    <section className="vitrine" style={{ "--c": theme.color, "--cs": theme.soft }}>
      <ShowcaseHeader category={category} theme={theme} total={0} />
      <div className="vitrine__state" role="alert">
        <p>{message}</p>
        <button type="button" className="button button--ghost" onClick={onRetry} disabled={retrying}>
          {retrying ? "Tentando novamente..." : "Tentar novamente"}
        </button>
      </div>
    </section>
  );
}

function Showcase({ category, theme, entry, favoriteIds, onToggleFavorite, onInspect }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ overflow: false, atStart: true, atEnd: true });
  const { places, total } = entry;
  const hasMore = total > places.length;
  const exploreUrl = `/explorar?categoria=${encodeURIComponent(category.id)}`;

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const overflow = track.scrollWidth > track.clientWidth + 2;
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    setEdges((prev) =>
      prev.overflow === overflow && prev.atStart === atStart && prev.atEnd === atEnd
        ? prev
        : { overflow, atStart, atEnd }
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    updateEdges();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateEdges);
    observer?.observe(track);
    track.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      observer?.disconnect();
      track.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges, places.length]);

  const scrollByPage = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.85, 240),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (event) => {
    const track = trackRef.current;
    if (!track || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByPage(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByPage(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      track.scrollTo({ left: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else if (event.key === "End") {
      event.preventDefault();
      track.scrollTo({ left: track.scrollWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const titleId = `vitrine-title-${category.id}`;

  return (
    <section
      className="vitrine"
      style={{ "--c": theme.color, "--cs": theme.soft }}
      aria-labelledby={titleId}
      data-category-id={category.id}
    >
      <header className="vitrine__head">
        <h4 className="vitrine__title" id={titleId}>
          <span className="vitrine__icon" aria-hidden="true">
            <LegacyIcon name={theme.icon} />
          </span>
          <span className="vitrine__name">{category.name}</span>
          {total > 0 && <small className="vitrine__count">({total})</small>}
        </h4>
        <div className="vitrine__actions">
          <Link className="vitrine__all" to={exploreUrl} aria-label={`Ver todos os locais de ${category.name}`}>
            Ver todos
            <LegacyIcon name="arrow" />
          </Link>
          {edges.overflow && (
            <div className="vitrine__arrows">
              <button
                type="button"
                aria-label={`Rolar ${category.name} para a esquerda`}
                disabled={edges.atStart}
                onClick={() => scrollByPage(-1)}
              >
                <LegacyIcon name="chev-l" />
              </button>
              <button
                type="button"
                aria-label={`Rolar ${category.name} para a direita`}
                disabled={edges.atEnd}
                onClick={() => scrollByPage(1)}
              >
                <LegacyIcon name="chev-r" />
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="vitrine__viewport">
        <ul
          className={`vitrine__track${places.length <= 3 && !hasMore ? " vitrine__track--few" : ""}`}
          ref={trackRef}
          tabIndex={edges.overflow ? 0 : undefined}
          role={edges.overflow ? "group" : undefined}
          aria-roledescription={edges.overflow ? "carrossel" : undefined}
          aria-label={edges.overflow ? `Locais de ${category.name}` : undefined}
          onKeyDown={handleKeyDown}
        >
          {places.map((place) => (
            <li className="vitrine__item" key={place.id}>
              <ExplorePlaceCard
                place={place}
                isFav={favoriteIds.includes(place.id)}
                onToggleFavorite={onToggleFavorite}
                onInspect={onInspect}
              />
            </li>
          ))}
          {hasMore && (
            <li className="vitrine__item vitrine__item--more">
              <Link className="vitrine__more" to={exploreUrl}>
                <span className="vitrine__more-icon" aria-hidden="true">
                  <LegacyIcon name="arrow" />
                </span>
                <strong>Ver todos</strong>
                <small>
                  {total} locais em {category.name}
                </small>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

export default function CategoryShowcases({
  categoriesState,
  byCategory,
  favoriteIds,
  onToggleFavorite,
  onInspect,
  onRetryCategories,
  onRetryCategory,
}) {
  const { status, items: categories, error } = categoriesState;

  if (status === "loading") {
    return (
      <div className="vitrines" aria-busy="true">
        {[0, 1].map((index) => (
          <ShowcaseSkeleton
            key={index}
            category={{ id: `loading-${index}`, name: "Carregando categoria" }}
            theme={resolveCategoryTheme("")}
          />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="vitrines">
        <div className="vitrine__state vitrine__state--page" role="alert">
          <strong>Não foi possível carregar os locais em destaque</strong>
          <p>{error}</p>
          <button type="button" className="button" onClick={onRetryCategories}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const visible = categories.filter((category) => {
    const entry = byCategory[category.id];
    return !(entry?.status === "ready" && entry.places.length === 0);
  });
  const allSettled = categories.every((category) => byCategory[category.id] && byCategory[category.id].status !== "loading");

  if (allSettled && visible.length === 0) {
    return (
      <div className="vitrines">
        <div className="vitrine__state vitrine__state--page">
          <strong>Nenhum local aprovado ainda</strong>
          <p>Assim que novos locais forem aprovados, eles aparecem aqui.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vitrines">
      {visible.map((category) => {
        const entry = byCategory[category.id];
        const theme = resolveCategoryTheme(category.name);
        if (!entry || entry.status === "loading") {
          return <ShowcaseSkeleton key={category.id} category={category} theme={theme} />;
        }
        if (entry.status === "error") {
          return (
            <ShowcaseError
              key={category.id}
              category={category}
              theme={theme}
              message={entry.error}
              retrying={entry.retrying}
              onRetry={() => onRetryCategory(category)}
            />
          );
        }
        return (
          <Showcase
            key={category.id}
            category={category}
            theme={theme}
            entry={entry}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            onInspect={onInspect}
          />
        );
      })}
    </div>
  );
}
