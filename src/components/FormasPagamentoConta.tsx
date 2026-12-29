import { useState } from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './ui/dialog'
import { toast } from 'sonner@2.0.3'
import {
  CreditCard,
  Plus,
  Trash2,
  Info,
  Shield,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { DadosCartaoMascarado } from './BandeiraCartaoIcon'
import { CartaoCreditoForm, type DadosCartao } from './CartaoCreditoForm'
import {
  MAX_CARTOES_CREDITO,
  DIAS_BLOQUEIO_EXCLUSAO,
  podeCadastrarCartao,
  statusExclusaoCartao,
  labelBandeira,
  type CartaoCadastrado,
  type NovoCartaoInput,
} from '../utils/cartoesCadastrados'

interface FormasPagamentoContaProps {
  cartoes: CartaoCadastrado[]
  onAdicionarCartao: (
    novo: NovoCartaoInput
  ) => { ok: true; novo: CartaoCadastrado } | { ok: false; erro: string }
  onRemoverCartao: (id: string) => { ok: true } | { ok: false; erro: string }
  onDefinirPrincipal?: (id: string) => void
  totalPendenciasAbertas?: number
  onIrParaPendencias?: () => void
}

export function FormasPagamentoConta({
  cartoes,
  onAdicionarCartao,
  onRemoverCartao,
  totalPendenciasAbertas = 0,
  onIrParaPendencias,
}: FormasPagamentoContaProps) {
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false)
  const [cartaoValido, setCartaoValido] = useState(false)
  const [dadosNovoCartao, setDadosNovoCartao] = useState<DadosCartao | null>(null)
  const [erroCadastro, setErroCadastro] = useState<string | null>(null)
  const [formKey, setFormKey] = useState(0)

  const [cartaoParaExcluir, setCartaoParaExcluir] = useState<CartaoCadastrado | null>(null)

  const podeCadastrar = podeCadastrarCartao(cartoes)

  const abrirModalCadastro = () => {
    if (!podeCadastrar) return
    setCartaoValido(false)
    setDadosNovoCartao(null)
    setErroCadastro(null)
    setFormKey((k) => k + 1)
    setModalCadastroAberto(true)
  }

  const handleConfirmarCadastro = () => {
    if (!cartaoValido || !dadosNovoCartao || !dadosNovoCartao.bandeira) return

    const resultado = onAdicionarCartao({
      bandeira: dadosNovoCartao.bandeira,
      ultimos4: dadosNovoCartao.numero.slice(-4),
      nomePortador: dadosNovoCartao.nome,
      validade: dadosNovoCartao.validade,
    })

    if (!resultado.ok) {
      setErroCadastro(resultado.erro)
      return
    }

    toast.success('Cartão cadastrado com sucesso!', {
      description: `Cartão final ${resultado.novo.ultimos4} disponível para seus pagamentos.`,
    })
    setModalCadastroAberto(false)
  }

  const handleConfirmarExclusao = () => {
    if (!cartaoParaExcluir) return
    const alvo = cartaoParaExcluir
    const resultado = onRemoverCartao(alvo.id)
    if (!resultado.ok) {
      toast.error('Não foi possível excluir o cartão', {
        description: resultado.erro,
      })
      setCartaoParaExcluir(null)
      return
    }

    toast.success('Cartão removido', {
      description: `${labelBandeira(alvo.bandeira)} final ${alvo.ultimos4} foi excluído da sua conta.`,
    })
    setCartaoParaExcluir(null)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Cabeçalho da página */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A1B23]">Forma de pagamento</h2>
          <p className="text-sm text-[#5B5C68] mt-0.5">
            Gerencie seus cartões de crédito para pagar passagens com rapidez
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full self-start sm:self-auto ${
            podeCadastrar
              ? 'bg-[#F4EFFB] text-[#5B2E8C]'
              : 'bg-[#ECECF1] text-[#5B5C68]'
          }`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          {cartoes.length} de {MAX_CARTOES_CREDITO} cartões
        </span>
      </div>

      {/* Card principal — fiel ao design do app */}
      <Card className="bg-white border border-[#DCDDE3] rounded-2xl shadow-sm">
        <CardContent className="p-5 sm:p-7 space-y-6">
          <h3 className="text-lg font-semibold text-[#1A1B23]">Cartões cadastrados</h3>

          {/* Lista de cartões — exibe apenas bandeira, ••••• 1234 e lixeira (quando liberada após 5 dias) */}
          {cartoes.length > 0 ? (
            <div className="space-y-3">
              {cartoes.map((cartao) => {
                const statusExclusao = statusExclusaoCartao(cartao.cadastradoEm)

                return (
                  <div
                    key={cartao.id}
                    className="bg-[#F2F2F4] rounded-2xl px-5 h-14 flex items-center justify-between gap-3"
                  >
                    <DadosCartaoMascarado
                      bandeira={cartao.bandeira}
                      ultimos4={cartao.ultimos4}
                      size="md"
                    />

                    {statusExclusao.podeExcluir && (
                      <button
                        type="button"
                        onClick={() => setCartaoParaExcluir(cartao)}
                        aria-label={`Excluir cartão final ${cartao.ultimos4}`}
                        title="Excluir cartão"
                        className="w-9 h-9 -mr-1.5 rounded-xl flex items-center justify-center text-[#7A7A80] hover:text-[#C8324A] hover:bg-black/5 transition-colors flex-shrink-0"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="bg-[#F7F5FB] border border-dashed border-[#C6C7CF] rounded-2xl py-9 px-4 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#EDE7F6] flex items-center justify-center mx-auto">
                <CreditCard className="h-6 w-6 text-[#5B2E8C]" />
              </div>
              <p className="text-base font-semibold text-[#1A1B23]">
                Nenhum cartão cadastrado
              </p>
              <p className="text-sm text-[#5B5C68] max-w-sm mx-auto">
                Cadastre um cartão Mastercard, Visa ou Elo para quitar suas passagens de pedágio em poucos cliques.
              </p>
            </div>
          )}

          {/* Aviso de regra do produto — fiel à referência do app */}
          <div className="bg-[#F3F1F8] rounded-2xl p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-[#1A1B23] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#1A1B23] leading-relaxed">
              Você pode cadastrar até três cartões de crédito e não é permitido cadastrar cartão temporário. Depois de incluir um cartão, só será possível excluí-lo após {DIAS_BLOQUEIO_EXCLUSAO} dias.
            </p>
          </div>

          {/* Botão principal — ativo (< 3 cartões) ou desabilitado (3 cartões), como no app */}
          <Button
            type="button"
            onClick={abrirModalCadastro}
            disabled={!podeCadastrar}
            className={`w-full h-12 rounded-full text-base font-medium transition-all ${
              podeCadastrar
                ? 'bg-[#5B2E8C] hover:bg-[#7142B8] text-white shadow-sm'
                : 'bg-[#DCDDE3] text-[#8A8B95] cursor-not-allowed disabled:opacity-100'
            }`}
          >
            <Plus className="h-5 w-5 mr-1.5" />
            cadastrar cartão de crédito
          </Button>
        </CardContent>
      </Card>

      {/* Bloco explicativo Web: Como pagar suas passagens com cartão */}
      <Card className="bg-white border border-[#DCDDE3] rounded-2xl">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-[#1A1B23]">
                Como pagar suas passagens com cartão de crédito
              </h4>
              <p className="text-xs text-[#5B5C68] mt-0.5">
                Seus cartões salvos ficam prontos para uso no checkout
              </p>
            </div>

            {onIrParaPendencias && totalPendenciasAbertas > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onIrParaPendencias}
                className="border-[#5B2E8C] text-[#5B2E8C] hover:bg-[#5B2E8C] hover:text-white self-start sm:self-auto"
              >
                Pagar pendências ({totalPendenciasAbertas})
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#F7F5FB] rounded-xl p-3.5 space-y-1">
              <span className="text-[11px] font-bold text-[#5B2E8C] uppercase tracking-wide">
                1. Escolha os débitos
              </span>
              <p className="text-xs text-[#5B5C68] leading-relaxed">
                Na aba <strong className="text-[#1A1B23]">Pendências</strong>, selecione as passagens e avance para o pagamento.
              </p>
            </div>

            <div className="bg-[#F7F5FB] rounded-xl p-3.5 space-y-1">
              <span className="text-[11px] font-bold text-[#5B2E8C] uppercase tracking-wide">
                2. Selecione o cartão
              </span>
              <p className="text-xs text-[#5B5C68] leading-relaxed">
                Escolha <strong className="text-[#1A1B23]">Cartão de crédito</strong> e selecione um dos seus cartões cadastrados.
              </p>
            </div>

            <div className="bg-[#F7F5FB] rounded-xl p-3.5 space-y-1">
              <span className="text-[11px] font-bold text-[#5B2E8C] uppercase tracking-wide">
                3. Quitação imediata
              </span>
              <p className="text-xs text-[#5B5C68] leading-relaxed">
                Pagamento aprovado na hora com emissão imediata do comprovante em PDF.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#ECECF1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6F7A]">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[#0E8B5A]" />
              Dados protegidos por tokenização e criptografia SSL 256 bits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#5B2E8C]" />
              Bandeiras aceitas: Mastercard, Visa e Elo
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Modal: Cadastrar novo cartão de crédito */}
      <Dialog open={modalCadastroAberto} onOpenChange={setModalCadastroAberto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg text-[#1A1B23] flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#5B2E8C]" />
              Cadastrar cartão de crédito
            </DialogTitle>
            <DialogDescription className="text-sm text-[#5B5C68]">
              Cartão {cartoes.length + 1} de {MAX_CARTOES_CREDITO} • Aceitamos Mastercard, Visa e Elo.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <CartaoCreditoForm
              key={formKey}
              onValidChange={(valido, dados) => {
                setCartaoValido(valido)
                setDadosNovoCartao(dados)
                setErroCadastro(null)
              }}
            />

            <div className="bg-[#F3F1F8] rounded-xl p-3 flex items-start gap-2.5">
              <Info className="h-4 w-4 text-[#5B2E8C] flex-shrink-0 mt-0.5" />
              <p className="text-xs text-[#5B5C68] leading-relaxed">
                Depois de incluir este cartão, só será possível excluí-lo após {DIAS_BLOQUEIO_EXCLUSAO} dias. Cartões virtuais temporários (de uso único ou curta duração) não são aceitos.
              </p>
            </div>

            {erroCadastro && (
              <div className="bg-[#F8D7DD] border border-[#F0A8B5] rounded-xl p-3 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-[#C8324A] flex-shrink-0 mt-0.5" />
                <p className="text-xs text-[#A3203B]">{erroCadastro}</p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalCadastroAberto(false)}
              className="border-[#DCDDE3] text-[#5B5C68]"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={!cartaoValido}
              onClick={handleConfirmarCadastro}
              className="bg-[#5B2E8C] hover:bg-[#7142B8] text-white"
            >
              Cadastrar cartão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Confirmar exclusão */}
      <Dialog
        open={Boolean(cartaoParaExcluir)}
        onOpenChange={(aberto) => {
          if (!aberto) setCartaoParaExcluir(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg text-[#1A1B23]">Excluir cartão?</DialogTitle>
            <DialogDescription className="text-sm text-[#5B5C68]">
              Esta ação removerá o cartão selecionado da sua conta.
            </DialogDescription>
          </DialogHeader>

          {cartaoParaExcluir && (
            <div className="bg-[#F2F2F4] rounded-2xl px-5 h-14 flex items-center">
              <DadosCartaoMascarado
                bandeira={cartaoParaExcluir.bandeira}
                ultimos4={cartaoParaExcluir.ultimos4}
                size="md"
              />
            </div>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCartaoParaExcluir(null)}
              className="border-[#DCDDE3] text-[#5B5C68]"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirmarExclusao}
              className="bg-[#C8324A] hover:bg-[#A3203B] text-white"
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              Excluir cartão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
