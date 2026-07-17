import { styles } from "./styles";

export default function Info({ label, valor }) {
  return (
    <p style={styles.infoLine}>
      <strong>{label}:</strong> {valor}
    </p>
  );
}
