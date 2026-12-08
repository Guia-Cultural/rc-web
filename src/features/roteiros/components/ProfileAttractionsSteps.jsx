import LegacyIcon from "../../../components/common/LegacyIcon";
import SmartPlaceImage from "../../../components/common/SmartPlaceImage";
import { formatRatingSummary } from "../../../utils/labels";
import { roteiroImage } from "../data/images";
import { groupSizes, roteiroThemes } from "../data/roteiroData";

const WHO_OPTIONS = [
  ["Solo", "Só eu e a estrada", "user"],
  ["Casal", "Uma viagem a dois", "heart"],
  ["Amigos", "Turma reunida", "users"],
  ["Família", "Todo mundo junto", "home"],
];

const PACE_OPTIONS = [
  ["Tranquilo", "Relaxar, sem pressa", "sun"],
  ["Equilibrado", "Um pouco de tudo", "compass"],
  ["Intenso", "Adrenalina o dia todo", "sparkles"],
];

export function StyleStep({ themeKey, onTheme, hidden = false }) {
  const styles = Object.entries(roteiroThemes).filter(([key]) => key !== "neutro");
  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-estilo" hidden={hidden}>
      <div className="wz-h">
        <span className="badge">
          <LegacyIcon name="sparkles" />
          Estilo
        </span>
        <h2 className="title">
          Qual é a sua <em className="hl">vibe?</em>
        </h2>
        <p className="lead">
          Escolha o clima da viagem. O cenário e a paleta inteira mudam junto.
        </p>
      </div>
      <div className="tcards" id="styRow">
        {styles.map(([key, item]) => (
          <button
            className="tc"
            type="button"
            key={key}
            aria-pressed={themeKey === key}
            onClick={(event) => onTheme(themeKey === key ? "neutro" : key, event)}
          >
            <img src={roteiroImage(item.card)} alt="" />
            <span>
              {item.label}
              <small>{item.adjective}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProfileStep({ form, update, hidden = false, onPaceSelect }) {
  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-quem" hidden={hidden}>
      <div id="perfil">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="users" />
            Perfil e datas
          </span>
          <h2 className="title">
            Quem vai, ritmo e <em className="hl">período</em>
          </h2>
          <p className="lead">
            Ajuste o grupo, as datas e a intensidade do cronograma.
          </p>
        </div>

        <b className="lbl" style={{ marginTop: 0 }}>
          Quem vai com você?
        </b>
        <div className="picks" data-one>
          {WHO_OPTIONS.filter(([name]) => Object.hasOwn(groupSizes, name)).map(
            ([name, desc, icon]) => (
              <button
                className="pk"
                type="button"
                key={name}
                aria-pressed={form.group === name}
                onClick={() => update({ group: name })}
              >
                <span className="pi">
                  <LegacyIcon name={icon} />
                </span>
                <b>{name}</b>
                <small>{desc}</small>
              </button>
            )
          )}
        </div>

        <b className="lbl">Qual o ritmo da viagem?</b>
        <div className="picks" data-one>
          {PACE_OPTIONS.map(([name, desc, icon]) => (
            <button
              className="pk"
              type="button"
              key={name}
              aria-pressed={form.pace === name}
              onClick={() => {
                update({ pace: name });
                onPaceSelect?.(name);
              }}
            >
              <span className="pi">
                <LegacyIcon name={icon} />
              </span>
              <b>{name}</b>
              <small>{desc}</small>
            </button>
          ))}
        </div>

        <div className="l2" style={{ marginTop: ".6rem" }}>
          <div>
            <b className="lbl" style={{ marginTop: 0 }}>
              Datas da viagem (máximo 30 dias)
            </b>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontWeight: 700, fontSize: "0.9rem", color: "#fff" }}>
                Início
                <input
                  type="date"
                  className="fi2"
                  style={{ margin: 0 }}
                  value={form.startDate}
                  onChange={(e) => update({ startDate: e.target.value })}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontWeight: 700, fontSize: "0.9rem", color: "#fff" }}>
                Fim
                <input
                  type="date"
                  className="fi2"
                  style={{ margin: 0 }}
                  value={form.endDate}
                  min={form.startDate}
                  onChange={(e) => update({ endDate: e.target.value })}
                />
              </label>
            </div>
          </div>

          <div>
            <b className="lbl" style={{ marginTop: 0 }}>
              Quantos dias?
            </b>
            <div className="step">
              <button
                type="button"
                onClick={() => update({ days: Math.max(1, form.days - 1) })}
                aria-label="Menos um dia"
              >
                −
              </button>
              <output>{form.days}</output>
              <button
                type="button"
                onClick={() => update({ days: Math.min(30, form.days + 1) })}
                aria-label="Mais um dia"
              >
                +
              </button>
              <span>dias</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AttractionsStep({
  form,
  categories = [],
  places = [],
  loading = false,
  toggle,
  update,
  onDetail,
  hidden = false,
}) {
  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-atr" hidden={hidden}>
      <div id="cron">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="compass" />
            Preferências e Atrações
          </span>
          <h2 className="title">
            Atrações reais para o seu <em className="hl">cronograma</em>
          </h2>
          <p className="lead">
            Marque suas categorias culturais e selecione atrações reais aprovadas no servidor. Pode pular se quiser sugestões automáticas.
          </p>
        </div>

        <div className="picks">
          {categories.map((cat) => {
            const pressed = form.categoryIds.includes(cat.id);
            return (
              <button
                className="pk"
                type="button"
                key={cat.id}
                aria-pressed={pressed}
                onClick={() => toggle("categoryIds", cat.id)}
              >
                <span className="pi">
                  <LegacyIcon name="compass" />
                </span>
                <b>{cat.name}</b>
                <small>{pressed ? "Preferência selecionada" : "Clique para priorizar"}</small>
              </button>
            );
          })}
        </div>

        <div className="sgf">
          <span>Mostrar:</span>
          {[
            ["all", "Todos"],
            ["free", "Grátis"],
            ["paid", "Pagos"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={form.attractionFilter === value}
              onClick={() => update({ attractionFilter: value })}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="hint">Carregando atrações aprovadas do servidor...</p>}

        {!loading && places.length === 0 && (
          <div className="lcard" style={{ marginTop: 12 }}>
            <p style={{ margin: 0 }}>
              Nenhum local aprovado encontrado para o destino/filtros selecionados. Limpe os filtros ou gere o roteiro para consultar sugestões disponíveis.
            </p>
          </div>
        )}

        <div className="acards">
          {places.map((item, idx) => {
            const isSelected = form.attractions.includes(item.id);
            const ratingSummary = formatRatingSummary(item.averageRating, item.reviewCount);
            const openModal = () =>
              onDetail({
                title: item.name,
                subtitle: `${item.priceLabel} · ${ratingSummary.hasReviews ? `★ ${ratingSummary.compactText}` : "Sem avaliações"}`,
                description: item.description,
                imageUrl: item.imageUrl,
                chips: [item.categoryName || "Cultural", `${item.city} - ${item.state}`],
                rows: [
                  `Categoria: ${item.categoryName || "Cultural"}`,
                  `Endereço: ${item.address}, ${item.city} - ${item.state}`,
                  `Horário: ${item.businessHours}`,
                  `Custo/Faixa: ${item.priceLabel}`,
                ],
                actionLabel: isSelected ? "Remover do roteiro" : "Adicionar ao roteiro",
                action: () => toggle("attractions", item.id),
              });
            return (
              <article
                className="ac"
                key={item.id}
                style={{ "--i": idx }}
                data-on={isSelected ? "" : undefined}
              >
                <button
                  type="button"
                  className="im"
                  onClick={openModal}
                  aria-label={`Ver detalhes de ${item.name}`}
                >
                  <SmartPlaceImage
                    src={item.imageUrl}
                    fallbackSrc={item.fallbackUrl}
                    alt={item.name}
                  />
                  <span className="nt" title={ratingSummary.compactText}>
                    {ratingSummary.hasReviews ? `★ ${ratingSummary.scoreText}` : "Sem avaliações"}
                  </span>
                  <span className="ok">No roteiro</span>
                </button>
                <div className="bd">
                  <b>{item.name}</b>
                  <small>
                    {item.city}, {item.state} · {item.businessHours}
                  </small>
                </div>
                <div className="acf">
                  <span className="pr">{item.priceLabel}</span>
                  <div className="ac-actions">
                    <button type="button" className="linkbtn" onClick={openModal}>
                      Ver detalhes
                    </button>
                    <button
                      type="button"
                      className="btn sm"
                      aria-pressed={isSelected}
                      onClick={() => toggle("attractions", item.id)}
                    >
                      {isSelected ? "Remover" : "Adicionar"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
