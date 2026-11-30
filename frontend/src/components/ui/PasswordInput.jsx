import { useState } from "react";
import BaseInput from "./BaseInput";
import { EyeIcon, EyeOffIcon, LockIcon } from "./Icons";
import PropTypes from "prop-types";

/**
 * Input de contraseña con botón mostrar/ocultar.
 * Acepta las mismas props que BaseInput (menos type / icon / iconRight).
 */
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <BaseInput
      {...props}
      type={visible ? "text" : "password"}
      icon={<LockIcon />}
      iconRight={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
        >
          {visible ? <EyeIcon /> : <EyeOffIcon />}
        </button>
      }
    />
  );
}

PasswordInput.propTypes = {
  label: PropTypes.node,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
  hint: PropTypes.node,
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  id: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  autoComplete: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
};
