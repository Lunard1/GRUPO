import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Pause, Play, Wrench } from 'lucide-react';
import {
  MERCADO_LIVRE_CAROUSEL_DEALS,
  WHATSAPP_GROUP_URL,
  type MercadoLivreDeal,
} from '../constants';
import { MercadoLivreLogo } from './MercadoLivreLogo';

function formatBRL(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR')}`;
}

export function MercadoLivreCarousel() {
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Duplicate list once for seamless -50% infinite loop
  const trackItems: { deal: MercadoLivreDeal; loopKey: string }[] = [
    ...MERCADO_LIVRE_CAROUSEL_DEALS.map((deal) => ({ deal, loopKey: `a-${deal.id}` })),
    ...MERCADO_LIVRE_CAROUSEL_DEALS.map((deal) => ({ deal, loopKey: `b-${deal.id}` })),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full overflow-hidden"
    >
      {/* Editorial Header + Functional Controls */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#151513] border border-[#2A2925] flex items-center justify-center shrink-0 mt-0.5">
            <MercadoLivreLogo variant="gold" showText={false} className="w-6 h-6" />
          </div>
          <div>
            <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-1">
              Mercado Livre · {MERCADO_LIVRE_CAROUSEL_DEALS.length} ofertas verificadas em rotação
            </p>
            <h2
              className="font-display font-semibold text-[#EDECE8] tracking-[-0.025em] leading-tight"
              style={{ fontSize: 'clamp(1.45rem, 2.7vw, 2.15rem)' }}
            >
              Achados que já passaram no radar
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#151513] hover:bg-[#1C1B18] active:scale-[0.98] border border-[#2A2925] text-xs font-medium text-[#A3A199] hover:text-[#EDECE8] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#FF6A1A] shrink-0" />
                <span>Retomar</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#8C8A81] shrink-0" />
                <span>Pausar</span>
              </>
            )}
          </button>

          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6A1A]/12 hover:bg-[#FF6A1A]/20 active:scale-[0.98] border border-[#FF6A1A]/35 text-xs font-medium text-[#FF8B47] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
          >
            <span>Ver no WhatsApp</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      {/* Full-Width Brisk Marquee Stream (Pauses on Hover) */}
      <div className="ml-marquee-wrapper ml-edge-mask w-full overflow-hidden">
        <div
          className={`flex gap-3.5 sm:gap-4 w-max py-2 animate-ml-marquee ${
            isPaused ? 'ml-marquee-paused' : ''
          }`}
        >
          {trackItems.map(({ deal, loopKey }) => {
            const isImgFailed = failedImages[deal.id];
            const saved = deal.oldPrice - deal.dealPrice;

            return (
              <a
                key={loopKey}
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[228px] min-[400px]:w-[248px] sm:w-[274px] shrink-0 rounded-xl overflow-hidden bg-[#151513] border border-[#2A2925] hover:border-[#FF6A1A]/75 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
              >
                {/* Crisp 4:3 Studio Product Photo */}
                <div className="relative aspect-[4/3] w-full bg-[#0E0E0C] overflow-hidden">
                  {!isImgFailed ? (
                    <img
                      src={deal.image}
                      alt={deal.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [deal.id]: true }))
                      }
                      className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0E0E0C] p-4 text-center">
                      <Wrench className="w-7 h-7 text-[#FF6A1A]/70 mb-2" />
                      <span className="text-xs text-[#A3A199]">{deal.brand}</span>
                    </div>
                  )}

                  {/* Measured Bottom Scrim with Brand + Orange Discount */}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E0E0C]/92 via-[#0E0E0C]/48 to-transparent flex items-end justify-between px-3.5 pb-2.5">
                    <span className="text-xs font-medium text-[#EDECE8]">
                      {deal.brand}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#FF6A1A] tabular-nums">
                      -{deal.discountPercent}% OFF
                    </span>
                  </div>
                </div>

                {/* Clean Product Info & Pricing */}
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] text-[#8C8A81] mb-1">
                      {deal.shippingLabel}
                    </p>
                    <h3 className="text-xs sm:text-sm font-medium text-[#EDECE8] leading-snug line-clamp-2 mb-3 group-hover:text-white transition-colors">
                      {deal.title}
                    </h3>
                  </div>

                  <div className="pt-2.5 border-t border-[#2A2925]">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 sm:gap-2">
                        <span className="font-mono text-[15px] sm:text-base font-semibold text-[#EDECE8] tabular-nums">
                          {formatBRL(deal.dealPrice)}
                        </span>
                        <span className="font-mono text-[10px] sm:text-[11px] line-through text-[#6E6C64] tabular-nums">
                          {formatBRL(deal.oldPrice)}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-medium text-[#FF6A1A] tabular-nums shrink-0">
                        -{formatBRL(saved)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1 text-[11px]">
                      <span className="text-[#8C8A81] truncate">{deal.installments}</span>
                      <span className="text-[#FF8B47] font-medium inline-flex items-center gap-0.5 shrink-0 opacity-85 group-hover:opacity-100">
                        Grupo
                        <ArrowUpRight className="w-3 h-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
