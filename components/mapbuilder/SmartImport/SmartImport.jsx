'use client';

import { useState } from "react";
import UploadArquivo from "./UploadArquivo";
import Wizard from "./Wizard";
import BarraProgresso from "./BarraProgresso";
import Etapa1 from "./Etapa1";

export default function SmartImport() {
  const [resultado, setResultado] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [progresso, setProgresso] = useState(0);

  async function processar(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setProcessando(true);
    setResultado(null);
    setProgresso(20);

    const svg = await file.text();

    setProgresso(60);

    const res = await fetch("/api/smart-import", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ svg }),
    });

    const data = await res.json();

    setResultado(data);
    setProgresso(100);
    setProcessando(false);
  }

  return (
    <div className="space-y-6">
      <Wizard etapaAtual={1} />

      <UploadArquivo processando={processando} onUpload={processar} />

      {processando && (
        <BarraProgresso progresso={progresso} texto="Analisando SVG..." />
      )}

      <Etapa1 resultado={resultado} />
    </div>
  );
}