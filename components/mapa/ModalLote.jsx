import PopupAdmin from "./PopupAdmin";
import PopupReserva from "./PopupReserva";
import Info from "./Info";
import { btnConfirmar, btnFechar, styles } from "./styles";

export default function ModalLote({ popup, onFechar, onEnviarReserva, onAprovarReserva, onCancelarReserva, onAbrirVenda, onAbrirReserva }) {
  if (!popup) return null;

  const textoStatus = popup?.status ? popup.status.charAt(0).toUpperCase() + popup.status.slice(1) : "";

  return (
    <div style={styles.modalBackdrop}>
      <div style={{ ...styles.popup, width: popup.tipo === "reserva" ? 500 : 430 }}>
        {popup.tipo === "admin" && (
          <PopupAdmin popup={popup} onFechar={onFechar} onAprovar={onAprovarReserva} onCancelar={onCancelarReserva} onAbrirVenda={onAbrirVenda} />
        )}

        {popup.tipo === "reserva" && (
          <PopupReserva popup={popup} onEnviar={onEnviarReserva} onFechar={onFechar} />
        )}

        {popup.tipo === "status" && (
          <>
            <h2 style={styles.modalTitle}>Status do lote</h2>
            <Info label="Lote" valor={popup.id} />
            <Info label="Status" valor={textoStatus} />
            <Info label="Quadra" valor={popup.quadra || "---"} />
            <Info label="Nº do Lote" valor={popup.lote || "---"} />

            <div style={styles.modalActions}>
              {popup.status === "disponivel" && (
                <button
                  onClick={() =>
                    onAbrirReserva({
                      ...popup,
                      tipo: "reserva",
                    })
                  }
                  style={btnConfirmar}
                >
                  Reservar
                </button>
              )}

              <button onClick={onFechar} style={btnFechar}>
                Fechar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
