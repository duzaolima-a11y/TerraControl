"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ActionButton,
  DocumentCard,
  EmptyState,
  SectionCard,
} from "@/components/ui";

export default function DocumentosVenda({
  venda,
  documentos = [],
}) {
  const router = useRouter();

  const [gerandoRecibo, setGerandoRecibo] = useState(false);
  const [gerandoContrato, setGerandoContrato] = useState(false);

  async function gerarReciboCompraVenda() {
    try {
      setGerandoRecibo(true);

      const res = await fetch(
        `/api/vendas/${venda.id}/documentos/recibo`,
        {
          method: "POST",
        }
      );

      const data = await lerJsonSeguro(res);

      if (!res.ok) {
        alert(
          data?.error ||
            "Erro ao gerar recibo de compra e venda."
        );
        return;
      }

      alert(
        data?.mensagem ||
          "Recibo de compra e venda gerado com sucesso."
      );

      router.refresh();
    } catch (error) {
      console.error("Erro ao gerar recibo:", error);

      alert(
        "Não foi possível gerar o recibo de compra e venda."
      );
    } finally {
      setGerandoRecibo(false);
    }
  }

  async function gerarContratoCompraVenda() {
    try {
      setGerandoContrato(true);

      const res = await fetch(
        `/api/vendas/${venda.id}/documentos/contrato`,
        {
          method: "POST",
        }
      );

      const data = await lerJsonSeguro(res);

      if (!res.ok) {
        alert(
          data?.error ||
            "Erro ao gerar contrato de compra e venda."
        );
        return;
      }

      alert(
        data?.mensagem ||
          "Contrato gerado com sucesso."
      );

      router.refresh();
    } catch (error) {
      console.error("Erro ao gerar contrato:", error);

      alert(
        "Não foi possível gerar o contrato de compra e venda."
      );
    } finally {
      setGerandoContrato(false);
    }
  }

  function gerarNovaVersao(documento) {
    const confirmar = window.confirm(
      `Deseja gerar uma nova versão de "${documento.titulo || "Contrato"}"?`
    );

    if (!confirmar) return;

    gerarContratoCompraVenda();
  }

  function enviarWhatsapp(documento) {
    const telefone = venda?.clientes?.telefone;

    if (!telefone) {
      alert("O cliente não possui telefone cadastrado.");
      return;
    }

    const numero = somenteNumeros(telefone);
    const numeroBrasil = numero.startsWith("55")
      ? numero
      : `55${numero}`;

    const mensagem = encodeURIComponent(
      `Olá ${venda?.clientes?.nome || ""}, tudo bem?\n\n` +
        `O documento "${documento.titulo || "Documento"}" ` +
        `referente à venda #${venda.id} foi gerado no TerraControl.\n\n` +
        `Em breve enviaremos o arquivo para conferência.`
    );

    window.open(
      `https://wa.me/${numeroBrasil}?text=${mensagem}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function enviarEmail(documento) {
    const email = venda?.clientes?.email;

    if (!email) {
      alert("O cliente não possui e-mail cadastrado.");
      return;
    }

    const assunto = encodeURIComponent(
      documento.titulo || "Documento da venda"
    );

    const corpo = encodeURIComponent(
      `Olá ${venda?.clientes?.nome || ""},\n\n` +
        `O documento "${documento.titulo || "Documento"}" ` +
        `referente à venda #${venda.id} foi gerado no TerraControl.\n\n` +
        `Atenciosamente.`
    );

    window.location.href =
      `mailto:${email}?subject=${assunto}&body=${corpo}`;
  }

  const actions = (
    <>
      <ActionButton
        variante="primary"
        disabled={gerandoRecibo}
        onClick={gerarReciboCompraVenda}
      >
        {gerandoRecibo
          ? "Gerando recibo..."
          : "📄 Gerar Recibo Provisório"}
      </ActionButton>

      <ActionButton
        variante="purple"
        disabled={gerandoContrato}
        onClick={gerarContratoCompraVenda}
      >
        {gerandoContrato
          ? "Gerando contrato..."
          : "📑 Gerar Contrato"}
      </ActionButton>
    </>
  );

  async function alterarStatusDocumento(documento, status) {
    const textos = {
      enviado: "marcar este documento como enviado",
      assinado: "marcar este documento como assinado",
      arquivado: "arquivar este documento",
      cancelado: "cancelar este documento",
    };

    const confirmar = window.confirm(
      `Deseja ${textos[status] || "alterar este documento"}?`
    );

    if (!confirmar) return;

    try {
      const res = await fetch(
        `/api/documentos/${documento.id}/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await lerJsonSeguro(res);

      if (!res.ok) {
        alert(
          data?.error ||
            "Não foi possível atualizar o documento."
        );
        return;
      }

      alert(
        data?.mensagem ||
          "Documento atualizado com sucesso."
      );

      router.refresh();
    } catch (error) {
      console.error(
        "Erro ao atualizar documento:",
        error
      );

      alert(
        "Não foi possível atualizar o documento."
      );
    }
  }

  const maioresVersoes = documentos.reduce(
    (mapa, documento) => {
      const tipo = documento.tipo || "documento";
      const versao = Number(documento.versao || 1);

      mapa[tipo] = Math.max(
        mapa[tipo] || 0,
        versao
      );

      return mapa;
    },
    {}
  );

  return (
    <SectionCard
      titulo="Documentos da venda"
      subtitulo={`Contratos, recibos e arquivos vinculados à venda #${venda.id}.`}
      icone="📄"
      actions={actions}
      style={{
        marginBottom: 14,
      }}
    >
      {documentos.length === 0 ? (
        <EmptyState
          icone="📄"
          titulo="Nenhum documento gerado"
          descricao="Gere um recibo ou contrato usando os botões acima."
        />
      ) : (
        <div style={styles.grid}>
          {documentos.map((documento) => (
            <DocumentCard
              key={documento.id}
              documento={documento}
              vigente={
                Number(documento.versao || 1) ===
                maioresVersoes[documento.tipo || "documento"]
              }
              onAbrir={abrirDocumento}
              onImprimir={imprimirDocumento}
              onNovaVersao={gerarNovaVersao}
              onWhatsapp={enviarWhatsapp}
              onEmail={enviarEmail}
              onAlterarStatus={alterarStatusDocumento}
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

async function lerJsonSeguro(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

function criarHtmlDocumento(
  documento,
  imprimirAutomaticamente = false
) {
  const scriptImpressao = imprimirAutomaticamente
    ? `
      <script>
        window.addEventListener("load", function () {
          window.print();
        });
      </script>
    `
    : "";

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />

        <title>${escaparHtml(
          documento.titulo || "Documento"
        )}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            background: #f1f5f9;
            font-family: Arial, sans-serif;
            color: #111827;
          }

          .documento-wrapper {
            width: 210mm;
            min-height: 297mm;
            margin: 20px auto;
            background: #ffffff;
            box-shadow: 0 12px 30px rgba(15, 23, 42, 0.15);
          }

          @media print {
            body {
              background: #ffffff;
            }

            .documento-wrapper {
              width: auto;
              min-height: auto;
              margin: 0;
              box-shadow: none;
            }

            @page {
              size: A4;
              margin: 0;
            }
          }

          @media (max-width: 850px) {
            .documento-wrapper {
              width: 100%;
              min-height: auto;
              margin: 0;
              box-shadow: none;
            }
          }
        </style>
      </head>

      <body>
        <main class="documento-wrapper">
          ${documento.conteudo || ""}
        </main>

        ${scriptImpressao}
      </body>
    </html>
  `;
}

function abrirDocumento(documento) {
  const janela = window.open("", "_blank");

  if (!janela) {
    alert(
      "O navegador bloqueou a abertura do documento."
    );
    return;
  }

  janela.document.open();
  janela.document.write(
    criarHtmlDocumento(documento)
  );
  janela.document.close();
}

function imprimirDocumento(documento) {
  const janela = window.open("", "_blank");

  if (!janela) {
    alert(
      "O navegador bloqueou a janela de impressão."
    );
    return;
  }

  janela.document.open();
  janela.document.write(
    criarHtmlDocumento(documento, true)
  );
  janela.document.close();
}

function somenteNumeros(valor) {
  return String(valor || "").replace(/\D/g, "");
}

function escaparHtml(valor) {
  return String(valor || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(320px,1fr))",
    gap: 12,
  },
};