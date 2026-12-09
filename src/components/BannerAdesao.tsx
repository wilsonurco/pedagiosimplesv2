import { useEffect, useRef, useState } from "react";
import { ConsentimentoAdesao } from "./ConsentimentoAdesao";
import { abrirAdesao } from "../services/adesao";

interface BannerAdesaoProps {
  className?: string;
  dadosUsuario?: unknown;
}

export function BannerAdesao({ className = "", dadosUsuario }: BannerAdesaoProps) {
  const [aberto, setAberto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const envioRef = useRef<AbortController | null>(null);

  useEffect(() => () => envioRef.current?.abort(), []);

  const continuar = async (compartilharDados: boolean) => {
    envioRef.current?.abort();
    setErro("");
    setEnviando(true);
    const controller = new AbortController();
    envioRef.current = controller;
    try {
      await abrirAdesao(compartilharDados, dadosUsuario, controller.signal);
      setAberto(false);
    } catch (error) {
      if (controller.signal.aborted) return;
      setErro(error instanceof Error ? error.message : "Não foi possível continuar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => { setErro(""); setAberto(true); }}
        aria-haspopup="dialog"
        className={`group w-full rounded-xl bg-[#5D0085] px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3.5 sm:gap-4 hover:brightness-105 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5D0085] ${className}`}
      >
        <span className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-white text-sm sm:text-base">
          <span>
            Adquira sua <strong className="font-semibold">TAG</strong>{" "}
            <span className="font-black tracking-tight text-white">Move Mais</span> com
          </span>
          <span className="inline-flex items-center px-3.5 py-1 rounded-xl bg-white text-[#5D0085] font-bold text-xs sm:text-sm whitespace-nowrap">
            12 meses de isenção da taxa de recarga
          </span>
        </span>
        <span className="flex-shrink-0 inline-flex items-center justify-center text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#20996D] group-hover:bg-[#1a835c] text-white px-5 py-2.5 rounded-xl whitespace-nowrap transition-colors">
          QUERO MINHA TAG
        </span>
      </button>
      <ConsentimentoAdesao
        aberto={aberto}
        onAbertoChange={(valor) => {
          if (!valor) envioRef.current?.abort();
          setAberto(valor);
        }}
        onContinuar={continuar}
        enviando={enviando}
        erro={erro}
      />
    </>
  );
}
