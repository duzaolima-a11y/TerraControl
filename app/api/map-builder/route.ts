import { NextRequest, NextResponse } from "next/server";

type LoteNormalizado = {
  original: string;
  corrigido: string;
  quadra: string;
  lote: string;
};

type ConferenciaQuadra = {
  quadra: string;
  esperado: number | null;
  encontrado: number;
  faltando: string[];
  ok: boolean;
};

function normalizarId(id: string): LoteNormalizado | null {
  const match = id.match(/^Q(\d+)[-_]L(\d+)$/i);

  if (!match) return null;

  const quadra = match[1].padStart(2, "0");
  const lote = match[2].padStart(2, "0");

  return {
    original: id,
    corrigido: `Q${quadra}_L${lote}`,
    quadra,
    lote,
  };
}

function ordenarLotes(a: LoteNormalizado, b: LoteNormalizado) {
  const qa = Number(a.quadra);
  const qb = Number(b.quadra);

  if (qa !== qb) return qa - qb;

  return Number(a.lote) - Number(b.lote);
}

function limparVisibilidadeDeLote(
  svg: string,
  idOriginal: string,
  idCorrigido: string
) {
  const regex = new RegExp(`(<[^>]+id=["']${idOriginal}["'][^>]*>)`, "g");

  return svg.replace(regex, (tag) => {
    let novaTag = tag;

    novaTag = novaTag.replace(/display\s*:\s*none\s*;?/gi, "");
    novaTag = novaTag.replace(/visibility\s*:\s*hidden\s*;?/gi, "");
    novaTag = novaTag.replace(/opacity\s*:\s*0\s*;?/gi, "");

    novaTag = novaTag.replace(/\sdisplay=["']none["']/gi, "");
    novaTag = novaTag.replace(/\svisibility=["']hidden["']/gi, "");
    novaTag = novaTag.replace(/\sopacity=["']0["']/gi, "");

    novaTag = novaTag.replace(`id="${idOriginal}"`, `id="${idCorrigido}"`);
    novaTag = novaTag.replace(`id='${idOriginal}'`, `id='${idCorrigido}'`);

    novaTag = novaTag.replace(
      `inkscape:label="${idOriginal}"`,
      `inkscape:label="${idCorrigido}"`
    );

    novaTag = novaTag.replace(
      `inkscape:label='${idOriginal}'`,
      `inkscape:label='${idCorrigido}'`
    );

    return novaTag;
  });
}

function gerarConferenciaAutomatica(
  lotes: LoteNormalizado[]
): ConferenciaQuadra[] {
  const quadras = [...new Set(lotes.map((l) => l.quadra))].sort(
    (a, b) => Number(a) - Number(b)
  );

  return quadras.map((quadra) => {
    const encontrados = lotes.filter((l) => l.quadra === quadra);

    return {
      quadra,
      esperado: null,
      encontrado: encontrados.length,
      faltando: [],
      ok: true,
    };
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const svg = String(body.svg || "");

  const ids = [...svg.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]);

  const lotes = ids
    .map(normalizarId)
    .filter((item): item is LoteNormalizado => item !== null)
    .sort(ordenarLotes);

  let svgCorrigido = svg;

  lotes.forEach((item) => {
    svgCorrigido = limparVisibilidadeDeLote(
      svgCorrigido,
      item.original,
      item.corrigido
    );
  });

  const duplicados = lotes
    .map((l) => l.corrigido)
    .filter((id, index, arr) => arr.indexOf(id) !== index);

  const conferencia = gerarConferenciaAutomatica(lotes);

  const sql = `INSERT INTO lotes (id, quadra, lote, status, empresa_id, empreendimento_id)
VALUES
${lotes
  .map(
    (l) =>
      `('${l.corrigido}', '${l.quadra}', '${l.lote}', 'disponivel', 1, 1)`
  )
  .join(",\n")}
ON CONFLICT (id) DO NOTHING;`;

  return NextResponse.json({
    total: lotes.length,
    lotes,
    duplicados: [...new Set(duplicados)],
    conferencia,
    svgCorrigido,
    sql,
  });
}