export function moeda(valor) {
  return Number(valor || 0).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    }
  );
}

export function dataBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleDateString(
    "pt-BR"
  );
}

export function dataHoraBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleString(
    "pt-BR",
    {
      dateStyle: "short",
      timeStyle: "short",
    }
  );
}

export function medida(valor, unidade) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "---";
  }

  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return "---";
  }

  return `${numero.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  })} ${unidade}`;
}

export function formatarForma(valor) {
  const mapa = {
    pix: "PIX",
    dinheiro: "Dinheiro",
    boleto: "Boleto",
    cartao: "Cartão",
    transferencia: "Transferência",
  };

  return mapa[valor] || valor || "---";
}

export function formatarStatusLote(status) {
  const mapa = {
    disponivel: "Disponível",
    vendido: "Vendido",
    reservado: "Reservado",
    bloqueado: "Bloqueado",
  };

  return mapa[status] || status || "---";
}

export function formatarTipoDocumento(tipo) {
  const mapa = {
    contrato_compra_venda:
      "Contrato de compra e venda",
    recibo_provisorio:
      "Recibo provisório",
    recibo_definitivo:
      "Recibo definitivo",
    recibo_parcela:
      "Recibo de pagamento",
    termo_quitacao:
      "Termo de quitação",
    distrato: "Distrato",
    carne: "Carnê de parcelas",
  };

  return mapa[tipo] || tipo || "Documento";
}

export function iconeDocumento(tipo) {
  const mapa = {
    contrato_compra_venda: "📑",
    recibo_provisorio: "🧾",
    recibo_definitivo: "🧾",
    recibo_parcela: "💰",
    termo_quitacao: "🏁",
    distrato: "❌",
    carne: "📚",
  };

  return mapa[tipo] || "📄";
}

export function iniciais(nome) {
  return String(nome || "C")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export function whatsappLink(
  telefone,
  nome
) {
  const numero = String(
    telefone || ""
  ).replace(/\D/g, "");

  const numeroBrasil = numero.startsWith("55")
    ? numero
    : `55${numero}`;

  const mensagem = encodeURIComponent(
    `Olá ${nome || ""}, tudo bem? Entramos em contato pelo TerraControl.`
  );

  return `https://wa.me/${numeroBrasil}?text=${mensagem}`;
}