export default function Card({
  children,
  style,
  padding = 16,
}) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "#E5E7EB",
        borderRadius: 16,
        padding,
        boxShadow: "0 8px 20px rgba(15,23,42,.05)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}