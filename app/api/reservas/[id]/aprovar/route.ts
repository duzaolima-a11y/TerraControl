import {
  NextRequest,
  NextResponse,
} from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;
    const reservaId = Number(id);

    if (
      !Number.isInteger(reservaId) ||
      reservaId <= 0
    ) {
      return NextResponse.json(
        {
          error: "Reserva inválida.",
        },
        {
          status: 400,
        }
      );
    }

    const reserva =
      await prisma.reservas.findUnique({
        where: {
          id: reservaId,
        },
      });

    if (!reserva) {
      return NextResponse.json(
        {
          error: "Reserva não encontrada.",
        },
        {
          status: 404,
        }
      );
    }

    if (reserva.status !== "pendente") {
      return NextResponse.json(
        {
          error:
            "A reserva não está pendente.",
        },
        {
          status: 400,
        }
      );
    }

    const formaCompra =
      reserva.forma_compra || "";

    const vendaAVista =
      formaCompra === "avista";

    const valorInformado = Number(
      reserva.entrada || 0
    );

    const quantidadeParcelas =
      vendaAVista
        ? 0
        : Number(reserva.qtd_parcelas || 0);

    if (valorInformado <= 0) {
      return NextResponse.json(
        {
          error:
            vendaAVista
              ? "A reserva à vista não possui um valor válido."
              : "A reserva não possui uma entrada válida.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !vendaAVista &&
      quantidadeParcelas <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Informe uma quantidade válida de parcelas.",
        },
        {
          status: 400,
        }
      );
    }

    const resultado =
      await prisma.$transaction(
        async (tx) => {
          const cliente =
            await tx.clientes.create({
              data: {
                nome: reserva.nome,
                cpf: reserva.cpf,
                telefone: reserva.telefone,
                email: reserva.email,
              },
            });

          const venda =
            await tx.vendas.create({
              data: {
                lote_id: reserva.lote_id,
                cliente_id: cliente.id,

                valor_total: vendaAVista
                  ? valorInformado
                  : null,

                entrada: vendaAVista
                  ? 0
                  : valorInformado,

                qtd_parcelas:
                  quantidadeParcelas,

                status: "ativa",
              },
            });

          await tx.reservas.update({
            where: {
              id: reservaId,
            },
            data: {
              status: "aprovada",
              data_resposta: new Date(),
            },
          });

          await tx.lotes.update({
            where: {
              id: reserva.lote_id,
            },
            data: {
              status: "vendido",
            },
          });

          await tx.eventos_venda.create({
            data: {
              venda_id: venda.id,
              tipo: "venda_criada",
              titulo: "Venda criada",
              descricao: vendaAVista
                ? `Venda à vista criada a partir da reserva #${reserva.id}.`
                : `Venda parcelada criada a partir da reserva #${reserva.id}.`,
              referencia_tipo: "reserva",
              referencia_id: reserva.id,
              dados: {
                reserva_id: reserva.id,
                forma_compra:
                  formaCompra,
                valor_informado:
                  valorInformado,
                qtd_parcelas:
                  quantidadeParcelas,
              },
            },
          });

          return {
            cliente,
            venda,
          };
        }
      );

    return NextResponse.json({
      success: true,
      mensagem:
        "Reserva aprovada e venda criada com sucesso.",
      ...resultado,
    });
  } catch (error) {
    console.error(
      "Erro ao aprovar reserva:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível aprovar a reserva.",
      },
      {
        status: 500,
      }
    );
  }
}