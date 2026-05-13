import { NextRequest, NextResponse } from "next/server";
import type { V2InputData, V2AnalysisResult, SlidesAtivosV2 } from "@/lib/apresentacao-v2-prompt";
import type { HeatmapRow } from "@/lib/generate-pptx";
import { mapV2ToPresentationData } from "@/lib/apresentacao-v2-mapping";
import { generatePresentationBuffer } from "@/lib/generate-pptx";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data: V2InputData = body.data;
    const result: V2AnalysisResult = body.result;
    const images: { key: string; base64: string }[] = body.images || [];
    const slidesAtivos: SlidesAtivosV2 = body.slidesAtivos;
    const heatmapRows: HeatmapRow[] = body.heatmapRows || [];

    if (!data || !result) {
      return NextResponse.json(
        { success: false, error: "Dados ou resultado não fornecidos." },
        { status: 400 }
      );
    }

    // Converter array de imagens para mapa key->base64
    const imageMap: Record<string, string> = {};
    images.forEach(img => {
      imageMap[img.key] = img.base64;
    });

    // Mapear V2 → PresentationData
    const presentationData = mapV2ToPresentationData(
      data,
      result,
      imageMap,
      slidesAtivos,
      heatmapRows
    );

    // Gerar PPT e retornar como base64
    const pptBlob = await generatePresentationBuffer(presentationData, slidesAtivos);
    
    // Converter blob para base64
    const arrayBuffer = await pptBlob.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    
    const fileName = `apresentacao-v2-${data.clientName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.pptx`;

    return NextResponse.json({
      success: true,
      fileName,
      base64,
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    });

  } catch (error) {
    console.error("generate-ppt-v2 error:", error);
    const msg = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 }); 
  }
}
