import type { ReactNode } from "react";
import { Calendar, Search } from "lucide-react";
import {
  ResumoTotalConsulta,
  type ResumoTotalConsultaProps,
} from "./ResumoTotalConsulta";

interface PainelFiltrosComResumoProps {
  subtitulo?: string;
  resumo: ResumoTotalConsultaProps;
  children: ReactNode;
}

/** Card único: filtros compactos à esquerda e total da consulta à direita (empilha em telas estreitas). */
export function PainelFiltrosComResumo({
  subtitulo,
  resumo,
  children,
}: PainelFiltrosComResumoProps) {
  return (
    <div className="bg-white rounded-xl border border-[#DCDDE3] px-4 py-3 sm:px-5 sm:py-4">
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-4 lg:gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="h-3.5 w-3.5 text-[#5B2E8C]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#5B2E8C] leading-tight">Filtros</p>
                {subtitulo && (
                  <p className="text-[11px] text-[#8A8B95] leading-snug truncate sm:whitespace-normal">
                    {subtitulo}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              aria-label="Pesquisar"
              className="w-8 h-8 bg-[#F7F5FB] hover:bg-[#5B2E8C] text-[#5B2E8C] hover:text-white rounded-lg flex items-center justify-center transition-colors flex-shrink-0"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
          {children}
        </div>
        <div className="lg:w-[min(100%,17.5rem)] lg:flex-shrink-0 lg:border-l lg:border-[#F7F5FB] lg:pl-5 flex items-stretch">
          <ResumoTotalConsulta {...resumo} variant="inline" className="w-full" />
        </div>
      </div>
    </div>
  );
}