export function AdminDonutChart({ title, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const slices = [];
  let offset = 0;
  for (const seg of segments) {
    const val = Number(seg.value || 0);
    const len = total > 0 ? (val / total) * circumference : 0;
    const pct = total > 0 ? Math.round((val / total) * 100) : 0;
    slices.push({ ...seg, len, offset, pct });
    offset += len;
  }

  return (
    <article className="adm-card">
      <h3 className="adm-card__title">{title}</h3>
      <div className="adm-donut">
        <svg viewBox="0 0 160 160" width="170" height="170" aria-label={title}>
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#f0e7c2" strokeWidth="22" />
          {total > 0 &&
            slices.map((slice) => (
              <circle
                key={slice.label}
                className="adm-donut__slice"
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="22"
                strokeDasharray={`${slice.len} ${circumference}`}
                strokeDashoffset={-slice.offset}
                transform="rotate(-90 80 80)"
              />
            ))}
          <text x="80" y="76" textAnchor="middle" fontSize="24" fontWeight="900" fill="#101B3B">
            {total}
          </text>
          <text x="80" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5B6478">
            registros
          </text>
        </svg>

        <ul className="adm-legend">
          {slices.map((seg) => (
            <li key={seg.label}>
              <i style={{ background: seg.color }} />
              <span>{seg.label}</span>
              <small>{seg.pct}%</small>
              <strong>{seg.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function AdminRatingBars({ places = [] }) {
  return (
    <article className="adm-card">
      <h3 className="adm-card__title">Ranking por avaliação média (locais aprovados)</h3>
      {places.length === 0 ? (
        <p className="adm-muted">Nenhum local aprovado disponível para ranking ainda.</p>
      ) : (
        <div className="adm-bars">
          {places.map((pl) => {
            const pct = Math.max(8, Math.round((Number(pl.averageRating || 0) / 5) * 100));
            return (
              <div className="adm-bar-row" key={pl.id}>
                <div className="adm-bar-row__head">
                  <span>
                    {pl.name} <small>({pl.city}, {pl.state})</small>
                  </span>
                  <strong>
                    ★ {Number(pl.averageRating || 0).toFixed(1)} ({pl.reviewCount || 0})
                  </strong>
                </div>
                <div className="adm-bar-track">
                  <div className="adm-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}

export function AdminTimelineBars({ timeline = [] }) {
  const maxVal = timeline.reduce(
    (max, b) => Math.max(max, b.places + b.feedbacks, 1),
    1
  );

  return (
    <article className="adm-card">
      <h3 className="adm-card__title">Atividade registrada (locais e avaliações)</h3>
      {timeline.length === 0 ? (
        <p className="adm-muted">Sem registros datados dentro do período selecionado.</p>
      ) : (
        <>
          <div className="adm-timeline" role="img" aria-label="Gráfico de atividade por data">
            {timeline.map((bucket) => {
              const placesH = Math.max(8, Math.round((bucket.places / maxVal) * 100));
              const feedsH = Math.max(8, Math.round((bucket.feedbacks / maxVal) * 100));
              return (
                <div className="adm-timeline__col" key={bucket.key}>
                  <div className="adm-timeline__bars">
                    <span
                      className="adm-timeline__bar adm-timeline__bar--places"
                      style={{ height: `${bucket.places ? placesH : 4}%` }}
                      title={`${bucket.places} locais`}
                    />
                    <span
                      className="adm-timeline__bar adm-timeline__bar--feeds"
                      style={{ height: `${bucket.feedbacks ? feedsH : 4}%` }}
                      title={`${bucket.feedbacks} avaliações`}
                    />
                  </div>
                  <small>{bucket.label}</small>
                </div>
              );
            })}
          </div>
          <div className="adm-timeline__legend">
            <span>
              <i style={{ background: "#1F5FD9" }} />
              Locais
            </span>
            <span>
              <i style={{ background: "#2FAE5E" }} />
              Avaliações
            </span>
          </div>
        </>
      )}
    </article>
  );
}
