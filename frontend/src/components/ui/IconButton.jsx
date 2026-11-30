import "../../styles/IconButton.css";
import PropTypes from "prop-types";

/**
 * Props
 *  label:   nombre accesible (obligatorio, no hay texto visible)
 *  variant: "ghost" | "soft"
 *  size:    "sm" | "md" | "lg"
 *  ...rest: props nativas de <button> (onClick, disabled…)
 */
export default function IconButton({
  label,
  variant = "ghost",
  size = "md",
  className = "",
  type = "button",
  children,
  ...rest
}) {
  const classes = ["icon-btn", `icon-btn--${variant}`, `icon-btn--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} aria-label={label} {...rest}>
      {children}
    </button>
  );
}

IconButton.propTypes = {
  label: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(["ghost", "soft"]),
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  className: PropTypes.string,
  type: PropTypes.oneOf(["button", "submit", "reset"]),
  children: PropTypes.node,
};
