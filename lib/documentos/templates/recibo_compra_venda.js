import {
  dataBR,
  moeda,
  texto,
} from "../formatadores";

export function templateReciboCompraVenda({
  venda,
  cliente,
  lote,
  financeiro,
}) {
  const definitivo =
    financeiro.saldo <= 0;

  const vendaAVista =
    Number(venda.qtd_parcelas || 0) === 0;

  const textoFinanceiro = vendaAVista
    ? `
      <p>
        <strong>PREÇO:</strong>
        O preço ajustado da presente transação é de
        <strong>${moeda(
          financeiro.valor_total
        )}</strong>,
        negociado para pagamento à vista.
      </p>

      <p>
        Total efetivamente recebido:
        <strong>${moeda(
          financeiro.recebido
        )}</strong>.
        Saldo devedor:
        <strong>${moeda(
          financeiro.saldo
        )}</strong>.
      </p>
    `
    : `
      <p>
        <strong>PREÇO:</strong>
        O preço ajustado da presente transação é de
        <strong>${moeda(
          financeiro.valor_total
        )}</strong>,
        com entrada negociada de
        <strong>${moeda(
          financeiro.entrada_negociada
        )}</strong>.
      </p>

      <p>
        Total efetivamente recebido:
        <strong>${moeda(
          financeiro.recebido
        )}</strong>.
        Saldo devedor:
        <strong>${moeda(
          financeiro.saldo
        )}</strong>.
      </p>
    `;

  return `
    <div
      style="
        font-family: Arial, sans-serif;
        padding: 42px;
        line-height: 1.55;
        position: relative;
      "
    >
      ${
        definitivo
          ? ""
          : `
            <div
              style="
                position:absolute;
                top:42%;
                left:50%;
                transform:
                  translate(-50%,-50%)
                  rotate(-35deg);
                font-size:76px;
                font-weight:900;
                color:rgba(220,38,38,.12);
                letter-spacing:6px;
              "
            >
              PROVISÓRIO
            </div>
          `
      }

      <div
        style="
          position:relative;
          z-index:1;
        "
      >
        <h2
          style="
            text-align:center;
            margin-bottom:28px;
          "
        >
          ${
            definitivo
              ? "RECIBO DEFINITIVO DE COMPRA E VENDA DE IMÓVEL"
              : "RECIBO PROVISÓRIO DE COMPRA E VENDA DE IMÓVEL"
          }
        </h2>

        <p>
          Por este instrumento particular,
          de um lado como Promitente Vendedor(a),
          <strong>VENDEDOR A DEFINIR</strong>,
          e de outro lado como Promitente Comprador(a),
          <strong>${texto(
            cliente?.nome
          )}</strong>,
          portador(a) do CPF nº
          <strong>${texto(
            cliente?.cpf
          )}</strong>,
          RG nº
          <strong>${texto(
            cliente?.rg
          )}</strong>,
          residente e domiciliado(a) em
          <strong>${texto(
            cliente?.endereco
          )}</strong>,
          cidade de
          <strong>${texto(
            cliente?.cidade
          )}</strong>/
          <strong>${texto(
            cliente?.uf
          )}</strong>.
        </p>

        <p>
          <strong>OBJETO:</strong>
          01 (um) terreno identificado como Quadra
          <strong>${texto(
            lote?.quadra
          )}</strong>,
          Lote nº
          <strong>${texto(
            lote?.lote
          )}</strong>,
          código
          <strong>${texto(
            venda?.lote_id
          )}</strong>.
        </p>

        ${textoFinanceiro}

        <p>
          ${
            definitivo
              ? "Declaramos, para os devidos fins, o recebimento integral do preço ajustado e a quitação total da obrigação financeira referente à presente compra e venda."
              : "Este recibo é provisório e não representa quitação total da compra, permanecendo saldo financeiro pendente."
          }
        </p>

        <p style="margin-top:34px;">
          João Dourado - Bahia,
          ${dataBR(new Date())}.
        </p>

        <br/><br/>

        <div
          style="
            display:flex;
            justify-content:space-between;
            gap:40px;
          "
        >
          <div
            style="
              text-align:center;
              flex:1;
            "
          >
            ___________________________________<br/>
            Nome do Vendedor<br/>
            Vendedor
          </div>

          <div
            style="
              text-align:center;
              flex:1;
            "
          >
            ___________________________________<br/>
            ${texto(cliente?.nome)}<br/>
            Comprador
          </div>
        </div>

        <br/><br/>

        <div
          style="
            display:flex;
            justify-content:space-between;
            gap:40px;
          "
        >
          <div style="flex:1;">
            Testemunha 1<br/>
            Nome:
            ___________________________<br/>
            RG:
            _____________________________
          </div>

          <div style="flex:1;">
            Testemunha 2<br/>
            Nome:
            ___________________________<br/>
            RG:
            _____________________________
          </div>
        </div>
      </div>
    </div>
  `;
}