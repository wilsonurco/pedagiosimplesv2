export const URL_ADESAO = "https://web.movemais.com/para-voce?utm_source=pedagiosimples#planos";

const CAMPOS_COMPARTILHADOS = [
  "nome", "cpf", "dataNascimento", "email", "telefone",
  "cep", "endereco", "numero", "complemento", "bairro", "cidade", "estado",
] as const;

export type DadosAdesao = Partial<Record<typeof CAMPOS_COMPARTILHADOS[number], string>>;

// Lista explícita: senha, veículo e dados de pagamento nunca entram no envio.
export function selecionarDadosAdesao(usuario: unknown): DadosAdesao {
  if (!usuario || typeof usuario !== "object") return {};
  const origem = usuario as Record<string, unknown>;
  return Object.fromEntries(CAMPOS_COMPARTILHADOS.flatMap((campo) => {
    const valor = origem[campo];
    return typeof valor === "string" && valor.trim()
      ? [[campo, valor.trim().slice(0, 200)]]
      : [];
  }));
}

/**
 * As duas escolhas abrem a mesma página de planos imediatamente.
 * O envio autorizado só ocorre se a página anunciar um receptor compatível;
 * a ausência de receptor não interrompe a navegação nem fecha a nova aba.
 */
export function abrirAdesao(compartilharDados: boolean, usuario: unknown, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(new DOMException("Operação cancelada", "AbortError"));
  if (!compartilharDados) {
    window.open(URL_ADESAO, "_blank", "noopener,noreferrer");
    return Promise.resolve();
  }

  const origemDestino = new URL(URL_ADESAO).origin;
  const destino = window.open(URL_ADESAO, "_blank");
  if (!destino) return Promise.reject(new Error("Permita abrir uma nova aba para continuar ou escolha continuar sem seus dados."));

  let enviado = false;
  const limpar = () => {
    window.removeEventListener("message", receber);
    window.clearTimeout(tempoLimite);
    signal?.removeEventListener("abort", limpar);
  };
  const receber = (evento: MessageEvent) => {
    if (evento.origin !== origemDestino || evento.source !== destino || evento.data?.version !== 1) return;
    if (!enviado && evento.data.type === "mm:adesao:pronto") {
      enviado = true;
      destino.postMessage({
        type: "ps:adesao:preencher",
        version: 1,
        dados: selecionarDadosAdesao(usuario),
        consentimento: {
          finalidade: "preenchimento-adesao",
          versao: "2026-12-09",
          autorizadoEm: new Date().toISOString(),
        },
      }, origemDestino);
    } else if (enviado && evento.data.type === "mm:adesao:recebido") {
      limpar();
    }
  };
  const tempoLimite = window.setTimeout(limpar, 15000);
  window.addEventListener("message", receber);
  signal?.addEventListener("abort", limpar, { once: true });
  return Promise.resolve();
}
