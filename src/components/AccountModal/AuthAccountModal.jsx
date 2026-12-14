import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { useModalFocus } from "../../hooks/useModalFocus";
import { categoriesService } from "../../services/categoriesService";
import { favoritesService } from "../../services/favoritesService";
import { feedbacksService } from "../../services/feedbacksService";
import { reportsService } from "../../services/reportsService";
import { buildActivityTimeline, formatActivityDate } from "./accountActivity";
import { placesService } from "../../services/placesService";
import { tripsService } from "../../services/tripsService";
import { usersService } from "../../services/usersService";
import { formatDateTimeBR, friendlyLabel, reviewAuthorBadge } from "../../utils/labels";
import { PASSWORD_RULES, passwordErrors } from "../../utils/passwordRules";
import { fetchAddressByCep } from "../../utils/viacep";
import {
  MAX_PLACE_PHOTOS,
  PHOTO_ACCEPT,
  mergePhotoSelection,
  orderWithCover,
  validatePlacePhotos,
} from "../../utils/placePhotos";
import ImageFilePreviews from "../common/ImageFilePreviews";
import LegacyIcon from "../common/LegacyIcon";
import "./AuthAccountModal.css";

const INSTITUTIONAL_CONTENT = {
  contato: {
    title: "Fale conosco",
    subtitle: "Conte como podemos ajudar com sugestões, correções de locais ou parcerias culturais.",
    isContact: true,
  },
  faq: {
    title: "Perguntas frequentes",
    subtitle: "As dúvidas mais comuns sobre o Rota Cultural.",
    showContactSwitch: true,
    items: [
      {
        q: "O Rota Cultural é gratuito?",
        a: "Sim. Explorar destinos, filtrar locais e criar sua conta não custam nada. Locais com entrada paga aparecem com a indicação da faixa de preço.",
      },
      {
        q: "Como funciona o perfil Nativo?",
        a: "Qualquer pessoa pode solicitar o perfil Nativo no cadastro. Por segurança, a conta inicia como Usuário e um administrador aprova o acesso para submissão de locais.",
      },
      {
        q: "Por que um local cadastrado não aparece imediatamente na busca pública?",
        a: "Todo local enviado por um Nativo fica em avaliação até ser aprovado por um administrador.",
      },
      {
        q: "Como o sistema gera os roteiros?",
        a: "Os roteiros são montados automaticamente com base em locais reais já aprovados, respeitando destino, período (até 30 dias), orçamento e preferências.",
      },
    ],
  },
  ajuda: {
    title: "Central de ajuda",
    subtitle: "Encontre respostas rápidas ou fale com a gente.",
    showContactSwitch: true,
    items: [
      {
        q: "Explorar locais",
        a: "Use a página Explorar para filtrar atrações culturais aprovadas por cidade, estado, categoria e faixa de preço.",
        open: true,
      },
      {
        q: "Criar roteiro personalizado",
        a: "Entre com sua conta, acesse Roteiros, escolha destino, datas, orçamento e atrações para salvar seu roteiro na sua conta.",
        open: true,
      },
      {
        q: "Os preços e horários estão atualizados?",
        a: "Os valores são referenciais. Confirme sempre no canal oficial da atração antes de ir.",
      },
    ],
  },
  termos: {
    title: "Termos de uso",
    subtitle: "Resumo das regras e diretrizes para usar o Rota Cultural.",
    items: [
      {
        q: "Uso da plataforma e veracidade",
        a: "Os colaboradores comprometem-se a cadastrar informações verdadeiras de endereço, horários e faixas de preço. Confirme sempre no canal oficial de cada local.",
        open: true,
      },
      {
        q: "Comunidade",
        a: "Seja gentil, fale de experiências reais e não divulgue dados pessoais. Avaliações e locais fora dos critérios podem ser moderados pela equipe administrativa.",
        open: true,
      },
      {
        q: "Privacidade e segurança",
        a: "Sua senha é armazenada de forma protegida (criptografada) e cada pessoa acessa e gerencia apenas os próprios dados, viagens e favoritos.",
      },
    ],
  },
};

// UF: só letras, maiúsculas, no máximo 2
const toUf = (value) => value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);

// Cidade e UF de origem: opcionais, mas obrigatórias para quem pede o perfil Nativo
function validateCityState(city, state, required) {
  const errors = {};
  const cleanCity = city.trim();
  if (required && !cleanCity) errors.city = "Informe sua cidade de origem para pedir o perfil Nativo.";
  else if (cleanCity.length > 100) errors.city = "A cidade deve ter até 100 caracteres.";
  if (required && !state) errors.state = "Informe a UF (2 letras).";
  else if (state && !/^[A-Z]{2}$/.test(state)) errors.state = "A UF deve ter 2 letras, por exemplo: BA.";
  return errors;
}

// Campo de senha com botão Mostrar/Ocultar. Os filhos (ex.: lista de requisitos) aparecem abaixo do campo.
function PasswordField({ label, children, ...inputProps }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="rc-modal__field">
      <label htmlFor={id}>{label}</label>
      <div className="rc-modal__password">
        <input id={id} {...inputProps} type={visible ? "text" : "password"} />
        <button
          type="button"
          className="rc-modal__password-toggle"
          aria-pressed={visible}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          onClick={() => setVisible((v) => !v)}
        >
          <LegacyIcon name={visible ? "eye-off" : "eye"} />
        </button>
      </div>
      {children}
    </div>
  );
}

// Lista de requisitos da senha: mostra, antes de enviar, o que já foi atendido e o que falta.
function PasswordChecklist({ password }) {
  return (
    <ul className="rc-password-rules" aria-label="Requisitos da senha">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password);
        return (
          <li key={rule.id} className={`rc-password-rules__item ${ok ? "rc-password-rules__item--ok" : ""}`}>
            <span aria-hidden="true">{ok ? "✓" : "•"}</span> {rule.label}
            <span className="rc-modal__sr">{ok ? " (atendido)" : " (pendente)"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function AuthAccountModal() {
  const { modalAberto, openModal, closeModal } = useModal();
  const { user, login, register, logout, updateProfile } = useAuth();
  useBodyScrollLock(Boolean(modalAberto));
  if (!modalAberto) return null;
  return (
    <AuthAccountModalContent
      key={`${modalAberto}-${user?.id || "anon"}`}
      modalAberto={modalAberto}
      openModal={openModal}
      closeModal={closeModal}
      user={user}
      login={login}
      register={register}
      logout={logout}
      updateProfile={updateProfile}
    />
  );
}

function AuthAccountModalContent({
  modalAberto,
  openModal,
  closeModal,
  user,
  login,
  register,
  logout,
  updateProfile,
}) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  useModalFocus(dialogRef, true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");
  const [regCep, setRegCep] = useState("");
  const [regBio, setRegBio] = useState("");
  const [regNative, setRegNative] = useState(false);
  const [regCity, setRegCity] = useState("");
  const [regState, setRegState] = useState("");
  const [regErrors, setRegErrors] = useState({});
  const regCityId = useId();
  const regStateId = useId();
  const profileCityId = useId();
  const profileStateId = useId();

  // Account tabs
  const [tab, setTab] = useState("dados");
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || "",
    email: user?.email || "",
    cep: user?.cep || "",
    bio: user?.bio || "",
    city: user?.city || "",
    state: user?.state || "",
  }));
  const [profileErrors, setProfileErrors] = useState({});
  // Nativo não pode trocar a própria cidade/UF (o backend recusa); os campos ficam só para leitura
  const cityLocked = user?.role === "NATIVO";
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  // Mensagem do formulário de troca de senha (aparece junto ao formulário, que fica no fim da aba)
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [trips, setTrips] = useState([]);
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [editingFeedbackId, setEditingFeedbackId] = useState(null);
  const [feedbackDraft, setFeedbackDraft] = useState({ assessment: 5, commentary: "" });
  const [myPlaces, setMyPlaces] = useState([]);
  // Sitemap (Nativo) "Meus feedbacks": avaliações recebidas nos locais cadastrados pelo usuário.
  const [receivedFeedbacks, setReceivedFeedbacks] = useState({});
  const [categories, setCategories] = useState([]);
  const [accountLoading, setAccountLoading] = useState(false);

  // New place quick form for NATIVO/ADMIN
  const [showPlaceForm, setShowPlaceForm] = useState(false);
  const [pendingPlaceId, setPendingPlaceId] = useState(null);
  const [placeCep, setPlaceCep] = useState("");
  const [cepBusy, setCepBusy] = useState(false);
  const [newPlace, setNewPlace] = useState({
    name: "",
    description: "",
    catId: "",
    address: "",
    city: "",
    state: "",
    country: "Brasil",
    latitude: "",
    longitude: "",
    businessHours: "",
    price: "GRATUITO",
    estimatedCost: "",
    officialWebsite: "",
    contact: "",
  });
  const [placeFiles, setPlaceFiles] = useState([]);
  const [placeCoverIndex, setPlaceCoverIndex] = useState(0);

  // Contact form (demonstrativo sem endpoint backend)
  const [contactSent, setContactSent] = useState(false);
  const [contactErrors, setContactErrors] = useState({});

  useEffect(() => {
    if (modalAberto !== "conta" || !user) return undefined;

    let active = true;
    const timer = window.setTimeout(async () => {
      if (!active) return;
      if (tab === "dados") return;
      setAccountLoading(true);
      setError("");
      try {
        if (tab === "favoritos") {
          const data = await favoritesService.getMyFavorites();
          if (active) setFavorites(Array.isArray(data) ? data : []);
        } else if (tab === "viagens") {
          const data = await tripsService.getMyTrips();
          if (active) setTrips(Array.isArray(data) ? data : []);
        } else if (tab === "avaliacoes") {
          const data = await feedbacksService.getMine();
          if (active) setMyFeedbacks(Array.isArray(data) ? data : []);
        } else if (tab === "atividades") {
          const asList = (value) => (Array.isArray(value) ? value : []);
          const [tripsData, favData, fbData, repData] = await Promise.all([
            tripsService.getMyTrips().catch(() => []),
            favoritesService.getMyFavorites().catch(() => []),
            feedbacksService.getMine().catch(() => []),
            reportsService.getMine().catch(() => []),
          ]);
          if (active) {
            setActivity(
              buildActivityTimeline({
                trips: asList(tripsData),
                favorites: asList(favData),
                feedbacks: asList(fbData),
                reports: asList(repData),
              })
            );
          }
        } else if (tab === "locais" && (user.role === "NATIVO" || user.role === "ADMIN")) {
          const [placesData, catsData] = await Promise.all([
            placesService.getMyPlaces(),
            categoriesService.getAll(),
          ]);
          if (!active) return;
          const ownPlaces = Array.isArray(placesData) ? placesData : [];
          setMyPlaces(ownPlaces);
          const approved = ownPlaces.filter((pl) => pl.status === "APROVADO");
          const lists = await Promise.all(approved.map((pl) => feedbacksService.getByPlace(pl.id).catch(() => [])));
          if (!active) return;
          setReceivedFeedbacks(Object.fromEntries(approved.map((pl, i) => [pl.id, Array.isArray(lists[i]) ? lists[i] : []])));
          const safeCats = Array.isArray(catsData) ? catsData : [];
          setCategories(safeCats);
          if (safeCats.length) {
            setNewPlace((prev) => (prev.catId ? prev : { ...prev, catId: String(safeCats[0].id) }));
          }
        }
      } catch (err) {
        if (active) setError(err.message || "Erro ao carregar dados da conta.");
      } finally {
        if (active) setAccountLoading(false);
      }
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [modalAberto, tab, user]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeModal]);

  // Ao trocar de aba, limpa os avisos da aba anterior
  const selectTab = (nextTab) => {
    setTab(nextTab);
    setError("");
    setSuccess("");
    setPasswordMsg(null);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(loginEmail, loginPassword);
      setLoginPassword("");
      closeModal();
    } catch (err) {
      setError(err.message || "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const name = regName.trim();
    if (!name) {
      setError("Informe seu nome completo (não use apenas espaços).");
      return;
    }
    const missingRules = passwordErrors(regPassword);
    if (missingRules.length > 0) {
      setError(`A senha ainda não atende aos requisitos: ${missingRules.join("; ")}.`);
      return;
    }
    if (regPassword !== regPasswordConfirm) {
      setError("A confirmação de senha não confere.");
      return;
    }
    const fieldErrors = validateCityState(regCity, regState, regNative);
    setRegErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setError("Revise os campos destacados.");
      return;
    }
    setBusy(true);
    try {
      await register({
        name,
        email: regEmail,
        password: regPassword,
        cep: regCep,
        bio: regBio,
        requestNative: regNative,
        city: regCity.trim(),
        state: regState,
      });
      setRegPassword("");
      setRegPasswordConfirm("");
      closeModal();
    } catch (err) {
      // Erros por campo vindos do backend (errors.city / errors.state), quando existirem
      if (err.errors?.city || err.errors?.state) {
        setRegErrors({ city: err.errors.city, state: err.errors.state });
      }
      setError(err.message || "Não foi possível concluir o cadastro.");
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const fieldErrors = cityLocked ? {} : validateCityState(profileForm.city, profileForm.state, false);
    setProfileErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setError("Revise os campos destacados.");
      return;
    }
    setBusy(true);
    try {
      const { city, state, ...rest } = profileForm;
      // Nativo não envia cidade/UF (não pode alterá-las)
      await updateProfile(cityLocked ? rest : { ...rest, city: city.trim() || null, state: state || null });
      setSuccess("Dados da conta atualizados com sucesso.");
    } catch (err) {
      setError(err.message || "Erro ao atualizar dados.");
    } finally {
      setBusy(false);
    }
  };

  // Dono desiste da alteração enviada: o local continua com a versão pública atual
  const handleCancelPendingEdit = async (place) => {
    if (!window.confirm(`Cancelar a alteração enviada para "${place.name}"? A versão publicada continua a mesma.`)) return;
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await placesService.cancelPendingEdit(place.id);
      const updatedList = await placesService.getMyPlaces();
      setMyPlaces(Array.isArray(updatedList) ? updatedList : []);
      setSuccess(`Alteração de "${place.name}" cancelada.`);
    } catch (err) {
      setError(err.message || "Não foi possível cancelar a alteração.");
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setPasswordMsg(null);
    const missingRules = passwordErrors(passwordForm.next);
    if (missingRules.length > 0) {
      setPasswordMsg({ kind: "error", text: `A nova senha ainda não atende aos requisitos: ${missingRules.join("; ")}.` });
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordMsg({ kind: "error", text: "A confirmação da nova senha não confere." });
      return;
    }
    setBusy(true);
    try {
      await usersService.changeOwnPassword(passwordForm.current, passwordForm.next);
      setPasswordForm({ current: "", next: "", confirm: "" });
      setPasswordMsg({ kind: "success", text: "Senha alterada com sucesso." });
    } catch (err) {
      setPasswordMsg({ kind: "error", text: err.message || "Não foi possível alterar a senha." });
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveFavorite = async (locId) => {
    try {
      await favoritesService.removeByPlace(locId);
      setFavorites((prev) => prev.filter((item) => item.locId !== locId));
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditFeedback = (fb) => {
    setEditingFeedbackId(fb.id);
    setFeedbackDraft({ assessment: Number(fb.assessment), commentary: fb.commentary || "" });
    setError("");
    setSuccess("");
  };

  const handleSaveFeedback = async (e, fb) => {
    e.preventDefault();
    const assessment = Number(feedbackDraft.assessment);
    if (!(assessment >= 0 && assessment <= 5)) {
      setError("A nota deve ficar entre 0 e 5.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await feedbacksService.update(fb.id, {
        locId: fb.locId,
        assessment,
        commentary: feedbackDraft.commentary.trim(),
      });
      setMyFeedbacks((prev) => prev.map((item) => (item.id === fb.id ? { ...item, ...updated } : item)));
      setEditingFeedbackId(null);
      setSuccess("Avaliação atualizada.");
    } catch (err) {
      setError(err.message || "Não foi possível atualizar a avaliação.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFeedback = async (fbId) => {
    if (!window.confirm("Excluir esta avaliação?")) return;
    try {
      await feedbacksService.remove(fbId);
      setMyFeedbacks((prev) => prev.filter((item) => item.id !== fbId));
      setSuccess("Avaliação excluída.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTrip = async (trip) => {
    if (!window.confirm(`Excluir a viagem "${trip.destination}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await tripsService.remove(trip.id);
      setTrips((prev) => prev.filter((t) => t.id !== trip.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreatePlace = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    // Regra: todo local precisa de 1 a 5 fotos (validada também no backend)
    const photoError = validatePlacePhotos(placeFiles, 0);
    if (photoError) {
      setError(photoError);
      return;
    }
    setBusy(true);
    try {
      let placeId = pendingPlaceId;
      let createdStatus = "EM_AVALIACAO";
      if (!placeId) {
        const payload = {
          ...newPlace,
          catId: Number(newPlace.catId),
          estimatedCost: newPlace.estimatedCost !== "" ? Number(newPlace.estimatedCost) : null,
          latitude: newPlace.latitude !== "" ? Number(newPlace.latitude) : null,
          longitude: newPlace.longitude !== "" ? Number(newPlace.longitude) : null,
        };
        const created = await placesService.create(payload);
        placeId = created?.id || null;
        createdStatus = created?.status || "EM_AVALIACAO";
        setPendingPlaceId(placeId);
      }

      if (placeFiles.length > 0 && placeId) {
        try {
          await placesService.uploadImages(placeId, orderWithCover(placeFiles, placeCoverIndex), true);
        } catch (uploadErr) {
          const updatedList = await placesService.getMyPlaces().catch(() => []);
          if (Array.isArray(updatedList)) {
            setMyPlaces(updatedList);
          }
          throw new Error(
            `Local #${placeId} já foi salvo (${friendlyLabel(createdStatus).toLowerCase()}), mas o envio das fotos falhou: ${uploadErr.message}. Ajuste os arquivos e clique em "Reenviar fotos" sem duplicar o cadastro.`,
            { cause: uploadErr }
          );
        }
      }

      const updatedList = await placesService.getMyPlaces();
      setMyPlaces(Array.isArray(updatedList) ? updatedList : []);
      setPendingPlaceId(null);
      setShowPlaceForm(false);
      setPlaceCep("");
      setPlaceFiles([]);
      setPlaceCoverIndex(0);
      setNewPlace((prev) => ({
        ...prev,
        name: "",
        description: "",
        address: "",
        city: "",
        state: "",
        latitude: "",
        longitude: "",
        businessHours: "",
        estimatedCost: "",
        officialWebsite: "",
        contact: "",
      }));
      setSuccess(
        createdStatus === "APROVADO"
          ? "Local cadastrado e aprovado."
          : "Local enviado e em avaliação pelo administrador."
      );
    } catch (err) {
      setError(err.message || "Erro ao cadastrar local.");
    } finally {
      setBusy(false);
    }
  };

  const handleLookupPlaceCep = async () => {
    setError("");
    setCepBusy(true);
    try {
      const addr = await fetchAddressByCep(placeCep);
      setPlaceCep(addr.cep);
      setNewPlace((prev) => ({
        ...prev,
        address: addr.address || prev.address,
        city: addr.city || prev.city,
        state: addr.state || prev.state,
      }));
    } catch (err) {
      setError(err.message || "Não foi possível consultar o CEP.");
    } finally {
      setCepBusy(false);
    }
  };

  // Preenche apenas o e-mail da conta demo local; a senha nunca fica no código nem no bundle.
  const fillDemo = (email) => {
    setLoginEmail(email);
    setLoginPassword("");
    setError("");
  };

  const institutional = INSTITUTIONAL_CONTENT[modalAberto];
  const isConta = modalAberto === "conta" && Boolean(user);
  const contaTabs = [
    { id: "dados", label: "Meus dados", icon: "user" },
    { id: "favoritos", label: "Favoritos", icon: "heart" },
    { id: "viagens", label: "Minhas viagens", icon: "map" },
    { id: "avaliacoes", label: "Avaliações", icon: "star" },
    { id: "atividades", label: "Atividades", icon: "clock" },
    ...(user && (user.role === "NATIVO" || user.role === "ADMIN") ? [{ id: "locais", label: "Meus locais", icon: "pin" }] : []),
  ];
  const currentTab = contaTabs.find((t) => t.id === tab) || contaTabs[0];

  return (
    <div
      className="rc-modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && closeModal()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rc-modal-title"
        className={`rc-modal ${isConta ? "rc-modal--conta" : ""}`}
      >
        {!isConta && (
          <button type="button" className="rc-modal__close" onClick={closeModal} aria-label="Fechar modal">
            <LegacyIcon name="x" />
          </button>
        )}

        {modalAberto === "entrar" && (
          <>
            <h2 id="rc-modal-title" className="rc-modal__title"><LegacyIcon name="key" />Entrar no Rota Cultural</h2>
            <p className="rc-modal__subtitle">
              Acesse sua conta para favoritar locais, avaliar experiências e salvar seus roteiros.
            </p>
            {error && <div className="rc-modal__alert rc-modal__alert--error" role="alert">{error}</div>}
            <form className="rc-modal__form" onSubmit={handleLoginSubmit}>
              <label className="rc-modal__field">
                E-mail
                <input
                  data-autofocus
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                />
              </label>
              <label className="rc-modal__field">
                Senha
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Sua senha"
                />
              </label>
              <button type="submit" className="rc-modal__btn" disabled={busy}>
                {busy ? "Entrando..." : "Entrar"}
              </button>
            </form>

            {import.meta.env.DEV && <div className="rc-modal__demos">
              <p className="rc-modal__demos-title">Contas de teste do ambiente local (a senha está no .env local do backend):</p>
              <div className="rc-modal__demos-list">
                <button
                  type="button"
                  className="rc-modal__btn rc-modal__btn--ghost rc-modal__btn--sm"
                  onClick={() => fillDemo("usuario@rotacultural.com")}
                >
                  Usuário
                </button>
                <button
                  type="button"
                  className="rc-modal__btn rc-modal__btn--ghost rc-modal__btn--sm"
                  onClick={() => fillDemo("nativo@rotacultural.com")}
                >
                  Nativo
                </button>
                <button
                  type="button"
                  className="rc-modal__btn rc-modal__btn--ghost rc-modal__btn--sm"
                  onClick={() => fillDemo("admin@rotacultural.com")}
                >
                  Admin
                </button>
              </div>
            </div>}

            <div className="rc-modal__switch">
              Ainda não tem conta?{" "}
              <button type="button" onClick={() => openModal("cadastrar")}>
                Criar conta
              </button>
            </div>
          </>
        )}

        {modalAberto === "cadastrar" && (
          <>
            <h2 id="rc-modal-title" className="rc-modal__title"><LegacyIcon name="user" />Criar conta</h2>
            <p className="rc-modal__subtitle">
              Cadastre-se gratuitamente para planejar viagens e personalizar seus roteiros culturais.
            </p>
            {error && <div className="rc-modal__alert rc-modal__alert--error" role="alert">{error}</div>}
            <form className="rc-modal__form" onSubmit={handleRegisterSubmit}>
              <label className="rc-modal__field">
                Nome completo
                <input
                  data-autofocus
                  type="text"
                  required
                  maxLength={150}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Ex.: Mariana Oliveira"
                />
              </label>
              <div className="rc-modal__row">
                <label className="rc-modal__field">
                  E-mail
                  <input
                    type="email"
                    required
                    maxLength={150}
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="mariana@email.com"
                  />
                </label>
                <label className="rc-modal__field">
                  CEP (opcional)
                  <input
                    type="text"
                    maxLength={11}
                    value={regCep}
                    onChange={(e) => setRegCep(e.target.value)}
                    placeholder="01310-100"
                  />
                </label>
              </div>
              <PasswordField
                label="Senha (8 a 72 caracteres)"
                required
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Crie uma senha segura"
              >
                <PasswordChecklist password={regPassword} />
              </PasswordField>
              <PasswordField
                label="Confirmar senha"
                required
                autoComplete="new-password"
                value={regPasswordConfirm}
                onChange={(e) => setRegPasswordConfirm(e.target.value)}
                placeholder="Repita a senha"
              />
              <label className="rc-modal__field">
                Sobre você (opcional)
                <textarea
                  rows={2}
                  maxLength={500}
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  placeholder="Seus interesses culturais..."
                />
              </label>
              <label className="rc-modal__checkbox">
                <input
                  type="checkbox"
                  checked={regNative}
                  onChange={(e) => setRegNative(e.target.checked)}
                />
                <span>
                  <strong>Solicitar perfil Nativo / Produtor Cultural</strong>
                  <br />
                  Permite cadastrar locais após aprovação. Por segurança, sua conta inicia como{" "}
                  <strong>Usuário</strong> até a validação por um administrador.
                </span>
              </label>
              <div className="rc-modal__row">
                <div className="rc-modal__field">
                  <label htmlFor={regCityId}>
                    Cidade de origem {regNative ? "(obrigatória para Nativo)" : "(opcional)"}
                  </label>
                  <input
                    id={regCityId}
                    type="text"
                    maxLength={100}
                    autoComplete="address-level2"
                    required={regNative}
                    value={regCity}
                    aria-invalid={regErrors.city ? "true" : undefined}
                    aria-describedby={regErrors.city ? `${regCityId}-erro` : undefined}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Ex.: Salvador"
                  />
                  {regErrors.city && (
                    <span id={`${regCityId}-erro`} className="rc-modal__field-error">
                      {regErrors.city}
                    </span>
                  )}
                </div>
                <div className="rc-modal__field">
                  <label htmlFor={regStateId}>UF {regNative ? "(obrigatória para Nativo)" : "(opcional)"}</label>
                  <input
                    id={regStateId}
                    type="text"
                    maxLength={2}
                    autoComplete="address-level1"
                    required={regNative}
                    value={regState}
                    aria-invalid={regErrors.state ? "true" : undefined}
                    aria-describedby={regErrors.state ? `${regStateId}-erro` : undefined}
                    onChange={(e) => setRegState(toUf(e.target.value))}
                    placeholder="BA"
                  />
                  {regErrors.state && (
                    <span id={`${regStateId}-erro`} className="rc-modal__field-error">
                      {regErrors.state}
                    </span>
                  )}
                </div>
              </div>
              <button type="submit" className="rc-modal__btn" disabled={busy}>
                {busy ? "Cadastrando..." : "Concluir cadastro"}
              </button>
            </form>
            <div className="rc-modal__switch">
              Já possui cadastro?{" "}
              <button type="button" onClick={() => openModal("entrar")}>
                Entrar
              </button>
            </div>
          </>
        )}

        {isConta && (
          <>
            <aside className="dr-side">
              <div className="dr-prof">
                <span className="dr-av" aria-hidden="true">{(user.name || "?").trim().charAt(0).toUpperCase()}</span>
                <b>{user.name}</b>
                <small>{friendlyLabel(user.role)}</small>
              </div>
              <div className="dr-tabs" role="tablist" aria-label="Seções da conta" aria-orientation="vertical">
                {contaTabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => selectTab(t.id)}
                  >
                    <LegacyIcon name={t.icon} />
                    {t.label}
                  </button>
                ))}
                {user.role === "ADMIN" && (
                  <button
                    type="button"
                    onClick={() => {
                      closeModal();
                      navigate("/admin");
                    }}
                  >
                    <LegacyIcon name="shield" />
                    Painel do administrador
                  </button>
                )}
              </div>
            </aside>
            <div className="dr-main">
              <div className="dr-h">
                <h2 id="rc-modal-title">
                  <LegacyIcon name={currentTab.icon} />
                  {currentTab.label}
                </h2>
                <button type="button" className="dr-x" onClick={closeModal} aria-label="Fechar modal">
                  <LegacyIcon name="x" />
                </button>
              </div>
              <div className="dr-b" role="tabpanel">
            {user.nativeRequested && user.role === "USUARIO" && (
              <div className="rc-modal__alert rc-modal__alert--info">
                Sua solicitação para o perfil <strong>Nativo</strong> está aguardando aprovação de um administrador.
              </div>
            )}

            {error && <div className="rc-modal__alert rc-modal__alert--error" role="alert">{error}</div>}
            {success && <div className="rc-modal__alert rc-modal__alert--success" role="status">{success}</div>}

            {tab === "dados" && (
              <form className="rc-modal__form" onSubmit={handleProfileSave}>
                <label className="rc-modal__field">
                  Nome
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </label>
                <div className="rc-modal__row">
                  <label className="rc-modal__field">
                    E-mail
                    <input
                      type="email"
                      required
                      maxLength={150}
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </label>
                  <label className="rc-modal__field">
                    CEP
                    <input
                      type="text"
                      maxLength={11}
                      value={profileForm.cep}
                      onChange={(e) => setProfileForm((p) => ({ ...p, cep: e.target.value }))}
                    />
                  </label>
                </div>
                <div className="rc-modal__row">
                  <div className="rc-modal__field">
                    <label htmlFor={profileCityId}>Cidade de origem</label>
                    <input
                      id={profileCityId}
                      type="text"
                      maxLength={100}
                      autoComplete="address-level2"
                      readOnly={cityLocked}
                      value={profileForm.city}
                      aria-invalid={profileErrors.city ? "true" : undefined}
                      aria-describedby={
                        profileErrors.city ? `${profileCityId}-erro` : cityLocked ? `${profileCityId}-dica` : undefined
                      }
                      onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                    />
                    {profileErrors.city && (
                      <span id={`${profileCityId}-erro`} className="rc-modal__field-error">
                        {profileErrors.city}
                      </span>
                    )}
                  </div>
                  <div className="rc-modal__field">
                    <label htmlFor={profileStateId}>UF</label>
                    <input
                      id={profileStateId}
                      type="text"
                      maxLength={2}
                      autoComplete="address-level1"
                      readOnly={cityLocked}
                      value={profileForm.state}
                      aria-invalid={profileErrors.state ? "true" : undefined}
                      aria-describedby={profileErrors.state ? `${profileStateId}-erro` : undefined}
                      onChange={(e) => setProfileForm((p) => ({ ...p, state: toUf(e.target.value) }))}
                    />
                    {profileErrors.state && (
                      <span id={`${profileStateId}-erro`} className="rc-modal__field-error">
                        {profileErrors.state}
                      </span>
                    )}
                  </div>
                </div>
                {cityLocked && (
                  <p id={`${profileCityId}-dica`} className="rc-modal__subtitle" style={{ margin: 0, fontSize: "0.85rem" }}>
                    No perfil Nativo, a cidade e a UF não podem ser alteradas por você. Se precisar mudar, fale com um
                    administrador.
                  </p>
                )}
                <label className="rc-modal__field">
                  Bio
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  />
                </label>
                <div>
                  <button type="submit" className="rc-modal__btn" disabled={busy}>
                    {busy ? "Salvando..." : "Salvar alterações"}
                  </button>
                </div>
              </form>
            )}

            {tab === "dados" && (
              <form className="rc-modal__form" onSubmit={handlePasswordChange} aria-label="Trocar senha">
                <h3 className="rc-modal__demos-title">Trocar senha</h3>
                {passwordMsg && (
                  <div className={`rc-modal__alert rc-modal__alert--${passwordMsg.kind}`} role="alert">
                    {passwordMsg.text}
                  </div>
                )}
                <PasswordField
                  label="Senha atual"
                  required
                  autoComplete="current-password"
                  value={passwordForm.current}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))}
                />
                <div className="rc-modal__row">
                  <PasswordField
                    label="Nova senha (8 a 72 caracteres)"
                    required
                    autoComplete="new-password"
                    value={passwordForm.next}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, next: e.target.value }))}
                  >
                    <PasswordChecklist password={passwordForm.next} />
                  </PasswordField>
                  <PasswordField
                    label="Confirmar nova senha"
                    required
                    autoComplete="new-password"
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))}
                  />
                </div>
                <div>
                  <button type="submit" className="rc-modal__btn rc-modal__btn--ghost" disabled={busy}>
                    {busy ? "Salvando..." : "Trocar senha"}
                  </button>
                </div>
              </form>
            )}

            {tab === "dados" && (
              <>
                <h3 className="sec-h">Sessão e conta</h3>
                <div className="rc-account__card-actions">
                  <button
                    type="button"
                    className="rc-modal__btn rc-modal__btn--ghost"
                    onClick={() => {
                      logout();
                      closeModal();
                    }}
                  >
                    <LegacyIcon name="logout" />
                    Sair
                  </button>
                </div>
              </>
            )}

            {tab === "favoritos" && (
              <div className="rc-account__list">
                {accountLoading && <p>Carregando favoritos...</p>}
                {!accountLoading && favorites.length === 0 && (
                  <p className="rc-modal__subtitle">Você ainda não favoritou nenhum local cultural.</p>
                )}
                {favorites.map((fav) => (
                  <div className="rc-account__card" key={fav.locId}>
                    <div>
                      <h4>{fav.placeName}</h4>
                      <p>
                        {fav.placeCity} - {fav.placeState} • {fav.categoryName || "Cultural"}
                      </p>
                    </div>
                    <div className="rc-account__card-actions">
                      <button
                        type="button"
                        className="rc-modal__btn rc-modal__btn--secondary rc-modal__btn--sm"
                        onClick={() => {
                          closeModal();
                          navigate(`/local/${fav.locId}`);
                        }}
                      >
                        Abrir local
                      </button>
                      <button
                        type="button"
                        className="rc-modal__btn rc-modal__btn--danger rc-modal__btn--sm"
                        onClick={() => handleRemoveFavorite(fav.locId)}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "viagens" && (
              <div className="rc-account__list">
                {accountLoading && <p>Carregando viagens...</p>}
                {!accountLoading && trips.length === 0 && (
                  <p className="rc-modal__subtitle">
                    Nenhuma viagem salva ainda. Acesse Roteiros para planejar sua viagem!
                  </p>
                )}
                {trips.map((trip) => (
                  <div className="rc-account__card" key={trip.id}>
                    <div>
                      <h4>{trip.destination}</h4>
                      <p>
                        {trip.startDate} até {trip.endDate} • Orçamento: R$ {Number(trip.budget || 0).toFixed(2)} •{" "}
                        {trip.itineraryCount || 0} paradas no roteiro
                      </p>
                    </div>
                    <div className="rc-account__card-actions">
                      <button
                        type="button"
                        className="rc-modal__btn rc-modal__btn--secondary rc-modal__btn--sm"
                        onClick={() => {
                          closeModal();
                          navigate(`/roteiros?tripId=${trip.id}`);
                        }}
                      >
                        Ver roteiro
                      </button>
                      <button
                        type="button"
                        className="rc-modal__btn rc-modal__btn--danger rc-modal__btn--sm"
                        onClick={() => handleDeleteTrip(trip)}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "avaliacoes" && (
              <div className="rc-account__list">
                {accountLoading && <p>Carregando avaliações...</p>}
                {!accountLoading && myFeedbacks.length === 0 && (
                  <p className="rc-modal__subtitle">Você ainda não avaliou nenhum local.</p>
                )}
                {myFeedbacks.map((fb) => (
                  <div className="rc-account__card" key={fb.id}>
                    {editingFeedbackId === fb.id ? (
                      <form className="rc-modal__form" style={{ flex: 1 }} onSubmit={(e) => handleSaveFeedback(e, fb)}>
                        <h4>{fb.placeName}</h4>
                        <label className="rc-modal__field">
                          Nota (0 a 5)
                          <input
                            type="number"
                            min="0"
                            max="5"
                            step="0.5"
                            value={feedbackDraft.assessment}
                            onChange={(e) => setFeedbackDraft((d) => ({ ...d, assessment: e.target.value }))}
                            required
                          />
                        </label>
                        <label className="rc-modal__field">
                          Comentário
                          <textarea
                            maxLength={500}
                            rows={3}
                            value={feedbackDraft.commentary}
                            onChange={(e) => setFeedbackDraft((d) => ({ ...d, commentary: e.target.value }))}
                          />
                        </label>
                        <div className="rc-account__card-actions">
                          <button type="submit" className="rc-modal__btn rc-modal__btn--sm" disabled={busy}>
                            Salvar
                          </button>
                          <button
                            type="button"
                            className="rc-modal__btn rc-modal__btn--secondary rc-modal__btn--sm"
                            onClick={() => setEditingFeedbackId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div>
                          <h4>{fb.placeName}</h4>
                          <p>
                            Nota {Number(fb.assessment)} • {formatActivityDate(fb.dateCreate)}
                            {fb.commentary ? ` • ${fb.commentary}` : ""}
                          </p>
                        </div>
                        <div className="rc-account__card-actions">
                          <button
                            type="button"
                            className="rc-modal__btn rc-modal__btn--secondary rc-modal__btn--sm"
                            onClick={() => startEditFeedback(fb)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="rc-modal__btn rc-modal__btn--danger rc-modal__btn--sm"
                            onClick={() => handleDeleteFeedback(fb.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === "atividades" && (
              <div className="rc-account__list">
                {accountLoading && <p>Carregando atividades...</p>}
                {!accountLoading && activity.length === 0 && (
                  <p className="rc-modal__subtitle">Nenhuma atividade registrada ainda.</p>
                )}
                {activity.map((item) => (
                  <div className="rc-account__card" key={item.key} data-activity={item.kind}>
                    <div>
                      <h4>{item.text}</h4>
                      <p>{formatActivityDate(item.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "locais" && (
              <div>
                <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p className="rc-modal__subtitle" style={{ margin: 0 }}>
                    Acompanhe a aprovação dos locais que você enviou.
                  </p>
                  <button
                    type="button"
                    className="rc-modal__btn rc-modal__btn--sm"
                    onClick={() => {
                      setPendingPlaceId(null);
                      setShowPlaceForm((v) => !v);
                    }}
                  >
                    {showPlaceForm ? "Voltar à lista" : "+ Cadastrar local"}
                  </button>
                </div>

                {showPlaceForm ? (
                  <form className="rc-modal__form" onSubmit={handleCreatePlace}>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        Nome do local
                        <input
                          required
                          maxLength={150}
                          value={newPlace.name}
                          onChange={(e) => setNewPlace((p) => ({ ...p, name: e.target.value }))}
                        />
                      </label>
                      <label className="rc-modal__field">
                        Categoria
                        <select
                          required
                          value={newPlace.catId}
                          onChange={(e) => setNewPlace((p) => ({ ...p, catId: e.target.value }))}
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="rc-modal__field">
                      Descrição
                      <textarea
                        required
                        rows={2}
                        maxLength={500}
                        value={newPlace.description}
                        onChange={(e) => setNewPlace((p) => ({ ...p, description: e.target.value }))}
                      />
                    </label>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        CEP (preenchimento automático opcional)
                        <div style={{ display: "flex", gap: 8 }}>
                          <input
                            type="text"
                            maxLength={9}
                            placeholder="01310-100"
                            value={placeCep}
                            onChange={(e) => setPlaceCep(e.target.value)}
                          />
                          <button
                            type="button"
                            className="rc-modal__btn rc-modal__btn--ghost rc-modal__btn--sm"
                            onClick={handleLookupPlaceCep}
                            disabled={cepBusy}
                          >
                            {cepBusy ? "Buscando..." : "Buscar CEP"}
                          </button>
                        </div>
                      </label>
                      <label className="rc-modal__field">
                        Endereço
                        <input
                          required
                          maxLength={150}
                          value={newPlace.address}
                          onChange={(e) => setNewPlace((p) => ({ ...p, address: e.target.value }))}
                        />
                      </label>
                    </div>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        Cidade
                        <input
                          required
                          maxLength={100}
                          value={newPlace.city}
                          onChange={(e) => setNewPlace((p) => ({ ...p, city: e.target.value }))}
                        />
                      </label>
                      <label className="rc-modal__field">
                        Estado (UF)
                        <input
                          required
                          maxLength={2}
                          placeholder="SP"
                          value={newPlace.state}
                          onChange={(e) => setNewPlace((p) => ({ ...p, state: e.target.value.toUpperCase() }))}
                        />
                      </label>
                    </div>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        Horário de funcionamento
                        <input
                          required
                          maxLength={150}
                          placeholder="Ter a Dom: 09h às 17h"
                          value={newPlace.businessHours}
                          onChange={(e) => setNewPlace((p) => ({ ...p, businessHours: e.target.value }))}
                        />
                      </label>
                      <label className="rc-modal__field">
                        Faixa de preço
                        <select
                          value={newPlace.price}
                          onChange={(e) => setNewPlace((p) => ({ ...p, price: e.target.value }))}
                        >
                          <option value="GRATUITO">Gratuito</option>
                          <option value="BARATO">Barato</option>
                          <option value="MODERADO">Moderado</option>
                          <option value="CARO">Caro</option>
                        </select>
                      </label>
                    </div>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        Custo estimado (opcional, R$)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={newPlace.estimatedCost}
                          onChange={(e) => setNewPlace((p) => ({ ...p, estimatedCost: e.target.value }))}
                        />
                      </label>
                      <label className="rc-modal__field">
                        Contato (opcional)
                        <input
                          type="text"
                          maxLength={150}
                          placeholder="(11) 99999-9999 ou e-mail"
                          value={newPlace.contact}
                          onChange={(e) => setNewPlace((p) => ({ ...p, contact: e.target.value }))}
                        />
                      </label>
                    </div>
                    <div className="rc-modal__row">
                      <label className="rc-modal__field">
                        Latitude (opcional)
                        <input
                          type="number"
                          min="-90"
                          max="90"
                          step="any"
                          placeholder="-23.55052"
                          value={newPlace.latitude}
                          onChange={(e) => setNewPlace((p) => ({ ...p, latitude: e.target.value }))}
                        />
                      </label>
                      <label className="rc-modal__field">
                        Longitude (opcional)
                        <input
                          type="number"
                          min="-180"
                          max="180"
                          step="any"
                          placeholder="-46.63331"
                          value={newPlace.longitude}
                          onChange={(e) => setNewPlace((p) => ({ ...p, longitude: e.target.value }))}
                        />
                      </label>
                    </div>
                    <label className="rc-modal__field">
                      Site oficial (opcional)
                      <input
                        type="url"
                        pattern="https?://\S+"
                        title="Informe um endereço começando com http:// ou https://"
                        placeholder="https://…"
                        value={newPlace.officialWebsite}
                        onChange={(e) => setNewPlace((p) => ({ ...p, officialWebsite: e.target.value }))}
                      />
                    </label>
                    <label className="rc-modal__field">
                      Fotos do local — obrigatório de 1 a {MAX_PLACE_PHOTOS} ({placeFiles.length}/{MAX_PLACE_PHOTOS}; JPG, PNG ou WEBP, máx. 5MB cada)
                      <input
                        type="file"
                        accept={PHOTO_ACCEPT}
                        multiple
                        disabled={busy || placeFiles.length >= MAX_PLACE_PHOTOS}
                        onChange={(e) => {
                          const picked = Array.from(e.target.files || []);
                          setPlaceFiles((prev) => mergePhotoSelection(prev, picked));
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <ImageFilePreviews
                      files={placeFiles}
                      disabled={busy}
                      coverIndex={placeCoverIndex}
                      onSetCover={setPlaceCoverIndex}
                      buttonClassName="rc-modal__btn rc-modal__btn--ghost rc-modal__btn--sm"
                      onRemove={(index) => {
                        setPlaceFiles((prev) => prev.filter((_, i) => i !== index));
                        setPlaceCoverIndex((current) => (index < current ? current - 1 : index === current ? 0 : current));
                      }}
                    />
                    <div>
                      <button type="submit" className="rc-modal__btn" disabled={busy}>
                        {busy ? "Enviando..." : pendingPlaceId ? "Reenviar fotos" : "Submeter local"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rc-account__list">
                    {accountLoading && <p>Carregando seus locais...</p>}
                    {!accountLoading && myPlaces.length === 0 && (
                      <p className="rc-modal__subtitle">Você ainda não cadastrou nenhum local.</p>
                    )}
                    {myPlaces.map((pl) => (
                      <div className="rc-account__card" key={pl.id}>
                        <div>
                          <h4>
                            {pl.name}{" "}
                            <span className={`rc-status-pill rc-status-pill--${pl.status}`}>{friendlyLabel(pl.status)}</span>
                          </h4>
                          <p>
                            {pl.city} - {pl.state}
                            {pl.status === "REJEITADO" && pl.rejectionReason ? ` • Motivo: ${pl.rejectionReason}` : ""}
                          </p>
                          {pl.status === "APROVADO" && pl.hasPendingEdit && (
                            <p>
                              <span className="rc-status-pill rc-status-pill--EM_AVALIACAO">
                                Alteração aguardando aprovação
                              </span>
                              {pl.pendingEditSubmittedAt ? ` Enviada em ${formatDateTimeBR(pl.pendingEditSubmittedAt)}.` : ""}{" "}
                              A página pública continua com a versão atual até a aprovação.
                            </p>
                          )}
                          {pl.pendingEditRejectionReason && (
                            <p className="rc-modal__field-error">Alteração recusada: {pl.pendingEditRejectionReason}</p>
                          )}
                          {Array.isArray(pl.images) && pl.images.some((img) => img.pending) && (
                            <p>
                              <span className="rc-status-pill rc-status-pill--EM_AVALIACAO">Aguardando aprovação</span>{" "}
                              {pl.images.filter((img) => img.pending).length} foto(s) nova(s) em análise.
                            </p>
                          )}
                          {receivedFeedbacks[pl.id] && (
                            <div data-received-feedbacks={pl.id}>
                              <p>
                                <strong>Avaliações recebidas:</strong>{" "}
                                {receivedFeedbacks[pl.id].length === 0
                                  ? "nenhuma ainda"
                                  : `${receivedFeedbacks[pl.id].length} · média ${(
                                      receivedFeedbacks[pl.id].reduce((sum, fb) => sum + Number(fb.assessment || 0), 0) /
                                      receivedFeedbacks[pl.id].length
                                    ).toFixed(1).replace(".", ",")} ★`}
                              </p>
                              {receivedFeedbacks[pl.id].slice(0, 3).map((fb) => (
                                <p key={fb.id}>
                                  {"★".repeat(Number(fb.assessment) || 0)} {fb.userName}
                                  {reviewAuthorBadge(fb) && (
                                    <>
                                      {" "}
                                      <span className={`rc-author-badge rc-author-badge--${reviewAuthorBadge(fb).kind}`}>
                                        {reviewAuthorBadge(fb).text}
                                      </span>
                                    </>
                                  )}
                                  {fb.commentary ? `: “${fb.commentary}”` : ""}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="rc-account__card-actions">
                          <button
                            type="button"
                            className="rc-modal__btn rc-modal__btn--secondary rc-modal__btn--sm"
                            onClick={() => {
                              closeModal();
                              navigate(`/local/${pl.id}`);
                            }}
                          >
                            Visualizar
                          </button>
                          {pl.status === "APROVADO" && pl.hasPendingEdit && (
                            <button
                              type="button"
                              className="rc-modal__btn rc-modal__btn--danger rc-modal__btn--sm"
                              disabled={busy}
                              onClick={() => handleCancelPendingEdit(pl)}
                            >
                              Cancelar alteração
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
              </div>
            </div>
          </>
        )}

        {institutional && (
          <>
            <h2 id="rc-modal-title" className="rc-modal__title">{institutional.title}</h2>
            <p className="rc-modal__subtitle">{institutional.subtitle}</p>
            {institutional.isContact ? (
              contactSent ? (
                <div className="rc-modal__alert rc-modal__alert--success">
                  Mensagem registrada apenas neste navegador. Este formulário é uma demonstração e ainda não envia e-mails.
                </div>
              ) : (
                <form
                  className="rc-modal__form"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const errs = {};
                    if (!String(fd.get("name") || "").trim()) errs.name = "Informe seu nome.";
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fd.get("email") || "").trim())) {
                      errs.email = "Informe um e-mail válido.";
                    }
                    if (String(fd.get("message") || "").trim().length < 5) {
                      errs.message = "Escreva sua mensagem (mínimo 5 caracteres).";
                    }
                    setContactErrors(errs);
                    if (Object.keys(errs).length === 0) setContactSent(true);
                  }}
                >
                  <div className="rc-modal__alert rc-modal__alert--info" style={{ marginBottom: 4 }}>
                    Atendimento demonstrativo: a mensagem não é enviada por e-mail.
                  </div>
                  <label className="rc-modal__field">
                    Seu nome
                    <input name="name" type="text" defaultValue={user?.name || ""} />
                    {contactErrors.name && <span className="rc-modal__field-error">{contactErrors.name}</span>}
                  </label>
                  <label className="rc-modal__field">
                    E-mail
                    <input name="email" type="email" defaultValue={user?.email || ""} />
                    {contactErrors.email && <span className="rc-modal__field-error">{contactErrors.email}</span>}
                  </label>
                  <label className="rc-modal__field">
                    Mensagem
                    <textarea name="message" rows={3} placeholder="Como podemos ajudar?" />
                    {contactErrors.message && <span className="rc-modal__field-error">{contactErrors.message}</span>}
                  </label>
                  <button type="submit" className="rc-modal__btn">
                    Enviar mensagem
                  </button>
                </form>
              )
            ) : (
              <>
                <div className="rc-modal__accordion">
                  {institutional.items.map((item) => (
                    <details className="rc-modal__details" key={item.q} open={Boolean(item.open)}>
                      <summary>{item.q}</summary>
                      <p>{item.a}</p>
                    </details>
                  ))}
                </div>
                {institutional.showContactSwitch && (
                  <p className="rc-modal__subtitle" style={{ marginTop: 14, marginBottom: 0 }}>
                    Não achou o que procurava?{" "}
                    <button
                      type="button"
                      className="rc-modal__inline-link"
                      onClick={() => openModal("contato")}
                    >
                      Fale conosco
                    </button>
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
