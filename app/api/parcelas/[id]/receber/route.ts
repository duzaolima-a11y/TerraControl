import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { templateReciboParcela } from "@/lib/documentos/templates/recibo_parcela";

function calcularStatus(
  saldo: number,
  vencimento: Date,
  valorPagoAnterior: number
) {
  if (saldo <= 0) return "quitada";

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const dataVencimento = new Date(vencimento);
  dataVencimento.setHours(0, 0, 0, 0);

  if (dataVencimento < hoje) return "vencida";

  return valorPagoAnterior > 0 ? "parcial" : "aberta";
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const parcelaId = Number(id);
    const body = await req.json();

    if (!Number.isInteger(parcelaId) || parcelaId <= 0) {
      return NextResponse.json(
        { error: "Parcela inválida." },
        { status: 400 }
      );
    }

    const valorRecebido = Number(body.valor_pago || 0);
    const juros = Number(body.juros || 0);
    const multa = Number(body.multa || 0);
    const desconto = Number(body.desconto || 0);

    if (valorRecebido <= 0) {
      return NextResponse.json(
        { error: "Informe um valor recebido válido." },
        { status: 400 }
      );
    }

    const parcela = await prisma.parcelas.findUnique({
      where: {
        id: parcelaId,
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

    if (!parcela) {
      return NextResponse.json(
        { error: "Parcela não encontrada." },
        { status: 404 }
      );
    }

    if (parcela.status === "quitada") {
      return NextResponse.json(
        { error: "Esta parcela já está quitada." },
        { status: 400 }
      );
    }

    if (parcela.vendas.status === "cancelada") {
      return NextResponse.json(
        { error: "Não é possível receber uma venda cancelada." },
        { status: 400 }
      );
    }

    const dataPagamento = body.data_pagamento
      ? new Date(`${body.data_pagamento}T12:00:00`)
      : new Date();

    if (Number.isNaN(dataPagamento.getTime())) {
      return NextResponse.json(
        { error: "Data de pagamento inválida." },
        { status: 400 }
      );
    }

    const valorOriginal = Number(parcela.valor || 0);
    const valorPagoAnterior = Number(parcela.valor_pago || 0);

    const novoValorPago = Number(
      (valorPagoAnterior + valorRecebido).toFixed(2)
    );

    const saldoCalculado = Number(
      (
        valorOriginal +
        juros +
        multa -
        desconto -
        novoValorPago
      ).toFixed(2)
    );

    const novoSaldo = Math.max(saldoCalculado, 0);

    const novoStatus = calcularStatus(
      novoSaldo,
      parcela.vencimento,
      novoValorPago
    );

    const resultado = await prisma.$transaction(async (tx) => {
      const recebimento = await tx.recebimentos.create({
        data: {
          parcela_id: parcela.id,
          venda_id: parcela.venda_id,
          valor: valorRecebido,
          forma_pagamento: body.forma_pagamento || "pix",
          observacao: body.observacao || null,
          data_recebimento: dataPagamento,
          tipo_recebimento: "parcela",
        },
      });

      const parcelaAtualizada = await tx.parcelas.update({
        where: {
          id: parcela.id,
        },
        data: {
          valor_pago: novoValorPago,
          saldo: novoSaldo,
          data_pagamento:
            novoStatus === "quitada" ? dataPagamento : null,
          status: novoStatus,
          juros,
          multa,
          desconto,
          observacao: body.observacao || null,
        },
      });

      await tx.caixa.create({
        data: {
          tipo: "entrada",
          venda_id: parcela.venda_id,
          recebimento_id: recebimento.id,
          descricao: `Recebimento da parcela ${parcela.numero}`,
          valor: valorRecebido,
          data_movimento: dataPagamento,
          origem: "recebimento_parcela",
        },
      });

      const parcelasRestantes = await tx.parcelas.count({
        where: {
          venda_id: parcela.venda_id,
          status: {
            not: "quitada",
          },
        },
      });

      const conteudoRecibo = templateReciboParcela({
        venda: parcela.vendas,
        cliente: parcela.vendas.clientes,
        lote: parcela.vendas.lotes,
        parcela: {
          ...parcelaAtualizada,
          valor: Number(parcelaAtualizada.valor),
          saldo: Number(parcelaAtualizada.saldo),
          valor_pago: Number(parcelaAtualizada.valor_pago || 0),
        },
        recebimento: {
          ...recebimento,
          valor: Number(recebimento.valor),
        },
        parcelasRestantes,
      });

      const documento = await tx.documentos.create({
        data: {
          venda_id: parcela.venda_id,
          cliente_id: parcela.vendas.cliente_id,
          tipo: "recibo_parcela",
          titulo:
            novoStatus === "quitada"
              ? `Recibo de quitação da parcela ${parcela.numero}`
              : `Recibo de pagamento parcial da parcela ${parcela.numero}`,
          conteudo: conteudoRecibo,
          status: "gerado",
          versao: 1,
          referencia_tipo: "recebimento",
          referencia_id: recebimento.id,
        },
      });

      const formaPagamento =
        {
          pix: "PIX",
          dinheiro: "Dinheiro",
          boleto: "Boleto",
          cartao: "Cartão",
          transferencia: "Transferência",
        }[recebimento.forma_pagamento || ""] ||
        recebimento.forma_pagamento ||
        "Não informada";

      const parcelaQuitada = novoStatus === "quitada";

      const eventoPagamento = await tx.eventos_venda.create({
        data: {
          venda_id: parcela.venda_id,

          tipo: parcelaQuitada
            ? "parcela_quitada"
            : "pagamento_parcial",

          titulo: parcelaQuitada
            ? `Parcela ${parcela.numero} quitada`
            : `Pagamento parcial da parcela ${parcela.numero}`,

          descricao: parcelaQuitada
            ? `${valorRecebido.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })} recebidos via ${formaPagamento}. Restam ${parcelasRestantes} parcela(s) não quitada(s).`
            : `${valorRecebido.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })} recebidos via ${formaPagamento}. Saldo da parcela: ${novoSaldo.toLocaleString(
                "pt-BR",
                {
                  style: "currency",
                  currency: "BRL",
                }
              )}.`,

          referencia_tipo: "recebimento",
          referencia_id: recebimento.id,

          dados: {
            parcela_id: parcela.id,
            parcela_numero: parcela.numero,
            recebimento_id: recebimento.id,
            documento_id: documento.id,
            valor_recebido: valorRecebido,
            valor_pago_total: novoValorPago,
            saldo_parcela: novoSaldo,
            parcelas_restantes: parcelasRestantes,
            forma_pagamento: recebimento.forma_pagamento,
            status_parcela: novoStatus,
          },
        },
      });

      const eventoRecibo = await tx.eventos_venda.create({
        data: {
          venda_id: parcela.venda_id,
          tipo: "recibo_gerado",
          titulo: `Recibo da parcela ${parcela.numero} gerado`,
          descricao: `O recibo do recebimento foi gerado e vinculado ao pagamento #${recebimento.id}.`,
          referencia_tipo: "documento",
          referencia_id: documento.id,
          dados: {
            documento_id: documento.id,
            recebimento_id: recebimento.id,
            parcela_id: parcela.id,
            parcela_numero: parcela.numero,
          },
        },
      });

      return {
        recebimento,
        parcela: parcelaAtualizada,
        documento,
        evento_pagamento: eventoPagamento,
        evento_recibo: eventoRecibo,
        parcelas_restantes: parcelasRestantes,
      };
    });

    return NextResponse.json({
      success: true,
      mensagem:
        resultado.parcela.status === "quitada"
          ? "Parcela quitada e recibo gerado com sucesso."
          : "Pagamento parcial registrado e recibo gerado com sucesso.",
      ...resultado,
    });
  } catch (error) {
    console.error("Erro ao receber parcela:", error);

    return NextResponse.json(
      {
        error:
          "Não foi possível registrar o recebimento e gerar o recibo.",
      },
      { status: 500 }
    );
  }
}