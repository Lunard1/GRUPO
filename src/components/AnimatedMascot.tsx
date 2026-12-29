import { useState, useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Wrench } from 'lucide-react';
import { CABRA_IMAGES, TOOL_DEAL_IMAGES } from '../assets';
import { WHATSAPP_GROUP_URL } from '../constants';

interface AnimatedMascotProps {
  variant?: 'hero' | 'story' | 'circle';
  className?: string;
}

interface FloatingDealAlert {
  id: string;
  title: string;
  time: string;
  discount: string;
  price: string;
  image: string;
  imageAlt: string;
}

const FLOATING_DEAL_ALERTS: FloatingDealAlert[] = [
  {
    id: 'alert-dewalt',
    title: 'DeWalt 20V Brushless',
    time: 'Agora',
    discount: '-50%',
    price: 'R$ 589',
    image: TOOL_DEAL_IMAGES.dewaltDrill,
    imageAlt: 'Parafusadeira DeWalt 20V Brushless',
  },
  {
    id: 'alert-gedore',
    title: 'Jogo Gedore Cr-V 72',
    time: 'Há 14m',
    discount: '-46%',
    price: 'R$ 349',
    image: TOOL_DEAL_IMAGES.gedoreSockets,
    imageAlt: 'Jogo de soquetes Gedore Cr-V',
  },
  {
    id: 'alert-bosch',
    title: 'Esmerilhadeira 125mm',
    time: 'Há 38m',
    discount: '-48%',
    price: 'R$ 269',
    image: TOOL_DEAL_IMAGES.boschGrinder,
    imageAlt: 'Esmerilhadeira angular 125mm',
  },
];

export function AnimatedMascot({ variant = 'hero', className = '' }: AnimatedMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgSrc, setImgSrc] = useState(
    variant === 'circle' ? CABRA_IMAGES.pixarCircle : CABRA_IMAGES.hero
  );
  const [imgFailed, setImgFailed] = useState(false);
  const [failedAlertImgs, setFailedAlertImgs] = useState<Record<string, boolean>>({});

  // Subtle physical spring tilt following cursor on desktop
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 26, stiffness: 140 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleImageError = () => {
    if (imgSrc !== CABRA_IMAGES.fallbackHero) {
      setImgSrc(CABRA_IMAGES.fallbackHero);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full flex flex-col items-center justify-center select-none perspective-[1200px] ${className}`}
      id={`animated-mascot-${variant}`}
    >
      {/* Focused Warm Orange Rim Backlight behind the Mascot */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] h-[82%] bg-radial from-[#FF6B00]/34 via-[#FF6B00]/12 to-transparent blur-3xl rounded-full pointer-events-none"
      />

      {/* Seamless Frameless Portrait Stage Blending Organically into #050506 */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full max-w-[330px] sm:max-w-[430px] lg:max-w-[490px] aspect-square flex items-center justify-center"
      >
        <div className="relative w-full h-full mascot-seamless-mask overflow-hidden">
          {!imgFailed ? (
            <img
              src={imgSrc}
              onError={handleImageError}
              alt="Mascote oficial Cabrinha das Ferramentas de terno, gravata vermelha e óculos escuros com cifrões"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top scale-[1.04] transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#0D0D10] p-8 text-center">
              <span className="font-display text-3xl font-bold text-[#FF6B00] tracking-tight">
                Cabrinha das Ferramentas
              </span>
              <span className="text-xs text-zinc-400 mt-2">
                Curadoria Oficial de Ferramentas
              </span>
            </div>
          )}

          {/* Subtle Warm Orange Edge Cast & Deep Bottom Fade into Stage Floor */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-[#050506] via-transparent to-[#FF6B00]/18 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#050506] via-[#050506]/60 to-transparent pointer-events-none"
          />
        </div>
      </motion.div>

      {/* 3 Translucent Floating Glass Deal Alerts (Echoing the Reference Composition) */}
      <div
        aria-label="Últimos alertas disparados no grupo"
        className="relative sm:absolute sm:left-0 lg:-left-6 xl:-left-10 sm:bottom-4 lg:bottom-6 z-20 w-full max-w-[300px] sm:w-[276px] -mt-10 sm:mt-0 flex flex-col gap-2.5"
      >
        {FLOATING_DEAL_ALERTS.map((alert, idx) => (
          <motion.a
            key={alert.id}
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: 0.14 + idx * 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group flex items-center justify-between gap-2.5 pl-2 pr-3.5 py-2 rounded-full bg-[#16161B]/80 backdrop-blur-xl border border-white/[0.12] hover:border-[#FF6B00]/70 hover:-translate-y-0.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Circular Studio Product Thumbnail */}
              <div className="w-9 h-9 rounded-full overflow-hidden bg-zinc-900 border border-white/[0.14] shrink-0 flex items-center justify-center">
                {!failedAlertImgs[alert.id] ? (
                  <img
                    src={alert.image}
                    alt={alert.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedAlertImgs((prev) => ({ ...prev, [alert.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Wrench className="w-4 h-4 text-[#FF6B00]" />
                )}
              </div>

              <div className="min-w-0 text-left">
                <p className="text-xs font-semibold text-white truncate leading-tight group-hover:text-orange-200 transition-colors">
                  {alert.title}
                </p>
                <p className="text-[11px] text-zinc-400 leading-tight mt-0.5">
                  {alert.time}
                </p>
              </div>
            </div>

            {/* Right Tabular Discount + Price Highlight */}
            <div className="text-right shrink-0 pl-1">
              <span className="block font-mono text-xs font-bold text-[#FF8524] tabular-nums leading-tight">
                {alert.price}
              </span>
              <span className="block font-mono text-[10px] font-semibold text-zinc-300 tabular-nums leading-tight mt-0.5">
                {alert.discount} OFF
              </span>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
