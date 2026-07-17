import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const reservas = await prisma.reservas.findMany({
    where: {
      status: "pendente",
    },
    orderBy: {
      data_reserva: "desc",
    },
  });

  return NextResponse.json(reservas);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      lote_id,
      nome,
      telefone,
      cpf,
      email,
      forma_compra,
      entrada,
      qtd_parcelas,
      observacao,
    } = body;

    if (!lote_id || !nome || !telefone) {
      return NextResponse.json(
        { error: "Lote, nome e telefone são obrigatórios." },
        { status: 400 }
      );
    }

    const lote = await prisma.lotes.findUnique({
      where: {
        id: lote_id,
      },
    });

    if (!lote) {
      return NextResponse.json(
        { error: "Lote não encontrado." },
        { status: 404 }
      );
    }

    if (lote.status !== "disponivel") {
      return NextResponse.json(
        { error: "Este lote não está mais disponível." },
        { status: 400 }
      );
    }

    const reserva = await prisma.reservas.create({
      data: {
        lote_id,
        nome,
        telefone,
        cpf: cpf || null,
        email: email || null,
        forma_compra: forma_compra || null,
        entrada: entrada ? Number(entrada) : null,
        qtd_parcelas: qtd_parcelas ? Number(qtd_parcelas) : null,
        observacao: observacao || null,
        origem: "site",
        status: "pendente",
      },
    });

    await prisma.lotes.update({
      where: {
        id: lote_id,
      },
      data: {
        status: "reservado",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Reserva enviada com sucesso.",
      protocolo: `RES-${String(reserva.id).padStart(6, "0")}`,
      reserva_id: reserva.id,
    });
  } catch (error) {
    console.error("Erro ao criar reserva:", error);

    return NextResponse.json(
      { success: false, error: "Erro interno ao criar reserva." },
      { status: 500 }
    );
  }
}
