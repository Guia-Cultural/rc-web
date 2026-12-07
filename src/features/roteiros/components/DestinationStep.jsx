import { useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { BRAZIL_MAP, getRegionForUf, getStateLabel } from "../data/brazilMapData";
import { cities, destinationSuggestions, roteiroThemes, states } from "../data/roteiroData";

const SMALL_STATES = ["DF", "SE", "AL", "RN", "PB", "ES"];
const COMPACT_LABEL_UFS = new Set(["DF", "SE", "AL", "RN", "PB", "ES", "RJ"]);

export default function DestinationStep({
  form,
  update,
  themeKey,
  availableCities = [],
  hidden = false,
  onSelectUf,
  onDestinationPicked,
}) {
  const [hoverUf, setHoverUf] = useState("");
  const selectedState = states.find((state) => state.code === form.state);
  const activeRegion = getRegionForUf(form.state);
  const displayedUf = hoverUf || form.state;
  const mapCaption = displayedUf
    ? getStateLabel(displayedUf, states)
    : "Toque em um estado no mapa";

  const handlePickUf = (uf) => {
    const keepCurrentDest =
      form.destination && form.destination.endsWith(`– ${uf}`);
    update({ state: uf, destination: keepCurrentDest ? form.destination : "" });
    onSelectUf?.(uf);
  };

  const handlePickCity = (destination, extraPatch = {}) => {
    update({ destination, ...extraPatch });
    onDestinationPicked?.(destination);
  };

  const mapEntries = Object.entries(BRAZIL_MAP.p).sort(([a], [b]) =>
    a === "DF" ? 1 : b === "DF" ? -1 : 0
  );

  const handleStateKeyDown = (event, code) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePickUf(code);
    }
  };

  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-mapa" hidden={hidden}>
      <div id="destino">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="pin" />
            Destino
          </span>
          <h2 className="title">
            Para onde <em className="hl">vamos?</em>
          </h2>
          <p className="lead">
            Toque em um estado no mapa do Brasil, escolha uma cidade ou escreva seu destino.
          </p>
        </div>

        <div className="wz-map">
          <div className="brmap">
            <div id="brmap">
              <svg
                viewBox={`0 0 ${BRAZIL_MAP.w} ${BRAZIL_MAP.h}`}
                role="group"
                aria-label="Mapa interativo do Brasil por estados"
              >
                <g>
                  {mapEntries.map(([code, pathD], index) => {
                    const stateObj = states.find((s) => s.code === code);
                    const stateName = stateObj?.name || code;
                    const stateReg = getRegionForUf(code);
                    const inActiveRegion = Boolean(activeRegion && stateReg === activeRegion);
                    const pressed = form.state === code;
                    return (
                      <path
                        key={code}
                        d={pathD}
                        className={`uf ${inActiveRegion ? "rg" : ""}`}
                        data-u={code}
                        role="button"
                        tabIndex={0}
                        aria-label={stateName}
                        aria-pressed={pressed}
                        style={{ "--i": index }}
                        onMouseEnter={() => setHoverUf(code)}
                        onMouseLeave={() => setHoverUf("")}
                        onFocus={() => setHoverUf(code)}
                        onBlur={() => setHoverUf("")}
                        onClick={() => handlePickUf(code)}
                        onKeyDown={(e) => handleStateKeyDown(e, code)}
                      >
                        <title>{stateName}</title>
                      </path>
                    );
                  })}
                </g>

                <g className="ul">
                  {Object.entries(BRAZIL_MAP.l)
                    .filter(([code]) => code !== "DF")
                    .map(([code, [lx, ly]]) => (
                      <text
                        key={`lbl-${code}`}
                        x={lx}
                        y={ly}
                        style={COMPACT_LABEL_UFS.has(code) ? { fontSize: "9px" } : undefined}
                      >
                        {code}
                      </text>
                    ))}
                </g>

                {/* Quadro auxiliar "Estados pequenos" conforme V2 para facilitar seleção em áreas reduzidas */}
                <rect className="inset" x="438" y="474" width="196" height="152" rx="18" />
                <text className="it2" x="536" y="494">
                  Estados pequenos
                </text>
                {SMALL_STATES.map((code, idx) => {
                  const stateObj = states.find((s) => s.code === code);
                  const stateName = stateObj?.name || code;
                  const stateReg = getRegionForUf(code);
                  const inActiveRegion = Boolean(activeRegion && stateReg === activeRegion);
                  const pressed = form.state === code;
                  const cx = 480 + (idx % 3) * 56;
                  const cy = 541 + Math.floor(idx / 3) * 56;
                  return (
                    <g key={`small-${code}`}>
                      <circle
                        className={`uf ${inActiveRegion ? "rg" : ""}`}
                        data-u={code}
                        cx={cx}
                        cy={cy}
                        r="22"
                        role="button"
                        tabIndex={0}
                        aria-label={stateName}
                        aria-pressed={pressed}
                        style={{ "--i": 30 + idx }}
                        onMouseEnter={() => setHoverUf(code)}
                        onMouseLeave={() => setHoverUf("")}
                        onFocus={() => setHoverUf(code)}
                        onBlur={() => setHoverUf("")}
                        onClick={() => handlePickUf(code)}
                        onKeyDown={(e) => handleStateKeyDown(e, code)}
                      >
                        <title>{stateName}</title>
                      </circle>
                      <text className="cl" x={cx} y={cy}>
                        {code}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="mapname" id="mapName">
              {mapCaption}
            </p>
          </div>

          <div className="wz-side">
            <div className="cpanel" id="cpanel">
              {selectedState ? (
                <>
                  <div className="cph">
                    <LegacyIcon name="map" />
                    <b>{selectedState.name}</b>
                    <small>Escolha uma cidade para seu roteiro</small>
                  </div>
                  <div className="ctys">
                    {(() => {
                      const staticCities = cities[selectedState.code] || [];
                      const apiCities = availableCities
                        .map((item) => {
                          const [cityPart, ufPart] = String(item.label || "").split(" - ");
                          return {
                            city: (cityPart || "").trim(),
                            uf: (ufPart || "").trim().toUpperCase(),
                            count: item.count || 0,
                          };
                        })
                        .filter((item) => item.city && item.uf === selectedState.code);

                      const seen = new Set();
                      const merged = [];
                      for (const item of apiCities) {
                        const key = item.city.toLowerCase();
                        if (seen.has(key)) continue;
                        seen.add(key);
                        merged.push({ name: item.city, count: item.count });
                      }
                      for (const name of staticCities) {
                        const key = name.toLowerCase();
                        if (seen.has(key)) continue;
                        seen.add(key);
                        merged.push({ name, count: 0 });
                      }

                      return merged.map(({ name: city, count }, index) => {
                        const destination = `${city} – ${selectedState.code}`;
                        const active =
                          form.destination === destination ||
                          form.destination.toLowerCase() === city.toLowerCase();
                        return (
                          <button
                            className="cty"
                            type="button"
                            key={city}
                            onClick={() => handlePickCity(destination)}
                            aria-pressed={active}
                            style={{ "--i": index }}
                          >
                            <span className="city-art">
                              <LegacyIcon name="building" />
                            </span>
                            <b>
                              {city}
                              {count > 0 ? <small className="cty-count">{count} locais</small> : null}
                            </b>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </>
              ) : (
                <div className="cph">
                  <LegacyIcon name="map" />
                  <b>Selecione um estado</b>
                  <small>As cidades aparecem aqui</small>
                </div>
              )}
            </div>

            <div>
              <label className="lbl" htmlFor="custom-destination" style={{ marginTop: 0 }}>
                Ou escreva outro destino
              </label>
              <input
                className="fi2"
                id="custom-destination"
                value={form.destination}
                onChange={(event) => update({ destination: event.target.value })}
                placeholder="Ex.: São Paulo, Rio de Janeiro, Paraty, Ouro Preto, Salvador"
                autoComplete="off"
                style={{ marginTop: ".35rem" }}
              />
            </div>
          </div>
        </div>

        {availableCities.length > 0 && (
          <div className="sugs sugs--below" style={{ marginTop: "1.4rem" }}>
            <span>Destinos com locais reais cadastrados:</span>
            {availableCities.map(({ label, count }) => {
              const [cityPart, statePart] = label.split(" - ");
              const cityName = cityPart || label;
              const normalizedUf = statePart?.trim().toUpperCase();
              return (
                <button
                  className="cp"
                  type="button"
                  key={label}
                  onClick={() =>
                    handlePickCity(cityName, normalizedUf ? { state: normalizedUf } : {})
                  }
                  aria-pressed={form.destination.toLowerCase() === cityName.toLowerCase()}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        )}

        {themeKey !== "neutro" && destinationSuggestions[themeKey] ? (
          <div className="sugs sugs--below" style={{ marginTop: "0.9rem" }}>
            <span>Sugestões para {roteiroThemes[themeKey].label.toLowerCase()}:</span>
            {destinationSuggestions[themeKey].map((destination) => (
              <button
                className="cp"
                type="button"
                key={destination}
                onClick={() => handlePickCity(destination)}
                aria-pressed={form.destination === destination}
              >
                {destination}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
