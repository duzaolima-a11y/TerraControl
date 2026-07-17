import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const reservaId = Number(id);

  const body = await req.json().catch(() => ({}));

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

  await prisma.reservas.update({
    where: {
      id: reservaId,
    },
    data: {
      status: "cancelada",
      data_resposta: new Date(),
      motivo_cancelamento:
        body.motivo || "Cancelada pelo administrador",
    },
  });

  await prisma.lotes.update({
    where: {
      id: reserva.lote_id,
    },
    data: {
      status: "disponivel",
    },
  });

  return NextResponse.json({
    success: true,
  });
}
