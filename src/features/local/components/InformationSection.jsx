import LegacyIcon from "../../../components/common/LegacyIcon";
import SectionHeader from "./SectionHeader";

export default function InformationSection({ place }) {
  // Restaurantes e hospedagens importados do OpenStreetMap exigem atribuição (licença ODbL)
  const isOsm = place.source === "openstreetmap";
  const theme = place.themeObj;
  const ribbonWords = theme?.ribbons?.length ? theme.ribbons : ["Cultura", "História", "Arte", "Descoberta"];
  const repeatedRibbons = [...ribbonWords, ...ribbonWords, ...ribbonWords, ...ribbonWords];

  const jumpCards = [
    {
      target: "horarios",
      tag: place.category,
      icon: theme?.icon || "sparkles",
      title: "Horários e entrada",
      sub: place.businessHours || "Consulte antes de ir",
    },
    {
      target: "localizacao",
      tag: "Localização",
      icon: "pin",
      title: `${place.city} · ${place.state}`,
      sub: place.address || "Ver no mapa",
    },
    {
      target: "feedbacks",
      tag: "Curadoria",
      icon: "users",
      title: place.creatorName || "Equipe Rota Cultural",
      sub: "Ver dicas e detalhes locais",
    },
  ];

  const intensityPct = `${((theme?.intensity || 3) / 5) * 100}%`;
  const crowdPct = `${((theme?.crowd || 3) / 5) * 100}%`;
  const accessPct = place.accessibility ? "80%" : "60%";

  const titleSizeClass =
    place.name.length > 30 ? "title--xlong" : place.name.length > 18 ? "title--long" : "";

  return (
    <section className="lsec w" id="informacoes">
      <div className="wrap">
        <SectionHeader icon="info" badge="Informações" titleClassName={titleSizeClass}>
          Sobre <em className="hl">{place.name}</em>
        </SectionHeader>

        <div className="l2">
          <div className="rv">
            <p className="desc">{place.description}</p>
            <div className="icards">
              {jumpCards.map((card, idx) => (
                <button
                  key={card.target}
                  type="button"
                  className="icard"
                  style={{ "--i": idx }}
                  onClick={() => document.getElementById(card.target)?.scrollIntoView({ behavior: "smooth" })}
                >
                  <span className="ct">
                    <LegacyIcon name={card.icon} />
                    {card.tag}
                  </span>
                  <h4>{card.title}</h4>
                  <span className="lc">
                    <LegacyIcon name="pin" />
                    {card.sub}
                  </span>
                  <span className="go2" aria-hidden="true">
                    <LegacyIcon name="arrow" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <aside className="lcard t ficha rv">
            <h3>Ficha do local</h3>
            <dl>
              <div>
                <span className="ib"><LegacyIcon name="sparkles" /></span>
                <span>
                  <dt>Categoria</dt>
                  <dd>{place.category}</dd>
                </span>
              </div>
              <div>
                <span className="ib"><LegacyIcon name="dollar" /></span>
                <span>
                  <dt>Faixa de preço</dt>
                  <dd>{place.priceLabel}</dd>
                </span>
              </div>
              <div>
                <span className="ib"><LegacyIcon name="clock" /></span>
                <span>
                  <dt>Funcionamento</dt>
                  <dd>{place.businessHours || "Horário não informado"}</dd>
                </span>
              </div>
              <div>
                <span className="ib"><LegacyIcon name="pin" /></span>
                <span>
                  <dt>Endereço</dt>
                  <dd>{place.address || "Endereço não informado"}</dd>
                </span>
              </div>
              {place.officialWebsite && (
                <div>
                  <span className="ib"><LegacyIcon name="globe" /></span>
                  <span>
                    <dt>Site oficial</dt>
                    <dd>
                      <a href={place.officialWebsite} target="_blank" rel="noopener noreferrer">
                        Acessar site oficial
                      </a>
                    </dd>
                  </span>
                </div>
              )}
              {place.ticketLink && (
                <div>
                  <span className="ib"><LegacyIcon name="r-ticket" /></span>
                  <span>
                    <dt>Ingressos</dt>
                    <dd>
                      <a href={place.ticketLink} target="_blank" rel="noopener noreferrer">
                        Bilheteria oficial
                      </a>
                    </dd>
                  </span>
                </div>
              )}
              {place.postalCode && (
                <div>
                  <span className="ib"><LegacyIcon name="pin" /></span>
                  <span>
                    <dt>CEP</dt>
                    <dd>{place.postalCode}</dd>
                  </span>
                </div>
              )}
              {place.contact && (
                <div>
                  <span className="ib"><LegacyIcon name="phone" /></span>
                  <span>
                    <dt>Contato</dt>
                    <dd>{place.contact}</dd>
                  </span>
                </div>
              )}
              {isOsm && (
                <div data-data-source>
                  <span className="ib"><LegacyIcon name="globe" /></span>
                  <span>
                    <dt>Fonte dos dados</dt>
                    <dd>
                      {place.sourceUrl ? (
                        <a href={place.sourceUrl} target="_blank" rel="noopener noreferrer">
                          {place.attribution || "© Colaboradores do OpenStreetMap (ODbL)"}
                        </a>
                      ) : (
                        place.attribution || "© Colaboradores do OpenStreetMap (ODbL)"
                      )}
                      <small style={{ display: "block", marginTop: 4 }}>
                        Dados do OpenStreetMap; podem estar desatualizados.
                      </small>
                    </dd>
                  </span>
                </div>
              )}
              {!isOsm && place.origin === "IMPORTADO" && (
                <div data-data-source>
                  <span className="ib"><LegacyIcon name="globe" /></span>
                  <span>
                    <dt>Fonte dos dados</dt>
                    <dd>
                      {place.attribution || "Dados abertos"}
                      {place.sourceUrl ? (
                        <>
                          {" "}(<a href={place.sourceUrl} target="_blank" rel="noopener noreferrer">ver registro</a>)
                        </>
                      ) : null}
                    </dd>
                  </span>
                </div>
              )}
            </dl>
          </aside>
        </div>

        <div className="stats4 rv">
          <div className="st4">
            <span className="ib"><LegacyIcon name="clock" /></span>
            <div>
              <b>{theme?.duration || "2 a 4 horas"}</b>
              <small>duração sugerida</small>
            </div>
          </div>
          <div className="st4">
            <span className="ib"><LegacyIcon name="pin" /></span>
            <div>
              <b>{place.city}/{place.state}</b>
              <small>localização</small>
            </div>
          </div>
          <div className="st4">
            <span className="ib"><LegacyIcon name="dollar" /></span>
            <div>
              <b>{place.priceLabel}</b>
              <small>custo / faixa</small>
            </div>
          </div>
          <div className="st4">
            <span className="ib"><LegacyIcon name="star" /></span>
            <div>
              <b>{place.reviewCount > 0 ? Number(place.averageRating).toFixed(1) : "—"}</b>
              <small>{place.reviewCount || 0} avaliações</small>
            </div>
          </div>
        </div>

        <div className="l2b an">
          <div className="lcard">
            <h3 className="mh">Perfil da visita</h3>
            <div className="meters">
              <div className="meter">
                <div className="tp">
                  <span>Intensidade de caminhada</span>
                  <span>{theme?.intensity || 3}/5</span>
                </div>
                <i><b style={{ "--w": intensityPct }} /></i>
              </div>
              <div className="meter">
                <div className="tp">
                  <span>Movimento esperado</span>
                  <span>{theme?.crowd || 3}/5</span>
                </div>
                <i><b style={{ "--w": crowdPct }} /></i>
              </div>
              <div className="meter">
                <div className="tp">
                  <span>Facilidade de acesso</span>
                  <span>{place.city}</span>
                </div>
                <i><b style={{ "--w": accessPct }} /></i>
              </div>
            </div>
          </div>

          <div className="lcard">
            <h3 className="mh">Para quem é ideal e o que levar</h3>
            <div className="chipsl" style={{ marginBottom: "1rem" }}>
              <span style={{ "--i": 0 }}>
                <LegacyIcon name="users" />
                {theme?.ideal || "Visitantes e moradores"}
              </span>
              <span style={{ "--i": 1 }}>
                <LegacyIcon name={theme?.icon || "sparkles"} />
                {place.category}
              </span>
            </div>
            <ul className="check">
              {(theme?.bring || ["Calçado confortável", "Água", "Documento"]).map((item, idx) => (
                <li key={item} style={{ "--i": idx }}>
                  <span className="ck" aria-hidden="true">
                    <LegacyIcon name="check" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="tipbox rv">
          <LegacyIcon name="r-bulb" />
          <div>
            <strong>Dica rápida: </strong>
            {theme?.tip || "Confirme horários e valores no canal oficial antes do passeio."}
          </div>
        </div>
      </div>

      <div className="rib" aria-hidden="true">
        <div className="trk">
          {repeatedRibbons.map((word, idx) => (
            <span key={`${word}-${idx}`}>{word}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
