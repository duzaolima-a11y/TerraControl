import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const reservaId = Number(id);

  if (!reservaId) {
    return NextResponse.json(
      { error: "Reserva inválida." },
      { status: 400 }
    );
  }

  const reserva = await prisma.reservas.findUnique({
    where: {
      id: reservaId,
    },
  });

  if (!reserva) {
    return NextResponse.json(
      { error: "Reserva não encontrada." },
      { status: 404 }
    );
  }

  if (reserva.status !== "pendente") {
    return NextResponse.json(
      { error: "Reserva não está pendente." },
      { status: 400 }
    );
  }

  const cliente = await prisma.clientes.create({
    data: {
      nome: reserva.nome,
      cpf: reserva.cpf,
      telefone: reserva.telefone,
    },
  });

  await prisma.vendas.create({
    data: {
      lote_id: reserva.lote_id,
      cliente_id: cliente.id,
      valor_total: null,
      entrada: reserva.entrada,
      qtd_parcelas: reserva.qtd_parcelas,
    },
  });

  await prisma.reservas.update({
    where: {
      id: reservaId,
    },
    data: {
      status: "aprovada",
      data_resposta: new Date(),
    },
  });

  await prisma.lotes.update({
    where: {
      id: reserva.lote_id,
    },
    data: {
      status: "vendido",
    },
  });

  return NextResponse.json({
    success: true,
  });
}
