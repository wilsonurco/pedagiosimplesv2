import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { Loader2, AlertTriangle, Info } from 'lucide-react';
import {
  type EnderecoFormState,
  formatarCEP,
  filtrarNumeroInput,
  filtrarComplementoInput,
} from '../utils/enderecoValidation';

export interface EnderecoFormSectionProps {
  values: EnderecoFormState;
  onChange: (patch: Partial<EnderecoFormState>) => void;
  errors?: Record<string, string>;
  /** Quando false, todos os campos ficam somente leitura */
  habilitado?: boolean;
  consultandoCEP?: boolean;
  onCepChange?: (cepFormatado: string) => void;
  /** Campos preenchidos pelo ViaCEP ficam desabilitados até modo manual (cadastro) */
  bloquearCamposAutoPreenchidos?: boolean;
  modoManualEndereco?: boolean;
  onAtivarModoManual?: () => void;
  falhaConsultaCep?: 'nao_encontrado' | 'timeout' | 'erro' | null;
  showManualCepHints?: boolean;
}

export function EnderecoFormSection({
  values,
  onChange,
  errors = {},
  habilitado = true,
  consultandoCEP = false,
  onCepChange,
  bloquearCamposAutoPreenchidos = false,
  modoManualEndereco = false,
  onAtivarModoManual,
  falhaConsultaCep = null,
  showManualCepHints = false,
}: EnderecoFormSectionProps) {
  const camposLogradouroDesabilitados =
    !habilitado ||
    (bloquearCamposAutoPreenchidos && !modoManualEndereco);

  const handleCepInput = (raw: string) => {
    const cepFormatado = formatarCEP(raw);
    onChange({ cep: cepFormatado });
    onCepChange?.(cepFormatado);
  };

  const handleSemNumero = (checked: boolean) => {
    onChange({
      semNumero: checked,
      numero: checked ? '' : values.numero,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="cep">CEP</Label>
        <div className="relative">
          <Input
            id="cep"
            value={values.cep}
            onChange={(e) => handleCepInput(e.target.value)}
            disabled={!habilitado}
            placeholder="00000-000"
            maxLength={9}
            className={errors.cep ? 'border-[#C8324A]' : ''}
          />
          {consultandoCEP && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 className="h-4 w-4 animate-spin text-[#5B2E8C]" />
            </div>
          )}
        </div>
        {errors.cep && (
          <p className="text-sm text-[#C8324A]">{errors.cep}</p>
        )}
        <a
          href="https://buscacepinter.correios.com.br/app/endereco/index.php"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm font-medium text-[#5B2E8C] hover:underline"
        >
          Não sei o CEP
        </a>
        {showManualCepHints && falhaConsultaCep && !modoManualEndereco && (
          <div className="rounded-lg border border-[#F5D56B] bg-[#FFFBEB] p-3 text-sm text-[#8A6D1F] flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p>
                {falhaConsultaCep === 'timeout'
                  ? 'A consulta do CEP demorou demais. Você pode preencher o endereço manualmente.'
                  : 'Não foi possível buscar o endereço pelo CEP. Preencha manualmente.'}
              </p>
              {onAtivarModoManual && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-[#5B2E8C] text-[#5B2E8C]"
                  onClick={onAtivarModoManual}
                >
                  Preencher endereço manualmente
                </Button>
              )}
            </div>
          </div>
        )}
        {showManualCepHints && modoManualEndereco && (
          <div className="rounded-lg border border-[#C9AEEA] bg-[#F4EFFB] p-3 text-sm text-[#5B2E8C] flex gap-2">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>Modo manual ativo — informe o endereço completo.</p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="estado">Estado</Label>
        <Input
          id="estado"
          value={values.estado}
          onChange={(e) =>
            onChange({ estado: e.target.value.toUpperCase().slice(0, 2) })
          }
          disabled={camposLogradouroDesabilitados}
          placeholder="SP"
          maxLength={2}
          className={errors.estado ? 'border-[#C8324A]' : ''}
        />
        {errors.estado && (
          <p className="text-sm text-[#C8324A]">{errors.estado}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="cidade">Cidade</Label>
        <Input
          id="cidade"
          value={values.cidade}
          onChange={(e) => onChange({ cidade: e.target.value })}
          disabled={camposLogradouroDesabilitados}
          placeholder="Nome da cidade"
          className={errors.cidade ? 'border-[#C8324A]' : ''}
        />
        {errors.cidade && (
          <p className="text-sm text-[#C8324A]">{errors.cidade}</p>
        )}
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="endereco">Endereço</Label>
        <Input
          id="endereco"
          value={values.endereco}
          onChange={(e) => onChange({ endereco: e.target.value })}
          disabled={camposLogradouroDesabilitados}
          placeholder="Rua, Avenida, Travessa"
          className={errors.endereco ? 'border-[#C8324A]' : ''}
        />
        {errors.endereco && (
          <p className="text-sm text-[#C8324A]">{errors.endereco}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="bairro">Bairro</Label>
        <Input
          id="bairro"
          value={values.bairro}
          onChange={(e) => onChange({ bairro: e.target.value })}
          disabled={camposLogradouroDesabilitados}
          placeholder="Nome do bairro"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="complemento">Complemento</Label>
        <Input
          id="complemento"
          value={values.complemento}
          onChange={(e) =>
            onChange({ complemento: filtrarComplementoInput(e.target.value) })
          }
          disabled={!habilitado}
          placeholder="Apto, bloco, sala (opcional)"
          className={errors.complemento ? 'border-[#C8324A]' : ''}
        />
        {errors.complemento && (
          <p className="text-sm text-[#C8324A]">{errors.complemento}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="numero">Número</Label>
        <Input
          id="numero"
          value={values.numero}
          onChange={(e) =>
            onChange({ numero: filtrarNumeroInput(e.target.value) })
          }
          disabled={!habilitado || values.semNumero}
          placeholder="Nº"
          inputMode="numeric"
          className={errors.numero ? 'border-[#C8324A]' : ''}
        />
        {errors.numero && (
          <p className="text-sm text-[#C8324A]">{errors.numero}</p>
        )}
      </div>

      <div className="flex items-end space-y-2 pb-1">
        <div className="flex items-center gap-2">
          <Checkbox
            id="sem-numero"
            checked={values.semNumero}
            onCheckedChange={(v) => handleSemNumero(v === true)}
            disabled={!habilitado}
          />
          <Label
            htmlFor="sem-numero"
            className="text-sm font-normal cursor-pointer text-[#1A1B23]"
          >
            Sem número (S/N)
          </Label>
        </div>
      </div>
    </div>
  );
}