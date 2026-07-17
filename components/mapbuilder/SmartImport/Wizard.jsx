'use client';

export default function Wizard({ etapaAtual = 1 }) {
  const etapas = [
    "Diagnóstico",
    "Detectar lotes",
    "Detectar textos",
    "Detectar quadras",
    "Conferência",
    "Publicação",
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
      {etapas.map((etapa, index) => {
        const numero = index + 1;
        const ativo = numero === etapaAtual;
        const concluido = numero < etapaAtual;

        return (
          <div
            key={etapa}
            className={`rounded-xl border p-4 ${
              ativo ? "bg-blue-50 border-blue-400" : "bg-white"
            }`}
          >
            <div className="text-sm font-bold">
              {concluido ? "✓" : numero}
            </div>
            <div className="text-sm">{etapa}</div>
          </div>
        );
      })}
    </div>
  );
}