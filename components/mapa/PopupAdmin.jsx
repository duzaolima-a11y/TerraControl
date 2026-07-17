import Info from "./Info";
import {
  btnAprovar,
  btnCancelarVermelho,
  btnFechar,
  styles,
} from "./styles";

function moeda(valor) {
  return valor
    ? Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      })
    : "---";
}

function dataBR(valor) {
  return valor ? new Date(valor).toLocaleDateString("pt-BR") : "---";
}

export default function PopupAdmin({
  popup,
  onFechar,
  onAprovar,
  onCancelar,
  onAbrirVenda,
}) {
  if (!popup || popup.tipo !== "admin") return null;

  const textoStatus = popup?.status
    ? popup.status.charAt(0).toUpperCase() + popup.status.slice(1)
    : "";

  return (
    <>
      <h2 style={styles.modalTitle}>Informações do lote</h2>

      <Info label="Lote" valor={popup.id} />
      <Info label="Status" valor={textoStatus} />
      <Info label="Quadra" valor={popup.quadra || "---"} />
      <Info label="Nº Lote" valor={popup.lote || "---"} />

      {popup.status === "reservado" && (
        <>
          <h3 style={styles.sectionTitle}>Dados da reserva</h3>

          <Info label="Reserva ID" valor={popup.reserva_id || "---"} />
          <Info label="Interessado" valor={popup.reserva_nome || popup.cliente || "---"} />
          <Info label="CPF" valor={popup.reserva_cpf || popup.cpf || "---"} />
          <Info label="Telefone" valor={popup.reserva_telefone || popup.telefone || "---"} />
          <Info label="E-mail" valor={popup.reserva_email || "---"} />
          <Info label="Forma de compra" valor={popup.forma_compra || "---"} />
          <Info label="Entrada" valor={moeda(popup.reserva_entrada)} />
          <Info label="Parcelas" valor={popup.reserva_qtd_parcelas || "---"} />
          <Info label="Observação" valor={popup.reserva_observacao || "---"} />
        </>
      )}

      {popup.status === "vendido" && (
        <>
          <h3 style={styles.sectionTitle}>Dados da venda</h3>

          <Info label="Cliente" valor={popup.cliente || "---"} />
          <Info label="CPF" valor={popup.cpf || "---"} />
          <Info label="Telefone" valor={popup.telefone || "---"} />
          <Info label="Valor Total" valor={moeda(popup.valor_total)} />
          <Info label="Entrada" valor={moeda(popup.entrada)} />
          <Info label="Parcelas" valor={popup.qtd_parcelas || "---"} />
          <Info label="Data da venda" valor={dataBR(popup.data_venda)} />
        </>
      )}

      <div style={styles.modalActions}>
        {popup.reserva_id && popup.status === "reservado" && (
          <>
            <button
              onClick={() => onAprovar(popup.reserva_id)}
              style={btnAprovar}
            >
              Aprovar
            </button>

            <button
              onClick={() => onCancelar(popup.reserva_id)}
              style={btnCancelarVermelho}
            >
              Cancelar
            </button>
          </>
        )}

        {popup.status === "vendido" && popup.venda_id && (
          <button
            onClick={() => onAbrirVenda(popup.venda_id)}
            style={btnAprovar}
          >
            Abrir Venda
          </button>
        )}

        <button onClick={onFechar} style={btnFechar}>
          Fechar
        </button>
      </div>
    </>
  );
}