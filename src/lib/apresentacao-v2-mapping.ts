// ═══════════════════════════════════════════════════════════════════════════
// Mapeamento V2InputData + V2AnalysisResult → PresentationData
// ═══════════════════════════════════════════════════════════════════════════

import type { V2InputData, V2AnalysisResult, SlidesAtivosV2 } from "./apresentacao-v2-prompt";
import type { 
  PresentationData, BigNumbers, HeatmapRow, TratativaRow, 
  NegativacaoRow, ResolvidoEntry, ProximoPasso 
} from "./generate-pptx";

interface ImageMap {
  [key: string]: string; // key -> base64
}

export function mapV2ToPresentationData(
  data: V2InputData,
  result: V2AnalysisResult,
  images: ImageMap,
  slidesAtivos: SlidesAtivosV2,
  heatmapRows: HeatmapRow[]
): PresentationData {
  
  // Helper: pegar análise escolhida (e1 ou usar texto vazio)
  const getAnalysis = (field: { e1: string; e2: string } | null) => field?.e1 || "";

  // ─── Big Numbers ────────────────────────────────────────────────────────────
  const bigNumbersTotal: BigNumbers = {
    identificados: parseInt(data.bnTotal.identificados) || 0,
    inativos: parseInt(data.bnTotal.inativos) || 0,
    ocorrencias: parseInt(data.bnTotal.ocorrencias) || 0,
    notificados: parseInt(data.bnTotal.notificados) || 0,
    resolvidos: parseInt(data.bnTotal.resolvidos) || 0,
    notificacoesEnviadas: parseInt(data.bnTotal.notificacoesEnviadas) || 0,
  };

  const bigNumbersMes: BigNumbers = {
    identificados: parseInt(data.bnMensal.identificados) || 0,
    inativos: parseInt(data.bnMensal.inativos) || 0,
    ocorrencias: parseInt(data.bnMensal.ocorrencias) || 0,
    notificados: parseInt(data.bnMensal.notificados) || 0,
    resolvidos: parseInt(data.bnMensal.resolvidos) || 0,
    notificacoesEnviadas: parseInt(data.bnMensal.notificacoesEnviadas) || 0,
  };

  // ─── Tratativas ─────────────────────────────────────────────────────────────
  const tratativas: TratativaRow[] = data.tratativas
    .split("\n")
    .filter(line => line.trim())
    .slice(0, 6)
    .map(line => {
      // Parse "dominio.com — agr 9 — 3ª notif, aguardando"
      const parts = line.split("—").map(p => p.trim());
      return {
        agressor: parts[0] || line,
        agressividade: parts[1]?.replace(/[^\d]/g, "") || "",
        status: parts[2] || "",
      };
    });

  // ─── Negativações ───────────────────────────────────────────────────────────
  const negativacoes: NegativacaoRow[] = data.negativacoes
    .split("\n")
    .filter(line => line.trim())
    .slice(0, 6)
    .map(line => {
      // Parse "Concorrente 1 — negativou em 05/04"
      const match = line.match(/^([^—]+)—(.+)$/);
      if (match) {
        return { agressor: match[1].trim(), data: match[2].trim() };
      }
      return { agressor: line, data: "" };
    });

  // ─── Resolvidos ─────────────────────────────────────────────────────────────
  const resolved: ResolvidoEntry[] = data.resolvidosDominios
    .split("\n")
    .filter(line => line.trim())
    .slice(0, 12)
    .map(domain => ({ domain: domain.trim() }));

  // ─── Próximos Passos ────────────────────────────────────────────────────────
  const proximosPassos: ProximoPasso[] = getAnalysis(result.proximos_passos)
    .split("\n")
    .filter(line => line.trim())
    .slice(0, 4)
    .map(texto => ({ texto }));

  // ─── Montar PresentationData ───────────────────────────────────────────────
  return {
    // Capa
    clientName: data.clientName || "Cliente",
    monthYear: data.period || "",

    // Big Numbers Total (Slide 3)
    bigNumbersTotal,
    bigNumbersTotalAnalysis: getAnalysis(result.big_numbers_total),
    economiaTotal: data.bnTotal.economia || "",

    // Big Numbers Mensal (Slide 4)
    bigNumbersMes,
    periodoMes: data.period || "",
    taxaSucessoMes: data.bnMensal.taxaSucesso || "",
    economiaMes: data.bnMensal.economia || "",

    // Branddi Score (Slide 5)
    branddiScoreImage: images.score || null,
    branddiScoreAnalysis: getAnalysis(result.branddi_score),
    branddiScoreSideNote: "",

    // Agressores Total (Slide 6)
    agressoresTotalImage: images.agr_total || null,
    agressoresTotalAnalysis: getAnalysis(result.agressores),
    agressoresTotalSideNote: "",

    // Agressores Semanal (Slide 7)
    agressoresSemanalImage: images.agr_sem || null,
    agressoresSemanalAnalysis: getAnalysis(result.agressores), // usa mesma análise
    agressoresSemanalSideNote: "",

    // Termos (Slide 8)
    termosCompostoImage: images.termos || null,
    termoPuroImage: null,
    termosAnalysis: getAnalysis(result.termos),

    // Share Keyword (Slide 11)
    shareKeywordImage: images.share_por_termo || images.share_totais_termo || null,
    shareKeywordAnalysis: getAnalysis(result.share_ocorrencias),

    // Share Agressor (Slide 12)
    shareAgressorImage: images.share_por_agressor || null,
    shareAgressorAnalysis: getAnalysis(result.share_ocorrencias),
    shareAgressorAnalysis2: "",

    // Afiliados (Slide 12a) - opcional
    afiliadosBarImage: images.afiliados || null,

    // Bing - Slide 12b (não usado na V2, deixar null)
    bingPizzaPlataformaImage: null,
    bingPizzaTermosImage: null,
    bingAnalysisPlataforma: "",
    bingAnalysisTermos: "",

    // Bing Share - Slide 12c (não usado)
    bingShareBarImage: null,
    bingShareAnalysis: "",

    // Concorrentes - Slide 12d (não usado)
    concorrentesBarImage: null,
    concorrentesPizzaImage: null,
    concorrentesAnalysis: "",
    concorrentesAnalysisPizza: "",

    // Whitelist - Slide 12e (não usado)
    whitelistBarImage: null,
    whitelistPizzaImage: null,
    whitelistAnalysis: "",
    whitelistAnalysisPizza: "",

    // Trademark (Slides 13-14)
    trademarkAgressores: data.tmAgressores || "",
    trademarkOcorrencias: data.tmOcorrencias || "",
    trademarkShareImage: images.trademark || null,
    trademarkAnalysis: getAnalysis(result.trademark),
    trademarkEvidences: [], // não temos evidências separadas na V2

    trademarkAprovAgressores: "",
    trademarkAprovOcorrencias: "",
    trademarkAprovImage: null,
    trademarkAprovAnalysis: "",

    // Heatmap (Slide 15)
    heatmapImage: images.heatmap || null,
    heatmapAnalysis: getAnalysis(result.heatmap),
    heatmapRows: heatmapRows.filter(r => r.domain.trim()),

    // Evolução (Slide 16) - não usado na V2
    evolucaoMeses: ["", "", ""],
    evolucaoRows: [],
    evolucaoAnalysis: "",

    // Tratativas (Slide 17)
    tratativas,

    // Termos Atingidos (Slide 18) - não usado
    termosAtingidosRows: [],

    // Prioridade/Mediação (Slide 19)
    prioridadeAgressor: "",
    prioridadeTexto: data.mediacao || "",
    prioridadeEvidenciaUrl: "",
    prioridadeMediacaoSteps: [],

    // Negativações (Slide 20)
    negativacoes,

    // Resolvidos (Slide 21)
    resolvedTitle: `Resolvidos — ${data.period || ""}`,
    resolved,

    // Campanha Ads (Slides 23-27) - não implementado na V2 ainda
    cpc: { analysis: getAnalysis(result.ads_cpc), chartImage: null, keywordLegend: "" },
    ctr: { analysis: getAnalysis(result.ads_ctr), chartImage: null, keywordLegend: "" },
    parcelaImpressao: { analysis: getAnalysis(result.ads_impressao), chartImage: null, keywordLegend: "" },
    impressao1aPosicao: { analysis: "", chartImage: null, keywordLegend: "" },
    impressaoParteSuperior: { analysis: "", chartImage: null, keywordLegend: "" },

    // Saving (Slide 28)
    saving: {
      keywordIs: "",
      keywordContains: "",
      inicioAtuacao: "",
      savingValue: data.savingTotal || "",
      roiValue: data.savingRoi || "",
      tableImageIs: null,
      tableImageContains: null,
      analysis: getAnalysis(result.saving),
    },

    // Próximos Passos (Slide 29)
    proximosPassos,
  };
}
