import type {
  FiltrosPagamentosPendentes,
  FiltrosPedidosPagos,
  PassagemBackoffice,
  PedidoPagoBackoffice,
} from "../types/concessionariaBackoffice";

/** Converte YYYY-MM-DD (input date) para DD/MM/YYYY */
export function isoParaDataBr(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Extrai MM/YYYY de data BR */
export function mesAnoDeDataBr(dataBr: string): string | null {
  const parts = dataBr.split("/");
  if (parts.length !== 3) return null;
  return `${parts[1]}/${parts[2]}`;
}

function normalizaPlaca(placa: string): string {
  return placa.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

function matchMetodo(
  metodo: PedidoPagoBackoffice["metodo"],
  filtro: FiltrosPedidosPagos["metodo"],
): boolean {
  if (filtro === "todos") return true;
  if (filtro === "pix") return metodo === "PIX";
  if (filtro === "cartao") return metodo === "Cartão";
  if (filtro === "boleto") return metodo === "Boleto";
  return true;
}

export function filtrarPedidosPagos(
  pedidos: PedidoPagoBackoffice[],
  passagensPorPedido: Map<string, PassagemBackoffice[]>,
  filtros: FiltrosPedidosPagos,
): PedidoPagoBackoffice[] {
  const dataPagamentoBr = filtros.dataPagamentoIso ? isoParaDataBr(filtros.dataPagamentoIso) : "";
  const dataPassagemBr = filtros.dataPassagemIso ? isoParaDataBr(filtros.dataPassagemIso) : "";
  const placaNorm = normalizaPlaca(filtros.placa);

  return pedidos.filter((p) => {
    const mesPag = mesAnoDeDataBr(p.dataPagamento);
    if (mesPag !== filtros.mes) return false;

    if (dataPagamentoBr && p.dataPagamento !== dataPagamentoBr) return false;

    if (!matchMetodo(p.metodo, filtros.metodo)) return false;

    const passagens = passagensPorPedido.get(p.id) ?? [];

    if (placaNorm) {
      const placas = passagens.map((x) => x.placa).length ? passagens.map((x) => x.placa) : p.placaLista;
      if (!placas.some((pl) => normalizaPlaca(pl).includes(placaNorm))) return false;
    }

    if (dataPassagemBr) {
      if (!passagens.some((ps) => ps.dataPassagem === dataPassagemBr)) return false;
    }

    return true;
  });
}

export function filtrarPagamentosPendentes(
  passagens: PassagemBackoffice[],
  filtros: FiltrosPagamentosPendentes,
): PassagemBackoffice[] {
  const dataEntradaBr = filtros.dataEntradaPortalIso ? isoParaDataBr(filtros.dataEntradaPortalIso) : "";
  const dataPassagemBr = filtros.dataPassagemIso ? isoParaDataBr(filtros.dataPassagemIso) : "";
  const placaNorm = normalizaPlaca(filtros.placa);

  return passagens
    .filter((p) => p.statusFinanceiro === "pendente")
    .filter((p) => {
      const mesRef = p.dataEntradaPortal ? mesAnoDeDataBr(p.dataEntradaPortal) : mesAnoDeDataBr(p.dataPassagem);
      if (mesRef !== filtros.mes) return false;

      if (dataEntradaBr && p.dataEntradaPortal !== dataEntradaBr) return false;

      if (dataPassagemBr && p.dataPassagem !== dataPassagemBr) return false;

      if (placaNorm && !normalizaPlaca(p.placa).includes(placaNorm)) return false;

      if (filtros.tipoEstrutura === "praca" && p.tipo !== "praca_fisica") return false;
      if (filtros.tipoEstrutura === "free_flow" && p.tipo !== "portico_free_flow") return false;

      return true;
    });
}

export function limitesMesIso(mes: string): { minDate: string; maxDate: string } | null {
  const [mesNum, anoNum] = mes.split("/");
  if (!mesNum || !anoNum) return null;
  const min = `${anoNum}-${mesNum.padStart(2, "0")}-01`;
  const lastDay = new Date(+anoNum, +mesNum, 0).getDate();
  const max = `${anoNum}-${mesNum.padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { minDate: min, maxDate: max };
}