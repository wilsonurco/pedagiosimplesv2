import { describe, it, expect } from "vitest";
import {
  filtrarPedidosPagos,
  filtrarPagamentosPendentes,
  isoParaDataBr,
  mesAnoDeDataBr,
} from "./concessionariaFiltros";
import type { PassagemBackoffice, PedidoPagoBackoffice } from "../types/concessionariaBackoffice";

describe("concessionariaFiltros", () => {
  it("isoParaDataBr e mesAnoDeDataBr", () => {
    expect(isoParaDataBr("2026-03-30")).toBe("30/03/2026");
    expect(mesAnoDeDataBr("30/03/2026")).toBe("03/2026");
  });

  const pedido: PedidoPagoBackoffice = {
    id: "00001",
    passagens: 2,
    dataPagamento: "30/03/2026",
    horaPagamento: "10:00:00",
    placas: 2,
    metodo: "PIX",
    valor: 10.8,
    placaLista: ["ABC1-2345", "DEF2-3456"],
  };

  const passagens: PassagemBackoffice[] = [
    {
      id: "p1",
      pedidoId: "00001",
      praca: "Praça Norte",
      km: 45,
      rodovia: "Rod. X",
      tipo: "praca_fisica",
      tipoEstruturaLabel: "Praça de Pedágio",
      dataPassagem: "28/03/2026",
      horaPassagem: "08:00:00",
      placa: "ABC1-2345",
      valor: 5.4,
      statusFinanceiro: "pago",
      dataPagamento: "30/03/2026",
    },
    {
      id: "p2",
      pedidoId: "00001",
      praca: "Praça Sul",
      km: 61,
      rodovia: "Rod. Y",
      tipo: "portico_free_flow",
      tipoEstruturaLabel: "Free Flow",
      dataPassagem: "29/03/2026",
      horaPassagem: "09:00:00",
      placa: "DEF2-3456",
      valor: 5.4,
      statusFinanceiro: "pago",
      dataPagamento: "30/03/2026",
    },
  ];

  const mapa = new Map([["00001", passagens]]);

  it("filtrarPedidosPagos combina filtros com AND", () => {
    const todos = filtrarPedidosPagos([pedido], mapa, {
      mes: "03/2026",
      dataPagamentoIso: "",
      dataPassagemIso: "",
      placa: "",
      metodo: "todos",
    });
    expect(todos).toHaveLength(1);

    const porDataPassagem = filtrarPedidosPagos([pedido], mapa, {
      mes: "03/2026",
      dataPagamentoIso: "",
      dataPassagemIso: "2026-03-28",
      placa: "",
      metodo: "todos",
    });
    expect(porDataPassagem).toHaveLength(1);

    const semMatchPassagem = filtrarPedidosPagos([pedido], mapa, {
      mes: "03/2026",
      dataPagamentoIso: "",
      dataPassagemIso: "2026-03-01",
      placa: "",
      metodo: "todos",
    });
    expect(semMatchPassagem).toHaveLength(0);

    const porPlaca = filtrarPedidosPagos([pedido], mapa, {
      mes: "03/2026",
      dataPagamentoIso: "",
      dataPassagemIso: "",
      placa: "DEF2",
      metodo: "todos",
    });
    expect(porPlaca).toHaveLength(1);
  });

  const pendente: PassagemBackoffice = {
    id: "pend-1",
    praca: "Praça Norte",
    km: 45,
    rodovia: "Rod. X",
    tipo: "praca_fisica",
    tipoEstruturaLabel: "Praça de Pedágio",
    dataPassagem: "15/03/2026",
    horaPassagem: "12:00:00",
    placa: "GHI3-4567",
    valor: 5.4,
    statusFinanceiro: "pendente",
    dataEntradaPortal: "18/03/2026",
  };

  it("filtrarPagamentosPendentes por mês e tipo", () => {
    const lista = filtrarPagamentosPendentes([pendente], {
      mes: "03/2026",
      dataEntradaPortalIso: "",
      placa: "",
      tipoEstrutura: "todos",
      dataPassagemIso: "",
    });
    expect(lista).toHaveLength(1);

    const freeFlow = filtrarPagamentosPendentes([pendente], {
      mes: "03/2026",
      dataEntradaPortalIso: "",
      placa: "",
      tipoEstrutura: "free_flow",
      dataPassagemIso: "",
    });
    expect(freeFlow).toHaveLength(0);
  });
});