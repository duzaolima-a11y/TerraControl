export default function ActionButton({
  children,
  variante = "primary",
  disabled = false,
  type = "button",
  onClick,
  style,
}) {
  const config =
    variantes[variante] || variantes.primary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: config.border,
        background: config.background,
        color: config.color,
        fontWeight: 900,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.65 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

const variantes = {
  primary: {
    background: "#0F4C81",
    color: "#FFFFFF",
    border: "#0F4C81",
  },

  success: {
    background: "#16A34A",
    color: "#FFFFFF",
    border: "#16A34A",
  },

  warning: {
    background: "#F59E0B",
    color: "#FFFFFF",
    border: "#F59E0B",
  },

  danger: {
    background: "#DC2626",
    color: "#FFFFFF",
    border: "#DC2626",
  },

  purple: {
    background: "#7C3AED",
    color: "#FFFFFF",
    border: "#7C3AED",
  },

  secondary: {
    background: "#FFFFFF",
    color: "#0F4C81",
    border: "#CBD5E1",
  },
};