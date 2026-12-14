import { useEffect, useRef, useState } from "react";
import ImageFilePreviews from "../../../components/common/ImageFilePreviews";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { fetchAddressByCep } from "../../../utils/viacep";
import {
  MAX_PLACE_PHOTOS,
  PHOTO_ACCEPT,
  mergePhotoSelection,
  orderWithCover,
  validatePlacePhotos,
} from "../../../utils/placePhotos";
import { REPORT_REASONS } from "../../../services/reportsService";
import "./LocalDialogs.css";

function DialogShell({ title, icon, children, onClose, wide = false }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || dlg.open) return;
    if (typeof dlg.showModal === "function") {
      dlg.showModal();
    } else {
      dlg.setAttribute("open", "");
    }
    // showModal() foca o primeiro controle (o botão fechar); como na V2, o primeiro campo recebe o foco
    dlg.querySelector("[data-autofocus]")?.focus();
    return () => {
      if (dlg.open && typeof dlg.close === "function") {
        dlg.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`ldlg ${wide ? "bigdlg" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="dialog-inner">
        <button className="dr-x dialog-close" type="button" onClick={onClose} aria-label="Fechar">
          <LegacyIcon name="x" />
        </button>
        <h3>
          <LegacyIcon name={icon} />
          {title}
        </h3>
        {children}
      </div>
    </dialog>
  );
}

function PlaceDialog({ categories = [], onClose, onCreate }) {
  const [form, setForm] = useState({
    name: "",
    catId: categories[0]?.id ? String(categories[0].id) : "",
    price: "GRATUITO",
    estimatedCost: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "Brasil",
    latitude: "",
    longitude: "",
    businessHours: "",
    officialWebsite: "",
    ticketLink: "",
    contact: "",
  });
  const [files, setFiles] = useState([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [cep, setCep] = useState("");
  const [cepBusy, setCepBusy] = useState(false);
  const [createdPlaceId, setCreatedPlaceId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLookupCep = async () => {
    setError("");
    setCepBusy(true);
    try {
      const addr = await fetchAddressByCep(cep);
      setCep(addr.cep);
      setForm((p) => ({
        ...p,
        address: addr.address || p.address,
        city: addr.city || p.city,
        state: addr.state || p.state,
      }));
    } catch (err) {
      setError(err.message || "Não foi possível consultar o CEP.");
    } finally {
      setCepBusy(false);
    }
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocalização não suportada neste navegador.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((p) => ({
          ...p,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
      },
      () => setError("Não foi possível obter sua localização atual.")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    // Regra: todo local precisa de 1 a 5 fotos (validada também no backend)
    const photoError = validatePlacePhotos(files, 0);
    if (photoError) {
      setError(photoError);
      return;
    }
    setBusy(true);
    try {
      await onCreate(
        {
          ...form,
          catId: Number(form.catId),
          estimatedCost: form.estimatedCost !== "" ? Number(form.estimatedCost) : null,
          latitude: form.latitude !== "" ? Number(form.latitude) : null,
          longitude: form.longitude !== "" ? Number(form.longitude) : null,
        },
        orderWithCover(files, coverIndex),
        createdPlaceId
      );
    } catch (err) {
      if (err?.createdPlaceId) {
        setCreatedPlaceId(err.createdPlaceId);
      }
      setError(err.message || "Não foi possível cadastrar o local.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogShell title="Cadastrar local cultural" icon="plus" onClose={onClose} wide>
      <p className="hint">
        Locais cadastrados por perfis Nativo ficam em avaliação até a aprovação de um administrador.
      </p>
      {error && <p style={{ color: "var(--rc-danger)", fontWeight: 700 }}>{error}</p>}
      <form className="lform" onSubmit={handleSubmit}>
        <div className="pgrid">
          <h4>1. Informações</h4>
          <label className="full">
            Nome do local
            <input
              data-autofocus
              required
              maxLength={150}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </label>
          <label>
            Categoria
            <select
              required
              value={form.catId}
              onChange={(e) => setForm((p) => ({ ...p, catId: e.target.value }))}
            >
              <option value="">Selecione</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Faixa de preço
            <select
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
            >
              <option value="GRATUITO">Gratuito</option>
              <option value="BARATO">Barato</option>
              <option value="MODERADO">Moderado</option>
              <option value="CARO">Caro</option>
            </select>
          </label>
          <label>
            Custo estimado (R$, opcional)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.estimatedCost}
              onChange={(e) => setForm((p) => ({ ...p, estimatedCost: e.target.value }))}
            />
          </label>
          <label>
            Horário de funcionamento
            <input
              required
              maxLength={150}
              placeholder="Terça a Domingo: 09h às 17h"
              value={form.businessHours}
              onChange={(e) => setForm((p) => ({ ...p, businessHours: e.target.value }))}
            />
          </label>
          <label className="full">
            Descrição
            <textarea
              required
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </label>

          <h4>2. Endereço e localização</h4>
          <label className="full">
            CEP (preenchimento automático opcional)
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="text"
                maxLength={9}
                placeholder="01310-100"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                style={{ flex: "1 1 180px" }}
              />
              <button className="btn ghost xs" type="button" onClick={handleLookupCep} disabled={cepBusy}>
                {cepBusy ? "Buscando..." : "Buscar CEP"}
              </button>
              <button className="btn ghost xs" type="button" onClick={handleUseGeolocation}>
                Usar minha localização
              </button>
            </div>
          </label>
          <label className="full">
            Endereço
            <input
              required
              maxLength={150}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            />
          </label>
          <label>
            Cidade
            <input
              required
              maxLength={100}
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
          </label>
          <label>
            UF / Estado
            <input
              required
              maxLength={150}
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            />
          </label>
          <label>
            Latitude (opcional)
            <input
              type="number"
              min="-90"
              max="90"
              step="any"
              placeholder="-23.55052"
              value={form.latitude}
              onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
            />
          </label>
          <label>
            Longitude (opcional)
            <input
              type="number"
              min="-180"
              max="180"
              step="any"
              placeholder="-46.63331"
              value={form.longitude}
              onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
            />
          </label>

          <h4>3. Fotos (obrigatório: 1 a {MAX_PLACE_PHOTOS} — JPG, PNG ou WEBP até 5 MB)</h4>
          <label className="full">
            Fotos do local ({files.length}/{MAX_PLACE_PHOTOS})
            <input
              type="file"
              accept={PHOTO_ACCEPT}
              multiple
              disabled={busy || files.length >= MAX_PLACE_PHOTOS}
              onChange={(e) => {
                // Copia a seleção antes de limpar o input (o FileList é esvaziado ao zerar o value)
                const picked = Array.from(e.target.files || []);
                setFiles((current) => mergePhotoSelection(current, picked));
                e.target.value = "";
              }}
            />
          </label>
          <div className="full">
            <ImageFilePreviews
              files={files}
              coverIndex={coverIndex}
              onSetCover={setCoverIndex}
              onRemove={(index) => {
                setFiles((current) => current.filter((_, i) => i !== index));
                setCoverIndex((current) => (index < current ? current - 1 : index === current ? 0 : current));
              }}
              disabled={busy}
            />
          </div>

          <h4>4. Canais oficiais (opcional)</h4>
          <label>
            Site oficial
            <input
              type="url"
              placeholder="https://"
              value={form.officialWebsite}
              onChange={(e) => setForm((p) => ({ ...p, officialWebsite: e.target.value }))}
            />
          </label>
          <label>
            Link de ingressos
            <input
              type="url"
              placeholder="https://"
              value={form.ticketLink}
              onChange={(e) => setForm((p) => ({ ...p, ticketLink: e.target.value }))}
            />
          </label>
          <label className="full">
            Contato
            <input
              maxLength={150}
              value={form.contact}
              onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
            />
          </label>
        </div>

        <div className="row">
          <button className="btn ghost" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Enviando..." : createdPlaceId ? "Reenviar fotos" : "Enviar cadastro"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}

function ManageDialog({ place, isAdmin, categories = [], onClose, onUpdate, onDeleteImage, onSetCover, onDeletePlace }) {
  const existingImages = place.uploadedImages || [];
  // Se já existe uma alteração aguardando aprovação, o formulário começa com ela (o dono continua de onde parou)
  const source = place.pendingEdit && !isAdmin ? { ...place, ...place.pendingEdit } : place;
  const [form, setForm] = useState({
    name: source.name || "",
    description: source.description || "",
    catId: source.catId ? String(source.catId) : categories[0]?.id ? String(categories[0].id) : "",
    address: source.address || "",
    city: source.city || "",
    state: source.state || "",
    country: source.country || "Brasil",
    latitude: source.latitude ?? "",
    longitude: source.longitude ?? "",
    businessHours: source.businessHours || "",
    price: source.price || "GRATUITO",
    estimatedCost: source.estimatedCost ?? "",
    officialWebsite: source.officialWebsite || "",
    ticketLink: source.ticketLink || "",
    contact: source.contact || "",
  });
  const [newFiles, setNewFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    // Considera as fotos já enviadas: o total precisa ficar entre 1 e 5
    const photoError = validatePlacePhotos(newFiles, existingImages.length);
    if (photoError) {
      setError(photoError);
      return;
    }
    setBusy(true);
    try {
      await onUpdate(
        {
          ...form,
          catId: Number(form.catId),
          estimatedCost: form.estimatedCost !== "" ? Number(form.estimatedCost) : null,
          latitude: form.latitude !== "" ? Number(form.latitude) : null,
          longitude: form.longitude !== "" ? Number(form.longitude) : null,
        },
        newFiles
      );
    } catch (err) {
      setError(err.message || "Erro ao atualizar local.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogShell title="Editar local e galeria" icon="settings" onClose={onClose} wide>
      {place.status === "APROVADO" && !isAdmin && (
        <p className="hint" style={{ color: "var(--rc-info)", fontWeight: 700 }}>
          {place.hasPendingEdit
            ? "Este local tem uma alteração aguardando aprovação. Ao salvar, ela é substituída por esta nova versão."
            : "Este local já está publicado: as alterações e as fotos novas passam por análise antes de aparecer na página pública."}
        </p>
      )}
      {place.pendingEditRejectionReason && (
        <p className="hint" style={{ color: "var(--rc-danger)", fontWeight: 700 }}>
          Alteração recusada: {place.pendingEditRejectionReason}
        </p>
      )}
      {error && (
        <p role="alert" style={{ color: "var(--rc-danger)", fontWeight: 700 }}>
          {error}
        </p>
      )}
      <form className="lform" onSubmit={handleSubmit}>
        <div className="pgrid">
          <label className="full">
            Nome
            <input
              required
              maxLength={150}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </label>
          <label className="full">
            Descrição
            <textarea
              required
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </label>
          <label>
            Categoria
            <select
              required
              value={form.catId}
              onChange={(e) => setForm((p) => ({ ...p, catId: e.target.value }))}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Faixa de preço
            <select
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
            >
              <option value="GRATUITO">Gratuito</option>
              <option value="BARATO">Barato</option>
              <option value="MODERADO">Moderado</option>
              <option value="CARO">Caro</option>
            </select>
          </label>
          <label className="full">
            Horário de funcionamento
            <input
              required
              maxLength={150}
              value={form.businessHours}
              onChange={(e) => setForm((p) => ({ ...p, businessHours: e.target.value }))}
            />
          </label>
          <label className="full">
            Adicionar novas fotos ({existingImages.length + newFiles.length}/{MAX_PLACE_PHOTOS} — JPG, PNG ou WEBP até 5 MB)
            <input
              type="file"
              accept={PHOTO_ACCEPT}
              multiple
              disabled={busy || existingImages.length + newFiles.length >= MAX_PLACE_PHOTOS}
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                setNewFiles((current) => mergePhotoSelection(current, picked));
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <ImageFilePreviews
          files={newFiles}
          onRemove={(index) => setNewFiles((current) => current.filter((_, i) => i !== index))}
          disabled={busy}
        />

        {existingImages.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <h4>Fotos enviadas</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
              {existingImages.map((img) => (
                <div key={img.id} style={{ display: "flex", flexDirection: "column", gap: 4, width: 110 }}>
                  <img
                    src={img.url}
                    alt={img.name}
                    style={{
                      width: 110,
                      height: 75,
                      objectFit: "cover",
                      borderRadius: 8,
                      outline: img.cover ? "3px solid #f5b800" : "none",
                    }}
                  />
                  {img.pending && (
                    <small style={{ fontWeight: 700, textAlign: "center", color: "var(--rc-warning)" }}>
                      Aguardando aprovação
                    </small>
                  )}
                  {img.cover ? (
                    <small style={{ fontWeight: 700, textAlign: "center" }}>★ Capa</small>
                  ) : img.pending ? null : (
                    <button type="button" className="btn ghost xs" disabled={busy} onClick={() => onSetCover(img.id)}>
                      Definir capa
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn ghost xs"
                    // A última foto não pode ser removida: envie outra antes
                    disabled={busy || existingImages.length <= 1}
                    title={existingImages.length <= 1 ? "O local precisa manter pelo menos 1 foto." : undefined}
                    onClick={() => onDeleteImage(img.id)}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
            {existingImages.length <= 1 && (
              <p style={{ fontSize: 13, marginTop: 6 }}>O local precisa manter pelo menos 1 foto. Envie outra antes de remover esta.</p>
            )}
          </div>
        )}

        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn ghost" type="button" onClick={onClose}>
            Cancelar
          </button>
          {onDeletePlace && (
            <button
              className="btn line"
              type="button"
              disabled={busy}
              style={{ color: "var(--rc-danger)", borderColor: "var(--rc-danger)" }}
              onClick={() => {
                if (window.confirm(`Excluir "${place.name}"? Favoritos, avaliações e paradas de roteiro deste local também serão removidos.`)) {
                  onDeletePlace();
                }
              }}
            >
              Excluir local
            </button>
          )}
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Salvando..." : "Salvar alterações"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}

export function Lightbox({ place, index, onIndex, onClose }) {
  const dialogRef = useRef(null);
  const photos = place.gallery || [];
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    }
    dlg.focus();
    return () => {
      if (dlg.open && typeof dlg.close === "function") dlg.close();
    };
  }, [photos.length]);
  if (!photos.length) return null;
  const safeIndex = ((index % photos.length) + photos.length) % photos.length;
  const previous = () => onIndex((safeIndex - 1 + photos.length) % photos.length);
  const next = () => onIndex((safeIndex + 1) % photos.length);

  return (
    <dialog
      id="lb"
      ref={dialogRef}
      tabIndex={-1}
      aria-label="Galeria de fotos do local"
      className="ldlg"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          previous();
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          next();
        }
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <img
        className="lightbox-image"
        src={photos[safeIndex].url}
        alt={photos[safeIndex].name || `${place.name}, foto ${safeIndex + 1}`}
      />
      <div className="bar2">
        <button type="button" onClick={previous} aria-label="Foto anterior">
          <LegacyIcon name="chev-l" />
        </button>
        <span>
          {safeIndex + 1} / {photos.length}
        </span>
        <button type="button" onClick={next} aria-label="Próxima foto">
          <LegacyIcon name="chev-r" />
        </button>
        <button type="button" onClick={onClose} aria-label="Fechar">
          <LegacyIcon name="x" />
        </button>
      </div>
    </dialog>
  );
}

function ReportDialog({ place, onClose, onSubmit }) {
  const [reason, setReason] = useState(REPORT_REASONS[0][0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (reason === "OUTRO" && !details.trim()) {
      setError("Descreva o problema quando o motivo for \"Outro\".");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSubmit(reason, details);
    } catch (err) {
      setError(err.message || "Não foi possível enviar a denúncia.");
      setBusy(false);
    }
  };

  return (
    <DialogShell title={`Reportar: ${place.name}`} icon="flag" onClose={onClose}>
      <p className="hint">A denúncia vai para a fila de moderação do administrador.</p>
      <form className="lform" onSubmit={handleSubmit}>
        <div className="pgrid">
          <label className="full">
            Motivo
            <select data-autofocus value={reason} onChange={(e) => setReason(e.target.value)}>
              {REPORT_REASONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="full">
            Detalhes (opcional, até 500 caracteres)
            <textarea
              maxLength={500}
              rows={4}
              placeholder="Explique o que encontrou"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
        </div>
        {error && <p role="alert" style={{ color: "var(--rc-danger)", fontWeight: 700 }}>{error}</p>}
        <div className="row">
          <button className="btn ghost" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Enviando..." : "Enviar denúncia"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}

export default function LocalDialogs({
  modal,
  place,
  categories,
  onClose,
  onCreatePlace,
  onUpdatePlace,
  onDeleteImage,
  onDeletePlace,
  onSetCover,
  onReport,
  isAdmin = false,
}) {
  if (!modal) return null;
  if (modal === "report" && place) {
    return <ReportDialog place={place} onClose={onClose} onSubmit={onReport} />;
  }
  if (modal === "place") {
    return <PlaceDialog categories={categories} onClose={onClose} onCreate={onCreatePlace} />;
  }
  if (modal === "manage" && place) {
    return (
      <ManageDialog
        place={place}
        isAdmin={isAdmin}
        categories={categories}
        onClose={onClose}
        onUpdate={onUpdatePlace}
        onDeleteImage={onDeleteImage}
        onSetCover={onSetCover}
        onDeletePlace={onDeletePlace}
      />
    );
  }
  return null;
}
