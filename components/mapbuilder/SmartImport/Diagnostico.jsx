'use client';

export default function Diagnostico({
  resultado,
}) {
  if (!resultado) return null;

  const d = resultado.diagnostico;

  return (

    <div className="border rounded-xl p-6">

      <h2 className="font-bold text-lg mb-4">
        Diagnóstico
      </h2>

      <pre>

{JSON.stringify(d, null, 2)}

      </pre>

    </div>

  );
}