import { PRICE_LABELS, UF_LIST, resolveCategoryTheme } from "./exploreHelpers";

export default function ExploreFilterBar({
  filters,
  sortBy,
  categories,
  hasActiveFilters,
  onFilterChange,
  onSortChange,
  onClearFilters,
}) {
  return (
    <div className="exp-fb">
      <div className="explorar-wrap exp-fb__inner">
        <select
          aria-label="Estado"
          value={filters.state}
          onChange={(e) => onFilterChange("state", e.target.value)}
        >
          <option value="">UF: Todos</option>
          {UF_LIST.map((uf) => (
            <option key={uf} value={uf}>
              {uf}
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

        <div className="exp-chips" role="group" aria-label="Categorias">
          <button
            type="button"
            className="exp-chip"
            aria-pressed={!filters.catId}
            onClick={() => onFilterChange("catId", "")}
          >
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
                {cat.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="exp-chip"
          style={{ "--c": "#2FAE5E" }}
          aria-pressed={filters.price === "GRATUITO"}
          onClick={() =>
            onFilterChange("price", filters.price === "GRATUITO" ? "" : "GRATUITO")
          }
        >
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
          aria-label="Ordenar resultados"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="nota">Melhor avaliados</option>
          <option value="az">A a Z</option>
          <option value="free">Gratuitos primeiro</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="exp-btn exp-btn--ghost" onClick={onClearFilters}>
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
