import { CreditCard } from 'lucide-react'
import type { Bandeira } from '../utils/cartaoValidation'

interface BandeiraCartaoIconProps {
  bandeira: Bandeira
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function BandeiraCartaoIcon({
  bandeira,
  size = 'md',
  className = '',
}: BandeiraCartaoIconProps) {
  const dims =
    size === 'sm'
      ? 'w-7 h-4'
      : size === 'lg'
        ? 'w-11 h-7'
        : 'w-8 h-5'

  if (bandeira === 'master') {
    return (
      <span
        className={`inline-flex items-center justify-center flex-shrink-0 ${dims} ${className}`}
        aria-label="Mastercard"
        title="Mastercard"
      >
        <svg viewBox="0 0 36 22" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="13" cy="11" r="9.5" fill="#EB001B" />
          <circle cx="23" cy="11" r="9.5" fill="#F79E1B" />
          <path
            d="M18 3.68A9.48 9.48 0 0 0 14.5 11c0 2.95 1.35 5.58 3.5 7.32A9.48 9.48 0 0 0 21.5 11c0-2.95-1.35-5.58-3.5-7.32Z"
            fill="#FF5F00"
          />
        </svg>
      </span>
    )
  }

  if (bandeira === 'visa') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded bg-[#1A1F71] text-white font-bold tracking-tight flex-shrink-0 ${dims} ${
          size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-xs' : 'text-[9px]'
        } italic ${className}`}
        aria-label="Visa"
        title="Visa"
      >
        VISA
      </span>
    )
  }

  if (bandeira === 'elo') {
    return (
      <span
        className={`inline-flex items-center justify-center gap-0.5 rounded bg-[#1A1B23] text-white font-bold flex-shrink-0 ${dims} ${
          size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-xs' : 'text-[9px]'
        } ${className}`}
        aria-label="Elo"
        title="Elo"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#FFCB05]" />
        <span>elo</span>
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded bg-[#ECECF1] text-[#5B5C68] flex-shrink-0 ${dims} ${className}`}
      aria-hidden="true"
    >
      <CreditCard className="h-4 w-4" />
    </span>
  )
}

interface DadosCartaoMascaradoProps {
  bandeira: Bandeira
  ultimos4: string
  size?: 'sm' | 'md'
}

/**
 * Exibe exclusivamente: [Ícone da bandeira] ● ● ● ● ● 1234
 * seguindo fielmente o componente de cartão cadastrado do app.
 */
export function DadosCartaoMascarado({
  bandeira,
  ultimos4,
  size = 'md',
}: DadosCartaoMascaradoProps) {
  const dotClass = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
  const textClass = size === 'sm' ? 'text-sm' : 'text-base'

  return (
    <div className="inline-flex items-center gap-3 min-w-0">
      <BandeiraCartaoIcon bandeira={bandeira} size={size} />
      <span className="inline-flex items-center gap-1.5" aria-hidden="true">
        <span className={`${dotClass} rounded-full bg-[#7A7A80]`} />
        <span className={`${dotClass} rounded-full bg-[#7A7A80]`} />
        <span className={`${dotClass} rounded-full bg-[#7A7A80]`} />
        <span className={`${dotClass} rounded-full bg-[#7A7A80]`} />
        <span className={`${dotClass} rounded-full bg-[#7A7A80]`} />
      </span>
      <span className={`${textClass} font-normal text-[#7A7A80] tabular-nums leading-none`}>
        {ultimos4}
      </span>
    </div>
  )
}
