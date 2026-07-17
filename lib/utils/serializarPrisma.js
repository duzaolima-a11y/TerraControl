export function serializarPrisma(valor) {
  return converter(valor);
}

function converter(valor) {
  if (valor === null || valor === undefined) {
    return valor;
  }

  if (valor instanceof Date) {
    return valor.toISOString();
  }

  if (typeof valor === "bigint") {
    return valor.toString();
  }

  if (Array.isArray(valor)) {
    return valor.map(converter);
  }

  if (typeof valor === "object") {
    /*
     * Prisma Decimal possui o método toNumber().
     * Fazemos essa verificação antes de percorrer o objeto.
     */
    if (typeof valor.toNumber === "function") {
      return valor.toNumber();
    }

    const resultado = {};

    for (const [chave, conteudo] of Object.entries(valor)) {
      resultado[chave] = converter(conteudo);
    }

    return resultado;
  }

  return valor;
}