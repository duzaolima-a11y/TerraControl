export default function InfoItem({
  label,
  value,
}) {
  return (
    <div>
      <span style={styles.label}>{label}</span>
      <strong style={styles.value}>
        {value ?? "---"}
      </strong>
    </div>
  );
}

const styles = {
  label: {
    display: "block",
    color: "#64748B",
    fontSize: 13,
    marginBottom: 4,
  },

  value: {
    color: "#0F172A",
    fontSize: 16,
  },
};