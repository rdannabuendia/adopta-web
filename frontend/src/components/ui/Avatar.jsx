import "../../styles/Avatar.css";
import PropTypes from "prop-types";

/** Foto, si no hay foto se toma la inicial del nombre */
export default function Avatar({ name = "", src, size = "md", className = "" }) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";

  return (
    <span className={["avatar", `avatar--${size}`, className].filter(Boolean).join(" ")} aria-hidden="true">
      {src ? <img src={src} alt="" /> : initial}
    </span>
  );
}

Avatar.propTypes = {
  name: PropTypes.string,
  src: PropTypes.string,
  size: PropTypes.oneOf(["sm", "md", "lg", "xl"]),
  className: PropTypes.string,
};
