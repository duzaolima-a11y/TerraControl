'use client';

import { memo, useEffect, useState } from "react";

function SVGMapaDinamico({ mapRef, style }) {
  const [svg, setSvg] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarMapa() {
      try {
        const res = await fetch(`${window.location.origin}/api/mapas/atual`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!ativo) return;

        if (!res.ok || !data.svg) {
          setErro(data?.error || "Mapa não encontrado.");
          return;
        }

        setSvg(data.svg);
      } catch (error) {
        if (ativo) {
          setErro("Erro ao carregar o mapa no dispositivo.");
          console.error(error);
        }
      }
    }

    carregarMapa();

    return () => {
      ativo = false;
    };
  }, []);

  if (erro) {
    return (
      <div style={{ padding: 30, textAlign: "center", color: "#dc2626" }}>
        {erro}
      </div>
    );
  }

  if (!svg) {
    return (
      <div style={{ padding: 30, textAlign: "center", color: "#64748B" }}>
        Carregando mapa...
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      style={style}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default memo(SVGMapaDinamico);