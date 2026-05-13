"use client";

import { useState } from "react";
import { X, FileText, CheckCircle, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { V2AnalysisResult, SlidesAtivosV2 } from "@/lib/apresentacao-v2-prompt";

interface PPTPreviewModalProps {
  result: V2AnalysisResult;
  slidesAtivos: SlidesAtivosV2;
  onClose: () => void;
  onGenerate: (selectedVersions: Record<string, "e1" | "e2">) => void;
  loading: boolean;
}

const SLIDE_INFO: Array<{
  key: keyof SlidesAtivosV2;
  resultKey: keyof V2AnalysisResult;
  label: string;
  slideNumber: string;
}> = [
  { key: "bigNumbersTotal", resultKey: "big_numbers_total", label: "Big Numbers Total", slideNumber: "3" },
  { key: "bigNumbersMensal", resultKey: "big_numbers_mensal", label: "Big Numbers Mensal", slideNumber: "4" },
  { key: "branddiScore", resultKey: "branddi_score", label: "Branddi Score", slideNumber: "5" },
  { key: "agressoresTotal", resultKey: "agressores", label: "Agressores Total", slideNumber: "6" },
  { key: "agressoresSemanal", resultKey: "agressores", label: "Agressores Semanal", slideNumber: "7" },
  { key: "termos", resultKey: "termos", label: "Análise de Termos", slideNumber: "8" },
  { key: "afiliados", resultKey: "afiliados", label: "Afiliados", slideNumber: "9" },
  { key: "shareOcorrencias", resultKey: "share_ocorrencias", label: "Share de Ocorrências", slideNumber: "10-11" },
  { key: "trademark", resultKey: "trademark", label: "Trademark", slideNumber: "12-13" },
  { key: "heatmap", resultKey: "heatmap", label: "Heatmap de Agressividade", slideNumber: "14" },
  { key: "tratativas", resultKey: "tratativas", label: "Tratativas", slideNumber: "15" },
  { key: "negativacoes", resultKey: "resolvidos", label: "Negativações", slideNumber: "18" },
  { key: "resolvidos", resultKey: "resolvidos", label: "Resolvidos", slideNumber: "19" },
  { key: "adsCpc", resultKey: "ads_cpc", label: "Google Ads — CPC", slideNumber: "21" },
  { key: "adsCtr", resultKey: "ads_ctr", label: "Google Ads — CTR", slideNumber: "22" },
  { key: "adsImpressao", resultKey: "ads_impressao", label: "Google Ads — Impressão", slideNumber: "23-25" },
  { key: "saving", resultKey: "saving", label: "Saving / ROI", slideNumber: "26" },
  { key: "proximosPassos", resultKey: "proximos_passos", label: "Próximos Passos", slideNumber: "27" },
];

export function PPTPreviewModal({ result, slidesAtivos, onClose, onGenerate, loading }: PPTPreviewModalProps) {
  const [selectedVersions, setSelectedVersions] = useState<Record<string, "e1" | "e2">>({});

  const activeSlides = SLIDE_INFO.filter(slide => slidesAtivos[slide.key]);
  const inactiveSlides = SLIDE_INFO.filter(slide => !slidesAtivos[slide.key]);

  function toggleVersion(key: string) {
    setSelectedVersions(prev => ({
      ...prev,
      [key]: prev[key] === "e2" ? "e1" : "e2"
    }));
  }

  function getSelectedText(slideInfo: typeof SLIDE_INFO[0]): string {
    const analysis = result[slideInfo.resultKey];
    if (!analysis || typeof analysis === "string") return analysis as string || "";
    const version = selectedVersions[slideInfo.resultKey] || "e1";
    return analysis[version] || "";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-gradient-to-br from-[#0a2235] to-[#061520] rounded-2xl border border-white/10 shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
              <FileText size={20} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Preview da Apresentação</h2>
              <p className="text-xs text-white/50">{activeSlides.length} slides ativos · Revise antes de gerar</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* Correlation */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wide">Narrativa Central</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Correlação</span>
            </div>
            <p className="text-sm text-amber-200/80 leading-relaxed italic">{result.correlacao}</p>
          </div>

          {/* Active Slides */}
          <div>
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wide mb-3">Slides Incluídos ({activeSlides.length})</p>
            <div className="space-y-3">
              {activeSlides.map((slide) => {
                const analysis = result[slide.resultKey];
                const hasAlternative = analysis && typeof analysis !== "string" && analysis.e2;
                const currentVersion = selectedVersions[slide.resultKey] || "e1";
                
                return (
                  <div key={slide.key} className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-green-400 shrink-0" />
                        <span className="text-xs font-medium text-white">{slide.label}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/40">Slide {slide.slideNumber}</span>
                      </div>
                      {hasAlternative && (
                        <button
                          onClick={() => toggleVersion(slide.resultKey)}
                          className="text-[10px] px-2 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors shrink-0"
                        >
                          {currentVersion === "e1" ? "Ver alternativa" : "Voltar original"}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed">{getSelectedText(slide)}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inactive Slides */}
          {inactiveSlides.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-white/30 uppercase tracking-wide mb-3">Slides Desativados ({inactiveSlides.length})</p>
              <div className="space-y-2">
                {inactiveSlides.map((slide) => (
                  <div key={slide.key} className="rounded-lg border border-white/5 bg-white/[0.02] p-2 flex items-center gap-2 opacity-50">
                    <Circle size={12} className="text-white/20 shrink-0" />
                    <span className="text-xs text-white/30">{slide.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/20 ml-auto">Slide {slide.slideNumber}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
          <p className="text-xs text-white/40">
            Ao gerar, as análises selecionadas serão inseridas no PPT final
          </p>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-white/10 text-sm text-white/60 hover:text-white hover:border-white/20 transition-colors">
              Cancelar
            </button>
            <button
              onClick={() => onGenerate(selectedVersions)}
              disabled={loading}
              className="px-6 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <FileText size={14} />
                  Gerar PPT Final
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
