export function AdminDonutChart({ title, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  const slices = [];
  let offset = 0;
  for (const seg of segments) {
    const val = Number(seg.value || 0);
    const len = total > 0 ? (val / total) * circumference : 0;
    slices.push({ ...seg, len, offset });
    offset += len;
  }

  return (
    <article className="adm-card">
      <h3 className="adm-card__title">{title}</h3>
      <div className="adm-donut">
        <svg viewBox="0 0 120 120" width="128" height="128" aria-label={title}>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#f0e7c2" strokeWidth="16" />
          {total > 0 &&
            slices.map((slice) => (
              <circle
                key={slice.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="16"
                strokeDasharray={`${slice.len} ${circumference}`}
                strokeDashoffset={-slice.offset}
                transform="rotate(-90 60 60)"
              />
            ))}
          <text x="60" y="57" textAnchor="middle" fontSize="18" fontWeight="900" fill="#101B3B">
            {total}
          </text>
          <text x="60" y="73" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5B6478">
            registros
          </text>
        </svg>

        <ul className="adm-legend">
          {segments.map((seg) => (
            <li key={seg.label}>
              <i style={{ background: seg.color }} />
              <span>{seg.label}</span>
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
