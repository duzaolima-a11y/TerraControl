import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

const STATUS_VALIDOS = [
  "gerado",
  "enviado",
  "assinado",
  "arquivado",
  "cancelado",
] as const;

type StatusDocumento = (typeof STATUS_VALIDOS)[number];

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const documentoId = Number(id);

    if (!Number.isInteger(documentoId) || documentoId <= 0) {
      return NextResponse.json(
        { error: "Documento inválido." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const status = String(body.status || "") as StatusDocumento;

    if (!STATUS_VALIDOS.includes(status)) {
      return NextResponse.json(
        { error: "Status de documento inválido." },
        { status: 400 }
      );
    }

    const documento = await prisma.documentos.findUnique({
      where: {
        id: documentoId,
      },
    });

    if (!documento) {
      return NextResponse.json(
        { error: "Documento não encontrado." },
        { status: 404 }
      );
    }

    if (documento.status === status) {
      return NextResponse.json({
        success: true,
        mensagem: `O documento já está com status "${status}".`,
        documento,
      });
    }

    const agora = new Date();

    const dadosAtualizacao: {
      status: string;
      atualizado_em: Date;
      enviado_em?: Date;
      assinado_em?: Date;
      arquivado_em?: Date;
      cancelado_em?: Date;
    } = {
      status,
      atualizado_em: agora,
    };

    if (status === "enviado") {
      dadosAtualizacao.enviado_em = agora;
    }

    if (status === "assinado") {
      dadosAtualizacao.assinado_em = agora;
    }

    if (status === "arquivado") {
      dadosAtualizacao.arquivado_em = agora;
    }

    if (status === "cancelado") {
      dadosAtualizacao.cancelado_em = agora;
    }

    const resultado = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const documentoAtualizado = await tx.documentos.update({
        where: {
          id: documentoId,
        },
        data: dadosAtualizacao,
      });

      const configuracaoEvento = obterEventoStatus(status);

      const evento = await tx.eventos_venda.create({
        data: {
          venda_id: documento.venda_id,
          tipo: configuracaoEvento.tipo,
          titulo: configuracaoEvento.titulo,
          descricao: `${documento.titulo || "Documento"} alterado para ${configuracaoEvento.descricao}.`,
          referencia_tipo: "documento",
          referencia_id: documento.id,
          dados: {
            documento_id: documento.id,
            tipo_documento: documento.tipo,
            versao: documento.versao || 1,
            status_anterior: documento.status,
            status_novo: status,
          },
        },
      });

      return {
        documento: documentoAtualizado,
        evento,
      };
    });

    return NextResponse.json({
      success: true,
      mensagem: mensagemStatus(status),
      ...resultado,
    });
  } catch (error) {
    console.error("Erro ao atualizar documento:", error);

    return NextResponse.json(
      { error: "Não foi possível atualizar o documento." },
      { status: 500 }
    );
  }
}

function obterEventoStatus(status: StatusDocumento) {
  const eventos = {
    gerado: {
      tipo: "documento_gerado",
      titulo: "Documento marcado como gerado",
      descricao: "gerado",
    },

    enviado: {
      tipo: "documento_enviado",
      titulo: "Documento enviado",
      descricao: "enviado",
    },

    assinado: {
      tipo: "documento_assinado",
      titulo: "Documento assinado",
      descricao: "assinado",
    },

    arquivado: {
      tipo: "documento_arquivado",
      titulo: "Documento arquivado",
      descricao: "arquivado",
    },

    cancelado: {
      tipo: "documento_cancelado",
      titulo: "Documento cancelado",
      descricao: "cancelado",
    },
  };

  return eventos[status];
}

function mensagemStatus(status: StatusDocumento) {
  const mensagens = {
    gerado: "Documento marcado como gerado.",
    enviado: "Documento marcado como enviado.",
    assinado: "Documento marcado como assinado.",
    arquivado: "Documento arquivado com sucesso.",
    cancelado: "Documento cancelado com sucesso.",
  };

  return mensagens[status];
}