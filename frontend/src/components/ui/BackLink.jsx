import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { ArrowLeftIcon } from "./Icons";
import "../../styles/BackLink.css";

export default function BackLink({ to, children = "Volver", className = "" }) {
  const navigate = useNavigate();
  const cls = ["back-link", className].filter(Boolean).join(" ");

  if (to) {
    return (
      <Link to={to} className={cls}>
        <ArrowLeftIcon />
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={cls} onClick={() => navigate(-1)}>
      <ArrowLeftIcon />
      {children}
    </button>
  );
}

BackLink.propTypes = {
  to: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
};
