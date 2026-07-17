export default function EmptyState({
  titulo = "Nenhum registro encontrado",
  descricao,
  icone = "📭",
}) {
  return (
    <div style={styles.box}>
      <div style={styles.icon}>{icone}</div>

      <strong style={styles.title}>{titulo}</strong>

      {descricao && (
        <p style={styles.description}>{descricao}</p>
      )}
    </div>
  );
}

const styles = {
  box: {
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    padding: 28,
    borderRadius: 14,
    background: "#F8FAFC",
    color: "#64748B",
  },

  icon: {
    fontSize: 28,
    marginBottom: 8,
  },

  title: {
    color: "#334155",
  },

  description: {
    margin: "5px 0 0",
    fontSize: 13,
  },
};