import { btnFechar, styles } from "./styles";

export default function PopupSucesso({ sucessoReserva, onFechar }) {
  if (!sucessoReserva) return null;

  return (
    <div style={styles.modalBackdrop}>
      <div style={styles.popup}>
        <h2 style={styles.modalTitle}>Solicitação enviada com sucesso!</h2>
        <p style={styles.modalText}>Em breve um corretor entrará em contato.</p>
        <p style={styles.protocolo}>Protocolo: {sucessoReserva.protocolo}</p>
        <button onClick={onFechar} style={btnFechar}>Fechar</button>
      </div>
    </div>
  );
}
