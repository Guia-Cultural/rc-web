import { useEffect, useState } from "react";

const QUICK_REASONS = [
  "Informações ou endereço incompletos.",
  "Fotos de baixa resolução ou fora dos critérios.",
  "Local duplicado ou fora do escopo cultural.",
];

export function AdminRejectModal({ place, busy, onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!place) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, place]);

  if (!place) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Informe o motivo da rejeição para orientar o colaborador.");
      return;
    }
    setError("");
    onConfirm(place.id, trimmed);
  };

  return (
    <div
      className="adm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Rejeitar ${place.name}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="adm-modal">
        <h3>Rejeitar local #{place.id}</h3>
        <p className="adm-modal__sub">
          Informe o motivo para <strong>{place.name}</strong>:
        </p>

        <div className="adm-quick-chips">
          {QUICK_REASONS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="adm-chip"
              onClick={() => {
                setReason(preset);
                setError("");
              }}
            >
              {preset}
            </button>
          ))}
        </div>

        <form noValidate onSubmit={handleSubmit}>
          <label className="adm-field">
            Justificativa (até 500 caracteres)
            <textarea
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Descreva o que precisa ser ajustado..."
            />
          </label>
          {error && <p className="adm-err">{error}</p>}
          <div className="adm-modal__actions">
            <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </button>
            <button type="submit" className="adm-btn adm-btn--red" disabled={busy}>
              {busy ? "Salvando..." : "Confirmar rejeição"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminConfirmModal({ request, busy, onConfirm, onClose }) {
  useEffect(() => {
    if (!request) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, request]);

  if (!request) return null;

  return (
    <div
      className="adm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={request.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="adm-modal">
        <h3>{request.title}</h3>
        <p className="adm-modal__sub">{request.message}</p>
        <div className="adm-modal__actions">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button type="button" className="adm-btn adm-btn--red" onClick={onConfirm} disabled={busy}>
            {busy ? "Executando..." : request.confirmLabel || "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
