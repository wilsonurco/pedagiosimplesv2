import {
  type EnderecoFormState,
  prepararEnderecoParaPersistencia,
} from '../utils/enderecoValidation';

const STORAGE_KEY = 'pedagiosimples.usuario.endereco';

export type UsuarioComEndereco = Record<string, unknown> & EnderecoFormState;

/**
 * Camada mock de persistência (memória + localStorage quando disponível).
 * Validação obrigatória antes de gravar — sem backend real.
 */
export function salvarEnderecoUsuario<T extends Record<string, unknown>>(
  usuario: T,
  endereco: EnderecoFormState,
):
  | { ok: true; usuario: T & EnderecoFormState }
  | { ok: false; errors: Record<string, string> } {
  const preparado = prepararEnderecoParaPersistencia(endereco);
  if (!preparado.ok) {
    return preparado;
  }

  const usuarioAtualizado = {
    ...usuario,
    ...preparado.data,
  } as T & EnderecoFormState;

  try {
    if (typeof localStorage !== 'undefined') {
      const id =
        (usuario.cpf as string) ||
        (usuario.email as string) ||
        'anon';
      localStorage.setItem(
        `${STORAGE_KEY}:${id}`,
        JSON.stringify(preparado.data),
      );
    }
  } catch {
    // Falha silenciosa no mock — dados ficam apenas no estado React
  }

  return { ok: true, usuario: usuarioAtualizado };
}

export function lerEnderecoPersistidoMock(
  usuario: Record<string, unknown> | null | undefined,
): Partial<EnderecoFormState> | null {
  if (!usuario) return null;

  try {
    if (typeof localStorage !== 'undefined') {
      const id =
        (usuario.cpf as string) ||
        (usuario.email as string) ||
        'anon';
      const raw = localStorage.getItem(`${STORAGE_KEY}:${id}`);
      if (raw) {
        return JSON.parse(raw) as EnderecoFormState;
      }
    }
  } catch {
    return null;
  }

  return null;
}