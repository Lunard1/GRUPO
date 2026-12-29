import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { CABRA_IMAGES } from '../assets';
import { WHATSAPP_GROUP_URL } from '../constants';
import { WhatsAppIcon } from './WhatsAppIcon';
import { FloatingTools3D } from './FloatingTools3D';
import { BrandLogosCarousel } from './BrandLogosCarousel';

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];
const INITIAL_MEMBERS = 2897;
const MAX_CAPACITY = 3000;

const MEMBER_MONOGRAMS = [
  { initials: 'RM', bg: 'bg-[#1C1B18] text-[#FF8B47]' },
  { initials: 'EV', bg: 'bg-[#23211D] text-[#EDECE8]' },
  { initials: 'TN', bg: 'bg-[#FF6A1A]/20 text-[#FF8B47]' },
  { initials: 'LC', bg: 'bg-[#1C1B18] text-[#A3A199]' },
];

/** Kinetic character-by-character editorial reveal */
function KineticAccentPhrase({ text }: { text: string }) {
  const words = text.split(' ');
  let charCounter = 0;

  return (
    <span className="text-[#FF6A1A] inline">
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap">
          {word.split('').map((char, cIdx) => {
            const delay = 0.22 + charCounter * 0.022;
            charCounter += 1;
            return (
              <motion.span
                key={cIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay, ease: EASE_SMOOTH }}
                className="inline-block"
              >
                {char}
              </motion.span>
            );
          })}
          {wIdx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}

/** Smooth cubic ease-in-out curve for the automatic lead glide */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Interactive 3D magnetic-tilt showcase for the Cabrinha logo (100% clean, zero overlay text) */
function HeroCabrinhaShowcase() {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 220,
    damping: 22,
  });

  const handlePointerMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, scale: 0.92, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EASE_SMOOTH }}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      style={{ perspective: 1000 }}
      className="relative w-[220px] sm:w-[268px] lg:w-[300px] mx-auto"
    >
      {/* Ambient warm orange studio halo */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[38px] bg-radial from-[#FF6A1A]/30 via-[#FF6A1A]/10 to-transparent blur-2xl pointer-events-none"
      />

      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative rounded-[28px] p-[2px] bg-gradient-to-b from-[#FF6A1A]/85 via-[#F5B301]/40 to-[#2A2925] shadow-[0_28px_70px_-14px_rgba(0,0,0,0.85)]"
      >
        <div className="relative rounded-[26px] overflow-hidden bg-[#151513] aspect-square">
          <img
            src={CABRA_IMAGES.hero}
            alt="Cabrinha das Ferramentas"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top select-none"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function SingleSection() {
  const actionSectionRef = useRef<HTMLDivElement>(null);
  const ctaCardRef = useRef<HTMLDivElement>(null);
  const [isCtaHighlighted, setIsCtaHighlighted] = useState(false);
  const [memberCount, setMemberCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('cabra_members_count_v2');
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= INITIAL_MEMBERS) return parsed;
      }
    }
    return INITIAL_MEMBERS;
  });

  // Organic session-persisted counter
  useEffect(() => {
    const interval = setInterval(() => {
      setMemberCount((prev) => {
        const next = Math.min(prev + 1, MAX_CAPACITY - 2);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('cabra_members_count_v2', next.toString());
        }
        return next;
      });
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  // Rock-solid automatic smooth glide down to the text + WhatsApp action button on arrival
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const scrollEl =
      document.scrollingElement || document.documentElement || document.body;

    const setScrollTop = (y: number) => {
      window.scrollTo(0, y);
      if (scrollEl) scrollEl.scrollTop = y;
    };

    // Always begin cleanly at the very top so the lead sees the Cabrinha + 3D tools first
    setScrollTop(0);
    const resetRaf = requestAnimationFrame(() => setScrollTop(0));

    let rafId = 0;
    let highlightTimeout = 0;
    let cancelled = false;

    const cancelAutoScroll = () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };

    const startTimer = window.setTimeout(() => {
      const targetNode = ctaCardRef.current || actionSectionRef.current;
      if (cancelled || !targetNode) return;

      // Only cancel on intentional scroll/swipe once the glide actually starts
      window.addEventListener('wheel', cancelAutoScroll, { passive: true, once: true });
      window.addEventListener('touchmove', cancelAutoScroll, { passive: true, once: true });
      window.addEventListener('keydown', cancelAutoScroll, { once: true });

      const currentScrollY = window.scrollY || scrollEl?.scrollTop || 0;
      const rect = targetNode.getBoundingClientRect();
      // Frame the text + CTA block cleanly in the lower-center with the brand strip visible just above
      const idealTopOffset = Math.max(24, (window.innerHeight - rect.height) * 0.56);
      const rawTargetY = rect.top + currentScrollY - idealTopOffset;
      const maxScroll = Math.max(
        0,
        (scrollEl?.scrollHeight || document.documentElement.scrollHeight) -
          window.innerHeight
      );
      const targetY = Math.min(Math.max(0, rawTargetY), maxScroll);

      if (targetY <= 8) {
        setIsCtaHighlighted(true);
        highlightTimeout = window.setTimeout(() => setIsCtaHighlighted(false), 1900);
        return;
      }

      const startY = currentScrollY;
      const distance = targetY - startY;
      const duration = 1850;
      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeInOutCubic(progress);

        setScrollTop(startY + distance * eased);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setIsCtaHighlighted(true);
          highlightTimeout = window.setTimeout(() => setIsCtaHighlighted(false), 2100);
        }
      };

      rafId = requestAnimationFrame(step);
    }, 1050);

    return () => {
      cancelled = true;
      cancelAnimationFrame(resetRaf);
      clearTimeout(startTimer);
      clearTimeout(highlightTimeout);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', cancelAutoScroll);
      window.removeEventListener('touchmove', cancelAutoScroll);
      window.removeEventListener('keydown', cancelAutoScroll);
    };
  }, []);

  const remainingSlots = Math.max(1, MAX_CAPACITY - memberCount);

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="inicio"
        className="w-full bg-[#0E0E0C] text-[#EDECE8] relative overflow-x-clip"
      >
        {/* Full-screen Studio PBR Three.js Passing DeWalt Tools Background */}
        <FloatingTools3D />

        {/* Subtle radial readability vignette keeping 3D tools vibrant along edges & center */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none bg-radial from-[#0E0E0C]/55 via-[#0E0E0C]/25 to-[#0E0E0C]/65"
        />

        {/* ================================================================= */}
        {/* FLOATING HEADER: ONLY "FAZER PARTE" BUTTON                        */}
        {/* ================================================================= */}
        <header className="fixed inset-x-0 top-0 z-40 pointer-events-none px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-5">
          <div className="max-w-[1160px] mx-auto flex items-center justify-end">
            <motion.a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="pointer-events-auto btn-orange-primary btn-orange-shimmer min-h-[40px] px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_12px_32px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
            >
              <span>Fazer parte</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </motion.a>
          </div>
        </header>

        {/* ================================================================= */}
        {/* SINGLE CONTINUOUS VERTICAL HERO -> AUTO-GLIDE TO ACTION BUTTON    */}
        {/* ================================================================= */}
        <main className="relative z-10">
          <section
            id="cabra-whatsapp-section"
            className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8"
          >
            {/* Stage 1: Clean Unobstructed Cabrinha Logo + Headline */}
            <div className="min-h-[96dvh] flex flex-col items-center justify-center text-center pt-20 pb-8 sm:pt-24">
              <div className="mb-7 sm:mb-9">
                <HeroCabrinhaShowcase />
              </div>

              <motion.h1
                id="main-title"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                className="font-display font-semibold text-[#EDECE8] tracking-[-0.035em] leading-[1.03] text-balance max-w-[820px] mb-6 drop-shadow-[0_6px_28px_rgba(14,14,12,0.85)]"
                style={{ fontSize: 'clamp(2.15rem, 5.1vw, 4.35rem)' }}
              >
                Ferramenta de marca pelo preço que a loja{' '}
                <KineticAccentPhrase text="não quer que você veja." />
              </motion.h1>

              <motion.button
                type="button"
                onClick={() => {
                  (ctaCardRef.current || actionSectionRef.current)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });
                }}
                aria-label="Rolar para o botão do WhatsApp"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6, ease: EASE_SMOOTH }}
                className="mt-3 inline-flex flex-col items-center gap-2 text-[#A3A199] hover:text-[#EDECE8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] rounded-full p-2"
              >
                <span className="w-[22px] h-[36px] rounded-full border border-[#3E3C36] bg-[#151513]/80 flex justify-center pt-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
                  <motion.span
                    animate={{ y: [0, 12, 0], opacity: [0.35, 1, 0.35] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: 'easeInOut',
                    }}
                    className="w-1 h-2 rounded-full bg-[#FF6A1A]"
                  />
                </span>
              </motion.button>
            </div>

            {/* Stage 2: Auto-Scroll Destination — Brand Carousel + Action Card */}
            <div
              ref={actionSectionRef}
              className="min-h-[82dvh] flex flex-col items-center justify-center text-center pt-4 pb-20 sm:pb-28"
            >
              {/* Animated Monochrome Tool Brand Logos Carousel */}
              <BrandLogosCarousel />

              <motion.div
                ref={ctaCardRef}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="w-full max-w-[660px] rounded-3xl bg-[#151513]/92 border border-[#2A2925] px-5 py-8 sm:px-10 sm:py-11 shadow-[0_28px_80px_rgba(0,0,0,0.75)] flex flex-col items-center"
              >
                <p
                  id="main-description"
                  className="text-[15px] sm:text-lg text-[#C9C6BC] leading-[1.65] max-w-[540px] mb-5"
                >
                  Receba no WhatsApp quedas reais de DeWalt, Makita, Bosch e Gedore garimpadas em lojas oficiais com cupons testados no carrinho. Zero spam, nota fiscal e entrada 100% gratuita.
                </p>

                {/* Silky Downward Scroll-Guide Animation Pointing Directly to the CTA */}
                <div
                  aria-hidden="true"
                  className="mb-5 flex flex-col items-center select-none pointer-events-none"
                >
                  <div className="relative w-[2px] h-9 rounded-full bg-[#2A2925] overflow-hidden mb-1">
                    <motion.span
                      animate={{ y: ['-100%', '260%'] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.1,
                        ease: 'easeInOut',
                      }}
                      className="block w-full h-4 rounded-full bg-gradient-to-b from-transparent via-[#FF6A1A] to-[#FFD2B3]"
                    />
                  </div>
                  <div className="flex flex-col items-center -space-y-2.5">
                    <motion.span
                      animate={{ y: [0, 4, 0], opacity: [0.22, 0.85, 0.22] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.1,
                        ease: 'easeInOut',
                        delay: 0,
                      }}
                    >
                      <ChevronDown className="w-4 h-4 text-[#FF8B47]" />
                    </motion.span>
                    <motion.span
                      animate={{ y: [0, 4, 0], opacity: [0.35, 1, 0.35] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.1,
                        ease: 'easeInOut',
                        delay: 0.28,
                      }}
                    >
                      <ChevronDown className="w-4 h-4 text-[#FF6A1A]" />
                    </motion.span>
                  </div>
                </div>

                <motion.a
                  id="enter-whatsapp-button"
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`btn-orange-primary btn-orange-shimmer animate-orange-pulse w-full sm:w-auto min-h-[58px] inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-4 rounded-2xl font-semibold text-sm sm:text-base tracking-[-0.01em] text-center leading-tight group cursor-pointer whitespace-normal sm:whitespace-nowrap transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                    isCtaHighlighted
                      ? 'ring-4 ring-[#FF6A1A]/55 shadow-[0_0_52px_rgba(255,106,26,0.75)]'
                      : ''
                  }`}
                >
                  <WhatsAppIcon className="w-5 h-5 text-[#0E0E0C] shrink-0 transition-transform duration-150 group-hover:scale-110" />
                  <span>Fazer parte no WhatsApp</span>
                  <ArrowRight className="w-4 h-4 text-[#0E0E0C] shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </motion.a>

                {/* Overlapping Member Avatar Proof Strip */}
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 text-xs sm:text-[13px] text-[#A3A199]">
                  <div className="flex items-center -space-x-2" aria-hidden="true">
                    {MEMBER_MONOGRAMS.map((m) => (
                      <span
                        key={m.initials}
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold ring-2 ring-[#151513] border border-[#2A2925] ${m.bg}`}
                      >
                        {m.initials}
                      </span>
                    ))}
                    <span className="h-7 px-2.5 rounded-full bg-[#0E0E0C] border border-[#2A2925] ring-2 ring-[#151513] font-mono text-[10px] font-medium text-[#EDECE8] inline-flex items-center tabular-nums">
                      + {memberCount.toLocaleString('pt-BR')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
                    <span className="font-mono text-[#FF6A1A] font-medium tabular-nums">
                      {remainingSlots} vagas restantes
                    </span>
                    <span aria-hidden="true" className="text-[#3D3B35]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#A3A199] shrink-0" />
                      <span>Entrada gratuita no grupo fechado</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
