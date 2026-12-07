import { useState } from "react";
import LegacyIcon from "../../components/common/LegacyIcon";
import { PRICE_LABELS, UF_LIST, UF_NAMES, resolveCategoryTheme } from "./exploreHelpers";

export default function ExploreFilterBar({
  filters,
  sortBy,
  categories,
  hasActiveFilters,
  totalPages = 1,
  onFilterChange,
  onSortChange,
  onClearFilters,
}) {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const activeAdvancedCount =
    (filters.state ? 1 : 0) +
    (filters.city?.trim() ? 1 : 0) +
    (filters.price ? 1 : 0) +
    (sortBy !== "nota" ? 1 : 0);

  return (
    <div className="exp-fb">
      <div className="explorar-wrap exp-fb__inner">
        <div className="exp-fb__top">
          <button
            type="button"
            className="exp-fb__toggle"
            aria-expanded={mobilePanelOpen}
            aria-controls="exp-fb-controls"
            onClick={() => setMobilePanelOpen((open) => !open)}
          >
            <LegacyIcon name="settings" />
            Filtros
            {activeAdvancedCount > 0 && <span className="exp-fb__badge">{activeAdvancedCount}</span>}
            <LegacyIcon name="chev-d" className="exp-fb__chev" />
          </button>

          <div className="exp-chips" role="group" aria-label="Categorias">
            <button
              type="button"
              className="exp-chip"
              aria-pressed={!filters.catId}
              onClick={() => onFilterChange("catId", "")}
            >
              <LegacyIcon name="sparkles" />
              Todas
            </button>
            {categories.map((cat) => {
              const theme = resolveCategoryTheme(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="exp-chip"
                  style={{ "--c": theme.color }}
                  aria-pressed={String(filters.catId) === String(cat.id)}
                  onClick={() =>
                    onFilterChange("catId", String(filters.catId) === String(cat.id) ? "" : String(cat.id))
                  }
                >
                  <LegacyIcon name={theme.icon} />
                  {cat.name}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button type="button" className="exp-btn exp-btn--ghost exp-fb__clear" onClick={onClearFilters}>
              <LegacyIcon name="x" />
              Limpar
            </button>
          )}
        </div>

        <div id="exp-fb-controls" className={`exp-fb__controls ${mobilePanelOpen ? "is-open" : ""}`}>
          <select
            aria-label="Estado"
            value={filters.state}
            onChange={(e) => onFilterChange("state", e.target.value)}
          >
            <option value="">Todos os estados</option>
            {UF_LIST.map((uf) => (
              <option key={uf} value={uf}>
                {UF_NAMES[uf] || uf} ({uf})
              </option>
            ))}
          </select>

          <input
            className="exp-fb__city"
            type="text"
            aria-label="Filtrar por cidade"
            placeholder="Cidade (ex.: Recife)"
            value={filters.city}
            onChange={(e) => onFilterChange("city", e.target.value)}
          />

          <button
            type="button"
            className="exp-chip"
            style={{ "--c": "#1EA850" }}
            aria-pressed={filters.price === "GRATUITO"}
            onClick={() =>
              onFilterChange("price", filters.price === "GRATUITO" ? "" : "GRATUITO")
            }
          >
            <LegacyIcon name="check" />
            Só gratuitos
          </button>

          <select
            aria-label="Faixa de preço"
            value={filters.price}
            onChange={(e) => onFilterChange("price", e.target.value)}
          >
            <option value="">Qualquer preço</option>
            {Object.entries(PRICE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label={totalPages > 1 ? "Ordenar resultados da página atual" : "Ordenar resultados"}
            title={
              totalPages > 1
                ? "Este seletor ordena apenas os locais da página atual."
                : "Ordenar resultados"
            }
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="nota">{totalPages > 1 ? "Página: Melhor avaliados" : "Melhor avaliados"}</option>
            <option value="az">{totalPages > 1 ? "Página: A a Z" : "A a Z"}</option>
            <option value="free">{totalPages > 1 ? "Página: Gratuitos primeiro" : "Gratuitos primeiro"}</option>
          </select>

          <div className="exp-fb__controls-foot">
            {hasActiveFilters && (
              <button type="button" className="exp-btn exp-btn--ghost" onClick={onClearFilters}>
                <LegacyIcon name="x" />
                Limpar
              </button>
            )}
            <button
              type="button"
              className="exp-btn"
              onClick={() => setMobilePanelOpen(false)}
            >
              Ver resultados
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
