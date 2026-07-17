import { NextRequest, NextResponse } from "next/server";
import { diagnosticarSVG } from "./engine/svg-reader";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const svg = String(body.svg || "");

  if (!svg.trim()) {
    return NextResponse.json({ error: "SVG vazio." }, { status: 400 });
  }

  const diagnostico = diagnosticarSVG(svg);

  return NextResponse.json({
    ok: true,
    sprint: 1,
    diagnostico,
  });
}