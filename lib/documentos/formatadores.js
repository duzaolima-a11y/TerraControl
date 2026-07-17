export function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function dataBR(valor = new Date()) {
  return new Date(valor).toLocaleDateString("pt-BR");
}

export function texto(valor, padrao = "---") {
  return valor || padrao;
}