import LegacyIcon from "../../components/common/LegacyIcon";
import { resolveCategoryTheme } from "./exploreHelpers";

const DEFAULT_TAGS = [
  "História & Patrimônio",
  "Natureza & Ecoturismo",
  "Gastronomia & Sabores",
  "Arte & Museus",
  "Praias & Litoral",
  "Aventura & Trilhas",
  "Vida Urbana & Cultura",
];

export default function ExploreMarquee({ categories = [] }) {
  const names = categories.length ? categories.map((c) => c.name) : DEFAULT_TAGS;
  const items = [...names, ...names, ...names, ...names];

  return (
    <div className="exp-mq" aria-hidden="true">
      <div className="exp-mq__track">
        {items.map((name, idx) => {
          const theme = resolveCategoryTheme(name);
          return (
            <span className="exp-mq__item" key={`${name}-${idx}`}>
              <LegacyIcon name={theme.icon} />
              {name}
              <LegacyIcon name="star" className="exp-mq__sep" />
            </span>
          );
        })}
      </div>
    </div>
  );
}
