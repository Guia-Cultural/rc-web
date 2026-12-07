import LegacyIcon from "../../../components/common/LegacyIcon";
import { STAY_OPTIONS_BY_TYPE } from "../data/brazilMapData";
import { roteiroImage } from "../data/images";
import { foodPreferences, groupSizes, meals, stays, transports } from "../data/roteiroData";
import { stayUnits } from "../utils/tripPlanner";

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

export function FoodStep({ form, toggle, hidden = false }) {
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
            Marque as refeições do dia e suas preferências gastronômicas. Pode pular.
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

        {form.meals.length > 0 && (
          <div className="opts">
            {form.meals.map((meal, index) => (
              <article className="op" key={meal} style={{ "--i": index }}>
                <span className="hd">
                  <LegacyIcon name="r-fork" />
                  {meal}
                </span>
                <b>{form.food[index % Math.max(form.food.length, 1)] || "Sabores da região"}</b>
                <small>{["07:30", "12:30", "16:30", "20:00"][meals.indexOf(meal)]}</small>
                <span className="pr">cerca de R$ {22 + index * 12} por pessoa</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StayStep({ form, update, onDetail, hidden = false }) {
  const stayOptions = form.stay ? STAY_OPTIONS_BY_TYPE[form.stay] || [] : [];
  const activeStayMeta = stays.find((s) => s.id === form.stay);
  const groupCount = groupSizes[form.group] ?? 1;
  const units = stayUnits(form.stay, groupCount);
  const nights = Math.max(Number(form.days || 1) - 1, 1);
  // Só compara com o orçamento quando a hospedagem foi digitada à mão (senão ela é calculada daqui)
  const manualLodging = (form.costsManual || []).includes("lodging") ? Number(form.costs?.lodging || 0) : 0;
  const maxNightBudget = manualLodging > 0 ? (manualLodging * groupCount) / nights / units : 0;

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
            Escolha o tipo de hospedagem e compare diárias com o orçamento informado. As opções são referências
            ilustrativas de preço, não estabelecimentos reais.
          </p>
        </div>

        <div className="tcards">
          {stays.map((stay) => (
            <div className="tcw" key={stay.id}>
              <button
                className="tc"
                type="button"
                aria-pressed={form.stay === stay.id}
                onClick={() => update({ stay: stay.id, stayOptionName: "" })}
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
                    rows: [
                      `Faixa média: R$ ${stay.price} por diária`,
                      `${form.days} diárias: R$ ${(stay.price * form.days).toLocaleString("pt-BR")}`,
                    ],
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

        {form.stay ? (
          <div className="opts">
            {stayOptions.map((opt, idx) => {
              const selected =
                form.stayOptionName === opt.id || (!form.stayOptionName && idx === 0);
              const fitsBudget = maxNightBudget > 0 ? opt.price <= maxNightBudget : null;
              return (
                <div
                  className="op"
                  key={opt.id}
                  style={{ "--i": idx }}
                  aria-pressed={selected}
                >
                  <span className="hd">
                    <LegacyIcon name="r-bed" />
                    {activeStayMeta?.name || form.stay}
                  </span>
                  <b>{opt.name}</b>
                  <small>Opção de referência (ilustrativa)</small>
                  <span className="pr">R$ {opt.price} por diária</span>
                  <small>
                    {nights} {nights === 1 ? "noite" : "noites"} × {units} {units === 1 ? "unidade" : "unidades"} = R${" "}
                    {(opt.price * nights * units).toLocaleString("pt-BR")} (R${" "}
                    {Math.round((opt.price * nights * units) / groupCount).toLocaleString("pt-BR")} por pessoa)
                  </small>
                  {fitsBudget === true ? (
                    <span className="ok">Cabe no orçamento informado</span>
                  ) : null}
                  {fitsBudget === false ? (
                    <span className="ok no">Acima do orçamento informado</span>
                  ) : null}
                  <div className="acf">
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => update({ stay: form.stay, stayOptionName: opt.id })}
                    >
                      {selected ? "Escolhida" : "Escolher"}
                    </button>
                    <button
                      type="button"
                      className="btn sm ghost"
                      onClick={() =>
                        onDetail({
                          title: opt.name,
                          subtitle: `${activeStayMeta?.name || form.stay} · opção de referência (ilustrativa)`,
                          description: activeStayMeta?.description || "",
                          image: activeStayMeta?.image,
                          gallery: activeStayMeta?.gallery,
                          chips: activeStayMeta?.benefits,
                          rows: [
                            `Diária: R$ ${opt.price}`,
                            `${form.days} diárias: R$ ${(opt.price * form.days).toLocaleString("pt-BR")}`,
                            "Check-in / check-out: 14h / 12h",
                          ],
                          actionLabel: "Escolher esta hospedagem",
                          action: () => update({ stay: form.stay, stayOptionName: opt.id }),
                        })
                      }
                    >
                      Ver fotos
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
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
