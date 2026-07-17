'use client';

import { useState } from "react";
import AcoesMapa from "./AcoesMapa";
import ConferenciaQuadras from "./ConferenciaQuadras";
import MapBuilderHero from "./MapBuilderHero";
import MapBuilderPassos from "./MapBuilderPassos";
import PreviewSVG from "./PreviewSVG";
import Processando from "./Processando";
import ResultadoAnalise from "./ResultadoAnalise";
import SqlViewer from "./SqlViewer";
import TabelaLotes from "./TabelaLotes";
import UploadSVG from "./UploadSVG";

export default function MapBuilder() {
  const [arquivoNome, setArquivoNome] = useState("");
  const [resultado, setResultado] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [publicado, setPublicado] = useState(false);
  const [svgOriginal, setSvgOriginal] = useState("");
  const [progresso, setProgresso] = useState(0);
  const [etapa, setEtapa] = useState("Aguardando arquivo...");

  async function processarArquivo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setArquivoNome(file.name);
    setProcessando(true);
    setPublicado(false);
    setResultado(null);
    setProgresso(10);
    setEtapa("Lendo arquivo SVG...");

    const svg = await file.text();
    setSvgOriginal(svg);

    setProgresso(35);
    setEtapa("Enviando SVG para análise...");

    const res = await fetch("/api/map-builder-inteligente", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ svg }),
    });

    setProgresso(70);
    setEtapa("Validando lotes e gerando SQL...");

    const data = await res.json();

    setResultado(data);
    setProgresso(100);
    setEtapa("Análise concluída.");

    setTimeout(() => setProcessando(false), 300);
  }

  function baixarSVG() {
    const blob = new Blob([resultado.svgCorrigido], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mapa_corrigido_terracontrol.svg";
    a.click();
    URL.revokeObjectURL(url);
  }

  function copiarSQL() {
    navigator.clipboard.writeText(resultado.sql);
    alert("SQL copiado!");
  }

  async function publicarMapa() {
    if (!resultado?.svgCorrigido) return;

    if (!confirm("Deseja publicar este SVG como o mapa ativo do empreendimento?")) return;

    setPublicando(true);

    const res = await fetch("/api/mapas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: arquivoNome || "Mapa publicado pelo Map Builder",
        svg: resultado.svgCorrigido,
        empresa_id: 1,
        empreendimento_id: 1,
      }),
    });

    const data = await res.json();
    setPublicando(false);

    if (!res.ok) {
      alert(data?.error || "Erro ao publicar mapa.");
      return;
    }

    setPublicado(true);
    alert("Mapa publicado com sucesso!");
  }

  return (
    <div>
      <MapBuilderHero />
      <MapBuilderPassos />
      <UploadSVG arquivoNome={arquivoNome} onProcessar={processarArquivo} />
      {processando && <Processando progresso={progresso} etapa={etapa} />}
      <ResultadoAnalise resultado={resultado} />
      <ConferenciaQuadras conferencia={resultado?.conferencia} />
      <AcoesMapa resultado={resultado} publicando={publicando} publicado={publicado} onBaixarSVG={baixarSVG} onCopiarSQL={copiarSQL} onPublicarMapa={publicarMapa} />
      <PreviewSVG svgOriginal={svgOriginal} svgCorrigido={resultado?.svgCorrigido} />
      <TabelaLotes lotes={resultado?.lotes} />
      <SqlViewer sql={resultado?.sql} />
    </div>
  );
}
