export default function StatCard({
  titulo,
  valor,
  detalhe,
  icone,
  cor = "#0F172A",
}) {
  return (
    <div style={styles.card}>
      <div
        style={{
          ...styles.icon,
          color: cor,
          background: `${cor}18`,
        }}
      >
        {icone}
      </div>

      <div>
        <span style={styles.title}>{titulo}</span>

        <strong
          style={{
            ...styles.value,
            color: cor,
          }}
        >
          {valor}
        </strong>

        {detalhe && (
          <span style={styles.detail}>{detalhe}</span>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: "grid",
    gridTemplateColumns: "44px 1fr",
    gap: 10,
    alignItems: "center",
    background: "#F8FAFC",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 13,
  },

  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    display: "grid",
    placeItems: "center",
    fontSize: 20,
  },

  title: {
    display: "block",
    color: "#64748B",
    fontSize: 12,
    fontWeight: 800,
  },

  value: {
    display: "block",
    marginTop: 4,
    fontSize: 21,
  },

  detail: {
    display: "block",
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
  },
};