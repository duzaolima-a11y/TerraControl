import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const lotes = await prisma.lotes.findMany({
    include: {
      vendas: {
        include: {
          clientes: true,
        },
        orderBy: {
          data_venda: "desc",
        },
        take: 1,
      },
      reservas: {
        where: {
          status: "pendente",
        },
        orderBy: {
          data_reserva: "desc",
        },
        take: 1,
      },
    },
    orderBy: {
      id: "asc",
    },
  });

  type LoteMapa = {
  id: string;
  quadra: string | null;
  lote: string | null;
  status: string;

  venda_id: number | null;

  cliente: string;
  cpf: string;
  telefone: string;

  valor_total: number | null;
  entrada: number | null;
  qtd_parcelas: number | null;
  data_venda: Date | null;

  reserva_id: number | null;
  reserva_nome: string;
  reserva_cpf: string;
  reserva_telefone: string;
  reserva_email: string;
  forma_compra: string;
  reserva_entrada: number | null;
  reserva_qtd_parcelas: number | null;
  reserva_observacao: string;
  data_reserva: Date | null;
};

const resultado: Record<string, LoteMapa> = {};

  lotes.forEach((lote) => {
    const venda = lote.vendas[0];
    const reserva = lote.reservas[0];

    resultado[lote.id] = {
      id: lote.id,
      quadra: lote.quadra,
      lote: lote.lote,
      status: lote.status || "disponivel",

      cliente: venda?.clientes?.nome || "",
      cpf: venda?.clientes?.cpf || "",
      telefone: venda?.clientes?.telefone || "",
      venda_id: venda?.id || null,
      valor_total: venda?.valor_total ? Number(venda.valor_total) : null,
      entrada: venda?.entrada ? Number(venda.entrada) : null,
      qtd_parcelas: venda?.qtd_parcelas || null,
      data_venda: venda?.data_venda || null,

      reserva_id: reserva?.id || null,
      reserva_nome: reserva?.nome || "",
      reserva_cpf: reserva?.cpf || "",
      reserva_telefone: reserva?.telefone || "",
      reserva_email: reserva?.email || "",
      forma_compra: reserva?.forma_compra || "",
      reserva_entrada: reserva?.entrada ? Number(reserva.entrada) : null,
      reserva_qtd_parcelas: reserva?.qtd_parcelas || null,
      reserva_observacao: reserva?.observacao || "",
      data_reserva: reserva?.data_reserva || null,
    };
  });

  return NextResponse.json(resultado);
}
