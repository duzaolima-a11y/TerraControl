'use client';

export default function UploadArquivo({
  processando,
  onUpload,
}) {
  return (
    <div className="border rounded-xl p-8">

      <h2 className="text-xl font-bold mb-4">
        Smart Import
      </h2>

      <input
        type="file"
        accept=".svg"
        onChange={onUpload}
      />

      {processando && (

        <div className="mt-4">

          Lendo SVG...

        </div>

      )}

    </div>
  );
}