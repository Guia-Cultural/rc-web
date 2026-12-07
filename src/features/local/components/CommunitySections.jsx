import LegacyIcon from "../../../components/common/LegacyIcon";
import SectionHeader from "./SectionHeader";

// Seção "Moradores": só avaliações reais de Nativos da cidade do local (selo "Nativo de {cidade}").
// Sem avaliações de moradores e sem ações para o usuário, a seção não aparece.
export function ResidentTipsSection({ reviews = [], user, place, onRegister, onManage }) {
  const canCreate = user?.role === "NATIVO" || user?.role === "ADMIN";
  const canEdit = user && (user.role === "ADMIN" || Number(user.id) === Number(place.userId));
  const nativeReviews = reviews.filter((review) => review.authorLocalNative && review.commentary);

  if (nativeReviews.length === 0 && !canEdit && !canCreate) return null;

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
          lead="Avaliações reais de quem mora na cidade deste local."
          split
          action={actions}
        >
          Contribuições de <em className="hl">quem mora aqui</em>
        </SectionHeader>
        {nativeReviews.length === 0 ? (
          <p className="hint">Ainda não há avaliações de moradores desta cidade para este local.</p>
        ) : (
          <div className="fbs">
            {nativeReviews.slice(0, 6).map((review) => {
              const authorName = review.userName || "Morador";
              return (
                <article className="fbc rv" key={review.id}>
                  <span className="tipt">
                    <LegacyIcon name="home" />
                    Nativo de {review.authorCity}
                  </span>
                  <p style={{ fontWeight: 700, fontSize: "1.02rem" }}>“{review.commentary}”</p>
                  <div className="rby" style={{ marginTop: 12 }}>
                    <span className="av2">{authorName[0]?.toUpperCase() || "M"}</span>
                    <div>
                      <strong style={{ display: "block", color: "var(--navy)" }}>{authorName}</strong>
                      <small>Nota {Number(review.assessment || 0)} de 5</small>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
