import { dataBR, moeda, texto } from "../formatadores";

export function templateReciboCompraVenda({ venda, cliente, lote, financeiro }) {
  const definitivo = financeiro.saldo <= 0;

  return `
    <div style="font-family: Arial, sans-serif; padding: 42px; line-height: 1.55; position: relative;">
      ${
        definitivo
          ? ""
          : `
          <div style="
            position:absolute;
            top:42%;
            left:50%;
            transform:translate(-50%,-50%) rotate(-35deg);
            font-size:76px;
            font-weight:900;
            color:rgba(220,38,38,.12);
            letter-spacing:6px;
          ">
            PROVISÓRIO
          </div>
        `
      }

      <div style="position:relative; z-index:1;">
        <h2 style="text-align:center; margin-bottom:28px;">
          INSTRUMENTO PARTICULAR DE COMPRA E VENDA DE IMÓVEL
        </h2>

        <p>
          Por este instrumento particular, de um lado como Promitente Vendedor(a),
          <strong>VENDEDOR A DEFINIR</strong>, e de outro lado como Promitente Comprador(a),
          <strong>${texto(cliente.nome)}</strong>, portador(a) do CPF nº
          <strong>${texto(cliente.cpf)}</strong>, RG nº <strong>${texto(cliente.rg)}</strong>,
          residente e domiciliado(a) em <strong>${texto(cliente.endereco)}</strong>,
          cidade de <strong>${texto(cliente.cidade)}</strong>/<strong>${texto(cliente.uf)}</strong>.
        </p>

        <p>
          <strong>OBJETO:</strong> 01 (um) terreno identificado como Quadra
          <strong>${texto(lote.quadra)}</strong>, Lote nº <strong>${texto(lote.lote)}</strong>,
          código <strong>${texto(venda.lote_id)}</strong>.
        </p>

        <p>
          <strong>PREÇO:</strong> O preço ajustado da presente transação é de
          <strong>${moeda(venda.valor_total)}</strong>, sendo entrada de
          <strong>${moeda(venda.entrada)}</strong>, total já recebido de
          <strong>${moeda(financeiro.recebido)}</strong> e saldo devedor de
          <strong>${moeda(financeiro.saldo)}</strong>.
        </p>

        <p>
          ${
            definitivo
              ? "Declaramos, para os devidos fins, a quitação total do valor ajustado."
              : "Este recibo é provisório e não representa quitação total da compra, existindo saldo financeiro pendente."
          }
        </p>

        <p style="margin-top:34px;">
          João Dourado - Bahia, ${dataBR(new Date())}.
        </p>

        <br/><br/>

        <div style="display:flex; justify-content:space-between; gap:40px;">
          <div style="text-align:center; flex:1;">
            ___________________________________<br/>
            Nome do Vendedor<br/>
            Vendedor
          </div>

          <div style="text-align:center; flex:1;">
            ___________________________________<br/>
            ${texto(cliente.nome)}<br/>
            Comprador
          </div>
        </div>

        <br/><br/>

        <div style="display:flex; justify-content:space-between; gap:40px;">
          <div style="flex:1;">
            Testemunha 1<br/>
            Nome: ___________________________<br/>
            RG: _____________________________
          </div>

          <div style="flex:1;">
            Testemunha 2<br/>
            Nome: ___________________________<br/>
            RG: _____________________________
          </div>
        </div>
      </div>
    </div>
  `;
}