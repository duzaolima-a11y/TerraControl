import { styles } from "./styles";

export default function CardResumo({ titulo, valor, cor }) {
  return (
    <div style={styles.summaryCard}>
      <div style={styles.summaryTitle}>{titulo}</div>
      <div style={{ ...styles.summaryValue, color: cor }}>{valor}</div>
    </div>
  );
}
