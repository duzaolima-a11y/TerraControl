import Card from "./Card";

export default function SectionCard({
  titulo,
  subtitulo,
  icone,
  actions,
  children,
  style,
  contentStyle,
}) {
  return (
    <Card style={style}>
      <div style={styles.header}>
        <div style={styles.titleArea}>
          <h3 style={styles.title}>
            {icone ? `${icone} ` : ""}
            {titulo}
          </h3>

          {subtitulo && (
            <p style={styles.subtitle}>{subtitulo}</p>
          )}
        </div>

        {actions && (
          <div style={styles.actions}>{actions}</div>
        )}
      </div>

      <div style={contentStyle}>{children}</div>
    </Card>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 14,
  },

  titleArea: {
    minWidth: 0,
  },

  title: {
    margin: 0,
    fontSize: 18,
    color: "#0F172A",
  },

  subtitle: {
    margin: "5px 0 0 0",
    color: "#64748B",
    fontSize: 14,
  },

  actions: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
};