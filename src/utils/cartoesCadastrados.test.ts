import { describe, it, expect } from 'vitest'
import {
  MAX_CARTOES_CREDITO,
  DIAS_BLOQUEIO_EXCLUSAO,
  podeCadastrarCartao,
  statusExclusaoCartao,
  criarCartoesIniciais,
  adicionarCartaoCadastrado,
  removerCartaoCadastrado,
  definirCartaoPrincipal,
} from './cartoesCadastrados'

describe('cartoesCadastrados — regras de negócio', () => {
  const agora = new Date('2026-12-29T12:00:00Z')

  it('inicia com 2 cartões simulados já liberados para exclusão (mais de 5 dias)', () => {
    const iniciais = criarCartoesIniciais(agora)
    expect(iniciais).toHaveLength(2)
    expect(podeCadastrarCartao(iniciais)).toBe(true)

    const s1 = statusExclusaoCartao(iniciais[0].cadastradoEm, agora)
    const s2 = statusExclusaoCartao(iniciais[1].cadastradoEm, agora)
    expect(s1.podeExcluir).toBe(true)
    expect(s2.podeExcluir).toBe(true)
  })

  it('permite cadastrar até 3 cartões e bloqueia o 4º', () => {
    const iniciais = criarCartoesIniciais(agora)
    const r3 = adicionarCartaoCadastrado(
      iniciais,
      {
        bandeira: 'visa',
        ultimos4: '9999',
        nomePortador: 'João da Silva',
        validade: '12/30',
      },
      agora
    )
    expect(r3.ok).toBe(true)
    if (!r3.ok) return
    expect(r3.cartoes).toHaveLength(MAX_CARTOES_CREDITO)
    expect(podeCadastrarCartao(r3.cartoes)).toBe(false)

    const r4 = adicionarCartaoCadastrado(
      r3.cartoes,
      {
        bandeira: 'elo',
        ultimos4: '0001',
        nomePortador: 'João da Silva',
        validade: '10/30',
      },
      agora
    )
    expect(r4.ok).toBe(false)
  })

  it('impede exclusão de cartão recém-incluído antes de 5 dias e libera após 5 dias completos', () => {
    const iniciais = criarCartoesIniciais(agora)
    const inclusao = adicionarCartaoCadastrado(
      iniciais,
      {
        bandeira: 'elo',
        ultimos4: '9012',
        nomePortador: 'João da Silva',
        validade: '09/30',
      },
      agora
    )
    expect(inclusao.ok).toBe(true)
    if (!inclusao.ok) return

    const doisDiasDepois = new Date(agora.getTime() + 2 * 24 * 60 * 60 * 1000)
    const tentativaBloqueada = removerCartaoCadastrado(
      inclusao.cartoes,
      inclusao.novo.id,
      doisDiasDepois
    )
    expect(tentativaBloqueada.ok).toBe(false)

    const cincoDiasDepois = new Date(
      agora.getTime() + DIAS_BLOQUEIO_EXCLUSAO * 24 * 60 * 60 * 1000 + 1000
    )
    const tentativaLiberada = removerCartaoCadastrado(
      inclusao.cartoes,
      inclusao.novo.id,
      cincoDiasDepois
    )
    expect(tentativaLiberada.ok).toBe(true)
    if (tentativaLiberada.ok) {
      expect(tentativaLiberada.cartoes).toHaveLength(2)
    }
  })

  it('promove outro cartão a principal quando o cartão principal é removido', () => {
    const iniciais = criarCartoesIniciais(agora)
    const principal = iniciais[0]
    const resultado = removerCartaoCadastrado(iniciais, principal.id, agora)

    expect(resultado.ok).toBe(true)
    if (resultado.ok) {
      expect(resultado.cartoes).toHaveLength(1)
      expect(resultado.cartoes[0].isPrincipal).toBe(true)
    }
  })

  it('alterna cartão principal corretamente', () => {
    const iniciais = criarCartoesIniciais(agora)
    const atualizados = definirCartaoPrincipal(iniciais, iniciais[1].id)
    expect(atualizados[0].isPrincipal).toBe(false)
    expect(atualizados[1].isPrincipal).toBe(true)
  })

  it('bloqueia o cadastro de cartão temporário', () => {
    const iniciais = criarCartoesIniciais(agora)
    const resultado = adicionarCartaoCadastrado(
      iniciais,
      {
        bandeira: 'master',
        ultimos4: '4321',
        nomePortador: 'João da Silva',
        validade: '12/29',
        isTemporario: true,
      },
      agora
    )
    expect(resultado.ok).toBe(false)
    if (!resultado.ok) {
      expect(resultado.erro).toContain('cartão temporário')
    }
  })
})

