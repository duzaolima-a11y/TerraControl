import { prisma } from "@/lib/prisma";

export async function buscarVendaCompleta(vendaId) {
  return prisma.vendas.findUnique({
    where: {
      id: Number(vendaId),
    },

    include: {
      clientes: true,

      lotes: true,

      parcelas: {
        orderBy: {
          numero: "asc",
        },
      },

      recebimentos: {
        orderBy: {
          data_recebimento: "desc",
        },
      },

      documentos: {
        orderBy: {
          criado_em: "desc",
        },
      },

      eventos_venda: {
        orderBy: {
          criado_em: "desc",
        },
      },
    },
  });
}