import { useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { roteiroImage } from "../data/images";
import { foodPreferences, meals, stays, transports } from "../data/roteiroData";

const INITIAL_VISIBLE = 6;

function Pick({ icon, title, text, pressed, onClick }) {
  return (
    <button className="pk" type="button" aria-pressed={pressed} onClick={onClick}>
      <span className="pi">
        <LegacyIcon name={icon} />
      </span>
      <b>{title}</b>
      <small>{text}</small>
    </button>
  );
}

// Detalhes de um restaurante ou hospedagem real (sem reserva, pagamento ou pedido)
function placeDetail(place, actionLabel, action) {
  return {
    title: place.name,
    subtitle: `${place.categoryName || "Local"} · ${place.city}${place.state ? ` - ${place.state}` : ""}`,
    description: place.description || "",
    imageUrl: place.imageUrl,
    chips: [place.categoryName || "Local", place.priceLabel].filter(Boolean),
    rows: [
      `Endereço: ${place.address || "não informado"}`,
      `Horário: ${place.businessHours || "Horário não informado"}`,
      place.contact ? `Contato: ${place.contact}` : null,
      place.officialWebsite ? `Site: ${place.officialWebsite}` : null,
      place.source === "openstreetmap" ? "Dados do OpenStreetMap; podem estar desatualizados." : null,
    ].filter(Boolean),
    actionLabel,
    action,
  };
}

// Lista de locais reais da cidade com carregamento, erro, vazio e "ver mais"
function CityPlacesList({ icon, places, loading, error, cityName, emptyText, loadingText, isSelected, onSelect, onDetail, selectLabel }) {
  const [showAll, setShowAll] = useState(false);

  if (!cityName) {
    return <p className="hint" style={{ marginTop: 16 }}>Escolha um destino na primeira etapa para ver as opções da cidade.</p>;
  }
  if (loading) {
    return (
      <p className="hint" role="status" style={{ marginTop: 16 }}>
        {loadingText}
      </p>
    );
  }
  if (error) {
    return (
      <div className="lcard" role="alert" style={{ marginTop: 16 }}>
        <p style={{ margin: 0 }}>{error}</p>
      </div>
    );
  }
  if (places.length === 0) {
    return (
      <div className="lcard" style={{ marginTop: 16 }}>
        <p style={{ margin: 0 }}>{emptyText}</p>
      </div>
    );
  }

  const visible = showAll ? places : places.slice(0, INITIAL_VISIBLE);
  return (
    <>
      <div className="opts">
        {visible.map((place, idx) => {
          const selected = isSelected(place);
          return (
            <article className="op" key={place.id} style={{ "--i": idx % INITIAL_VISIBLE }} data-selected={selected}>
              <span className="hd">
                <LegacyIcon name={icon} />
                {place.categoryName || "Local"}
              </span>
              <b>{place.name}</b>
              <small>{place.address || "Endereço não informado"}</small>
              <small>{place.businessHours || "Horário não informado"}</small>
              <span className="pr">{place.priceLabel}</span>
              <div className="acf">
                <button type="button" className="btn sm" aria-pressed={selected} onClick={() => onSelect(place)}>
                  {selected ? "No roteiro" : selectLabel}
                </button>
                <button type="button" className="btn sm ghost" onClick={() => onDetail(place)}>
                  Ver detalhes
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {places.length > INITIAL_VISIBLE && (
        <button type="button" className="btn line sm" style={{ marginTop: 14 }} onClick={() => setShowAll((v) => !v)}>
          {showAll ? "Mostrar menos" : `Ver mais (${places.length - INITIAL_VISIBLE})`}
        </button>
      )}
    </>
  );
}

export function FoodStep({ form, toggle, cityName = "", places = [], loading = false, error = "", onDetail, hidden = false }) {
  const isSelected = (place) => form.foodPlaces.includes(place.id);
  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-comer" hidden={hidden}>
      <div id="comer">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="r-fork" />
            Alimentação e rotina
          </span>
          <h2 className="title">
            Como você gosta de <em className="hl">comer?</em>
          </h2>
          <p className="lead">
            Marque as refeições do dia e suas preferências. Se quiser, inclua no roteiro restaurantes e cafés reais
            da cidade. Pode pular.
          </p>
        </div>

        <b className="lbl" style={{ marginTop: 0 }}>
          Quantas refeições você faz por dia?
        </b>
        <div className="cps">
          {meals.map((meal) => (
            <button
              className="cp"
              type="button"
              key={meal}
              aria-pressed={form.meals.includes(meal)}
              onClick={() => toggle("meals", meal)}
            >
              {meal}
            </button>
          ))}
        </div>

        <b className="lbl">Preferências</b>
        <div className="picks">
          {foodPreferences.map(([name, description, icon]) => (
            <Pick
              key={name}
              title={name}
              text={description}
              icon={icon}
              pressed={form.food.includes(name)}
              onClick={() => toggle("food", name)}
            />
          ))}
        </div>

        <b className="lbl">Onde comer{cityName ? ` em ${cityName}` : ""}</b>
        {cityName && places.length > 0 && !loading && (
          <p className="hint">Do mais perto ao mais longe dos seus passeios. Os locais escolhidos entram no roteiro.</p>
        )}
        <CityPlacesList
          icon="r-fork"
          places={places}
          loading={loading}
          error={error}
          cityName={cityName}
          loadingText={`Carregando restaurantes de ${cityName}...`}
          emptyText="Ainda não temos restaurantes cadastrados nesta cidade."
          selectLabel="Incluir no roteiro"
          isSelected={isSelected}
          onSelect={(place) => toggle("foodPlaces", place.id)}
          onDetail={(place) =>
            onDetail?.(
              placeDetail(place, isSelected(place) ? "Tirar do roteiro" : "Incluir no roteiro", () =>
                toggle("foodPlaces", place.id)
              )
            )
          }
        />
      </div>
    </div>
  );
}

export function StayStep({ form, update, onDetail, cityName = "", places = [], loading = false, error = "", hidden = false }) {
  const isSelected = (place) => form.stayPlaceId === place.id;
  const chooseStay = (place) => update({ stayPlaceId: isSelected(place) ? null : place.id });

  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-dormir" hidden={hidden}>
      <div id="ficar">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="r-bed" />
            Hospedagem
          </span>
          <h2 className="title">
            Onde você vai <em className="hl">dormir?</em>
          </h2>
          <p className="lead">
            Escolha o tipo de hospedagem para estimar o orçamento e, se quiser, uma hospedagem real da cidade para
            entrar no roteiro. Não fazemos reservas: confirme valores e vagas direto com o local.
          </p>
        </div>

        <div className="tcards">
          {stays.map((stay) => (
            <div className="tcw" key={stay.id}>
              <button
                className="tc"
                type="button"
                aria-pressed={form.stay === stay.id}
                onClick={() => update({ stay: stay.id })}
              >
                <img src={roteiroImage(stay.image)} alt="" />
                <span>
                  {stay.name}
                  <small>Toque para escolher</small>
                </span>
              </button>
              <button
                type="button"
                className="inf"
                onClick={() =>
                  onDetail({
                    title: stay.name,
                    subtitle: "Como é este tipo de hospedagem",
                    description: stay.description,
                    image: stay.image,
                    gallery: stay.gallery,
                    chips: stay.benefits,
                    rows: [`Estimativa usada no orçamento: R$ ${stay.price} por diária (valor médio de referência)`],
                    actionLabel: "Escolher este tipo",
                    action: () => update({ stay: stay.id }),
                  })
                }
              >
                Ver detalhes
              </button>
            </div>
          ))}
        </div>

        <b className="lbl">Hospedagens{cityName ? ` em ${cityName}` : ""}</b>
        {cityName && places.length > 0 && !loading && (
          <p className="hint">Do mais perto ao mais longe dos seus passeios. A escolhida entra como primeira parada do roteiro.</p>
        )}
        <CityPlacesList
          icon="r-bed"
          places={places}
          loading={loading}
          error={error}
          cityName={cityName}
          loadingText={`Carregando hospedagens de ${cityName}...`}
          emptyText="Ainda não temos hospedagens cadastradas nesta cidade."
          selectLabel="Escolher"
          isSelected={isSelected}
          onSelect={chooseStay}
          onDetail={(place) =>
            onDetail?.(placeDetail(place, isSelected(place) ? "Tirar do roteiro" : "Escolher esta hospedagem", () => chooseStay(place)))
          }
        />
      </div>
    </div>
  );
}

export function TransportStep({ form, toggle, hidden = false }) {
  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-mover" hidden={hidden}>
      <div id="desloc">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="r-bus" />
            Deslocamento
          </span>
          <h2 className="title">
            Como você vai <em className="hl">se mover?</em>
          </h2>
          <p className="lead">
            Escolha os meios de transporte e veja estimativas, paradas e dicas para a região.
          </p>
        </div>
        <div className="cps">
          {transports.map((transport) => (
            <button
              className="cp"
              type="button"
              key={transport}
              aria-pressed={form.transports.includes(transport)}
              onClick={() => toggle("transports", transport)}
            >
              {transport}
            </button>
          ))}
        </div>
        {form.transports.length > 0 && (
          <div className="opts">
            {form.transports.map((transport, index) => (
              <article className="op" key={transport} style={{ "--i": index }}>
                <span className="hd">
                  <LegacyIcon name="r-bus" />
                  {transport}
                </span>
                <b>
                  {transport === "A pé" ? "Melhor para o centro" : `Opção de ${transport.toLowerCase()}`}
                </b>
                <small>
                  {transport === "A pé"
                    ? "Sem custo · use calçado confortável"
                    : `${10 + index * 7} min entre atrações`}
                </small>
                <span className="pr">
                  {transport === "A pé" ? "Grátis" : `estimativa R$ ${8 + index * 5}`}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
