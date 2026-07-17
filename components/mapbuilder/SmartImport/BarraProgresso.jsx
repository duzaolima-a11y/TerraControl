'use client';

export default function BarraProgresso({ progresso = 0, texto = "" }) {
  return (
    <div className="border rounded-xl p-4">
      <div className="flex justify-between text-sm mb-2">
        <span>{texto}</span>
        <span>{progresso}%</span>
      </div>

      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all"
          style={{ width: `${progresso}%` }}
        />
      </div>
    </div>
  );
}