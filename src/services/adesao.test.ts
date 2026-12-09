import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abrirAdesao, selecionarDadosAdesao, URL_ADESAO } from "./adesao";

describe("adesão Move Mais com escolha de compartilhamento", () => {
  let receber: (evento: unknown) => void;
  let destino: { postMessage: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn>; location: { replace: ReturnType<typeof vi.fn> } };
  let ambiente: { open: ReturnType<typeof vi.fn>; addEventListener: ReturnType<typeof vi.fn>; removeEventListener: ReturnType<typeof vi.fn>; setTimeout: typeof setTimeout; clearTimeout: typeof clearTimeout };

  beforeEach(() => {
    vi.useFakeTimers();
    destino = { postMessage: vi.fn(), close: vi.fn(), location: { replace: vi.fn() } };
    ambiente = {
      open: vi.fn(() => destino),
      addEventListener: vi.fn((_tipo, callback) => { receber = callback; }),
      removeEventListener: vi.fn(),
      setTimeout, clearTimeout,
    };
    vi.stubGlobal("window", ambiente);
  });

  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  const mensagem = (type: string, origin = "https://web.movemais.com", source?: unknown) => ({
    origin, source: source ?? destino, data: { type, version: 1 },
  });

  it("recusa abre a adesão sem dados, ouvinte ou armazenamento", async () => {
    await abrirAdesao(false, { cpf: "12345678900", senha: "segredo" });
    expect(ambiente.open).toHaveBeenCalledExactlyOnceWith(URL_ADESAO, "_blank", "noopener,noreferrer");
    expect(ambiente.addEventListener).not.toHaveBeenCalled();
    expect(destino.postMessage).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("envia só campos autorizados, após handshake da origem e janela corretas", async () => {
    const usuario = { nome: " Pessoa Teste ", cpf: "12345678900", endereco: "Rua Teste", senha: "segredo", placa: "ABC1234", cartao: "1234", aceitaTermos: true };
    await abrirAdesao(true, usuario);
    expect(ambiente.open).toHaveBeenCalledExactlyOnceWith(URL_ADESAO, "_blank");
    expect(destino.postMessage).not.toHaveBeenCalled();
    receber(mensagem("mm:adesao:pronto", "https://outro.example"));
    receber(mensagem("mm:adesao:pronto", "https://web.movemais.com", {}));
    receber({ ...mensagem("mm:adesao:pronto"), data: { type: "mm:adesao:pronto", version: 2 } });
    expect(destino.postMessage).not.toHaveBeenCalled();
    receber(mensagem("mm:adesao:pronto"));
    receber(mensagem("mm:adesao:pronto"));
    expect(destino.postMessage).toHaveBeenCalledTimes(1);
    expect(destino.postMessage).toHaveBeenCalledWith(expect.objectContaining({
      dados: { nome: "Pessoa Teste", cpf: "12345678900", endereco: "Rua Teste" },
      consentimento: expect.objectContaining({ finalidade: "preenchimento-adesao" }),
    }), "https://web.movemais.com");
    expect(URL_ADESAO).toBe("https://web.movemais.com/para-voce?utm_source=pedagiosimples#planos");
    expect(URL_ADESAO).not.toContain(usuario.cpf);
    receber(mensagem("mm:adesao:recebido"));
    expect(ambiente.removeEventListener).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("abre imediatamente e mantém a nova aba aberta mesmo sem receptor", async () => {
    await expect(abrirAdesao(true, { nome: "Pessoa Teste" })).resolves.toBeUndefined();
    expect(ambiente.open).toHaveBeenCalledExactlyOnceWith(URL_ADESAO, "_blank");
    await vi.advanceTimersByTimeAsync(15000);
    expect(destino.close).not.toHaveBeenCalled();
    expect(destino.postMessage).not.toHaveBeenCalled();
    expect(ambiente.removeEventListener).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("trata popup bloqueado sem tentar enviar dados", async () => {
    ambiente.open.mockReturnValue(null);
    await expect(abrirAdesao(true, { nome: "Pessoa Teste" })).rejects.toThrow("Permita abrir");
    expect(destino.postMessage).not.toHaveBeenCalled();
  });

  it("cancelar remove o ouvinte sem fechar a página de planos", async () => {
    const controller = new AbortController();
    await abrirAdesao(true, { nome: "Pessoa Teste" }, controller.signal);
    controller.abort();
    expect(destino.close).not.toHaveBeenCalled();
    expect(destino.postMessage).not.toHaveBeenCalled();
    expect(ambiente.removeEventListener).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("ignora campos vazios, objetos e qualquer campo fora do escopo", () => {
    expect(selecionarDadosAdesao({ nome: " ", email: {}, numero: "12", estado: "SP", id: "interno", senha: "segredo", pagamentos: [] }))
      .toEqual({ numero: "12", estado: "SP" });
    expect(selecionarDadosAdesao(null)).toEqual({});
  });
});
