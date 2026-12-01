/** RF-040: consulta ViaCEP com timeout e simulação de falha para CEP 99999* */

export interface ViaCepDados {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
}

export type ViaCepResult =
  | { status: 'ok'; data: ViaCepDados }
  | { status: 'nao_encontrado' }
  | { status: 'timeout' }
  | { status: 'erro' };

const VIA_CEP_TIMEOUT_MS = 5000;

export async function consultarViaCep(cep: string): Promise<ViaCepResult> {
  const cepNumeros = cep.replace(/\D/g, '');
  if (cepNumeros.length !== 8) {
    return { status: 'erro' };
  }

  if (cepNumeros.startsWith('99999')) {
    return { status: 'nao_encontrado' };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), VIA_CEP_TIMEOUT_MS);

    const response = await fetch(
      `https://viacep.com.br/ws/${cepNumeros}/json/`,
      { signal: controller.signal },
    );
    clearTimeout(timeoutId);

    const data = await response.json();

    if (data.erro) {
      return { status: 'nao_encontrado' };
    }

    return {
      status: 'ok',
      data: {
        logradouro: data.logradouro ?? '',
        bairro: data.bairro ?? '',
        localidade: data.localidade ?? '',
        uf: data.uf ?? '',
      },
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { status: 'timeout' };
    }
    return { status: 'erro' };
  }
}