export default function Loading({
  texto = "Carregando...",
}) {
  return (
    <div style={styles.box}>
      <span style={styles.spinner} />
      <span>{texto}</span>
    </div>
  );
}

const styles = {
  box: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    color: "#64748B",
    fontWeight: 800,
  },

  spinner: {
    width: 18,
    height: 18,
    borderRadius: "50%",
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    borderTopColor: "#0F4C81",
  },
};