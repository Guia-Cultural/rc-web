import { useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { localImage } from "../data/images";
import { themes } from "../data/localData";
import SectionHeader from "./SectionHeader";

export default function OtherPlacesSection({
  places,
  allPlaces = [],
  filters,
  favoriteIds = [],
  onFilters,
  onChoose,
  onToggleFavorite,
}) {
  const [selectedTheme, setSelectedTheme] = useState("");
  const [showAll, setShowAll] = useState(false);

  const availableStates = [...new Set(allPlaces.map((p) => p.state).filter(Boolean))].sort();
  const filteredByStyle = selectedTheme
    ? places.filter((item) => item.theme === selectedTheme)
    : places;
  const visible = showAll ? filteredByStyle : filteredByStyle.slice(0, 8);

  return (
    <section className="lsec s" id="destinos">
      <div className="wrap">
        <SectionHeader
          icon="compass"
          badge="Destinos"
          lead="Toque em um local para ver os detalhes. Os da mesma cidade aparecem primeiro."
        >
          Explore <em className="hl">outros locais</em>
        </SectionHeader>

        <div className="dfil" role="group" aria-label="Filtrar por estilo visual">
          <button
            type="button"
            className="dchip"
            aria-pressed={!selectedTheme}
            onClick={() => setSelectedTheme("")}
          >
            <LegacyIcon name="sparkles" />
            Todos os estilos
          </button>
          {Object.entries(themes).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className="dchip"
              style={{ "--t": item.color }}
              aria-pressed={selectedTheme === key}
              onClick={() => setSelectedTheme(selectedTheme === key ? "" : key)}
            >
              <LegacyIcon name={item.icon} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="tool rv" role="search">
          <label className="fi">
            <LegacyIcon name="search" />
            <span className="sr">Buscar local, cidade ou categoria</span>
            <input
              type="search"
              value={filters.query}
              onChange={(event) => onFilters({ ...filters, query: event.target.value })}
              placeholder="Buscar local, cidade ou categoria"
            />
          </label>
          <label className="fs">
            <span className="sr">Filtrar por estado</span>
            <select
              value={filters.state}
              onChange={(event) => onFilters({ ...filters, state: event.target.value })}
            >
              <option value="">Todos os estados</option>
              {availableStates.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            <LegacyIcon name="chev-d" />
          </label>
          <div className="seg" role="group" aria-label="Preço">
            {[
              ["", "Todos", ""],
              ["g", "Gratuitos", "g"],
              ["p", "Pagos", "o"],
            ].map(([value, label, cls]) => (
              <button
                key={value}
                type="button"
                className={cls}
                aria-pressed={filters.price === value}
                onClick={() => onFilters({ ...filters, price: value })}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="clr"
            onClick={() => {
              setSelectedTheme("");
              onFilters({ query: "", state: "", price: "" });
            }}
          >
            <LegacyIcon name="x" />
            Limpar
          </button>
        </div>

        <p className="hint" aria-live="polite" style={{ marginBottom: 14 }}>
          {filteredByStyle.length}{" "}
          {filteredByStyle.length === 1 ? "local encontrado" : "locais encontrados"}
        </p>

        <div className="dgrid">
          {visible.map((item, idx) => {
            const isFav = favoriteIds.includes(item.id);
            const itemTheme = item.themeObj || themes.historico;
            return (
              <article
                className="plc rv"
                style={{ "--d": `${idx * 0.05}s`, "--c": itemTheme.color }}
                key={item.id}
              >
                <div
                  className="im"
                  role="button"
                  tabIndex={0}
                  aria-label={`Ver ${item.name}`}
                  onClick={() => onChoose(item.id)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onChoose(item.id);
                    }
                  }}
                >
                  <img
                    src={item.cardUrl}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = item.fallbackCardUrl || localImage(itemTheme.card);
                    }}
                  />
                  <button
                    type="button"
                    className="fv"
                    aria-pressed={isFav}
                    aria-label={isFav ? `Remover ${item.name} dos favoritos` : `Favoritar ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite?.(item.id);
                    }}
                  >
                    <LegacyIcon name="heart" />
                  </button>
                  <span className={`pr ${item.paid ? "p" : item.free ? "" : "u"}`}>
                    {item.free ? "Grátis" : item.priceLabel}
                  </span>
                </div>
                <div className="bd">
                  <span className="ct">
                    <LegacyIcon name={itemTheme.icon || "sparkles"} />
                    {item.category}
                  </span>
                  <h4 onClick={() => onChoose(item.id)}>{item.name}</h4>
                  <span className="lc">
                    <LegacyIcon name="pin" />
                    {item.location}
                  </span>
                  <button className="btn ghost" type="button" onClick={() => onChoose(item.id)}>
                    Ver local
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filteredByStyle.length > 8 && (
          <div className="dmore-wrap">
            <button
              type="button"
              id="dMore"
              className="btn ghost"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Mostrar menos" : `Ver mais locais (${filteredByStyle.length - 8})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
