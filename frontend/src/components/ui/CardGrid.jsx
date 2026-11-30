import "../../styles/MediaCard.css";
import PropTypes from "prop-types";

export default function CardGrid({ children, className = "" }) {
  return <div className={["card-grid", className].filter(Boolean).join(" ")}>{children}</div>;
}

CardGrid.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};
