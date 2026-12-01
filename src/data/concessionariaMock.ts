import type {
  MetodoPagamento,
  PassagemBackoffice,
  PedidoPagoBackoffice,
} from "../types/concessionariaBackoffice";

const _RODOVIAS = ["Rod. Presidente Dutra", "Rod. Anhanguera", "Rod. Bandeirantes"];
const _PRACAS = ["Praça Norte", "Praça Sul", "Praça Centro"];
const _KMS = [45, 61, 78];
const _LETRAS = ["ABC", "DEF", "GHI", "JKL", "MNO", "PQR", "STU", "VWX"];

const _primeirosDezBase: Omit<PedidoPagoBackoffice, "placaLista">[] = [
  { id: "00001", passagens: 3, dataPagamento: "21/03/2026", horaPagamento: "06:53:00", placas: 3, metodo: "PIX", valor: 16.2 },
  { id: "00002", passagens: 2, dataPagamento: "01/03/2026", horaPagamento: "00:10:00", placas: 2, metodo: "PIX", valor: 10.8 },
  { id: "00003", passagens: 4, dataPagamento: "30/03/2026", horaPagamento: "23:57:00", placas: 4, metodo: "PIX", valor: 21.6 },
  { id: "00004", passagens: 1, dataPagamento: "30/03/2026", horaPagamento: "22:56:00", placas: 1, metodo: "PIX", valor: 5.4 },
  { id: "00005", passagens: 3, dataPagamento: "30/03/2026", horaPagamento: "22:38:00", placas: 3, metodo: "PIX", valor: 16.2 },
  { id: "00006", passagens: 2, dataPagamento: "30/03/2026", horaPagamento: "23:58:00", placas: 2, metodo: "PIX", valor: 10.8 },
  { id: "00007", passagens: 4, dataPagamento: "30/03/2026", horaPagamento: "22:36:00", placas: 4, metodo: "PIX", valor: 21.6 },
  { id: "00008", passagens: 1, dataPagamento: "30/03/2026", horaPagamento: "22:45:00", placas: 1, metodo: "PIX", valor: 5.4 },
  { id: "00009", passagens: 3, dataPagamento: "30/03/2026", horaPagamento: "21:39:00", placas: 3, metodo: "PIX", valor: 16.2 },
  { id: "00010", passagens: 2, dataPagamento: "30/03/2026", horaPagamento: "21:21:00", placas: 2, metodo: "PIX", valor: 10.8 },
];

const _datasPagamento = [
  "30/03/2026", "29/03/2026", "28/03/2026", "27/03/2026", "26/03/2026",
  "25/03/2026", "24/03/2026", "21/03/2026", "20/03/2026", "19/03/2026",
  "18/03/2026", "17/03/2026", "14/03/2026", "13/03/2026", "10/03/2026",
  "07/03/2026", "04/03/2026", "03/03/2026", "01/03/2026",
];

const _placasOpts = [1, 2, 3, 4, 1, 2, 3, 4, 2, 1, 3, 2, 4, 1, 2, 3];

function parseBrDate(str: string): Date {
  const [d, m, y] = str.split("/").map(Number);
  return new Date(y, m - 1, d);
}

function formatBrDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function placaFromSeed(seed: number): string {
  const letra1 = _LETRAS[seed % _LETRAS.length];
  const letra2 = _LETRAS[(seed + 2) % _LETRAS.length];
  return `${letra1}${letra2[0]}-${String(1000 + (seed * 37) % 9000)}`;
}

function gerarPlacasPedido(idNum: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) => placaFromSeed(idNum * 100 + i));
}

function offsetDataPassagem(dataPagamento: string, seed: number): string {
  const dias = seed % 4;
  const d = parseBrDate(dataPagamento);
  d.setDate(d.getDate() - dias);
  return formatBrDate(d);
}

function horaPassagemFromBase(horaPagamento: string, seed: number, offsetMin: number): string {
  const [h, m, s] = horaPagamento.split(":").map(Number);
  const total = h * 3600 + m * 60 + (s ?? 0) - offsetMin * 60 - (seed % 45);
  const norm = ((total % (24 * 3600)) + 24 * 3600) % (24 * 3600);
  const hh = String(Math.floor(norm / 3600)).padStart(2, "0");
  const mm = String(Math.floor((norm % 3600) / 60)).padStart(2, "0");
  const ss = String(norm % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

const _restantePedidos: Omit<PedidoPagoBackoffice, "placaLista">[] = Array.from({ length: 443 }, (_, i) => {
  const idx = i + 10;
  const placas = _placasOpts[idx % _placasOpts.length];
  const valor = +(placas * 5.4).toFixed(2);
  const hh = String((idx * 3 + 8) % 24).padStart(2, "0");
  const mm = String((idx * 17 + 5) % 60).padStart(2, "0");
  const dataPagamento = _datasPagamento[idx % _datasPagamento.length];
  return {
    id: `${String(idx + 1).padStart(5, "0")}`,
    passagens: placas,
    dataPagamento,
    horaPagamento: `${hh}:${mm}:00`,
    placas,
    metodo: "PIX" as MetodoPagamento,
    valor,
  };
});

const pedidosBase = [..._primeirosDezBase, ..._restantePedidos];

export const PEDIDOS_PAGOS_BACKOFFICE: PedidoPagoBackoffice[] = pedidosBase.map((p) => ({
  ...p,
  placaLista: gerarPlacasPedido(parseInt(p.id, 10), p.placas),
}));

function passagensDoPedido(pedido: PedidoPagoBackoffice): PassagemBackoffice[] {
  const idNum = parseInt(pedido.id, 10);
  const passagens: PassagemBackoffice[] = [];

  for (let i = 0; i < pedido.placas; i++) {
    const seed = idNum * 100 + i;
    const idx = seed % 3;
    const tipo = i % 2 === 0 ? "praca_fisica" : "portico_free_flow";
    const dataPassagem = offsetDataPassagem(pedido.dataPagamento, seed + i);
    passagens.push({
      id: `PASS-${String(seed * 3 + 10001).padStart(6, "0")}`,
      pedidoId: pedido.id,
      praca: _PRACAS[idx],
      km: _KMS[idx],
      rodovia: _RODOVIAS[idx],
      tipo,
      tipoEstruturaLabel: tipo === "praca_fisica" ? "Praça de Pedágio" : "Free Flow",
      dataPassagem,
      horaPassagem: horaPassagemFromBase(pedido.horaPagamento, seed, i * 2),
      placa: pedido.placaLista[i] ?? placaFromSeed(seed),
      valor: +(pedido.valor / pedido.placas).toFixed(2),
      statusFinanceiro: "pago",
      dataPagamento: pedido.dataPagamento,
      horaPagamento: pedido.horaPagamento,
      metodoPagamento: pedido.metodo,
    });
  }
  return passagens;
}

export const PASSAGENS_PEDIDOS_PAGOS: PassagemBackoffice[] = PEDIDOS_PAGOS_BACKOFFICE.flatMap(passagensDoPedido);

const _datasPendentes = _datasPagamento;
const PENDENTES_COUNT = 120;

export const PASSAGENS_PENDENTES: PassagemBackoffice[] = Array.from({ length: PENDENTES_COUNT }, (_, i) => {
  const seed = 5000 + i;
  const idx = seed % 3;
  const tipo = i % 3 === 0 ? "portico_free_flow" : "praca_fisica";
  const dataPassagem = _datasPendentes[i % _datasPendentes.length];
  const entrada = parseBrDate(dataPassagem);
  entrada.setDate(entrada.getDate() + (i % 5) + 1);
  const dataEntradaPortal = formatBrDate(entrada);
  const hh = String((i * 5 + 6) % 24).padStart(2, "0");
  const mm = String((i * 11 + 13) % 60).padStart(2, "0");
  return {
    id: `PEND-${String(seed).padStart(6, "0")}`,
    praca: _PRACAS[idx],
    km: _KMS[(idx + 1) % 3],
    rodovia: _RODOVIAS[idx],
    tipo,
    tipoEstruturaLabel: tipo === "praca_fisica" ? "Praça de Pedágio" : "Free Flow",
    dataPassagem,
    horaPassagem: `${hh}:${mm}:00`,
    placa: placaFromSeed(seed),
    valor: +(5.4 + (seed % 3) * 2.1).toFixed(2),
    statusFinanceiro: "pendente",
    dataEntradaPortal,
  };
});

export function protocoloPedido(pedido: PedidoPagoBackoffice): string {
  const idNum = parseInt(pedido.id, 10);
  return `FP${pedido.dataPagamento.split("/").reverse().join("").slice(2)}${String(idNum).padStart(4, "0")}`;
}

export function passagensPorPedidoId(): Map<string, PassagemBackoffice[]> {
  const map = new Map<string, PassagemBackoffice[]>();
  for (const p of PASSAGENS_PEDIDOS_PAGOS) {
    if (!p.pedidoId) continue;
    const list = map.get(p.pedidoId) ?? [];
    list.push(p);
    map.set(p.pedidoId, list);
  }
  return map;
}

/** Compatível com comprovante / export legado */
export function gerarDadosComprovanteFromPedido(pedido: PedidoPagoBackoffice) {
  const passagens = passagensPorPedidoId().get(pedido.id) ?? passagensDoPedido(pedido);
  return {
    protocolo: protocoloPedido(pedido),
    passagens: passagens.map((ps) => ({
      idPassagem: ps.id,
      placa: ps.placa,
      rodovia: ps.rodovia,
      praca: ps.praca,
      km: ps.km,
      data: ps.dataPassagem,
      hora: ps.horaPassagem,
      valor: ps.valor,
    })),
  };
}