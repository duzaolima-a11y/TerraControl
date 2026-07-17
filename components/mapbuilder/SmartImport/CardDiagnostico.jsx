'use client';

export default function CardDiagnostico({ titulo, valor }) {
  return (
    <div className="border rounded-xl p-4 bg-white">
      <div className="text-sm text-gray-500">{titulo}</div>
      <div className="text-2xl font-bold">{valor ?? 0}</div>
    </div>
  );
}