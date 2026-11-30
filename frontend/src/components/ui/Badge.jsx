import "../../styles/Badge.css";
import PropTypes from "prop-types";

export default function Badge({ tone = "teal", size = "md", icon, className = "", children }) {
  const classes = ["badge", `badge--${tone}`, size === "sm" && "badge--sm", className].filter(Boolean).join(" ");
  return (
    <span className={classes}>
      {icon && <span className="badge__icon">{icon}</span>}
      {children}
    </span>
  );
}

Badge.propTypes = {
  tone: PropTypes.oneOf(["teal", "success", "warning", "danger", "neutral"]),
  size: PropTypes.oneOf(["sm", "md"]),
  icon: PropTypes.node,
  className: PropTypes.string,
  children: PropTypes.node,
};
