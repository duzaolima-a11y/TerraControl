import { dataBR, moeda, texto } from "../formatadores";

export function templateReciboParcela({
  venda,
  cliente,
  lote,
  parcela,
  recebimento,
  parcelasRestantes,
}) {
  const quitada = parcela.status === "quitada";

  return `
    <div
      style="
        font-family: Arial, sans-serif;
        padding: 42px;
        line-height: 1.55;
        color: #111827;
      "
    >
      <h1
        style="
          text-align: center;
          margin: 0 0 6px 0;
          font-size: 26px;
        "
      >
        RECIBO DE PAGAMENTO
      </h1>

      <p
        style="
          text-align: center;
          margin: 0 0 28px 0;
          color: #64748b;
        "
      >
        TerraControl — Gestão de Loteamentos
      </p>

      <hr style="border: 0; border-top: 1px solid #cbd5e1; margin-bottom: 26px;" />

      <p>
        Recebemos de
        <strong>${texto(cliente?.nome)}</strong>,
        CPF nº <strong>${texto(cliente?.cpf)}</strong>,
        a importância de
        <strong>${moeda(recebimento.valor)}</strong>,
        referente ao pagamento
        ${quitada ? "e quitação" : "parcial"}
        da parcela nº
        <strong>${parcela.numero}</strong>
        da venda do lote
        <strong>${texto(venda.lote_id)}</strong>.
      </p>

      <div
        style="
          margin: 24px 0;
          padding: 18px;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          background: #f8fafc;
        "
      >
        <p style="margin: 6px 0;">
          <strong>Quadra:</strong> ${texto(lote?.quadra)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Lote:</strong> ${texto(lote?.lote)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Parcela:</strong> ${parcela.numero}
        </p>

        <p style="margin: 6px 0;">
          <strong>Valor recebido:</strong> ${moeda(recebimento.valor)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Forma de pagamento:</strong>
          ${formatarFormaPagamento(recebimento.forma_pagamento)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Data do recebimento:</strong>
          ${dataBR(recebimento.data_recebimento)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Situação da parcela:</strong>
          ${quitada ? "Quitada" : "Pagamento parcial"}
        </p>

        <p style="margin: 6px 0;">
          <strong>Saldo restante da parcela:</strong>
          ${moeda(parcela.saldo)}
        </p>

        <p style="margin: 6px 0;">
          <strong>Parcelas não quitadas restantes:</strong>
          ${parcelasRestantes}
        </p>
      </div>

      ${
        quitada
          ? `
            <p>
              Declaramos quitada a parcela nº
              <strong>${parcela.numero}</strong>,
              restando
              <strong>${parcelasRestantes}</strong>
              parcela(s) não quitada(s).
            </p>
          `
          : `
            <p>
              Este recibo comprova apenas o pagamento parcial realizado.
              A parcela permanece com saldo de
              <strong>${moeda(parcela.saldo)}</strong>.
            </p>
          `
      }

      ${
        recebimento.observacao
          ? `
            <p>
              <strong>Observação:</strong>
              ${recebimento.observacao}
            </p>
          `
          : ""
      }

      <p style="margin-top: 34px;">
        João Dourado - Bahia, ${dataBR(recebimento.data_recebimento)}.
      </p>

      <div style="margin-top: 70px; text-align: center;">
        _______________________________________<br />
        Assinatura do responsável
      </div>
    </div>
  `;
}

function formatarFormaPagamento(valor) {
  const formas = {
    pix: "PIX",
    dinheiro: "Dinheiro",
    boleto: "Boleto",
    cartao: "Cartão",
    transferencia: "Transferência",
  };

  return formas[valor] || valor || "---";
}