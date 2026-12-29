import type { Bandeira } from './cartaoValidation'

export type BandeiraCartaoSalvo = Exclude<Bandeira, null>

export interface CartaoCadastrado {
  id: string
  bandeira: BandeiraCartaoSalvo
  ultimos4: string
  nomePortador: string
  validade: string
  cadastradoEm: string
  isPrincipal: boolean
  apelido?: string
}

export interface NovoCartaoInput {
  bandeira: BandeiraCartaoSalvo
  ultimos4: string
  nomePortador: string
  validade: string
  isPrincipal?: boolean
  apelido?: string
  isTemporario?: boolean
}

export interface StatusExclusaoCartao {
  podeExcluir: boolean
  diasRestantes: number
  dataLiberacao: Date
}

export const MAX_CARTOES_CREDITO = 3
export const DIAS_BLOQUEIO_EXCLUSAO = 5
const MS_POR_DIA = 24 * 60 * 60 * 1000
const STORAGE_KEY = 'pedagio_simples_cartoes_v1'

export function labelBandeira(bandeira: BandeiraCartaoSalvo): string {
  if (bandeira === 'master') return 'Mastercard'
  if (bandeira === 'visa') return 'Visa'
  return 'Elo'
}

export function podeCadastrarCartao(cartoes: CartaoCadastrado[]): boolean {
  return cartoes.length < MAX_CARTOES_CREDITO
}

export function statusExclusaoCartao(
  cadastradoEm: string,
  referencia: Date = new Date()
): StatusExclusaoCartao {
  const timestampCadastro = new Date(cadastradoEm).getTime()
  if (Number.isNaN(timestampCadastro)) {
    return {
      podeExcluir: true,
      diasRestantes: 0,
      dataLiberacao: referencia,
    }
  }

  const timestampLiberacao = timestampCadastro + DIAS_BLOQUEIO_EXCLUSAO * MS_POR_DIA
  const restanteMs = timestampLiberacao - referencia.getTime()

  if (restanteMs <= 0) {
    return {
      podeExcluir: true,
      diasRestantes: 0,
      dataLiberacao: new Date(timestampLiberacao),
    }
  }

  return {
    podeExcluir: false,
    diasRestantes: Math.max(1, Math.ceil(restanteMs / MS_POR_DIA)),
    dataLiberacao: new Date(timestampLiberacao),
  }
}

export function criarCartoesIniciais(referencia: Date = new Date()): CartaoCadastrado[] {
  const quatorzeDiasAtras = new Date(referencia.getTime() - 14 * MS_POR_DIA).toISOString()
  const doisDiasAtras = new Date(referencia.getTime() - 2 * MS_POR_DIA).toISOString()

  return [
    {
      id: 'card-inicial-1',
      bandeira: 'master',
      ultimos4: '1234',
      nomePortador: 'JOÃO DA SILVA',
      validade: '08/29',
      cadastradoEm: quatorzeDiasAtras,
      isPrincipal: true,
    },
    {
      id: 'card-inicial-2',
      bandeira: 'master',
      ultimos4: '5678',
      nomePortador: 'JOÃO DA SILVA',
      validade: '11/28',
      cadastradoEm: doisDiasAtras,
      isPrincipal: false,
    },
  ]
}

export function adicionarCartaoCadastrado(
  cartoes: CartaoCadastrado[],
  input: NovoCartaoInput,
  referencia: Date = new Date()
): { ok: true; cartoes: CartaoCadastrado[]; novo: CartaoCadastrado } | { ok: false; erro: string } {
  if (input.isTemporario) {
    return {
      ok: false,
      erro: 'Não é permitido cadastrar cartão temporário. Utilize um cartão físico ou virtual recorrente.',
    }
  }

  if (!podeCadastrarCartao(cartoes)) {
    return {
      ok: false,
      erro: `Você pode cadastrar até ${MAX_CARTOES_CREDITO} cartões de crédito.`,
    }
  }

  const duplicado = cartoes.some(
    (c) =>
      c.bandeira === input.bandeira &&
      c.ultimos4 === input.ultimos4 &&
      c.validade === input.validade
  )
  if (duplicado) {
    return {
      ok: false,
      erro: 'Este cartão já está cadastrado na sua conta.',
    }
  }

  const tornarPrincipal = cartoes.length === 0 || Boolean(input.isPrincipal)
  const novo: CartaoCadastrado = {
    id: `card-${referencia.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    bandeira: input.bandeira,
    ultimos4: input.ultimos4,
    nomePortador: input.nomePortador.trim().toUpperCase(),
    validade: input.validade,
    cadastradoEm: referencia.toISOString(),
    isPrincipal: tornarPrincipal,
    apelido: input.apelido?.trim() || undefined,
  }

  const existentesAtualizados = tornarPrincipal
    ? cartoes.map((c) => ({ ...c, isPrincipal: false }))
    : cartoes

  return {
    ok: true,
    cartoes: [...existentesAtualizados, novo],
    novo,
  }
}

export function removerCartaoCadastrado(
  cartoes: CartaoCadastrado[],
  id: string,
  referencia: Date = new Date()
): { ok: true; cartoes: CartaoCadastrado[] } | { ok: false; erro: string } {
  const alvo = cartoes.find((c) => c.id === id)
  if (!alvo) {
    return { ok: false, erro: 'Cartão não encontrado.' }
  }

  const status = statusExclusaoCartao(alvo.cadastradoEm, referencia)
  if (!status.podeExcluir) {
    return {
      ok: false,
      erro: `Depois de incluir um cartão, só será possível excluí-lo após ${DIAS_BLOQUEIO_EXCLUSAO} dias.`,
    }
  }

  const restantes = cartoes.filter((c) => c.id !== id)
  if (alvo.isPrincipal && restantes.length > 0 && !restantes.some((c) => c.isPrincipal)) {
    restantes[0] = { ...restantes[0], isPrincipal: true }
  }

  return {
    ok: true,
    cartoes: restantes,
  }
}

export function definirCartaoPrincipal(
  cartoes: CartaoCadastrado[],
  id: string
): CartaoCadastrado[] {
  if (!cartoes.some((c) => c.id === id)) return cartoes
  return cartoes.map((c) => ({
    ...c,
    isPrincipal: c.id === id,
  }))
}

export function carregarCartoesStorage(): CartaoCadastrado[] {
  if (typeof window === 'undefined') return criarCartoesIniciais()
  try {
    const bruto = window.localStorage.getItem(STORAGE_KEY)
    if (!bruto) return criarCartoesIniciais()
    const parsed = JSON.parse(bruto)
    if (!Array.isArray(parsed)) return criarCartoesIniciais()
    return parsed.slice(0, MAX_CARTOES_CREDITO)
  } catch {
    return criarCartoesIniciais()
  }
}

export function salvarCartoesStorage(cartoes: CartaoCadastrado[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartoes))
  } catch {
    // Ignora falhas de quota/modo privado
  }
}

