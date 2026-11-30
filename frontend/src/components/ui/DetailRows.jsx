import "../../styles/DetailRows.css";
import PropTypes from "prop-types";

export default function DetailRows({ items, className = "" }) {
  return (
    <dl className={["detail-rows", className].filter(Boolean).join(" ")}>
      {items.map(({ label, value }) => (
        <div className="detail-rows__row" key={label}>
          <dt>{label}</dt>
          <dd>{value === null || value === undefined || value === "" ? <span className="detail-rows__empty">No especificado</span> : value}</dd>
        </div>
      ))}
    </dl>
  );
}

DetailRows.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.node,
    })
  ).isRequired,
  className: PropTypes.string,
};
