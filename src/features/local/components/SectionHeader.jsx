import LegacyIcon from "../../../components/common/LegacyIcon";

export default function SectionHeader({
  icon,
  badge,
  children,
  lead,
  split = false,
  action,
  titleClassName = "",
}) {
  return (
    <div className={`sh rv ${split ? "split" : ""}`}>
      <div>
        <span className="badge"><LegacyIcon name={icon} />{badge}</span>
        <h2 className={`title ${titleClassName}`.trim()}>{children}</h2>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}
