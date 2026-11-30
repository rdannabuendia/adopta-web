import "../../styles/Card.css";
import PropTypes from "prop-types";

export default function Card({ padded = false, className = "", children, ...rest }) {
  const classes = ["card", padded && "card--padded", className].filter(Boolean).join(" ");
  return (
    <section className={classes} {...rest}>
      {children}
    </section>
  );
}

Card.propTypes = {
  padded: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};
