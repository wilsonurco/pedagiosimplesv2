import type { TipoPassagem } from "../utils/simulator";

export type MetodoPagamento = "PIX" | "Cartão" | "Boleto";
export type StatusFinanceiro = "pago" | "pendente";

export const MESES_LABEL: Record<string, string> = {
  "10/2025": "Outubro de 2025",
  "11/2025": "Novembro de 2025",
  "12/2025": "Dezembro de 2025",
  "01/2026": "Janeiro de 2026",
  "02/2026": "Fevereiro de 2026",
  "03/2026": "Março de 2026",
  "04/2026": "Abril de 2026",
  "05/2026": "Maio de 2026",
  "06/2026": "Junho de 2026",
};

export interface PassagemBackoffice {
  id: string;
  pedidoId?: string;
  praca: string;
  km: number;
  rodovia: string;
  tipo: TipoPassagem;
  tipoEstruturaLabel: "Praça de Pedágio" | "Free Flow";
  dataPassagem: string;
  horaPassagem: string;
  placa: string;
  valor: number;
  statusFinanceiro: StatusFinanceiro;
  dataPagamento?: string;
  horaPagamento?: string;
  dataEntradaPortal?: string;
  metodoPagamento?: MetodoPagamento;
}

export interface PedidoPagoBackoffice {
  id: string;
  passagens: number;
  dataPagamento: string;
  horaPagamento: string;
  placas: number;
  metodo: MetodoPagamento;
  valor: number;
  placaLista: string[];
}

export interface FiltrosPedidosPagos {
  mes: string;
  dataPagamentoIso: string;
  dataPassagemIso: string;
  placa: string;
  metodo: "todos" | "pix" | "cartao" | "boleto";
}

export interface FiltrosPagamentosPendentes {
  mes: string;
  dataEntradaPortalIso: string;
  placa: string;
  tipoEstrutura: "todos" | "praca" | "free_flow";
  dataPassagemIso: string;
}