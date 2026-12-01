export interface EnderecoFormState {
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  semNumero: boolean;
  bairro: string;
  cidade: string;
  estado: string;
}

export interface EnderecoPersistido {
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  semNumero: boolean;
  bairro: string;
  cidade: string;
  estado: string;
}

/** RF-036 */
export const MSG_RF_036 =
  'Informe o número do endereço ou marque a opção Sem número (S/N).';

export const MSG_NUMERO_APENAS_DIGITOS =
  'O número deve conter apenas dígitos (0 a 9).';

export const MSG_COMPLEMENTO_INVALIDO =
  'O complemento deve conter apenas letras, números e caracteres básicos.';

export function formatarCEP(value: string): string {
  const numbers = value.replace(/\D/g, '').slice(0, 8);
  if (numbers.length <= 5) return numbers;
  return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
}

export function filtrarNumeroInput(value: string): string {
  return value.replace(/\D/g, '');
}

const COMPLEMENTO_PERMITIDO = /^[a-zA-Z0-9À-ÿ\s.\-ºª/]*$/;
const COMPLEMENTO_FILTRO = /[^a-zA-Z0-9À-ÿ\s.\-ºª/]/g;

export function filtrarComplementoInput(value: string): string {
  return value.replace(COMPLEMENTO_FILTRO, '');
}

export function validarNumero(
  numero: string,
  semNumero: boolean,
): { valid: boolean; error?: string } {
  if (semNumero) {
    return { valid: true };
  }
  const limpo = filtrarNumeroInput(numero);
  if (!limpo) {
    return { valid: false, error: MSG_RF_036 };
  }
  if (limpo !== numero.trim() || !/^\d+$/.test(limpo)) {
    return { valid: false, error: MSG_NUMERO_APENAS_DIGITOS };
  }
  return { valid: true };
}

export function validarComplemento(
  complemento: string,
): { valid: boolean; error?: string } {
  if (!complemento.trim()) {
    return { valid: true };
  }
  if (!COMPLEMENTO_PERMITIDO.test(complemento)) {
    return { valid: false, error: MSG_COMPLEMENTO_INVALIDO };
  }
  return { valid: true };
}

export function validarCamposEnderecoObrigatorios(
  state: Pick<
    EnderecoFormState,
    'cep' | 'endereco' | 'cidade' | 'estado'
  >,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!state.cep.replace(/\D/g, '')) {
    errors.cep = 'CEP é obrigatório';
  } else if (state.cep.replace(/\D/g, '').length !== 8) {
    errors.cep = 'CEP inválido';
  }
  if (!state.endereco.trim()) errors.endereco = 'Endereço é obrigatório';
  if (!state.cidade.trim()) errors.cidade = 'Cidade é obrigatória';
  if (!state.estado.trim()) errors.estado = 'Estado é obrigatório';
  return errors;
}

export function validarEnderecoFormulario(
  state: EnderecoFormState,
): Record<string, string> {
  const errors = validarCamposEnderecoObrigatorios(state);

  const numeroCheck = validarNumero(state.numero, state.semNumero);
  if (!numeroCheck.valid && numeroCheck.error) {
    errors.numero = numeroCheck.error;
  }

  const complementoCheck = validarComplemento(state.complemento);
  if (!complementoCheck.valid && complementoCheck.error) {
    errors.complemento = complementoCheck.error;
  }

  return errors;
}

/** RF-025–034: estado do formulário a partir dos dados persistidos */
export function estadoEnderecoFromPersistido(
  stored: Partial<EnderecoPersistido & { numero?: string }>,
): Pick<EnderecoFormState, 'numero' | 'complemento' | 'semNumero'> & {
  cep: string;
  endereco: string;
  bairro: string;
  cidade: string;
  estado: string;
} {
  let semNumero = Boolean(stored.semNumero);
  let numero = filtrarNumeroInput(stored.numero ?? '');

  if (semNumero && numero) {
    numero = '';
  }
  if (!semNumero && stored.semNumero === undefined && !numero && stored.endereco) {
    semNumero = false;
  }

  return {
    cep: stored.cep ?? '',
    endereco: stored.endereco ?? '',
    bairro: stored.bairro ?? '',
    cidade: stored.cidade ?? '',
    estado: stored.estado ?? '',
    numero: semNumero ? '' : numero,
    complemento: stored.complemento ?? '',
    semNumero,
  };
}

/**
 * RF-037–039 / RF-038: normaliza e valida antes de persistir.
 * Nunca retorna número preenchido com semNumero verdadeiro.
 */
export function prepararEnderecoParaPersistencia(
  state: EnderecoFormState,
):
  | { ok: true; data: EnderecoPersistido }
  | { ok: false; errors: Record<string, string> } {
  const errors = validarEnderecoFormulario(state);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const semNumero = state.semNumero;
  let numero = filtrarNumeroInput(state.numero);

  if (semNumero) {
    numero = '';
  }

  if (semNumero && numero) {
    return {
      ok: false,
      errors: {
        numero: 'Não é permitido salvar número com a opção Sem número (S/N).',
      },
    };
  }

  if (!semNumero && !numero) {
    return { ok: false, errors: { numero: MSG_RF_036 } };
  }

  const data: EnderecoPersistido = {
    cep: formatarCEP(state.cep),
    endereco: state.endereco.trim(),
    numero,
    complemento: state.complemento.trim(),
    semNumero,
    bairro: state.bairro.trim(),
    cidade: state.cidade.trim(),
    estado: state.estado.trim().toUpperCase().slice(0, 2),
  };

  return { ok: true, data };
}

export const enderecoVazio: EnderecoFormState = {
  cep: '',
  endereco: '',
  numero: '',
  complemento: '',
  semNumero: false,
  bairro: '',
  cidade: '',
  estado: '',
};