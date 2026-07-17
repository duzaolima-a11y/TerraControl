import { prisma } from "@/lib/prisma";

export async function buscarCentralCobranca() {
  return prisma.parcelas.findMany({
    where: {
      status: {
        notIn: ["quitada", "renegociada"],
      },

      saldo: {
        gt: 0,
      },

      vendas: {
        status: {
          not: "cancelada",
        },
      },
    },

    orderBy: {
      vencimento: "asc",
    },

    include: {
      vendas: {
        include: {
          clientes: true,
          lotes: true,
        },
      },
    },
  });
}