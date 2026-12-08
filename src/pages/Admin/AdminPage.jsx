import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { AdminDonutChart, AdminRatingBars, AdminTimelineBars } from "../../features/Admin/AdminCharts";
import { AdminConfirmModal, AdminRejectModal } from "../../features/Admin/AdminModals";
import {
  buildPlacesCsv,
  buildUsersCsv,
  computeActivityTimeline,
  computeAdminStats,
} from "../../features/Admin/adminMetrics";
import {
  catalogRunCounts,
  catalogRunStatusLabel,
  catalogTriggerLabel,
  diffPendingEdit,
} from "../../features/Admin/adminModeration";
import { resolveAssetUrl } from "../../services/apiClient";
import { catalogService } from "../../services/catalogService";
import { categoriesService } from "../../services/categoriesService";
import { feedbacksService } from "../../services/feedbacksService";
import { REPORT_STATUS_LABEL, reportReasonLabel, reportsService } from "../../services/reportsService";
import { placesService } from "../../services/placesService";
import { usersService } from "../../services/usersService";
import { formatDateTimeBR, formatScoreBR, friendlyLabel } from "../../utils/labels";
import "./AdminPage.css";

function downloadCsv(filename, csvText) {
  const blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const TABS = [
  { id: "geral", label: "Visão geral", icon: "chart" },
  { id: "locais", label: "Locais", icon: "pin" },
  { id: "alteracoes", label: "Alterações pendentes", icon: "pen" },
  { id: "usuarios", label: "Usuários e Nativos", icon: "users" },
  { id: "categorias", label: "Categorias", icon: "layers" },
  { id: "feedbacks", label: "Avaliações", icon: "star" },
  { id: "denuncias", label: "Denúncias", icon: "flag" },
  { id: "relatorios", label: "Relatórios", icon: "file" },
];

const EDIT_REJECT_REASONS = [
  "As informações novas não conferem com fontes oficiais.",
  "A alteração remove dados importantes do local.",
  "As fotos novas não mostram o local ou têm baixa qualidade.",
];

// Uma execução da importação automática (null = ainda não rodou)
function CatalogRunInfo({ title, run }) {
  return (
    <div>
      <h4 style={{ margin: "0.8rem 0 0.3rem" }}>{title}</h4>
      {!run ? (
        <p className="adm-muted" style={{ margin: 0 }}>Ainda não houve execução.</p>
      ) : (
        <>
          <dl className="adm-sync">
            <div>
              <dt>Quando:</dt>
              <dd>{formatDateTimeBR(run.startedAt) || "—"}</dd>
            </div>
            <div>
              <dt>Situação:</dt>
              <dd>
                {catalogRunStatusLabel(run.status)}
                {run.dryRun ? " (simulação, nada foi gravado)" : ""}
              </dd>
            </div>
            <div>
              <dt>Tipo:</dt>
              <dd>{catalogTriggerLabel(run.triggerSource)}</dd>
            </div>
          </dl>
          <ul className="adm-sync__counts" aria-label="Resumo da execução">
            {catalogRunCounts(run).map((item) => (
              <li key={item.label}>
                {item.label}: {item.value}
              </li>
            ))}
          </ul>
          {run.lastError && (
            <p className="adm-err" style={{ marginTop: 6 }}>
              Último erro: {run.lastError}
            </p>
          )}
        </>
      )}
    </div>
  );
}

const REPORT_WINDOWS = [
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
  { days: null, label: "Tudo" },
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { openModal } = useModal();
  const navigate = useNavigate();

  const [tab, setTab] = useState("geral");
  const [reportDays, setReportDays] = useState(null);
  const [statusFilter, setStatusFilter] = useState("EM_AVALIACAO");
  const [placeQuery, setPlaceQuery] = useState("");
  const [visiblePlacesCount, setVisiblePlacesCount] = useState(30);
  const [userQuery, setUserQuery] = useState("");
  const [onlyNativeRequests, setOnlyNativeRequests] = useState(false);
  const [feedbackQuery, setFeedbackQuery] = useState("");

  const [allPlaces, setAllPlaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportStatusFilter, setReportStatusFilter] = useState("ABERTA");
  const [reportNotes, setReportNotes] = useState({});
  const [reportsError, setReportsError] = useState("");

  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");

  const [rejectTarget, setRejectTarget] = useState(null);
  const [pendingEdits, setPendingEdits] = useState([]);
  const [pendingEditsError, setPendingEditsError] = useState("");
  const [editRejectTarget, setEditRejectTarget] = useState(null);
  // null = cartão escondido (sem permissão, endpoint inexistente ou ainda carregando)
  const [catalogStatus, setCatalogStatus] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [busyAction, setBusyAction] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const isAdmin = user?.role === "ADMIN";

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError("");
    try {
      const [placesData, catsData, usersData, feedsData] = await Promise.all([
        placesService.getAdminPlaces(),
        categoriesService.getAll(),
        usersService.getAll(),
        feedbacksService.getAll().catch(() => []),
      ]);
      setAllPlaces(Array.isArray(placesData) ? placesData : []);
      setCategories(Array.isArray(catsData) ? catsData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setFeedbacks(Array.isArray(feedsData) ? feedsData : []);
    } catch (err) {
      setError(err.message || "Erro ao carregar dados administrativos.");
    } finally {
      setLoading(false);
    }
    // Alterações pendentes e catálogo automático: falhas aqui não bloqueiam o resto do painel
    try {
      const edits = await placesService.getPendingEdits();
      setPendingEdits(Array.isArray(edits) ? edits : []);
      setPendingEditsError("");
    } catch (err) {
      setPendingEdits([]);
      setPendingEditsError(err.message || "Não foi possível carregar as alterações pendentes.");
    }
    try {
      setCatalogStatus(await catalogService.getSyncStatus());
    } catch {
      // 403/404 (ou backend sem o recurso): o cartão do catálogo fica escondido
      setCatalogStatus(null);
    }
  }, [isAdmin]);

  // Fila de denúncias (GET /reports?status=), carregada ao abrir a aba ou trocar o filtro
  const loadReports = useCallback(async () => {
    if (!isAdmin) return;
    setReportsError("");
    try {
      const data = await reportsService.getAll(reportStatusFilter || undefined);
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      setReportsError(err.message || "Não foi possível carregar as denúncias.");
    }
  }, [isAdmin, reportStatusFilter]);

  useEffect(() => {
    if (tab !== "denuncias") return undefined;
    const timer = window.setTimeout(() => {
      loadReports();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadReports, tab]);

  const handleModerateReport = async (reportId, nextStatus) => {
    setBusyAction(true);
    setReportsError("");
    try {
      await reportsService.moderate(reportId, {
        status: nextStatus,
        adminNote: (reportNotes[reportId] || "").trim() || null,
      });
      setFeedback(`Denúncia #${reportId} marcada como ${REPORT_STATUS_LABEL[nextStatus].toLowerCase()}.`);
      await loadReports();
    } catch (err) {
      setReportsError(err.message || "Não foi possível atualizar a denúncia.");
    } finally {
      setBusyAction(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAllAdminData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAllAdminData]);

  const stats = useMemo(
    () => computeAdminStats({ places: allPlaces, users, categories, feedbacks }),
    [allPlaces, categories, feedbacks, users]
  );

  const activityTimeline = useMemo(
    () =>
      computeActivityTimeline({
        places: allPlaces,
        feedbacks,
        daysWindow: reportDays,
      }),
    [allPlaces, feedbacks, reportDays]
  );

  const filteredPlaces = useMemo(() => {
    const q = placeQuery.trim().toLowerCase();
    return allPlaces.filter((pl) => {
      if (statusFilter && pl.status !== statusFilter) return false;
      if (!q) return true;
      return `${pl.name} ${pl.city} ${pl.state} ${pl.creatorName} ${pl.categoryName}`
        .toLowerCase()
        .includes(q);
    });
  }, [allPlaces, placeQuery, statusFilter]);

  const pendingQueue = useMemo(
    () => allPlaces.filter((pl) => pl.status === "EM_AVALIACAO").slice(0, 6),
    [allPlaces]
  );

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (onlyNativeRequests && !(u.nativeRequested && u.role === "USUARIO")) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.cep || ""} ${u.role}`.toLowerCase().includes(q);
    });
  }, [onlyNativeRequests, userQuery, users]);

  const filteredFeedbacks = useMemo(() => {
    const q = feedbackQuery.trim().toLowerCase();
    return feedbacks.filter((fb) => {
      if (!q) return true;
      return `${fb.placeName || ""} ${fb.userName || ""} ${fb.commentary || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [feedbackQuery, feedbacks]);

  if (authLoading) {
    return (
      <div className="admin-page">
        <div className="admin-shell">
          <aside className="admin-sidebar" aria-hidden="true">
            <div className="admin-brand">
              <strong>
                Rota <em>Cultural</em>
              </strong>
              <span>Área do administrador</span>
            </div>
          </aside>
          <main className="admin-main">
            <div className="adm-card adm-gate" role="status">
              <h1>Verificando permissões...</h1>
              <p className="adm-muted">Validando sessão administrativa no servidor.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-page">
        <main className="adm-gate-wrap">
          <div className="adm-card adm-gate">
            <h1>Acesso restrito a administradores</h1>
            <p className="adm-muted" style={{ marginBottom: 16 }}>
              Entre com uma conta ADMIN para moderar locais, categorias, avaliações e usuários.
            </p>
            <button type="button" className="adm-btn adm-btn--secondary" onClick={() => openModal("entrar")}>
              Entrar na conta
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-page">
        <main className="adm-gate-wrap">
          <div className="adm-card adm-gate">
            <h1>Permissão insuficiente</h1>
            <p className="adm-muted" style={{ marginBottom: 16 }}>
              Seu perfil atual ({user.role}) não possui acesso administrativo.
            </p>
            <button type="button" className="adm-btn adm-btn--secondary" onClick={() => navigate("/")}>
              Voltar para a Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  const handleStatusChange = async (placeId, nextStatus, reason = null) => {
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      await placesService.updateStatus(placeId, nextStatus, reason);
      setRejectTarget(null);
      setFeedback(`Status do local #${placeId} atualizado para ${nextStatus}.`);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message || "Erro ao atualizar status do local.");
    } finally {
      setBusyAction(false);
    }
  };

  // Aprova ou recusa a alteração proposta pelo dono de um local aprovado
  const handleReviewPendingEdit = async (placeId, approve, reason = null) => {
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      await placesService.reviewPendingEdit(placeId, approve, reason);
      setEditRejectTarget(null);
      setFeedback(
        approve
          ? `Alteração do local #${placeId} aprovada e publicada.`
          : `Alteração do local #${placeId} recusada. O dono verá o motivo.`
      );
      await loadAllAdminData();
    } catch (err) {
      setEditRejectTarget(null);
      // 403 (alteração do próprio admin) e 409 (nada pendente) trazem a explicação do backend
      setError(err.message || "Não foi possível revisar a alteração.");
      if (err.status === 409) await loadAllAdminData();
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      setFeedback("");
      setError("Informe o nome da categoria (não use apenas espaços).");
      return;
    }
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      await categoriesService.create({ name: newCategoryName.trim() });
      setNewCategoryName("");
      setFeedback("Categoria criada com sucesso.");
      await loadAllAdminData();
    } catch (err) {
      setError(err.message || "Erro ao criar categoria.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveCategory = async (catId) => {
    if (!editingCatName.trim()) return;
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      await categoriesService.update(catId, { name: editingCatName.trim() });
      setEditingCatId(null);
      setEditingCatName("");
      setFeedback(`Categoria #${catId} atualizada.`);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message || "Erro ao renomear categoria.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleRoleUpdate = async (userId, nextRole) => {
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      await usersService.updateRole(userId, nextRole);
      setFeedback(`Perfil do usuário #${userId} atualizado para ${nextRole}.`);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message || "Erro ao alterar perfil do usuário.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setBusyAction(true);
    setError("");
    setFeedback("");
    try {
      if (confirmTarget.type === "place") {
        await placesService.remove(confirmTarget.id);
        setFeedback(`Local #${confirmTarget.id} removido.`);
      } else if (confirmTarget.type === "category") {
        await categoriesService.remove(confirmTarget.id);
        setFeedback(`Categoria #${confirmTarget.id} removida.`);
      } else if (confirmTarget.type === "user") {
        await usersService.remove(confirmTarget.id);
        setFeedback(`Usuário #${confirmTarget.id} excluído.`);
      } else if (confirmTarget.type === "feedback") {
        await feedbacksService.remove(confirmTarget.id);
        setFeedback(`Avaliação #${confirmTarget.id} removida.`);
      }
      setConfirmTarget(null);
      await loadAllAdminData();
    } catch (err) {
      // Fecha a confirmação para a mensagem do backend (ex.: 409 do último admin) ficar visível
      setConfirmTarget(null);
      setError(err.message || "Não foi possível concluir a exclusão.");
    } finally {
      setBusyAction(false);
    }
  };

  const badgeCountForTab = (tabId) => {
    if (tabId === "locais") return stats.pendingPlaces;
    if (tabId === "alteracoes") return pendingEdits.length;
    if (tabId === "usuarios") return stats.nativeRequests;
    if (tabId === "categorias") return stats.totalCategories;
    if (tabId === "feedbacks") return stats.totalFeedbacks;
    return null;
  };

  const activeTabLabel = TABS.find((t) => t.id === tab)?.label || "Painel";

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Menu administrativo">
          <div className="admin-brand">
            <strong>
              Rota <em>Cultural</em>
            </strong>
            <span>Área do administrador</span>
          </div>

          <nav id="admin-sidebar-nav" className="admin-nav">
            {TABS.map((item) => {
              const count = badgeCountForTab(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="admin-nav__btn"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => setTab(item.id)}
                >
                  <LegacyIcon name={item.icon} />
                  <span>{item.label}</span>
                  {count !== null && <span className="admin-nav__count">{count}</span>}
                </button>
              );
            })}
          </nav>

          <div className="admin-sidebar__footer">
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              onClick={() => navigate("/explorar")}
            >
              Ver catálogo público
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-topbar">
            <div>
              <span className="admin-topbar__badge">
                <LegacyIcon name="shield" />
                Moderação &amp; Governança
              </span>
              <h1>{activeTabLabel}</h1>
            </div>
            <div className="admin-topbar__actions">
              <span className="admin-user-chip">
                <i>{String(user.name || "A").charAt(0).toUpperCase()}</i>
                {user.name}
              </span>
              <button
                type="button"
                className="adm-btn adm-btn--secondary"
                onClick={loadAllAdminData}
                disabled={loading}
              >
                {loading ? "Atualizando..." : "Atualizar dados"}
              </button>
            </div>
          </div>

          {error && (
            <div className="adm-alert adm-alert--error" role="alert">
              {error}
            </div>
          )}
          {feedback && (
            <>
              <div className="adm-alert adm-alert--success">{feedback}</div>
              <div className="adm-toast" role="status" aria-live="polite">
                {feedback}
              </div>
            </>
          )}

          {tab === "geral" && (
            <>
              <div className="adm-kpis">
                <div className="adm-kpi" style={{ "--kpi-c": "#1F5FD9" }}>
                  <span className="adm-kpi__ic">
                    <LegacyIcon name="pin" />
                  </span>
                  <strong>{stats.totalPlaces}</strong>
                  <small>Total de locais</small>
                </div>
                <div className="adm-kpi" style={{ "--kpi-c": "#FFC107" }}>
                  <span className="adm-kpi__ic" style={{ color: "#101B3B" }}>
                    <LegacyIcon name="clock" />
                  </span>
                  <strong>{stats.pendingPlaces}</strong>
                  <small>Em avaliação</small>
                </div>
                <div className="adm-kpi" style={{ "--kpi-c": "#2FAE5E" }}>
                  <span className="adm-kpi__ic">
                    <LegacyIcon name="check" />
                  </span>
                  <strong>{stats.approvedPlaces}</strong>
                  <small>Aprovados</small>
                </div>
                <div className="adm-kpi" style={{ "--kpi-c": "#E8222B" }}>
                  <span className="adm-kpi__ic">
                    <LegacyIcon name="x" />
                  </span>
                  <strong>{stats.rejectedPlaces}</strong>
                  <small>Rejeitados</small>
                </div>
                <div className="adm-kpi" style={{ "--kpi-c": "#FF7A1A" }}>
                  <span className="adm-kpi__ic">
                    <LegacyIcon name="users" />
                  </span>
                  <strong>{stats.nativeRequests}</strong>
                  <small>Pedidos de Nativo</small>
                </div>
                <div className="adm-kpi" style={{ "--kpi-c": "#101B3B" }}>
                  <span className="adm-kpi__ic">
                    <LegacyIcon name="star" />
                  </span>
                  <strong>{stats.totalFeedbacks}</strong>
                  <small>Avaliações reais</small>
                </div>
              </div>

              <div className="adm-three">
                <AdminDonutChart title="Locais por status" segments={stats.statusBreakdown} />
                <AdminDonutChart title="Usuários por perfil" segments={stats.roleBreakdown} />
                <AdminDonutChart title="Locais por categoria" segments={stats.categoryBreakdown} />
              </div>

              {catalogStatus && (
                <section className="adm-card" style={{ marginBottom: "1.4rem" }} aria-labelledby="adm-catalog-title">
                  <h3 className="adm-card__title" id="adm-catalog-title">
                    Catálogo automático
                  </h3>
                  <p className="adm-muted" style={{ marginTop: 0 }}>
                    Restaurantes e hospedagens importados do OpenStreetMap. Somente leitura.
                  </p>
                  <dl className="adm-sync">
                    <div>
                      <dt>Agenda:</dt>
                      <dd>{catalogStatus.schedule || "Não informada"}</dd>
                    </div>
                    <div>
                      <dt>Próxima execução:</dt>
                      <dd>{formatDateTimeBR(catalogStatus.nextScheduledRunAt) || "Não agendada"}</dd>
                    </div>
                  </dl>
                  <div className="adm-two" style={{ marginBottom: 0 }}>
                    <CatalogRunInfo title="Última execução" run={catalogStatus.lastRun} />
                    <CatalogRunInfo title="Última execução agendada" run={catalogStatus.lastScheduledRun} />
                  </div>
                </section>
              )}

              <section className="adm-card">
                <h3 className="adm-card__title">Fila rápida de aprovação ({stats.pendingPlaces})</h3>
                {pendingQueue.length === 0 ? (
                  <p className="adm-muted">Nenhum local aguardando avaliação neste momento.</p>
                ) : (
                  <div className="adm-list">
                    {pendingQueue.map((pl) => (
                      <div className="adm-item" key={pl.id}>
                        <div className="adm-item__info">
                          <h3>
                            #{pl.id} — {pl.name}
                          </h3>
                          <p>
                            {pl.city} - {pl.state} • {pl.categoryName || "Cultural"} • Por {pl.creatorName}
                          </p>
                        </div>
                        <div className="adm-item__actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn--ghost"
                            onClick={() => navigate(`/local/${pl.id}`)}
                          >
                            Visualizar
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn--approve"
                            disabled={busyAction}
                            onClick={() => handleStatusChange(pl.id, "APROVADO")}
                          >
                            Aprovar
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn--red"
                            disabled={busyAction}
                            onClick={() => setRejectTarget(pl)}
                          >
                            Rejeitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {tab === "locais" && (
            <section className="adm-card">
              <div className="adm-toolbar">
                {[
                  { label: "Em avaliação", value: "EM_AVALIACAO" },
                  { label: "Aprovados", value: "APROVADO" },
                  { label: "Rejeitados", value: "REJEITADO" },
                  { label: "Todos", value: "" },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className="adm-chip"
                    aria-pressed={statusFilter === opt.value}
                    onClick={() => {
                      setStatusFilter(opt.value);
                      setVisiblePlacesCount(30);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
                <input
                  type="search"
                  className="adm-input adm-input--search adm-input--search-right"
                  aria-label="Buscar local, cidade ou autor"
                  placeholder="Buscar local, cidade ou autor..."
                  value={placeQuery}
                  onChange={(e) => {
                    setPlaceQuery(e.target.value);
                    setVisiblePlacesCount(30);
                  }}
                />
              </div>

              {filteredPlaces.length === 0 ? (
                <p className="adm-muted">Nenhum local encontrado para os filtros atuais.</p>
              ) : (
                <>
                  <div className="adm-list">
                    {filteredPlaces.slice(0, visiblePlacesCount).map((pl) => {
                    const photos =
                      Array.isArray(pl.images) && pl.images.length > 0
                        ? pl.images.map((img) => ({ id: img.id, url: resolveAssetUrl(img.url) }))
                        : pl.coverImage
                        ? [{ id: "cover", url: resolveAssetUrl(pl.coverImage) }]
                        : [];
                    return (
                      <div className="adm-item" key={pl.id}>
                        <div className="adm-item__info">
                          <h3>
                            #{pl.id} — {pl.name}{" "}
                            <span className={`rc-status-pill rc-status-pill--${pl.status}`}>{pl.status}</span>
                          </h3>
                          <p>
                            {pl.city} - {pl.state} • Categoria: {pl.categoryName || "Sem categoria"} • Por{" "}
                            {pl.creatorName}
                          </p>
                          <p>{pl.description}</p>
                          {photos.length > 0 && (
                            <div className="adm-thumbs">
                              {photos.slice(0, 4).map((photo) => (
                                <img
                                  key={photo.id}
                                  src={photo.url}
                                  alt={pl.name}
                                  loading="lazy"
                                  onError={(e) => {
                                    // Foto indisponível: some da grade em vez de mostrar ícone quebrado
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ))}
                            </div>
                          )}
                          {pl.rejectionReason && (
                            <p style={{ color: "var(--rc-danger)", fontWeight: 800 }}>
                              Motivo atual: {pl.rejectionReason}
                            </p>
                          )}
                        </div>

                        <div className="adm-item__actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn--ghost"
                            onClick={() => navigate(`/local/${pl.id}`)}
                          >
                            Visualizar
                          </button>
                          {pl.status !== "APROVADO" && (
                            <button
                              type="button"
                              className="adm-btn adm-btn--approve"
                              disabled={busyAction}
                              onClick={() => handleStatusChange(pl.id, "APROVADO")}
                            >
                              Aprovar
                            </button>
                          )}
                          {pl.status !== "REJEITADO" && (
                            <button
                              type="button"
                              className="adm-btn"
                              disabled={busyAction}
                              onClick={() => setRejectTarget(pl)}
                            >
                              Rejeitar
                            </button>
                          )}
                          <button
                            type="button"
                            className="adm-btn adm-btn--red"
                            disabled={busyAction}
                            onClick={() =>
                              setConfirmTarget({
                                type: "place",
                                id: pl.id,
                                title: `Excluir local #${pl.id}`,
                                message: `Deseja excluir permanentemente "${pl.name}" e todas as suas imagens e avaliações?`,
                                confirmLabel: "Excluir local",
                              })
                            }
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                  {filteredPlaces.length > visiblePlacesCount && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
                      <span className="adm-muted">
                        Exibindo {Math.min(visiblePlacesCount, filteredPlaces.length)} de {filteredPlaces.length} locais
                      </span>
                      <button
                        type="button"
                        className="adm-btn adm-btn--secondary"
                        onClick={() => setVisiblePlacesCount((count) => count + 30)}
                      >
                        Mostrar mais locais
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {tab === "alteracoes" && (
            <section className="adm-card">
              <h3 className="adm-card__title">Alterações aguardando aprovação ({pendingEdits.length})</h3>
              <p className="adm-muted" style={{ marginTop: 0 }}>
                Mudanças enviadas pelos donos de locais já publicados. A página pública só muda depois da aprovação.
              </p>
              {pendingEditsError && <div className="adm-alert adm-alert--error">{pendingEditsError}</div>}
              {loading && pendingEdits.length === 0 && <p className="adm-muted">Carregando alterações...</p>}
              {!loading && !pendingEditsError && pendingEdits.length === 0 && (
                <p className="adm-muted">Nenhuma alteração aguardando aprovação.</p>
              )}
              <div className="adm-list">
                {pendingEdits.map((pl) => {
                  const changes = diffPendingEdit(pl, pl.pendingEdit, categories);
                  const pendingPhotos = Array.isArray(pl.images) ? pl.images.filter((img) => img.pending) : [];
                  const isOwnChange = Number(pl.userId) === Number(user.id);
                  return (
                    <article className="adm-item" key={pl.id} style={{ display: "block" }}>
                      <div className="adm-item__info">
                        <h3>
                          #{pl.id} — {pl.name}
                        </h3>
                        <p>
                          {pl.city} - {pl.state} • Enviada por {pl.creatorName || `usuário #${pl.userId}`}
                          {pl.pendingEditSubmittedAt ? ` em ${formatDateTimeBR(pl.pendingEditSubmittedAt)}` : ""}
                        </p>
                      </div>
                      {changes.length === 0 && pendingPhotos.length === 0 && (
                        <p className="adm-muted">Nenhum campo diferente da versão publicada.</p>
                      )}
                      {changes.length > 0 && (
                        <div className="adm-diff">
                          {changes.map((change) => (
                            <div className="adm-diff__row" key={change.field}>
                              <span className="adm-diff__label">{change.label}</span>
                              <span className="adm-diff__cell">
                                <small>Atual</small>
                                {change.current}
                              </span>
                              <span className="adm-diff__cell adm-diff__cell--new">
                                <small>Proposto</small>
                                {change.proposed}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {pendingPhotos.length > 0 && (
                        <>
                          <p style={{ margin: "0.4rem 0 0", fontWeight: 800 }}>
                            Fotos novas aguardando aprovação ({pendingPhotos.length})
                          </p>
                          <div className="adm-photos">
                            {pendingPhotos.map((img) => (
                              <img
                                key={img.id}
                                src={resolveAssetUrl(img.url)}
                                alt={`Foto nova de ${pl.name}`}
                                loading="lazy"
                              />
                            ))}
                          </div>
                        </>
                      )}
                      <div className="adm-item__actions">
                        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => navigate(`/local/${pl.id}`)}>
                          Ver página pública
                        </button>
                        {isOwnChange ? (
                          <span className="adm-muted">Outro administrador precisa revisar esta alteração, pois ela é sua.</span>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="adm-btn adm-btn--approve"
                              disabled={busyAction}
                              onClick={() => handleReviewPendingEdit(pl.id, true)}
                            >
                              Aprovar alteração
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn--red"
                              disabled={busyAction}
                              onClick={() => setEditRejectTarget(pl)}
                            >
                              Recusar alteração
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {tab === "usuarios" && (
            <section className="adm-card">
              <div className="adm-toolbar">
                <input
                  type="search"
                  className="adm-input adm-input--search"
                  aria-label="Buscar usuário por nome, e-mail ou CEP"
                  placeholder="Buscar por nome, e-mail ou CEP..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-chip"
                  aria-pressed={onlyNativeRequests}
                  onClick={() => setOnlyNativeRequests((v) => !v)}
                >
                  Somente solicitações de Nativo ({stats.nativeRequests})
                </button>
              </div>

              <div className="adm-list">
                {filteredUsers.map((u) => (
                  <div className="adm-item" key={u.id}>
                    <div className="adm-item__info adm-item__user-row">
                      <span className="adm-av" aria-hidden="true">
                        {String(u.name || "U").charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <h3>
                          #{u.id} — {u.name}
                          {Number(u.id) === Number(user.id) ? " (você)" : ""}{" "}
                          {u.nativeRequested && u.role === "USUARIO" && (
                            <span className="rc-status-pill rc-status-pill--EM_AVALIACAO">
                              Solicitou perfil Nativo
                            </span>
                          )}
                        </h3>
                        <p>
                          {u.email} • Perfil atual: <strong>{friendlyLabel(u.role)}</strong>
                          {u.cep ? ` • CEP ${u.cep}` : ""}
                          {u.city ? ` • ${u.city}${u.state ? `/${u.state}` : ""}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="adm-item__actions">
                      <select
                        className="adm-select"
                        aria-label={`Papel de ${u.name}`}
                        value={u.role}
                        disabled={Number(u.id) === Number(user.id) || busyAction}
                        title={Number(u.id) === Number(user.id) ? "Você não pode alterar o seu próprio perfil." : undefined}
                        onChange={(e) => {
                          const nextRole = e.target.value;
                          if (window.confirm(`Alterar o perfil de ${u.name} para ${friendlyLabel(nextRole)}?`)) {
                            handleRoleUpdate(u.id, nextRole);
                          }
                        }}
                      >
                        <option value="USUARIO">Usuário</option>
                        <option value="NATIVO">Nativo</option>
                        <option value="ADMIN">Administrador</option>
                      </select>
                      {u.nativeRequested && u.role === "USUARIO" && (
                        <button
                          type="button"
                          className="adm-btn adm-btn--approve"
                          disabled={busyAction}
                          onClick={() => handleRoleUpdate(u.id, "NATIVO")}
                        >
                          Aprovar Nativo
                        </button>
                      )}
                      {Number(u.id) !== Number(user.id) && (
                        <button
                          type="button"
                          className="adm-btn adm-btn--red"
                          disabled={busyAction}
                          onClick={() =>
                            setConfirmTarget({
                              type: "user",
                              id: u.id,
                              title: `Excluir usuário #${u.id}`,
                              message: `Remover a conta de "${u.name}" (${u.email})? Locais e viagens vinculados também serão removidos.`,
                              confirmLabel: "Excluir usuário",
                            })
                          }
                        >
                          Excluir
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "categorias" && (
            <section className="adm-card">
              <form className="adm-toolbar" onSubmit={handleCreateCategory}>
                <input
                  type="text"
                  className="adm-input"
                  aria-label="Nome da nova categoria cultural"
                  required
                  maxLength={75}
                  placeholder="Nova categoria cultural..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button type="submit" className="adm-btn adm-btn--approve" disabled={busyAction}>
                  + Adicionar categoria
                </button>
              </form>

              <div className="adm-list">
                {categories.map((cat) => (
                  <div className="adm-item" key={cat.id}>
                    <div className="adm-item__info">
                      {editingCatId === cat.id ? (
                        <div className="adm-item__actions">
                          <input
                            type="text"
                            className="adm-input"
                            aria-label="Novo nome da categoria"
                            maxLength={75}
                            value={editingCatName}
                            onChange={(e) => setEditingCatName(e.target.value)}
                          />
                          <button
                            type="button"
                            className="adm-btn adm-btn--approve"
                            disabled={busyAction}
                            onClick={() => handleSaveCategory(cat.id)}
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn--ghost"
                            onClick={() => setEditingCatId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <h3>
                          #{cat.id} — {cat.name}
                        </h3>
                      )}
                    </div>

                    {editingCatId !== cat.id && (
                      <div className="adm-item__actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditingCatName(cat.name);
                          }}
                        >
                          Renomear
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--red"
                          disabled={busyAction}
                          onClick={() =>
                            setConfirmTarget({
                              type: "category",
                              id: cat.id,
                              title: `Excluir categoria #${cat.id}`,
                              message: `Excluir "${cat.name}"? Locais ligados ficarão sem categoria.`,
                              confirmLabel: "Excluir categoria",
                            })
                          }
                        >
                          Excluir
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "feedbacks" && (
            <section className="adm-card">
              <div className="adm-toolbar">
                <input
                  type="search"
                  className="adm-input adm-input--search"
                  aria-label="Filtrar avaliações por local, autor ou texto"
                  placeholder="Filtrar avaliações por local, autor ou texto..."
                  value={feedbackQuery}
                  onChange={(e) => setFeedbackQuery(e.target.value)}
                />
              </div>

              {filteredFeedbacks.length === 0 ? (
                <p className="adm-muted">Nenhuma avaliação encontrada.</p>
              ) : (
                <div className="adm-list">
                  {filteredFeedbacks.map((fb) => (
                    <div className="adm-item" key={fb.id}>
                      <div className="adm-item__info">
                        <h3>
                          {fb.placeName || `Local #${fb.locId}`} · ★ {formatScoreBR(fb.assessment || 0)}
                        </h3>
                        <p>
                          Autor: <strong>{fb.userName || `Usuário #${fb.userId}`}</strong>
                        </p>
                        {fb.commentary && <p>{fb.commentary}</p>}
                      </div>
                      <div className="adm-item__actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost"
                          onClick={() => navigate(`/local/${fb.locId}`)}
                        >
                          Abrir local
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--red"
                          disabled={busyAction}
                          onClick={() =>
                            setConfirmTarget({
                              type: "feedback",
                              id: fb.id,
                              title: `Remover avaliação #${fb.id}`,
                              message: `Deseja excluir a avaliação de ${fb.userName || "usuário"}?`,
                              confirmLabel: "Remover avaliação",
                            })
                          }
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "denuncias" && (
            <section className="adm-card">
              <h3 className="adm-card__title">Fila de denúncias</h3>
              <div className="adm-toolbar">
                {[["ABERTA", "Abertas"], ["RESOLVIDA", "Resolvidas"], ["DESCARTADA", "Descartadas"], ["", "Todas"]].map(
                  ([value, label]) => (
                    <button
                      key={label}
                      type="button"
                      className="adm-chip"
                      aria-pressed={reportStatusFilter === value}
                      onClick={() => setReportStatusFilter(value)}
                    >
                      {label}
                    </button>
                  )
                )}
              </div>
              {reportsError && <div className="adm-alert adm-alert--error">{reportsError}</div>}
              {reports.length === 0 ? (
                <p className="adm-muted">Nenhuma denúncia nesta situação.</p>
              ) : (
                <div className="adm-list">
                  {reports.map((rep) => (
                    <div className="adm-item" key={rep.id} data-report-id={rep.id}>
                      <div className="adm-item__info">
                        <h3>
                          {rep.placeName || `Local #${rep.locId}`} · {reportReasonLabel(rep.reason)}
                        </h3>
                        <p>
                          Por <strong>{rep.userName || `Usuário #${rep.userId}`}</strong> ·{" "}
                          {REPORT_STATUS_LABEL[rep.status] || rep.status}
                          {rep.dateCreate ? ` · ${new Date(rep.dateCreate).toLocaleDateString("pt-BR")}` : ""}
                        </p>
                        {rep.details && <p>{rep.details}</p>}
                        {rep.adminNote && (
                          <p>
                            Nota do administrador: <em>{rep.adminNote}</em>
                          </p>
                        )}
                        {rep.status === "ABERTA" && (
                          <input
                            type="text"
                            className="adm-input"
                            maxLength={500}
                            aria-label={`Nota da moderação para a denúncia ${rep.id}`}
                            placeholder="Nota da moderação (opcional)"
                            value={reportNotes[rep.id] || ""}
                            onChange={(e) => setReportNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                          />
                        )}
                      </div>
                      <div className="adm-item__actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost"
                          onClick={() => navigate(`/local/${rep.locId}`)}
                        >
                          Abrir local
                        </button>
                        {rep.status === "ABERTA" && (
                          <>
                            <button
                              type="button"
                              className="adm-btn adm-btn--approve"
                              disabled={busyAction}
                              onClick={() => handleModerateReport(rep.id, "RESOLVIDA")}
                            >
                              Resolver
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn--secondary"
                              disabled={busyAction}
                              onClick={() => handleModerateReport(rep.id, "DESCARTADA")}
                            >
                              Descartar
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "relatorios" && (
            <>
              <div className="adm-toolbar">
                {REPORT_WINDOWS.map((win) => (
                  <button
                    key={win.label}
                    type="button"
                    className="adm-chip"
                    aria-pressed={reportDays === win.days}
                    onClick={() => setReportDays(win.days)}
                  >
                    {win.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => downloadCsv("rotacultural-locais.csv", buildPlacesCsv(allPlaces))}
                >
                  Exportar Locais (.csv)
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--secondary"
                  onClick={() => downloadCsv("rotacultural-usuarios.csv", buildUsersCsv(users))}
                >
                  Exportar Usuários (.csv)
                </button>
              </div>

              <div className="adm-two">
                <AdminTimelineBars timeline={activityTimeline} />
                <AdminRatingBars places={stats.topRatedPlaces} />
              </div>
              <div className="adm-two">
                <AdminDonutChart title="Distribuição por status" segments={stats.statusBreakdown} />
                <AdminDonutChart title="Usuários por perfil" segments={stats.roleBreakdown} />
              </div>
            </>
          )}
        </main>
      </div>

      <AdminRejectModal
        key={rejectTarget?.id || "none"}
        place={rejectTarget}
        busy={busyAction}
        onConfirm={(placeId, reason) => handleStatusChange(placeId, "REJEITADO", reason)}
        onClose={() => setRejectTarget(null)}
      />

      <AdminRejectModal
        key={`edit-${editRejectTarget?.id || "none"}`}
        place={editRejectTarget}
        busy={busyAction}
        title={editRejectTarget ? `Recusar alteração de "${editRejectTarget.name}"` : ""}
        minLength={5}
        quickReasons={EDIT_REJECT_REASONS}
        confirmLabel="Recusar alteração"
        onConfirm={(placeId, reason) => handleReviewPendingEdit(placeId, false, reason)}
        onClose={() => setEditRejectTarget(null)}
      />

      <AdminConfirmModal
        request={confirmTarget}
        busy={busyAction}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmTarget(null)}
      />
    </div>
  );
}
