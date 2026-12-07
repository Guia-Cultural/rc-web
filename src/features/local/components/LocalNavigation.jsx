import { useEffect, useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";

const links = [
  ["informacoes", "info", "Informações"],
  ["fotos", "image", "Fotos"],
  ["horarios", "clock", "Horários"],
  ["localizacao", "pin", "Localização"],
  ["avaliacoes", "star", "Avaliações"],
  ["feedbacks", "home", "Moradores"],
  ["destinos", "compass", "Outros locais"],
];

export default function LocalNavigation({ progress = 0, showResidents = true }) {
  const [activeId, setActiveId] = useState("informacoes");
  const visibleLinks = showResidents ? links : links.filter(([id]) => id !== "feedbacks");

  useEffect(() => {
    const sections = links
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="lnav" aria-label="Seções do local">
      <div className="wrap">
        <ul>
          {visibleLinks.map(([id, icon, label]) => (
            <li key={id}>
              <a href={`#${id}`} className={activeId === id ? "on" : undefined}>
                <LegacyIcon name={icon} />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <i className="lprog" style={{ width: `${progress}%` }} />
    </nav>
  );
}
