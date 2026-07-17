import { dataBR, moeda, texto } from "../formatadores";

export function templateContratoCompraVenda({
  venda,
  cliente,
  lote,
  financeiro,
  parcelas,
}) {
  const listaParcelas = Array.isArray(parcelas)
    ? parcelas
    : [];

  const primeiroVencimento =
    listaParcelas[0]?.vencimento || null;

  const ultimoVencimento =
    listaParcelas.length > 0
      ? listaParcelas[listaParcelas.length - 1]?.vencimento
      : null;

  return `
    <div
      style="
        font-family: Arial, sans-serif;
        padding: 42px;
        line-height: 1.55;
        color: #111827;
        position: relative;
      "
    >
      <h1
        style="
          text-align: center;
          margin: 0 0 26px 0;
          font-size: 24px;
        "
      >
        INSTRUMENTO PARTICULAR DE COMPRA E VENDA DE IMÓVEL
      </h1>

      <p>
        Pelo presente instrumento particular, de um lado, como
        <strong>PROMITENTE VENDEDOR</strong>,
        <strong>VENDEDOR A DEFINIR</strong>, e, de outro lado, como
        <strong>PROMITENTE COMPRADOR</strong>,
        <strong>${texto(cliente?.nome)}</strong>,
        inscrito(a) no CPF sob o nº
        <strong>${texto(cliente?.cpf)}</strong>,
        portador(a) do RG nº
        <strong>${texto(cliente?.rg)}</strong>,
        estado civil
        <strong>${texto(cliente?.estado_civil)}</strong>,
        profissão
        <strong>${texto(cliente?.profissao)}</strong>,
        residente e domiciliado(a) em
        <strong>${texto(cliente?.endereco)}</strong>,
        na cidade de
        <strong>${texto(cliente?.cidade)}</strong>/
        <strong>${texto(cliente?.uf)}</strong>,
        têm entre si justo e contratado o que segue.
      </p>

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA PRIMEIRA — DO OBJETO
      </h2>

      <p>
        O presente contrato tem por objeto a compra e venda do imóvel
        identificado como lote
        <strong>${texto(lote?.lote)}</strong>,
        da quadra
        <strong>${texto(lote?.quadra)}</strong>,
        código
        <strong>${texto(venda?.lote_id)}</strong>,
        pertencente ao empreendimento
        <strong>EMPREENDIMENTO A DEFINIR</strong>.
      </p>

      <div
        style="
          margin: 18px 0;
          padding: 16px;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          background: #f8fafc;
        "
      >
        <p style="margin: 5px 0;">
          <strong>Área:</strong>
          ${formatarMedida(lote?.area)} m²
        </p>

        <p style="margin: 5px 0;">
          <strong>Frente:</strong>
          ${formatarMedida(lote?.frente)} m
        </p>

        <p style="margin: 5px 0;">
          <strong>Fundo:</strong>
          ${formatarMedida(lote?.fundo)} m
        </p>

        <p style="margin: 5px 0;">
          <strong>Lado esquerdo:</strong>
          ${formatarMedida(lote?.lado_esquerdo)} m
        </p>

        <p style="margin: 5px 0;">
          <strong>Lado direito:</strong>
          ${formatarMedida(lote?.lado_direito)} m
        </p>
      </div>

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA SEGUNDA — DO PREÇO E PAGAMENTO
      </h2>

      <p>
        O preço certo e ajustado da presente transação é de
        <strong>${moeda(venda?.valor_total)}</strong>,
        sendo paga uma entrada no valor de
        <strong>${moeda(venda?.entrada)}</strong>,
        restando o saldo de
        <strong>${moeda(financeiro?.saldo)}</strong>.
      </p>

      <p>
        O saldo será pago em
        <strong>${venda?.qtd_parcelas || listaParcelas.length || 0}</strong>
        parcela(s), conforme plano financeiro vinculado à venda.
      </p>

      ${
        primeiroVencimento
          ? `
            <p>
              O primeiro vencimento ocorrerá em
              <strong>${dataBR(primeiroVencimento)}</strong>
              e o último vencimento previsto será em
              <strong>${dataBR(ultimoVencimento)}</strong>.
            </p>
          `
          : ""
      }

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA TERCEIRA — DA POSSE
      </h2>

      <p>
        A posse do imóvel será transmitida ao comprador conforme as
        condições definidas neste instrumento, permanecendo a propriedade
        plena vinculada à quitação integral da obrigação financeira.
      </p>

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA QUARTA — DA INADIMPLÊNCIA
      </h2>

      <p>
        O atraso no pagamento de qualquer parcela sujeitará o comprador
        aos encargos previstos na legislação e nas condições comerciais
        estabelecidas entre as partes, incluindo juros, multa e correção,
        quando aplicáveis.
      </p>

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA QUINTA — DA RESCISÃO
      </h2>

      <p>
        O descumprimento das obrigações assumidas poderá ensejar a rescisão
        do presente contrato, observados os direitos das partes, os valores
        já pagos e a legislação aplicável.
      </p>

      <h2 style="font-size: 17px; margin-top: 26px;">
        CLÁUSULA SEXTA — DO FORO
      </h2>

      <p>
        Fica eleito o foro da comarca de João Dourado, Estado da Bahia,
        para dirimir quaisquer dúvidas oriundas deste contrato, com
        renúncia expressa a qualquer outro, por mais privilegiado que seja.
      </p>

      <p style="margin-top: 34px;">
        E por estarem justas e contratadas, as partes assinam o presente
        instrumento em duas vias de igual teor e forma.
      </p>

      <p style="margin-top: 28px;">
        João Dourado - Bahia, ${dataBR(venda?.data_venda || new Date())}.
      </p>

      <div
        style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 50px;
          margin-top: 70px;
        "
      >
        <div style="text-align: center;">
          _______________________________________<br />
          Nome do vendedor<br />
          Promitente vendedor
        </div>

        <div style="text-align: center;">
          _______________________________________<br />
          ${texto(cliente?.nome)}<br />
          Promitente comprador
        </div>
      </div>

      <div
        style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 50px;
          margin-top: 70px;
        "
      >
        <div>
          Testemunha 1<br />
          Nome: ___________________________________<br />
          CPF: ____________________________________
        </div>

        <div>
          Testemunha 2<br />
          Nome: ___________________________________<br />
          CPF: ____________________________________
        </div>
      </div>

      <div
        style="
          margin-top: 50px;
          padding-top: 16px;
          border-top: 1px solid #cbd5e1;
          color: #64748b;
          font-size: 12px;
          text-align: center;
        "
      >
        Documento gerado pelo TerraControl<br />
        Venda #${venda?.id || "---"} · Lote ${texto(venda?.lote_id)}
      </div>
    </div>
  `;
}

function formatarMedida(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return "---";
  }

  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}