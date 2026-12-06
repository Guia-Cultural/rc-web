import { Link } from "react-router-dom";
import sprite from "../../../assets/icons/legacy-sprite.svg";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { parseBusinessHours } from "../utils/localHours";

function Particle({ index, fx }) {
  const iconKind = fx?.k || "dot";
  const animName = fx?.m === "tw" ? "tw" : fx?.m || "rise";
  const size =
    iconKind === "leaf" || iconKind === "heart"
      ? 14 + ((index * 5) % 14)
      : iconKind === "bubble"
        ? 12 + ((index * 7) % 22)
        : iconKind === "star"
          ? 7 + ((index * 3) % 9)
          : 5 + ((index * 2) % 7);

  const duration = animName === "tw" ? 2 + (index % 4) : 9 + (index % 8);
  const delay = -(index * 0.85);
  const sway = ((index % 2 === 0 ? 1 : -1) * (25 + ((index * 13) % 70))) + "px";

  const style = {
    "--x": `${(index * 19 + 4) % 96}%`,
    "--y": animName === "tw" ? `${(index * 23 + 8) % 88}%` : animName === "fall" ? "0%" : "100%",
    "--s": `${size}px`,
    "--pc": fx?.col || "#ffffff",
    "--sw": sway,
    "--dur": `${duration}s`,
    "--del": `${delay}s`,
    "--an": animName,
  };

  return (
    <span
      className={`pt ${iconKind === "bubble" ? "bubble" : ""} ${fx?.g ? "glow" : ""}`.trim()}
      style={style}
    >
      <svg aria-hidden="true">
        <use href={`${sprite}#p-${iconKind}`} />
      </svg>
    </span>
  );
}

export default function LocalHero({
  place,
  allPlaces = [],
  isFavorite,
  onFavorite,
  onShare,
  onChoosePlace,
}) {
  const theme = place.themeObj;
  const nameParts = place.name.split(" ");
  const highlightedName = nameParts.length > 1 ? nameParts.pop() : "";
  const titleSizeClass =
    place.name.length > 30 ? "lh1--xlong" : place.name.length > 18 ? "lh1--long" : "";
  const avg = Number(place.averageRating || 0);
  const hoursInfo = parseBusinessHours(place.businessHours);
  const particleCount = theme.fx?.n || 14;

  const ratingText =
    place.reviewCount > 0
      ? `${avg.toFixed(1)} (${place.reviewCount})`
      : "Sem avaliações";

  const mapsQuery = encodeURIComponent(`${place.name}, ${place.address}, ${place.city}, ${place.state}`);

  return (
    <section className="lhero" id="topo" aria-label="Apresentação do local">
      <img
        key={place.heroUrl}
        className="bg show"
        src={place.heroUrl}
        alt={place.name}
        style={{ "--bp": theme.bp || "50% 50%" }}
      />
      <div className="fx" aria-hidden="true">
        {Array.from({ length: particleCount }, (_, index) => (
          <Particle key={`${place.theme}-${index}`} index={index} fx={theme.fx} />
        ))}
      </div>
      <LegacyIcon name={theme.icon} className="bigico" />
      <div className="wrap lhero-in">
        <nav className="crumbs" aria-label="Você está em">
          <Link to="/">Home</Link>
          <LegacyIcon name="chev-r" />
          <Link to="/explorar">Explorar</Link>
          <LegacyIcon name="chev-r" />
          <span>{place.category}</span>
        </nav>

        <p className="kick">
          viva experiências <b>{theme.adjective}</b>
          {place.status !== "APROVADO" ? ` · Status: ${place.status}` : ""}
        </p>

        <h1 className={`lh1 ${titleSizeClass}`.trim()}>
          {highlightedName ? (
            <>
              {nameParts.join(" ")} <em>{highlightedName}</em>
            </>
          ) : (
            <em>{place.name}</em>
          )}
        </h1>

        <p className="ltag">{place.description}</p>

        <div className="lmeta">
          <span className="lchip">
            <LegacyIcon name="pin" />
            {place.location}
          </span>
          <span className="lchip">
            <span className="stars-s" aria-hidden="true">
              {Array.from({ length: 5 }, (_, idx) => (
                <LegacyIcon
                  key={idx}
                  name="star"
                  className={idx < Math.round(avg) ? "" : "off"}
                />
              ))}
            </span>
            {ratingText}
          </span>
          <span className="lchip">
            <LegacyIcon name="dollar" />
            {place.priceLabel}
          </span>
          <span className={`lchip ${hoursInfo.isOpen ? "ok" : "no"}`}>
            <LegacyIcon name="clock" />
            {hoursInfo.statusLabel}
          </span>
        </div>

        <div className="lact">
          <button className="btn" type="button" onClick={onFavorite} aria-pressed={isFavorite}>
            <LegacyIcon name="heart" />
            <span>{isFavorite ? "Favoritado" : "Favoritar"}</span>
          </button>
          <button className="btn line" type="button" onClick={onShare}>
            <LegacyIcon name="share" />
            Compartilhar
          </button>
          <a
            className="btn line"
            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LegacyIcon name="nav" />
            Como chegar
          </a>
        </div>
      </div>

      {allPlaces.length > 1 && (
        <div className="wrap">
          <div className="glass" role="group" aria-label="Outros locais em destaque">
            <div className="lst-h">
              <LegacyIcon name="sparkles" />
              <b>Troque de local cultural</b>
              <small>Locais reais aprovados na plataforma</small>
            </div>
            <div className="sty-row">
              {allPlaces.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  className="sty"
                  type="button"
                  aria-pressed={item.id === place.id}
                  onClick={() => onChoosePlace(item.id)}
                >
                  <img src={item.cardUrl} alt="" />
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
