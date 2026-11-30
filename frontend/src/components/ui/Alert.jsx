import "../../styles/Alert.css";
import PropTypes from "prop-types";

export default function Alert({ variant = "info", className = "", children }) {
  return (
    <div
      className={["alert", `alert--${variant}`, className].filter(Boolean).join(" ")}
      role={variant === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(["info", "success", "error"]),
  className: PropTypes.string,
  children: PropTypes.node,
};
