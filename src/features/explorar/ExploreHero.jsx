import LegacyIcon from "../../components/common/LegacyIcon";
import { UF_LIST, UF_NAMES } from "./exploreHelpers";
import { HERO_WALL_COLUMNS } from "./exploreMedia";

export default function ExploreHero({
  q,
  state,
  onQueryChange,
  onStateChange,
  onSearchSubmit,
}) {
  const columns = HERO_WALL_COLUMNS.map((col) => [...col, ...col]);

  return (
    <section className="exp-hero" id="topo" aria-label="Explorar destinos">
      <div className="exp-aur" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="exp-cols" aria-hidden="true">
        {columns.map((imgs, colIdx) => (
          <div className="exp-col" key={colIdx}>
            <div className="exp-col-track">
              {imgs.map((src, imgIdx) => (
                <img key={`${colIdx}-${imgIdx}`} src={src} alt="" loading="lazy" />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="explorar-wrap">
        <div className="exp-hero__copy">
          <span className="exp-hero__badge">
            <LegacyIcon name="pin" />
            Catálogo Cultural Verificado
          </span>
          <h1 className="exp-hero__title">
            Explore o imenso <span className="hl">universo</span> de destinos
          </h1>
          <p className="exp-hero__lead">
            Escolha um estado, descubra cidades e veja atrações culturais reais aprovadas pela equipe Rota Cultural.
          </p>

          <form className="exp-hero__search" role="search" onSubmit={onSearchSubmit}>
            <span className="exp-hero__search-icon" aria-hidden="true">
              <LegacyIcon name="search" />
            </span>
            <input
              type="search"
              placeholder="Destino, cidade ou nome do local..."
              aria-label="Buscar locais culturais"
              value={q}
              onChange={(e) => onQueryChange(e.target.value)}
            />
            <select
              aria-label="Filtrar por estado"
              value={state}
              onChange={(e) => onStateChange(e.target.value)}
            >
              <option value="">Todos os estados</option>
              {UF_LIST.map((uf) => (
                <option key={uf} value={uf}>
                  {UF_NAMES[uf] || uf} ({uf})
                </option>
              ))}
            </select>
            <button className="exp-btn" type="submit">
              <LegacyIcon name="search" />
              Buscar
            </button>
          </form>
        </div>
      </div>

      <svg className="exp-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70C240 10 480 10 720 55S1200 110 1440 40V120H0Z" fill="#FFFBEA" />
      </svg>
    </section>
  );
}
