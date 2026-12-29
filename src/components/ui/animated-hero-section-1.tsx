import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "./utils";
import { Button } from "./button";
import { Menu, X } from "lucide-react";

interface NavLink {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface AnimatedHeroProps {
  backgroundImageUrl?: string;
  backgroundMobileImageUrl?: string;
  backgroundVideoUrl?: string;
  backgroundMobileVideoUrl?: string;
  posterImageUrl?: string;
  posterMobileImageUrl?: string;
  lqipDesktop?: string;
  lqipMobile?: string;
  logo: React.ReactNode;
  navLinks: NavLink[];
  topRightAction?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  ctaButton?: {
    text: string;
    onClick: () => void;
  };
  secondaryCta?: {
    text: string;
    onClick: () => void;
  };
  rightContent?: React.ReactNode;
  notice?: React.ReactNode;
  className?: string;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { y: 16, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

function devePularVideo(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && ["slow-2g", "2g"].includes(conn.effectiveType)) {
    return true;
  }
  return false;
}

export const AnimatedHero = ({
  backgroundImageUrl,
  backgroundMobileImageUrl,
  backgroundVideoUrl,
  backgroundMobileVideoUrl,
  posterImageUrl,
  posterMobileImageUrl,
  lqipDesktop,
  lqipMobile,
  logo,
  navLinks,
  topRightAction,
  title,
  description,
  ctaButton,
  secondaryCta,
  rightContent,
  notice,
  className,
}: AnimatedHeroProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isMobileViewport, setIsMobileViewport] = React.useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );
  const [iniciarVideo, setIniciarVideo] = React.useState(false);
  const [posterCarregado, setPosterCarregado] = React.useState(false);
  const [videoPronto, setVideoPronto] = React.useState(false);
  const [videoFalhou, setVideoFalhou] = React.useState(false);
  const posterImgRef = React.useRef<HTMLImageElement | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const atualizar = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileViewport(e.matches);
    };
    atualizar(mq);
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);

  // Caso a imagem pré-carregada já esteja em cache no primeiro render
  React.useEffect(() => {
    if (posterImgRef.current?.complete) {
      setPosterCarregado(true);
    }
  }, []);

  // Inicia o download do vídeo após o primeiro paint para priorizar a imagem de loading e o formulário
  React.useEffect(() => {
    if (!backgroundVideoUrl && !backgroundMobileVideoUrl) return;
    if (devePularVideo()) return;

    let cancelado = false;
    const frameId = window.requestAnimationFrame(() => {
      if (!cancelado) setIniciarVideo(true);
    });
    return () => {
      cancelado = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [backgroundVideoUrl, backgroundMobileVideoUrl]);

  // Reinicia transição suave se o usuário alternar entre viewport mobile e desktop
  const videoAtivoUrl = isMobileViewport
    ? backgroundMobileVideoUrl ?? backgroundVideoUrl
    : backgroundVideoUrl;

  const posterAtivoUrl = isMobileViewport
    ? posterMobileImageUrl ?? posterImageUrl ?? backgroundMobileImageUrl ?? backgroundImageUrl
    : posterImageUrl ?? backgroundImageUrl;

  const lqipAtivo = isMobileViewport
    ? lqipMobile ?? lqipDesktop
    : lqipDesktop ?? lqipMobile;

  React.useEffect(() => {
    setVideoPronto(false);
    setVideoFalhou(false);
  }, [videoAtivoUrl]);

  const glassButtonClassName =
    "bg-white/10 backdrop-blur-sm border border-white/20 text-primary-foreground hover:bg-white/20 transition-colors";

  const hasRightContent = !!rightContent;
  const desktopPoster = posterImageUrl ?? backgroundImageUrl;
  const mobilePoster = posterMobileImageUrl ?? backgroundMobileImageUrl ?? desktopPoster;

  return (
    <div
      className={cn(
        "relative flex min-h-screen min-h-[100svh] w-full flex-col items-center overflow-hidden bg-[#161822]",
        className
      )}
    >
      {/* Background em 3 camadas: 0) LQIP instantâneo -> 1) Imagem de loading responsiva -> 2) Vídeo com fade suave */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#161822]">
        {/* Camada 0: Placeholder blur instantâneo (0ms, embutido em base64) */}
        {lqipAtivo && (
          <img
            src={lqipAtivo}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl opacity-90 select-none pointer-events-none"
          />
        )}

        {/* Camada 1: Imagem de carregamento de alta definição (versão retrato no mobile e paisagem no desktop) */}
        {(desktopPoster || mobilePoster) && (
          <picture>
            {mobilePoster && (
              <source media="(max-width: 767px)" srcSet={mobilePoster} />
            )}
            <img
              ref={posterImgRef}
              src={desktopPoster ?? mobilePoster}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
              onLoad={() => setPosterCarregado(true)}
              className={cn(
                "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 select-none pointer-events-none",
                posterCarregado ? "opacity-100" : "opacity-0"
              )}
            />
          </picture>
        )}

        {/* Camada 2: Vídeo de fundo (versão leve vertical no mobile, full HD no desktop) */}
        {iniciarVideo && videoAtivoUrl && !videoFalhou && (
          <video
            key={videoAtivoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={posterAtivoUrl}
            onLoadedData={() => setVideoPronto(true)}
            onCanPlay={() => setVideoPronto(true)}
            onPlaying={() => setVideoPronto(true)}
            onError={() => setVideoFalhou(true)}
            className={cn(
              "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out pointer-events-none",
              videoPronto ? "opacity-100" : "opacity-0"
            )}
          >
            <source src={videoAtivoUrl} type="video/mp4" />
          </video>
        )}

        {/* Overlay calibrado: gradiente vertical no mobile para leitura perfeita do título e do card, uniforme no desktop */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/75 lg:bg-none lg:bg-black/55" />
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-20 flex h-14 sm:h-20 w-full items-center justify-between px-4 sm:px-6 md:px-12 text-white flex-shrink-0"
        style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 100%)" }}
      >
        <div className="flex items-center gap-2">{logo}</div>

        {/* Desktop nav */}
        {navLinks.length > 0 && (
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href ?? "#"}
                onClick={(e) => {
                  if (link.onClick) {
                    e.preventDefault();
                    link.onClick();
                  }
                }}
                className="text-sm font-medium text-white/80 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        {/* topRightAction — sempre visível em todos os tamanhos */}
        {topRightAction && <div>{topRightAction}</div>}

        {/* Hambúrguer — só aparece quando há navLinks */}
        {navLinks.length > 0 && (
          <button
            aria-label="Abrir menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        )}
      </motion.header>

      {/* Mobile menu overlay — só quando há navLinks */}
      {mobileMenuOpen && navLinks.length > 0 && (
        <div
          className="fixed inset-0 z-30 bg-black/80 flex flex-col pt-16 px-6 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav className="flex flex-col gap-6 mt-6" onClick={(e) => e.stopPropagation()}>
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href ?? "#"}
                onClick={(e) => {
                  if (link.onClick) {
                    e.preventDefault();
                    link.onClick();
                  }
                  setMobileMenuOpen(false);
                }}
                className="text-lg font-medium text-white border-b border-white/10 pb-4"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex flex-1 w-full items-center">
        {hasRightContent ? (
          /* Mobile: título compacto centralizado acima do card (tudo acima da dobra); Desktop: 2 colunas */
          <div className="w-full px-4 sm:px-6 md:px-12 pt-2 pb-6 sm:py-8">
            <div className="grid lg:grid-cols-2 xl:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 xl:gap-16 items-center max-w-7xl mx-auto">
              {/* Left (Desktop) / Top (Mobile): title + description + CTA */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="xl:col-span-6 flex flex-col text-white text-center lg:text-left items-center lg:items-start min-w-0"
              >
                <motion.h1
                  variants={itemVariants}
                  className="text-[1.65rem] leading-[1.18] font-bold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl [text-shadow:0_2px_8px_rgba(0,0,0,0.55)]"
                >
                  {title}
                </motion.h1>
                <motion.p
                  variants={itemVariants}
                  className="mt-2.5 sm:mt-6 max-w-md sm:max-w-xl text-sm sm:text-lg leading-relaxed sm:leading-8 text-white/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.65)]"
                >
                  {description}
                </motion.p>
                {(ctaButton || secondaryCta) && (
                  <motion.div
                    variants={itemVariants}
                    className="mt-5 sm:mt-8 flex items-center justify-center lg:justify-start gap-x-4"
                  >
                    {ctaButton && (
                      <Button onClick={ctaButton.onClick} size="lg" className={glassButtonClassName}>
                        {ctaButton.text}
                      </Button>
                    )}
                    {secondaryCta && (
                      <Button onClick={secondaryCta.onClick} size="lg" className={glassButtonClassName}>
                        {secondaryCta.text}
                      </Button>
                    )}
                  </motion.div>
                )}
              </motion.div>

              {/* Right (Desktop) / Bottom above-the-fold (Mobile): form card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.15 }}
                className="xl:col-span-5 xl:col-start-8 flex justify-center lg:justify-end min-w-0 w-full"
              >
                {rightContent}
              </motion.div>
            </div>
          </div>
        ) : (
          /* Single-column layout */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start justify-center text-left px-4 sm:px-6 md:px-12 max-w-4xl w-full text-white py-8"
          >
            <motion.h1
              variants={itemVariants}
              className="text-3xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl [text-shadow:0_2px_6px_rgba(0,0,0,0.5)]"
            >
              {title}
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-lg leading-7 sm:leading-8 text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]"
            >
              {description}
            </motion.p>
            {(ctaButton || secondaryCta) && (
              <motion.div
                variants={itemVariants}
                className="mt-8 sm:mt-10 flex items-center gap-x-4"
              >
                {ctaButton && (
                  <Button onClick={ctaButton.onClick} size="lg" className={glassButtonClassName}>
                    {ctaButton.text}
                  </Button>
                )}
                {secondaryCta && (
                  <Button onClick={secondaryCta.onClick} size="lg" className={glassButtonClassName}>
                    {secondaryCta.text}
                  </Button>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      {/* Notice strip at the bottom of hero */}
      {notice && <div className="relative z-10 w-full flex-shrink-0">{notice}</div>}
    </div>
  );
};
