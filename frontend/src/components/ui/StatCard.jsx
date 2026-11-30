import { Link } from "react-router-dom";
import "../../styles/StatCard.css";
import PropTypes from "prop-types";

export default function StatCard({ label, value, hint, to, className = "" }) {
  const classes = ["stat-card", to && "stat-card--link", className].filter(Boolean).join(" ");
  const body = (
    <>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{typeof value === "number" ? value.toLocaleString("es-MX") : value}</strong>
      {hint && <span className="stat-card__hint">{hint}</span>}
    </>
  );
  return to ? <Link to={to} className={classes}>{body}</Link> : <div className={classes}>{body}</div>;
}
export function StatGrid({ children, columns = 4 }) {
  return <div className={`stat-grid stat-grid--${columns}`}>{children}</div>;
}

StatCard.propTypes = {
  label: PropTypes.node.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  hint: PropTypes.node,
  to: PropTypes.string,
  className: PropTypes.string,
};

StatGrid.propTypes = {
  children: PropTypes.node,
  columns: PropTypes.number,
};
