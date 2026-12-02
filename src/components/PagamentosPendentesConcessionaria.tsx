import { useMemo, useState, useCallback } from "react";
import {
  Calendar,
  ChevronDown,
  Clock,
  Download,
  FileText,
  Hash,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { PASSAGENS_PENDENTES } from "../data/concessionariaMock";
import { MESES_LABEL } from "../types/concessionariaBackoffice";
import {
  filtrarPagamentosPendentes,
  limitesMesIso,
} from "../utils/concessionariaFiltros";
import { exportarPagamentosPendentes } from "../utils/exportRepasse";
import { ResumoTotalConsulta } from "./ResumoTotalConsulta";

const ITEMS_PER_PAGE = 10;

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export function PagamentosPendentesConcessionaria() {
  const [filtroMes, setFiltroMes] = useState("03/2026");
  const [filtroDataEntrada, setFiltroDataEntrada] = useState("");
  const [filtroPlaca, setFiltroPlaca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "praca" | "free_flow">("todos");
  const [filtroDataPassagem, setFiltroDataPassagem] = useState("");
  const [pagina, setPagina] = useState(1);
  const [dropdownExport, setDropdownExport] = useState(false);
  const [erroCarregamento] = useState(false);

  const { minDate, maxDate } = useMemo(() => limitesMesIso(filtroMes) ?? { minDate: "", maxDate: "" }, [filtroMes]);

  const passagensFiltradas = useMemo(
    () =>
      filtrarPagamentosPendentes(PASSAGENS_PENDENTES, {
        mes: filtroMes,
        dataEntradaPortalIso: filtroDataEntrada,
        placa: filtroPlaca,
        tipoEstrutura: filtroTipo,
        dataPassagemIso: filtroDataPassagem,
      }),
    [filtroMes, filtroDataEntrada, filtroPlaca, filtroTipo, filtroDataPassagem],
  );

  const totalPaginas = Math.ceil(passagensFiltradas.length / ITEMS_PER_PAGE) || 1;
  const itensPagina = passagensFiltradas.slice((pagina - 1) * ITEMS_PER_PAGE, pagina * ITEMS_PER_PAGE);
  const totalValor = passagensFiltradas.reduce((acc, p) => acc + p.valor, 0);

  const handleFiltroMes = useCallback((mes: string) => {
    setFiltroMes(mes);
    setFiltroDataEntrada("");
    setFiltroDataPassagem("");
    setPagina(1);
  }, []);

  if (erroCarregamento) {
    return (
      <div className="bg-white rounded-xl border border-[#DCDDE3] px-6 py-16 text-center">
        <p className="text-sm font-semibold text-[#C53030] mb-1">Não foi possível carregar os pagamentos pendentes</p>
        <p className="text-sm text-[#8A8B95]">Tente novamente em instantes ou contate o suporte.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#5B2E8C] rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#5B2E8C]">Pagamentos pendentes</h1>
            <p className="text-sm text-[#8A8B95]">Passagens com pagamento ainda não quitado no portal</p>
          </div>
        </div>
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setDropdownExport((v) => !v)}
            aria-label="Exportar pagamentos pendentes"
            className="w-10 h-10 bg-[#5B2E8C] hover:bg-[#8B5FFF] rounded-xl flex items-center justify-center transition-colors"
          >
            <Download className="h-5 w-5 text-white" />
          </button>
          {dropdownExport && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownExport(false)} aria-hidden />
              <div className="absolute right-0 top-12 z-50 bg-white border border-[#DCDDE3] rounded-xl shadow-lg overflow-hidden w-44">
                <p className="px-4 py-2.5 text-[10px] font-semibold text-[#8A8B95] uppercase tracking-wide border-b border-[#F7F5FB]">
                  Exportar relatório
                </p>
                {(["pdf", "excel"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setDropdownExport(false);
                      try {
                        exportarPagamentosPendentes(
                          {
                            mes: filtroMes,
                            mesLabel: MESES_LABEL[filtroMes] ?? filtroMes,
                            passagens: passagensFiltradas,
                            total: totalValor,
                          },
                          fmt,
                        );
                      } catch (err) {
                        console.error("[exportarPagamentosPendentes]", err);
                      }
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1A1B23] hover:bg-[#F7F5FB] transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#5B2E8C]" />
                    Baixar {fmt === "pdf" ? "PDF" : "Excel"}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-stretch gap-4">
        <div className="bg-white rounded-xl border border-[#DCDDE3] px-4 py-4 lg:px-5 lg:py-4 flex-1 min-w-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0">
              <Calendar className="h-3.5 w-3.5 text-[#5B2E8C]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#5B2E8C] leading-tight">Filtros</p>
              <p className="text-[11px] text-[#8A8B95] leading-tight hidden sm:block">Combine os campos para refinar a busca (AND)</p>
            </div>
          </div>
          <button type="button" aria-label="Pesquisar" className="w-8 h-8 bg-[#F7F5FB] hover:bg-[#5B2E8C] text-[#5B2E8C] hover:text-white rounded-lg flex items-center justify-center transition-colors flex-shrink-0">
            <Search className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 lg:gap-2">
          <div className="min-w-0">
            <label htmlFor="pend-mes" className="block text-[11px] font-medium text-[#8A8B95] mb-1 leading-tight">Mês</label>
            <div className="relative">
              <select
                id="pend-mes"
                value={filtroMes}
                onChange={(e) => handleFiltroMes(e.target.value)}
                className="w-full min-w-0 appearance-none border border-[#DCDDE3] rounded-lg px-2 py-1.5 text-xs sm:text-sm text-[#1A1B23] bg-white focus:outline-none focus:border-[#5B2E8C] pr-7"
              >
                {Object.entries(MESES_LABEL).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8A8B95] pointer-events-none" />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="pend-dia-entrada" className="block text-[11px] font-medium text-[#8A8B95] mb-1 leading-tight">Dia (entrada no portal)</label>
            <div className="relative flex items-center">
              <input
                id="pend-dia-entrada"
                type="date"
                value={filtroDataEntrada}
                min={minDate}
                max={maxDate}
                onChange={(e) => { setFiltroDataEntrada(e.target.value); setPagina(1); }}
                className="w-full min-w-0 border border-[#DCDDE3] rounded-lg px-2 py-1.5 text-xs sm:text-sm text-[#1A1B23] bg-white focus:outline-none focus:border-[#5B2E8C]"
              />
              {filtroDataEntrada && (
                <button type="button" onClick={() => { setFiltroDataEntrada(""); setPagina(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8B95] hover:text-[#5B2E8C]" title="Limpar">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="pend-placa" className="block text-[11px] font-medium text-[#8A8B95] mb-1 leading-tight">Placa</label>
            <input
              id="pend-placa"
              type="text"
              placeholder="Buscar por placa"
              value={filtroPlaca}
              onChange={(e) => { setFiltroPlaca(e.target.value.toUpperCase()); setPagina(1); }}
              className="w-full min-w-0 border border-[#DCDDE3] rounded-lg px-2 py-1.5 text-xs sm:text-sm text-[#1A1B23] placeholder-[#C6C7CF] focus:outline-none focus:border-[#5B2E8C]"
              maxLength={8}
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="pend-tipo" className="block text-[11px] font-medium text-[#8A8B95] mb-1 leading-tight">Tipo de estrutura</label>
            <div className="relative">
              <select
                id="pend-tipo"
                value={filtroTipo}
                onChange={(e) => { setFiltroTipo(e.target.value as typeof filtroTipo); setPagina(1); }}
                className="w-full min-w-0 appearance-none border border-[#DCDDE3] rounded-lg px-2 py-1.5 text-xs sm:text-sm text-[#1A1B23] bg-white focus:outline-none focus:border-[#5B2E8C] pr-7"
              >
                <option value="todos">Todos</option>
                <option value="praca">Praça de Pedágio</option>
                <option value="free_flow">Free Flow</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8A8B95] pointer-events-none" />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="pend-data-passagem" className="block text-[11px] font-medium text-[#8A8B95] mb-1 leading-tight">Data de passagem</label>
            <div className="relative flex items-center">
              <input
                id="pend-data-passagem"
                type="date"
                value={filtroDataPassagem}
                onChange={(e) => { setFiltroDataPassagem(e.target.value); setPagina(1); }}
                className="w-full min-w-0 border border-[#DCDDE3] rounded-lg px-2 py-1.5 text-xs sm:text-sm text-[#1A1B23] bg-white focus:outline-none focus:border-[#5B2E8C]"
              />
              {filtroDataPassagem && (
                <button type="button" onClick={() => { setFiltroDataPassagem(""); setPagina(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8B95] hover:text-[#5B2E8C]" title="Limpar">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
        </div>

        <div className="w-full lg:w-[min(100%,17.5rem)] lg:flex-shrink-0">
          <ResumoTotalConsulta
            compact
            rotulo="Total pendente no período"
            valor={totalValor}
            contagem={passagensFiltradas.length}
            contagemUnidade="passagens"
            detalheOpcional={
              MESES_LABEL[filtroMes]
                ? `Com base em ${MESES_LABEL[filtroMes]} e nos filtros aplicados`
                : undefined
            }
          />
        </div>
      </div>

      {passagensFiltradas.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#DCDDE3] px-6 py-16 text-center">
          <p className="text-sm font-semibold text-[#1A1B23] mb-1">Nenhum pagamento pendente encontrado</p>
          <p className="text-sm text-[#8A8B95]">
            Não há registros com status Pagamento Pendente para {MESES_LABEL[filtroMes] ?? filtroMes} com os filtros aplicados.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#DCDDE3] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#F7F5FB]">
            <motionSummary count={passagensFiltradas.length} />
          </div>
          <div className="hidden md:grid grid-cols-7 gap-2 px-6 py-3 bg-[#F7F5FB] border-b border-[#F7F5FB] text-xs font-semibold text-[#8A8B95] uppercase tracking-wide">
            <span>Praça</span>
            <span>KM</span>
            <span>Tipo</span>
            <span>Data passagem</span>
            <span>Horário</span>
            <span>Placa</span>
            <span>Estrutura</span>
          </div>
          <div className="divide-y divide-[#F7F5FB]">
            {itensPagina.map((row) => (
              <div key={row.id} className="px-6 py-4 hover:bg-[#F7F5FB] transition-colors grid grid-cols-1 md:grid-cols-7 gap-2 md:gap-2 items-center text-sm">
                <div className="flex items-center gap-2 md:col-span-1">
                  <MapPin className="h-3.5 w-3.5 text-[#5B2E8C] hidden md:block" />
                  <span className="font-medium text-[#1A1B23]">{row.praca}</span>
                </div>
                <span className="text-[#8A8B95]">{row.km}</span>
                <span className="text-[#8A8B95]">{row.tipo === "praca_fisica" ? "Praça" : "Free Flow"}</span>
                <span className="text-[#1A1B23]">{row.dataPassagem}</span>
                <span className="text-[#8A8B95]">{row.horaPassagem.slice(0, 8)}</span>
                <span className="font-semibold text-[#5B2E8C]">{row.placa}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FFF4E5] text-[#B7791F] w-fit">Pagamento Pendente</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#F7F5FB]">
            <span className="text-sm text-[#8A8B95]">
              Mostrando {Math.min(pagina * ITEMS_PER_PAGE, passagensFiltradas.length)} de {passagensFiltradas.length} registros
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className="px-4 py-1.5 text-sm border border-[#DCDDE3] rounded-lg text-[#1A1B23] hover:bg-[#F7F5FB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas}
                className="px-4 py-1.5 text-sm border border-[#DCDDE3] rounded-lg text-[#1A1B23] hover:bg-[#F7F5FB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Próximo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function motionSummary({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 bg-[#F7F5FB] rounded-lg flex items-center justify-center flex-shrink-0">
        <Hash className="h-4 w-4 text-[#5B2E8C]" />
      </div>
      <div>
        <p className="text-sm font-bold text-[#5B2E8C]">Lista de pendências</p>
        <p className="text-xs text-[#8A8B95]">Somente status Pagamento Pendente</p>
      </div>
      <span className="ml-2 bg-[#FFF4E5] text-[#B7791F] text-xs font-semibold px-3 py-1 rounded-full">
        {count} registros
      </span>
    </div>
  );
}