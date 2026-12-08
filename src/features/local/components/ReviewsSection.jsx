import { Fragment, useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { formatRatingSummary, reviewAuthorBadge } from "../../../utils/labels";
import SectionHeader from "./SectionHeader";

function Stars({ value }) {
  return (
    <span className="stars" aria-label={`${value} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <LegacyIcon key={index} name="star" className={index < Math.round(value) ? "on" : ""} />
      ))}
    </span>
  );
}

function ReviewForm({ initialRating, initialText, isEdit, onSubmit }) {
  const [rating, setRating] = useState(initialRating);
  const [text, setText] = useState(initialText);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ assessment: rating, commentary: text.trim() });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="lform" onSubmit={submit}>
      <div className="fld">
        <b className="lbl">Sua nota</b>
        <span className="rate">
          {[5, 4, 3, 2, 1].map((score) => (
            <Fragment key={score}>
              <input
                type="radio"
                id={`rc-rate-${score}`}
                name="assessment"
                value={score}
                checked={Number(rating) === score}
                onChange={() => setRating(score)}
              />
              <label htmlFor={`rc-rate-${score}`} title={`${score} estrelas`}>
                <LegacyIcon name="star" />
                <span className="sr">{score === 1 ? "1 estrela" : `${score} estrelas`}</span>
              </label>
            </Fragment>
          ))}
        </span>
      </div>
      <label>
        Comentário
        <textarea
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Conte como foi a sua visita"
        />
      </label>
      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Salvando..." : isEdit ? "Atualizar avaliação" : "Publicar avaliação"}
      </button>
    </form>
  );
}

export default function ReviewsSection({
  reviews,
  sort,
  onSort,
  user,
  onOpenAuth,
  onSaveReview,
  onDeleteReview,
  isOwner = false,
}) {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const myExisting = user ? reviews.find((r) => Number(r.userId) === Number(user.id)) : null;

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.assessment || 0), 0) / reviews.length
    : 0;
  const ratingSummary = formatRatingSummary(average, reviews.length);

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 5);

  return (
    <section className="lsec w" id="avaliacoes">
      <div className="wrap">
        <SectionHeader icon="star" badge="Avaliações">
          O que dizem <em className="hl">os visitantes</em>
        </SectionHeader>
        <div className="l2">
          <div className="rv">
            <div className="lcard t sum">
              <div className="avg">
                <b>{ratingSummary.scoreText}</b>
                <Stars value={ratingSummary.hasReviews ? average : 0} />
                <small>{ratingSummary.hasReviews ? ratingSummary.countText : "Sem avaliações ainda"}</small>
              </div>
              <div className="bars">
                {[5, 4, 3, 2, 1].map((score) => {
                  const count = reviews.filter((review) => Math.round(Number(review.assessment)) === score).length;
                  return (
                    <div className="rbar" key={score}>
                      <span>{score}★</span>
                      <i>
                        <b style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} />
                      </i>
                      <small>{count}</small>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="revbar">
              <b>{reviews.length} comentários reais</b>
              <label>
                Ordenar{" "}
                <select value={sort} onChange={(event) => onSort(event.target.value)}>
                  <option value="recentes">Mais recentes</option>
                  <option value="melhor">Melhor nota</option>
                  <option value="pior">Pior nota</option>
                </select>
              </label>
            </div>

            <ul className="revs">
              {reviews.length === 0 && (
                <li className="rev">
                  <div>
                    <p>Este local ainda não possui avaliações. Seja o primeiro a avaliar!</p>
                  </div>
                </li>
              )}
              {visibleReviews.map((review) => {
                const authorName = review.userName || `Usuário #${review.userId}`;
                const badge = reviewAuthorBadge(review);
                const canDelete = user && (user.role === "ADMIN" || Number(user.id) === Number(review.userId));
                const formattedDate = review.dateCreate
                  ? new Date(review.dateCreate).toLocaleDateString("pt-BR")
                  : "";
                return (
                  <li className="rev" key={review.id}>
                    <header>
                      <span className="av2">{authorName[0]?.toUpperCase() || "U"}</span>
                      <div>
                        <b>{authorName}</b>
                        {badge && (
                          <span className={`rc-author-badge rc-author-badge--${badge.kind}`} style={{ display: "table" }}>
                            {badge.text}
                          </span>
                        )}
                        {formattedDate && <small style={{ display: "block" }}>{formattedDate}</small>}
                      </div>
                      <span style={{ marginLeft: "auto" }}>
                        <Stars value={Number(review.assessment)} />
                      </span>
                    </header>
                    {review.commentary && <p>{review.commentary}</p>}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn ghost xs"
                        style={{ marginTop: 8 }}
                        onClick={() => {
                          if (window.confirm("Excluir esta avaliação?")) onDeleteReview(review.id);
                        }}
                      >
                        Excluir avaliação
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>

            {reviews.length > 5 && (
              <div style={{ marginTop: 14 }}>
                <button
                  type="button"
                  id="revMore"
                  className="btn ghost xs"
                  onClick={() => setShowAllReviews((prev) => !prev)}
                >
                  {showAllReviews ? "Mostrar menos avaliações" : `Ver mais avaliações (${reviews.length - 5})`}
                </button>
              </div>
            )}
          </div>

          <aside className="lcard rv">
            <h3 className="h-ic">
              <LegacyIcon name="pen" />
              {myExisting ? "Editar sua avaliação" : "Avaliar este local"}
            </h3>
            {!user ? (
              <div className="lock" style={{ flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <LegacyIcon name="lock" />
                  <span>Entre com sua conta para avaliar este local (1 avaliação por usuário).</span>
                </div>
                <button type="button" className="btn" onClick={onOpenAuth}>
                  Entrar para avaliar
                </button>
              </div>
            ) : isOwner ? (
              <p className="hint">Este local foi cadastrado por você. Quem cadastrou um local não pode avaliá-lo.</p>
            ) : (
              <ReviewForm
                key={myExisting ? `${myExisting.id}-${myExisting.assessment}-${myExisting.commentary}` : "new"}
                initialRating={myExisting ? Math.round(Number(myExisting.assessment || 5)) : 5}
                initialText={myExisting?.commentary || ""}
                isEdit={Boolean(myExisting)}
                onSubmit={({ assessment, commentary }) =>
                  onSaveReview({ assessment, commentary, existingId: myExisting?.id || null })
                }
              />
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
