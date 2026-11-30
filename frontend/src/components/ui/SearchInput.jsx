import BaseInput from "./BaseInput";
import { SearchIcon } from "./Icons";
import "../../styles/ListToolbar.css";
import PropTypes from "prop-types";

export default function SearchInput({ value, onChange, placeholder = "Buscar…", label = "Buscar", className = "", ...rest }) {
  return (
    <BaseInput
      type="search"
      aria-label={label}
      placeholder={placeholder}
      icon={<SearchIcon />}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={["search-input", className].filter(Boolean).join(" ")}
      {...rest}
    />
  );
}

SearchInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  label: PropTypes.string,
  className: PropTypes.string,
};
