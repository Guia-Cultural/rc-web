import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LegacyIcon from "../../../components/common/LegacyIcon";
import SectionHeader from "./SectionHeader";

export function ResidentTipsSection({ tips, user, place, onRegister, onManage }) {
  const canCreate = user?.role === "NATIVO" || user?.role === "ADMIN";
  const canEdit = user && (user.role === "ADMIN" || Number(user.id) === Number(place.userId));

  const actions = (
    <div className="lact">
      {canEdit && (
        <button className="btn" type="button" onClick={onManage}>
          <LegacyIcon name="settings" />
          Editar local e fotos
        </button>
      )}
      {canCreate && (
        <button className="btn ghost" type="button" onClick={onRegister}>
          <LegacyIcon name="plus" />
          Cadastrar novo local
        </button>
      )}
    </div>
  );

  return (
    <section className="lsec s" id="feedbacks">
      <div className="wrap">
        <SectionHeader
          icon="home"
          badge="Nativos"
          lead="Colaboradores nativos podem submeter novos locais culturais para avaliação."
          split
          action={actions}
        >
          Contribuições de <em className="hl">quem mora aqui</em>
        </SectionHeader>
        <div className="fbs">
          {tips.map((tip) => (
            <article className="fbc rv" key={tip.id}>
              <span className="tipt">
                <LegacyIcon name="home" />
                {tip.role} (exemplo ilustrativo)
              </span>
              <p style={{ fontWeight: 700, fontSize: "1.02rem" }}>“{tip.text}”</p>
              <div className="rby" style={{ marginTop: 12 }}>
                <span className="av2">{tip.author[0]}</span>
                <div>
                  <strong style={{ display: "block", color: "var(--navy)" }}>{tip.author}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VisitorRoutesSection({ routes, place }) {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section className="lsec w" id="roteiros">
      <div className="wrap">
        <SectionHeader
          icon="map"
          badge="Roteiros"
          lead="Planeje um roteiro real passando por este destino na nossa ferramenta de itinerários."
          split
          action={
            <button
              className="btn"
              type="button"
              onClick={() => navigate(`/roteiros?destino=${encodeURIComponent(place.city)}`)}
            >
              <LegacyIcon name="plus" />
              Criar roteiro para {place.city}
            </button>
          }
        >
          Roteiros sugeridos <em className="hl">(modelos ilustrativos)</em>
        </SectionHeader>
        <div className="rgrid">
          {routes.map((route, idx) => {
            const isOpen = expandedId === route.id;
            return (
              <article
                className={`rcard rv ${isOpen ? "open" : ""}`}
                style={{ "--d": `${idx * 0.08}s` }}
                key={route.id}
              >
                <header className="rh">
                  <h4>{route.title}</h4>
                  <span className="rl">
                    <LegacyIcon name="heart" />
                    {route.likes}
                  </span>
                </header>
                <div className="rb">
                  <div className="rmeta">
                    <span>
                      <LegacyIcon name="calendar" />
                      {route.duration}
                    </span>
                    <span>
                      <LegacyIcon name="dollar" />
                      {route.budget}
                    </span>
                  </div>
                  <ol className="rsteps">
                    {route.stops.map((stop, stepIdx) => (
                      <li key={stop} className={!isOpen && stepIdx >= 3 ? "hid" : undefined}>
                        {stop}
                      </li>
                    ))}
                  </ol>
                  <div className="rtip">
                    <LegacyIcon name="r-bulb" />
                    <span>Sugestão ilustrativa adaptável no planejador real.</span>
                  </div>
                  <div className="rby">
                    <span className="av2">{route.author[0]}</span>
                    <span>Por {route.author}</span>
                  </div>
                </div>
                <footer className="rfoot">
                  {route.stops.length > 3 && (
                    <button
                      type="button"
                      className="btn ghost xs"
                      onClick={() => setExpandedId(isOpen ? null : route.id)}
                    >
                      {isOpen ? "Ver menos" : "Ver todas as paradas"}
                    </button>
                  )}
                  <button
                    className="btn xs rsave"
                    type="button"
                    onClick={() => navigate(`/roteiros?destino=${encodeURIComponent(place.city)}`)}
                  >
                    <LegacyIcon name="map" />
                    Planejar roteiro real
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
