import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LegacyIcon from "../../components/common/LegacyIcon";
import { BudgetStep, GenerateStep } from "../../features/roteiros/components/BudgetGenerateSteps";
import DestinationStep from "../../features/roteiros/components/DestinationStep";
import DetailModal from "../../features/roteiros/components/DetailModal";
import { FoodStep, StayStep, TransportStep } from "../../features/roteiros/components/FoodStayTransportSteps";
import ItineraryResults from "../../features/roteiros/components/ItineraryResults";
import {
  AttractionsStep,
  ProfileStep,
  StyleStep,
} from "../../features/roteiros/components/ProfileAttractionsSteps";
import RoteiroScene from "../../features/roteiros/components/RoteiroScene";
import { buildDividerMaskUrl, getRegionForUf } from "../../features/roteiros/data/brazilMapData";
import { roteiroThemes } from "../../features/roteiros/data/roteiroData";
import useItineraryBuilder from "../../features/roteiros/hooks/useItineraryBuilder";
import { useAuth } from "../../context/AuthContext";
import useRevealOnScroll from "../../hooks/useRevealOnScroll";
import "./Roteiros.css";

const WIZARD_STEPS = [
  { key: "mapa", title: "Destino" },
  { key: "estilo", title: "Estilo" },
  { key: "quem", title: "Perfil e datas" },
  { key: "atr", title: "Atrações" },
  { key: "comer", title: "Comida" },
  { key: "dormir", title: "Hospedagem" },
  { key: "mover", title: "Transporte" },
  { key: "grana", title: "Orçamento" },
  { key: "fim", title: "Revisão" },
];

export default function Roteiros() {
  const [themeKey, setThemeKey] = useState("neutro");
  const [stepIndex, setStepIndex] = useState(0);
  const [detail, setDetail] = useState(null);
  const rootRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const builder = useItineraryBuilder();
  const theme = roteiroThemes[themeKey] || roteiroThemes.neutro;

  useRevealOnScroll(
    rootRef,
    `${themeKey}-${stepIndex}-${builder.generated}-${builder.filteredAttractions.length}-${builder.activeDay}`
  );

  const activeRegion =
    stepIndex === 0 && builder.form.state ? getRegionForUf(builder.form.state) : null;

  const handleThemeChange = (nextThemeKey, event) => {
    const resolved = roteiroThemes[nextThemeKey] ? nextThemeKey : "neutro";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && event?.clientX && event?.clientY && typeof document !== "undefined") {
      const wipe = document.createElement("div");
      wipe.className = "wipe";
      wipe.style.background = roteiroThemes[resolved].color;
      document.body.appendChild(wipe);
      const x = event.clientX;
      const y = event.clientY;
      wipe.animate(
        [
          { clipPath: `circle(0 at ${x}px ${y}px)` },
          { clipPath: `circle(150% at ${x}px ${y}px)` },
        ],
        { duration: 550, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards" }
      );
      window.setTimeout(() => setThemeKey(resolved), 360);
      window.setTimeout(() => {
        wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).onfinish =
          () => wipe.remove();
      }, 560);
    } else {
      setThemeKey(resolved);
    }
  };

  const style = useMemo(
    () => ({
      "--t": theme.color,
      "--td": theme.dark,
      "--ts": theme.soft,
      "--tb": theme.background,
      "--tx": theme.accent,
      "--tc": theme.contrast,
      "--tm": theme.text,
      "--hi": theme.hi || theme.color,
      "--hit": theme.hit || theme.text,
      "--hg": theme.hg || `linear-gradient(135deg, ${theme.dark}, ${theme.accent})`,
      "--pat": theme.pat || "none",
      "--div": buildDividerMaskUrl(theme.div),
    }),
    [theme]
  );

  const recapChips = [
    builder.form.destination ? ["pin", builder.form.destination] : null,
    themeKey !== "neutro" ? [theme.icon, theme.label] : null,
    builder.form.pace ? ["compass", builder.form.pace] : null,
    builder.form.group
      ? ["users", `${builder.form.group} · ${builder.form.days} ${builder.form.days === 1 ? "dia" : "dias"}`]
      : null,
    builder.totals.perPerson > 0
      ? ["dollar", `R$ ${Math.round(builder.totals.perPerson).toLocaleString("pt-BR")} / pessoa`]
      : null,
  ].filter(Boolean);

  const stepMeta = WIZARD_STEPS[stepIndex] || WIZARD_STEPS[0];
  const isLastStep = stepIndex >= WIZARD_STEPS.length - 1;
  const stepHasValue = {
    mapa: Boolean(builder.form.destination),
    estilo: themeKey !== "neutro",
    quem: Boolean(builder.form.group && builder.form.days),
    atr: builder.form.categoryIds.length > 0 || builder.form.attractions.length > 0,
    comer: builder.form.meals.length > 0 || builder.form.food.length > 0 || builder.form.foodPlaces.length > 0,
    dormir: Boolean(builder.form.stay || builder.form.stayPlaceId),
    mover: builder.form.transports.length > 0,
    grana: builder.totals.perPerson > 0,
    fim: true,
  }[stepMeta.key];

  const handleGoToStep = (nextIdx) => {
    const clamped = Math.max(0, Math.min(WIZARD_STEPS.length - 1, nextIdx));
    setStepIndex(clamped);
    document.querySelector("#topo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="roteiros-page js" ref={rootRef}>
      <div id="app" data-tema={themeKey} style={style}>
        <i className="pbar" />

        <div id="wiz">
        <section
          className="rhero"
          id="topo"
          aria-label="Montar roteiro"
          data-reg={activeRegion || undefined}
        >
          <div className="fx" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => (
              <span
                className="pt"
                key={index}
                style={{
                  "--x": `${index * 7}%`,
                  "--del": `${-index}s`,
                  "--dur": "11s",
                  "--s": `${10 + (index % 3) * 4}px`,
                  "--pc": "#fff",
                  "--sw": `${(index % 2 ? 1 : -1) * 45}px`,
                  "--an": "rise",
                }}
              >
                <svg viewBox="0 0 24 24">
                  <use href="#p-star" />
                </svg>
              </span>
            ))}
          </div>
          <RoteiroScene id="scene" sceneKey={activeRegion || themeKey} />

          <div className="wrap">
            <div className="wz-top">
              <div className="wz-row">
                <nav className="crumbs" aria-label="Você está em">
                  <Link to="/">Home</Link>
                  <LegacyIcon name="chev-r" />
                  <Link to="/explorar">Explorar</Link>
                  <LegacyIcon name="chev-r" />
                  <span>Roteiros</span>
                </nav>
                <span className="wz-cnt">
                  Passo {stepIndex + 1} de {WIZARD_STEPS.length} · {stepMeta.title}
                </span>
              </div>

              <div className="wz-bar" aria-hidden="true">
                <i style={{ width: `${((stepIndex + 1) / WIZARD_STEPS.length) * 100}%` }} />
              </div>

              <div className="wz-tabs" role="tablist" aria-label="Etapas do roteiro">
                {WIZARD_STEPS.map((st, idx) => (
                  <button
                    key={st.key}
                    type="button"
                    className="wz-tab"
                    aria-current={idx === stepIndex ? "step" : undefined}
                    onClick={() => handleGoToStep(idx)}
                  >
                    {idx + 1}. {st.title}
                  </button>
                ))}
              </div>

              {recapChips.length > 0 && (
                <div className="recap" aria-live="polite">
                  {recapChips.map(([icon, text]) => (
                    <span key={`${icon}-${text}`}>
                      <LegacyIcon name={icon} />
                      {text}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="wz-stage">
              <DestinationStep
                form={builder.form}
                update={builder.update}
                themeKey={themeKey}
                availableCities={builder.availableCities}
                hidden={stepIndex !== 0}
              />
              <StyleStep
                themeKey={themeKey}
                onTheme={handleThemeChange}
                hidden={stepIndex !== 1}
              />
              <ProfileStep
                form={builder.form}
                update={builder.update}
                hidden={stepIndex !== 2}
              />
              <AttractionsStep
                form={builder.form}
                categories={builder.attractionCategories}
                places={builder.filteredAttractions}
                loading={builder.loadingCatalog}
                update={builder.update}
                toggle={builder.toggle}
                onDetail={setDetail}
                hidden={stepIndex !== 3}
              />
              <FoodStep
                form={builder.form}
                toggle={builder.toggle}
                cityName={builder.cityName}
                places={builder.cityFood}
                loading={builder.cityPlacesLoading}
                error={builder.cityPlacesError}
                onDetail={setDetail}
                hidden={stepIndex !== 4}
              />
              <StayStep
                form={builder.form}
                update={builder.update}
                cityName={builder.cityName}
                places={builder.cityLodging}
                loading={builder.cityPlacesLoading}
                error={builder.cityPlacesError}
                onDetail={setDetail}
                hidden={stepIndex !== 5}
              />
              <TransportStep
                form={builder.form}
                toggle={builder.toggle}
                setCost={builder.setCost}
                hidden={stepIndex !== 6}
              />
              <BudgetStep
                form={builder.form}
                setCost={builder.setCost}
                selectBudgetProfile={builder.selectBudgetProfile}
                budget={builder.budget}
                totals={builder.totals}
                groupCount={builder.groupCount}
                hidden={stepIndex !== 7}
              />
              <GenerateStep
                form={builder.form}
                totals={builder.totals}
                error={builder.error}
                submitting={builder.submitting}
                isAuthenticated={isAuthenticated}
                onGenerate={builder.generate}
                editingTripId={builder.activeTrip?.id || null}
                onReset={() => {
                  builder.reset();
                  setThemeKey("neutro");
                  setStepIndex(0);
                }}
                hidden={stepIndex !== 8}
              />
            </div>

            <div className="wz-nav">
              {stepIndex > 0 ? (
                <button
                  className="btn line"
                  type="button"
                  onClick={() => handleGoToStep(stepIndex - 1)}
                >
                  <LegacyIcon name="chev-l" />
                  Voltar
                </button>
              ) : (
                <span />
              )}
              {!isLastStep ? (
                <button
                  className="btn"
                  type="button"
                  disabled={stepIndex === 0 && !builder.form.destination}
                  onClick={() => handleGoToStep(stepIndex + 1)}
                >
                  {stepHasValue ? "Continuar" : "Pular"}
                  <LegacyIcon name="arrow" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="rib" aria-hidden="true">
            <div className="trk">
              {[...theme.ribbon, ...theme.ribbon, ...theme.ribbon].map((word, idx) => (
                <span key={`${word}-${idx}`}>{word}</span>
              ))}
            </div>
          </div>
        </section>

        {isAuthenticated && builder.savedTrips.length > 0 && (
          <section className="lsec" id="meus-roteiros-salvos">
            <div className="wrap">
              <div className="lcard saved-trips-card">
                <div className="saved-trips-head">
                  <div>
                    <span className="badge">Seus roteiros salvos</span>
                    <h2>Meus roteiros anteriores</h2>
                  </div>
                </div>
                <div className="saved-trips-list">
                  {builder.savedTrips.map((trip) => (
                    <div className="saved-trip-pill" key={trip.id}>
                      <button
                        type="button"
                        className="cp"
                        aria-pressed={builder.activeTrip?.id === trip.id}
                        onClick={() => builder.loadSavedTrip(trip.id)}
                      >
                        {trip.destination} ({trip.startDate} · {trip.itineraryCount || 0} paradas)
                      </button>
                      <button
                        type="button"
                        className="btn ghost xs"
                        aria-label={`Excluir viagem ${trip.destination}`}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Excluir a viagem "${trip.destination}" e todas as paradas salvas?`
                            )
                          ) {
                            builder.deleteSavedTrip(trip.id);
                          }
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {builder.generated ? (
        <ItineraryResults
          form={builder.form}
          theme={theme}
          themeKey={themeKey}
          totals={builder.totals}
          budget={builder.budget}
          itinerary={builder.itinerary}
          activeTrip={builder.activeTrip}
          activeDay={builder.activeDay}
          onDay={builder.setActiveDay}
          onEdit={() => {
            setStepIndex(0);
            document.querySelector("#topo")?.scrollIntoView({ behavior: "smooth" });
          }}
          onCopy={builder.copySummary}
          onDetail={setDetail}
          isPreviewMode={builder.isPreviewMode}
          recommendationInfo={builder.recommendationInfo}
          cityName={builder.cityName}
          stayPlace={builder.stayPlace}
          cityLodging={builder.cityLodging}
          foodPlaces={builder.chosenFoodPlaces.length > 0 ? builder.chosenFoodPlaces : builder.cityFood}
          onPromptLogin={builder.promptLoginToSave}
          onUpdateItem={builder.updateItineraryItem}
          onDeleteItem={builder.deleteItineraryItem}
        />
      ) : null}

      <DetailModal detail={detail} onClose={() => setDetail(null)} />

      {/* Barra flutuante exibida apenas após escolher o destino, evitando sobrepor o mapa no passo 1 */}
      {builder.form.destination ? (
        <div className="rdock show" aria-live="polite">
          <span className="dk">
            <b>{builder.form.destination}</b>
            <small>
              {`${builder.form.days} dias · ${builder.form.attractions.length} locais · R$ ${Math.round(
                builder.totals.perPerson
              ).toLocaleString("pt-BR")}`}
            </small>
          </span>
          <span className="dkp">
            <i
              style={{
                width: `${
                  [
                    builder.form.destination,
                    builder.form.group,
                    builder.form.pace,
                    builder.form.categoryIds.length || builder.form.attractions.length,
                    builder.form.startDate && builder.form.endDate,
                  ].filter(Boolean).length * 20
                }%`,
              }}
            />
          </span>
          <button className="btn sm" type="button" onClick={() => handleGoToStep(8)}>
            Gerar
          </button>
        </div>
      ) : null}

      <div className={`rtoast ${builder.toast ? "on show" : ""}`} role="status">
        {builder.toast}
      </div>
      </div>
    </main>
  );
}
