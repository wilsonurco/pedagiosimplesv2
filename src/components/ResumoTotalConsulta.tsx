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
}

/** Card de total da consulta (padrão Repasse — Total Repassado). */
export function ResumoTotalConsulta({
  rotulo,
  valor,
  contagem,
  contagemUnidade,
  detalheOpcional,
}: ResumoTotalConsultaProps) {
  const badge =
    contagem === 1 ? `1 ${contagemUnidade}` : `${contagem} ${contagemUnidade}`;

  return (
    <div className="bg-white rounded-xl border border-[#DCDDE3] px-6 py-5">
      <div className="border border-[#DCDDE3] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0">
            <DollarSign className="h-5 w-5 text-[#5B2E8C]" />
          </div>
          <div>
            <p className="text-xs text-[#8A8B95] mb-1">{rotulo}</p>
            <p className="text-2xl font-bold text-[#5B2E8C]">{formatBRL(valor)}</p>
            {detalheOpcional && (
              <p className="text-xs text-[#8A8B95] mt-1">{detalheOpcional}</p>
            )}
          </div>
        </div>
        <div className="bg-[#F4EFFB] text-[#5B2E8C] text-sm font-semibold px-4 py-1.5 rounded-full w-fit">
          {badge}
        </div>
      </div>
    </div>
  );
}