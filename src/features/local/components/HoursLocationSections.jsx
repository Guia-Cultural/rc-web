import { useEffect, useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { parseBusinessHours } from "../utils/localHours";
import SectionHeader from "./SectionHeader";

export function HoursSection({ place }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hoursInfo = parseBusinessHours(place.businessHours, now);

  return (
    <section className="lsec w" id="horarios">
      <div className="wrap">
        <SectionHeader icon="clock" badge="Horários">
          Quando <em className="hl">visitar</em>
        </SectionHeader>
        <div className="l2">
          <div className="lcard t rv">
            <div className={`live ${hoursInfo.isOpen ? "open" : "no closed"}`}>
              <span className="dotp" aria-hidden="true" />
              <div>
                <small>{hoursInfo.statusLabel}</small>
                <span id="lvT">{hoursInfo.countdownText}</span>
              </div>
              <div className="lvp">
                <small>{hoursInfo.subLabel}</small>
                <i>
                  <b style={{ width: `${hoursInfo.progressPct}%` }} />
                </i>
              </div>
              <span className={`pill-st ${hoursInfo.isOpen ? "ok" : "no"}`}>
                {hoursInfo.isOpen ? "Aberto" : "Fechado"}
              </span>
            </div>

            <div className="tl" aria-label="Janela de funcionamento nas 24 horas">
              <div className="bar24">
                <div
                  className="win"
                  style={{ left: `${hoursInfo.openPct}%`, width: `${hoursInfo.spanPct}%` }}
                />
                <div className="nowm" style={{ left: `${hoursInfo.nowPct}%` }} />
              </div>
              <div className="ticks">
                <span>0h</span>
                <span>6h</span>
                <span>12h</span>
                <span>18h</span>
                <span>24h</span>
              </div>
            </div>

            <table className="hrs" aria-label="Horários por dia da semana">
              <tbody>
                {hoursInfo.scheduleRows.map((row) => (
                  <tr key={row.day} className={row.isToday ? "today" : undefined}>
                    <td>
                      {row.day}
                      {row.isToday ? " (hoje)" : ""}
                    </td>
                    <td className={row.closed ? "closed" : undefined}>{row.hoursText}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="demo-note">
              Referência calculada a partir do horário cadastrado ({place.businessHours}). Confirme alterações em feriados nos canais oficiais.
            </p>
          </div>

          <aside className="lcard rv">
            <h3>Entrada e faixa de preço</h3>
            <p className="price-big">{place.free ? "Grátis" : place.priceLabel}</p>
            <p>
              {place.estimatedCost !== null && place.estimatedCost !== undefined
                ? `Custo estimado informado: R$ ${Number(place.estimatedCost).toFixed(2)}`
                : "Nenhum valor exato de ingresso cadastrado."}
            </p>
            {place.ticketLink && (
              <a
                className="btn"
                href={place.ticketLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginTop: 12 }}
              >
                <LegacyIcon name="r-ticket" />
                Consultar ingressos oficiais
              </a>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

export function LocationSection({ place }) {
  const query =
    place.latitude && place.longitude
      ? `${place.latitude},${place.longitude}`
      : `${place.name}, ${place.address}, ${place.city}, ${place.state}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <section className="lsec" id="localizacao">
      <div className="wrap">
        <SectionHeader icon="pin" badge="Localização">
          Como <em className="hl">chegar</em>
        </SectionHeader>
        <div className="maps">
          <div className="lcard addr rv">
            <p>
              <LegacyIcon name="pin" />
              <span>{place.address}</span>
            </p>
            <p>
              <LegacyIcon name="map" />
              <span>
                {place.city}, {place.state} — {place.country}
              </span>
            </p>
            {place.latitude && place.longitude && (
              <p>
                <LegacyIcon name="compass" />
                <span>
                  Coordenadas: {place.latitude}, {place.longitude}
                </span>
              </p>
            )}
            {place.contact && (
              <p>
                <LegacyIcon name="phone" />
                <span>{place.contact}</span>
              </p>
            )}
            {place.officialWebsite && (
              <p>
                <LegacyIcon name="globe" />
                <a href={place.officialWebsite} target="_blank" rel="noopener noreferrer">
                  {place.officialWebsite}
                </a>
              </p>
            )}
            <a className="btn" href={mapUrl} target="_blank" rel="noopener noreferrer">
              <LegacyIcon name="nav" />
              Abrir no mapa
            </a>
          </div>
          <div className="mapc rv">
            <svg className="map" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="600" height="360" fill="var(--ts)" />
              <path d="M0 250C120 210 200 300 330 260S520 190 600 230V360H0Z" fill="var(--t)" opacity=".4" />
              <g stroke="#fff" strokeWidth="14" strokeLinecap="round" fill="none">
                <path d="M-10 120H610" />
                <path d="M180 -10V370" />
                <path d="M420 -10 360 370" />
                <path d="M-10 60 200 130" />
              </g>
              <g fill="#fff" opacity=".85">
                <rect x="40" y="30" width="110" height="70" rx="12" />
                <rect x="210" y="20" width="150" height="80" rx="12" />
                <rect x="440" y="30" width="120" height="60" rx="12" />
                <rect x="40" y="160" width="110" height="70" rx="12" />
                <rect x="210" y="150" width="120" height="90" rx="12" />
                <rect x="410" y="140" width="140" height="75" rx="12" />
              </g>
              <circle cx="312" cy="166" r="46" fill="var(--t)" opacity=".28">
                <animate attributeName="r" values="30;60;30" dur="3s" repeatCount="indefinite" />
              </circle>
            </svg>
            <span className="pinm">
              <LegacyIcon name="pin" />
            </span>
            <small>Mapa ilustrativo · {place.city}</small>
          </div>
        </div>
      </div>
    </section>
  );
}
