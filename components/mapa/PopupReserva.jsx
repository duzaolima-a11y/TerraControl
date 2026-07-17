import { btnCancelar, btnConfirmar, inputStyle, labelStyle, styles } from "./styles";

function Campo({ label, name, type = "text", required = false, step }) {
  return (
    <label style={labelStyle}>
      {label}
      <input name={name} type={type} required={required} step={step} style={inputStyle} />
    </label>
  );
}

export default function PopupReserva({ popup, onEnviar, onFechar }) {
  if (!popup || popup.tipo !== "reserva") return null;

  return (
    <>
      <h2 style={styles.modalTitle}>Solicitar reserva</h2>
      <p style={styles.modalText}>Lote <strong>{popup.id}</strong> disponível. Preencha seus dados para contato.</p>
      <form onSubmit={onEnviar}>
        <Campo label="Nome" name="nome" required />
        <Campo label="Telefone" name="telefone" required />
        <Campo label="CPF" name="cpf" />
        <Campo label="E-mail" name="email" type="email" />

        <label style={labelStyle}>
          Forma de compra
          <select name="forma_compra" required style={inputStyle}>
            <option value="">Selecione</option>
            <option value="avista">À vista</option>
            <option value="entrada_parcelas">Entrada + parcelas</option>
            <option value="financiamento">Financiamento</option>
          </select>
        </label>

        <Campo label="Entrada pretendida" name="entrada" type="number" step="0.01" />
        <Campo label="Quantidade de parcelas" name="qtd_parcelas" type="number" />

        <label style={labelStyle}>
          Observação
          <textarea name="observacao" rows="3" style={{ ...inputStyle, resize: "vertical" }} />
        </label>

        <div style={styles.modalActionsSticky}>
            <button type="button" onClick={onFechar} style={btnCancelar}>
              Cancelar
            </button>

            <button type="submit" style={btnConfirmar}>
              Solicitar reserva
            </button>
        </div>
      </form>
    </>
  );
}
