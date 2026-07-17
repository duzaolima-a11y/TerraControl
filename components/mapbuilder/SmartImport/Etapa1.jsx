'use client';

import Diagnostico from "./Diagnostico";

export default function Etapa1({ resultado }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Etapa 1 — Diagnóstico do SVG</h2>
      <Diagnostico resultado={resultado} />
    </div>
  );
}