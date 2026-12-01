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
  variant?: "card" | "inline";
  className?: string;
}

/** Total da consulta filtrada — card isolado ou bloco embutido ao lado dos filtros. */
export function ResumoTotalConsulta({
  rotulo,
  valor,
  contagem,
  contagemUnidade,
  detalheOpcional,
  variant = "card",
  className = "",
}: ResumoTotalConsultaProps) {
  const badge =
    contagem === 1 ? `1 ${contagemUnidade}` : `${contagem} ${contagemUnidade}`;

  const inline = variant === "inline";

  const inner = (
    <div
      className={
        inline
          ? `h-full flex flex-col justify-center gap-2.5 border border-[#DCDDE3] rounded-xl px-4 py-3 bg-[#F7F5FB]/50 ${className}`
          : `border border-[#DCDDE3] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${className}`
      }
    >
      <div
        className={
          inline
            ? "flex flex-col gap-2 lg:items-end lg:text-right"
            : "flex items-center gap-4 min-w-0"
        }
      >
        <div
          className={
            inline
              ? "flex items-center gap-2.5 lg:flex-row-reverse"
              : "flex items-center gap-4 min-w-0"
          }
        >
          <div className="w-9 h-9 bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0 border border-[#E8E0F4]">
            <DollarSign className="h-4 w-4 text-[#5B2E8C]" />
          </div>
          <div className={inline ? "min-w-0" : undefined}>
            <p className="text-[11px] text-[#8A8B95] mb-0.5">{rotulo}</p>
            <p
              className={
                inline
                  ? "text-xl font-bold text-[#5B2E8C] leading-tight"
                  : "text-2xl font-bold text-[#5B2E8C]"
              }
            >
              {formatBRL(valor)}
            </p>
          </div>
        </div>
        {detalheOpcional && (
          <p className="text-[11px] text-[#8A8B95] leading-snug">{detalheOpcional}</p>
        )}
      </div>
      <div
        className={
          inline
            ? "bg-[#F4EFFB] text-[#5B2E8C] text-xs font-semibold px-3 py-1 rounded-full w-fit lg:ml-auto"
            : "bg-[#F4EFFB] text-[#5B2E8C] text-sm font-semibold px-4 py-1.5 rounded-full w-fit"
        }
      >
        {badge}
      </div>
    </div>
  );

  if (inline) {
    return inner;
  }

  return (
    <div className="bg-white rounded-xl border border-[#DCDDE3] px-6 py-5">
      {inner}
    </div>
  );
}