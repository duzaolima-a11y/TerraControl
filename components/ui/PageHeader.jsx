export default function PageHeader({
  titulo,
  subtitulo,
  badge,
  actions,
}) {
  return (
    <header style={styles.header}>
      <div>
        {badge && <span style={styles.badge}>{badge}</span>}

        <h2 style={styles.title}>{titulo}</h2>

        {subtitulo && (
          <p style={styles.subtitle}>{subtitulo}</p>
        )}
      </div>

      {actions && (
        <div style={styles.actions}>{actions}</div>
      )}
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 18,
  },

  badge: {
    display: "inline-block",
    marginBottom: 7,
    padding: "5px 9px",
    borderRadius: 999,
    background: "#E0F2FE",
    color: "#0369A1",
    fontSize: 12,
    fontWeight: 900,
  },

  title: {
    margin: 0,
    fontSize: 28,
    color: "#0F172A",
  },

  subtitle: {
    margin: "6px 0 0 0",
    color: "#64748B",
  },

  actions: {
    display: "flex",
    gap: 9,
    flexWrap: "wrap",
  },
};