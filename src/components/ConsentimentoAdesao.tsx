import { useRef } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface ConsentimentoAdesaoProps {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  onContinuar: (compartilharDados: boolean) => void;
  enviando?: boolean;
  erro?: string;
}

export function ConsentimentoAdesao({ aberto, onAbertoChange, onContinuar, enviando, erro }: ConsentimentoAdesaoProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null);

  return (
    <Dialog open={aberto} onOpenChange={onAbertoChange}>
      <DialogContent
        className="w-[calc(100vw-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border-[#DCDDE3] bg-white p-6 sm:p-8"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          tituloRef.current?.focus();
        }}
      >
        <DialogHeader className="gap-4 text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5D0085]">Adesão à TAG Move Mais</p>
          <DialogTitle ref={tituloRef} tabIndex={-1} className="pr-4 text-2xl leading-tight text-[#1A1B23] outline-none">
            Quer aproveitar seus dados na adesão?
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-[#53545E]">
            Você vai sair do Pedágio Simples e continuar no site da Move Mais para escolher seu plano e pedir sua TAG.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-[#E5D9EE] bg-[#F7F5FB] p-4 text-sm leading-relaxed text-[#53545E]">
          <p>
            Com sua autorização, enviaremos à Move Mais seus <strong className="font-semibold text-[#1A1B23]">dados pessoais e endereço</strong> cadastrados aqui para preencher essas informações na adesão.
          </p>
          <p className="mt-3">Você poderá conferir e editar os dados antes de concluir.</p>
        </div>

        <p className="text-sm leading-relaxed text-[#53545E]">
          A escolha é sua. Se preferir não compartilhar, você poderá continuar e preencher os dados diretamente no site da Move Mais.
        </p>

        <p className="text-sm leading-relaxed text-[#53545E]">
          Para saber como seus dados são tratados e conhecer seus direitos previstos na LGPD, consulte o{" "}
          <a
            href="https://web.movemais.com/api/documentos/politica-de-privacidade"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm font-medium text-[#5D0085] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D0085]"
          >
            Aviso de Privacidade da Move Mais
            <span className="sr-only"> (abre em nova aba)</span>
          </a>.
        </p>

        {erro && <p role="alert" className="text-sm leading-relaxed text-[#C8324A]">{erro}</p>}

        <div className="flex flex-col gap-3 pt-2">
          <Button type="button" disabled={enviando} onClick={() => onContinuar(true)} className="h-auto min-h-12 whitespace-normal rounded-xl bg-[#5D0085] px-4 py-3 text-white hover:bg-[#4A006A]">
            {enviando ? "Conectando à Move Mais…" : "Continuar com meus dados"}
          </Button>
          <Button type="button" disabled={enviando} variant="outline" onClick={() => onContinuar(false)} className="h-auto min-h-12 whitespace-normal rounded-xl border-[#DCDDE3] px-4 py-3 text-[#5D0085] hover:bg-[#F7F5FB]">
            Continuar sem meus dados
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
