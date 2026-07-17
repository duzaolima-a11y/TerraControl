"use client";

import { useState } from "react";
import {
  btnCancelar,
  btnConfirmar,
  inputStyle,
  labelStyle,
  styles,
} from "./styles";

function Campo({
  label,
  name,
  type = "text",
  required = false,
  step,
  min,
  disabled = false,
  placeholder,
}) {
  return (
    <label style={labelStyle}>
      {label}

      <input
        name={name}
        type={type}
        required={required}
        step={step}
        min={min}
        disabled={disabled}
        placeholder={placeholder}
        style={{
          ...inputStyle,
          ...(disabled
            ? {
                background: "#F1F5F9",
                color: "#64748B",
                cursor: "not-allowed",
              }
            : {}),
        }}
      />
    </label>
  );
}

export default function PopupReserva({
  popup,
  onEnviar,
  onFechar,
}) {
  const [formaCompra, setFormaCompra] = useState("");

  if (!popup || popup.tipo !== "reserva") {
    return null;
  }

  const vendaAVista = formaCompra === "avista";
  const parcelada =
    formaCompra === "entrada_parcelas" ||
    formaCompra === "financiamento";

  return (
    <>
      <h2 style={styles.modalTitle}>
        Solicitar reserva
      </h2>

      <p style={styles.modalText}>
        Lote <strong>{popup.id}</strong> disponível.
        Preencha seus dados para contato.
      </p>

      <form onSubmit={onEnviar}>
        <Campo
          label="Nome"
          name="nome"
          required
        />

        <Campo
          label="Telefone"
          name="telefone"
          required
        />

        <Campo
          label="CPF"
          name="cpf"
        />

        <Campo
          label="E-mail"
          name="email"
          type="email"
        />

        <label style={labelStyle}>
          Forma de compra

          <select
            name="forma_compra"
            required
            value={formaCompra}
            onChange={(event) =>
              setFormaCompra(event.target.value)
            }
            style={inputStyle}
          >
            <option value="">
              Selecione
            </option>

            <option value="avista">
              À vista
            </option>

            <option value="entrada_parcelas">
              Entrada + parcelas
            </option>

            <option value="financiamento">
              Financiamento
            </option>
          </select>
        </label>

        <Campo
          label={
            vendaAVista
              ? "Valor pretendido para compra à vista"
              : "Entrada pretendida"
          }
          name="entrada"
          type="number"
          step="0.01"
          min="0"
          required={Boolean(formaCompra)}
          placeholder={
            vendaAVista
              ? "Informe o valor total pretendido"
              : "Informe o valor da entrada"
          }
        />

        <Campo
          label="Quantidade de parcelas"
          name="qtd_parcelas"
          type="number"
          min="1"
          required={parcelada}
          disabled={!parcelada}
          placeholder={
            parcelada
              ? "Informe a quantidade"
              : "Não se aplica à compra à vista"
          }
        />

        <label style={labelStyle}>
          Observação

          <textarea
            name="observacao"
            rows="3"
            style={{
              ...inputStyle,
              resize: "vertical",
            }}
          />
        </label>

        <div style={styles.modalActionsSticky}>
          <button
            type="button"
            onClick={onFechar}
            style={btnCancelar}
          >
            Cancelar
          </button>

          <button
            type="submit"
            style={btnConfirmar}
          >
            Solicitar reserva
          </button>
        </div>
      </form>
    </>
  );
}