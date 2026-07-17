import { prisma } from "@/lib/prisma";

export async function buscarClienteCompleto(clienteId) {
  return prisma.clientes.findUnique({
    where: {
      id: Number(clienteId),
    },

    include: {
      vendas: {
        orderBy: {
          data_venda: "desc",
        },

        include: {
          lotes: true,

          parcelas: {
            orderBy: {
              vencimento: "asc",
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
      },
    },
  });
}