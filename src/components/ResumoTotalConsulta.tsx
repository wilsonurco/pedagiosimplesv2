import { DollarSign } from "lucide-react";

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export interface ResumoTotalConsultaProps {
  rotulo: string;
  valor: number;
  contagem: number;
  contagemUnidade: string;
  detalheOpcional?: string;
  /** Compacto para alinhar ao lado do card de filtros no desktop. */
  compact?: boolean;
}

/** Card de total da consulta (padrão Repasse — Total Repassado). */
export function ResumoTotalConsulta({
  rotulo,
  valor,
  contagem,
  contagemUnidade,
  detalheOpcional,
  compact = false,
}: ResumoTotalConsultaProps) {
  const badge =
    contagem === 1 ? `1 ${contagemUnidade}` : `${contagem} ${contagemUnidade}`;

  const badgeEl = (
    <div className="bg-[#F4EFFB] text-[#5B2E8C] text-xs font-semibold px-3 py-1.5 rounded-full w-fit flex-shrink-0">
      {badge}
    </div>
  );

  return (
    <div
      className={`bg-white rounded-xl border border-[#DCDDE3] h-full ${
        compact ? "px-4 py-4" : "px-6 py-5"
      }`}
    >
      <div
        className={`border border-[#DCDDE3] rounded-xl h-full flex flex-col justify-center ${
          compact
            ? "px-4 py-3"
            : "px-5 py-4 gap-4 sm:flex-row sm:items-center sm:justify-between"
        }`}
      >
        <div
          className={`flex min-w-0 ${
            compact ? "items-start gap-3" : "items-center gap-4"
          }`}
        >
          <div
            className={`bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0 ${
              compact ? "w-9 h-9" : "w-10 h-10"
            }`}
          >
            <DollarSign
              className={`text-[#5B2E8C] ${compact ? "h-4 w-4" : "h-5 w-5"}`}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#8A8B95] mb-0.5 leading-tight">{rotulo}</p>
            <p
              className={`font-bold text-[#5B2E8C] ${
                compact ? "text-xl leading-tight" : "text-2xl"
              }`}
            >
              {formatBRL(valor)}
            </p>
            {detalheOpcional && (
              <p
                className={`text-[#8A8B95] mt-1 leading-snug ${
                  compact ? "text-[10px] line-clamp-2" : "text-xs"
                }`}
              >
                {detalheOpcional}
              </p>
            )}
            {compact && <div className="mt-2">{badgeEl}</div>}
          </div>
        </div>
        {!compact && badgeEl}
      </div>
    </div>
  );
}