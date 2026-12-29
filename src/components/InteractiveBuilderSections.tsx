import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Copy,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import { CABRA_IMAGES } from '../assets';
import {
  FEATURED_TOOL_DEALS,
  WHATSAPP_GROUP_URL,
  type ToolDealItem,
} from '../constants';
import { WhatsAppIcon } from './WhatsAppIcon';
import { InteractiveSpringMeshCanvas } from './PremiumCanvases';

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatBRL(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR')}`;
}

// ---------------------------------------------------------------------------
// 1. LIVE INTERACTIVE WHATSAPP ALERT SIMULATOR (Click deal -> Live Alert + Copy Coupon)
// ---------------------------------------------------------------------------
export function LiveWhatsAppDealShowcase() {
  const [selectedDeal, setSelectedDeal] = useState<ToolDealItem>(FEATURED_TOOL_DEALS[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const handleCopy = (deal: ToolDealItem) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(deal.couponCode).catch(() => {});
    }
    setCopiedId(deal.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === deal.id ? null : prev));
    }, 2000);
  };

  const saved = selectedDeal.oldPrice - selectedDeal.dealPrice;

  return (
    <section
      id="previa"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#2A2925] bg-[#11110F]"
    >
      <div className="max-w-[1160px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-2">
              Por dentro do grupo · Experiência real
            </p>
            <h2
              className="font-display font-semibold text-[#EDECE8] tracking-[-0.03em] leading-[1.06] text-balance"
              style={{ fontSize: 'clamp(1.65rem, 3.1vw, 2.55rem)' }}
            >
              Veja exatamente como o alerta apita no seu WhatsApp
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#8C8A81] max-w-xs">
            Clique em qualquer ferramenta ao lado para inspecionar o disparo real com cupom pronto.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: Interactive Tool Deal Selector Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURED_TOOL_DEALS.map((deal) => {
              const isSelected = deal.id === selectedDeal.id;
              const dealSaved = deal.oldPrice - deal.dealPrice;
              return (
                <motion.button
                  key={deal.id}
                  type="button"
                  onClick={() => setSelectedDeal(deal)}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.16 }}
                  className={`text-left rounded-2xl overflow-hidden bg-[#151513] border transition-all flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                    isSelected
                      ? 'border-[#FF6A1A] ring-1 ring-[#FF6A1A]/35 shadow-[0_14px_34px_-12px_rgba(255,106,26,0.28)]'
                      : 'border-[#2A2925] hover:border-[#3E3C36]'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full bg-[#0E0E0C] overflow-hidden">
                    {!failedImgs[deal.id] ? (
                      <img
                        src={deal.image}
                        alt={deal.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [deal.id]: true }))
                        }
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.05]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Wrench className="w-7 h-7 text-[#FF6A1A]/70" />
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E0E0C]/92 via-[#0E0E0C]/45 to-transparent flex items-end justify-between px-3.5 pb-2.5">
                      <span className="font-mono text-[11px] text-[#A3A199]">
                        {deal.store}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#FF6A1A] tabular-nums">
                        -{deal.discountPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <h3 className="text-sm font-medium text-[#EDECE8] leading-snug line-clamp-2">
                      {deal.shortTitle}
                    </h3>
                    <div className="pt-2.5 border-t border-[#2A2925] flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-lg font-semibold text-[#EDECE8] tabular-nums">
                          {formatBRL(deal.dealPrice)}
                        </span>
                        <span className="font-mono text-xs line-through text-[#6E6C64] tabular-nums">
                          {formatBRL(deal.oldPrice)}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#FF6A1A] tabular-nums">
                        -{formatBRL(dealSaved)}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right 5 Cols: Authentic Dark WhatsApp Alert Preview */}
          <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#101417] border border-[#2A2925] flex flex-col justify-between shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            {/* Group Header */}
            <div className="px-4 py-3.5 bg-[#161C21] border-b border-white/[0.07] flex items-center gap-3">
              <img
                src={CABRA_IMAGES.hero}
                alt="Cabrinha das Ferramentas"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover object-top border border-[#FF6A1A]/50 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#EDECE8] truncate">
                  Cabrinha das Ferramentas
                </p>
                <p className="text-xs text-[#8C8A81] truncate">
                  Somente admins enviam · 2.897 participantes
                </p>
              </div>
            </div>

            {/* Live Message Bubble */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4 bg-[#0B1013]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDeal.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                  className="rounded-xl rounded-tl-sm bg-[#162026] border border-white/[0.06] p-3.5"
                >
                  <p className="text-xs font-semibold text-[#FF8B47] mb-2">
                    Cabrinha das Ferramentas (Admin)
                  </p>

                  <div className="aspect-[16/9] w-full rounded-lg overflow-hidden bg-[#0E0E0C] mb-3">
                    {!failedImgs[selectedDeal.id] ? (
                      <img
                        src={selectedDeal.image}
                        alt={selectedDeal.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Wrench className="w-7 h-7 text-[#FF6A1A]" />
                      </div>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-[#EDECE8] leading-snug mb-2">
                    {selectedDeal.title}
                  </p>

                  <div className="font-mono text-xs space-y-0.5 mb-2.5 tabular-nums">
                    <p className="text-[#8C8A81]">
                      De:{' '}
                      <span className="line-through">
                        {formatBRL(selectedDeal.oldPrice)}
                      </span>
                    </p>
                    <p className="text-base font-bold text-[#FF6A1A]">
                      Por: {formatBRL(selectedDeal.dealPrice)}{' '}
                      <span className="text-xs font-medium text-[#EDECE8]">
                        (Economia de {formatBRL(saved)})
                      </span>
                    </p>
                  </div>

                  <p className="text-xs text-[#B5B8BC] leading-relaxed mb-3">
                    {selectedDeal.whatsappNote}
                  </p>

                  {/* Interactive 1-Click Copy Coupon Box */}
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0E151A] border border-white/[0.08] mb-2">
                    <div className="min-w-0">
                      <span className="block text-[10px] text-[#8C8A81]">
                        Cupom testado no carrinho
                      </span>
                      <span className="font-mono text-sm font-bold text-[#FF8B47] tracking-wider">
                        {selectedDeal.couponCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedDeal)}
                      className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/[0.08] hover:bg-white/[0.15] text-xs font-medium text-[#EDECE8] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
                    >
                      {copiedId === selectedDeal.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#FF6A1A]" />
                          <span className="text-[#FF8B47]">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#A3A199]" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#8C8A81] pt-1">
                    <span className="truncate">{selectedDeal.stockNote}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
                      {selectedDeal.postedAt}
                      <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <motion.a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-orange-primary btn-orange-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#0E0E0C] shrink-0" />
                <span>Receber esses alertas grátis</span>
                <ArrowRight className="w-4 h-4 text-[#0E0E0C] shrink-0" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2. BRAND SPOTLIGHT WITH REAL PRICE-DROP CURVE SPARKLINE
// ---------------------------------------------------------------------------
interface MonitoredBrand {
  id: string;
  name: string;
  tagline: string;
  avgDrop: string;
  normalPrice: string;
  alertPrice: string;
  latestDrop: string;
  store: string;
  curvePath: string;
  dropPoint: { x: number; y: number };
}

const MONITORED_BRANDS: MonitoredBrand[] = [
  {
    id: 'dewalt',
    name: 'DeWalt',
    tagline: 'Linha 20V MAX Brushless, marteletes SDS-Plus e serras circulares profissionais.',
    avgDrop: '-50% OFF',
    normalPrice: 'R$ 1.189',
    alertPrice: 'R$ 589',
    latestDrop: 'Parafusadeira 18V/20V XR + Bateria 5.0Ah',
    store: 'Mercado Livre Oficial · Full',
    curvePath: 'M 8 24 L 64 26 L 118 22 L 168 25 L 214 23 L 244 74 L 292 74',
    dropPoint: { x: 244, y: 74 },
  },
  {
    id: 'makita',
    name: 'Makita',
    tagline: 'Chaves de impacto compactas, combos LXT 18V e kits de brocas em titânio.',
    avgDrop: '-48% OFF',
    normalPrice: 'R$ 879',
    alertPrice: 'R$ 459',
    latestDrop: 'Chave de Impacto 20V + 10 Brocas Titânio',
    store: 'Loja do Mecânico & Amazon',
    curvePath: 'M 8 26 L 72 24 L 130 28 L 185 24 L 222 27 L 250 72 L 292 72',
    dropPoint: { x: 250, y: 72 },
  },
  {
    id: 'bosch',
    name: 'Bosch',
    tagline: 'Esmerilhadeiras Heavy Duty, níveis a laser verde e furadeiras industriais.',
    avgDrop: '-48% OFF',
    normalPrice: 'R$ 519',
    alertPrice: 'R$ 269',
    latestDrop: 'Esmerilhadeira Angular 125mm 900W + Disco',
    store: 'Mercado Livre Oficial · Full',
    curvePath: 'M 8 28 L 68 25 L 126 23 L 180 26 L 218 24 L 246 73 L 292 73',
    dropPoint: { x: 246, y: 73 },
  },
  {
    id: 'gedore',
    name: 'Gedore Red',
    tagline: 'Aço cromo-vanádio forjado, catracas 72 dentes, torquímetros e maletas.',
    avgDrop: '-46% OFF',
    normalPrice: 'R$ 649',
    alertPrice: 'R$ 349',
    latestDrop: 'Jogo Soquetes & Catraca 72 Dentes Cr-V',
    store: 'Amazon Brasil · Prime',
    curvePath: 'M 8 25 L 70 28 L 132 25 L 184 23 L 220 26 L 248 70 L 292 70',
    dropPoint: { x: 248, y: 70 },
  },
  {
    id: 'vonder',
    name: 'Vonder',
    tagline: 'Maletas completas 110 peças, organizadores e essenciais de manutenção.',
    avgDrop: '-33% OFF',
    normalPrice: 'R$ 629',
    alertPrice: 'R$ 419',
    latestDrop: 'Maleta de Ferramentas 110 Peças Cr-V',
    store: 'Mercado Livre · Full',
    curvePath: 'M 8 29 L 76 26 L 138 29 L 186 27 L 224 29 L 252 64 L 292 64',
    dropPoint: { x: 252, y: 64 },
  },
  {
    id: 'karcher',
    name: 'Kärcher',
    tagline: 'Lavadoras de alta pressão residenciais e profissionais em queimas relâmpago.',
    avgDrop: '-44% OFF',
    normalPrice: 'R$ 879',
    alertPrice: 'R$ 489',
    latestDrop: 'Lavadora K3 Compact 1740 PSI + Mangueira',
    store: 'Loja Oficial · Full',
    curvePath: 'M 8 24 L 68 26 L 128 24 L 182 28 L 220 25 L 248 69 L 292 69',
    dropPoint: { x: 248, y: 69 },
  },
];

export function BrandSpotlightSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeBrand = MONITORED_BRANDS[activeIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MONITORED_BRANDS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#2A2925]">
      <div className="max-w-[1160px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 5 Cols */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-3">
              Rastreamento de histórico
            </p>
            <h2
              className="font-display font-semibold text-[#EDECE8] tracking-[-0.03em] leading-[1.06] text-balance mb-4"
              style={{ fontSize: 'clamp(1.65rem, 3vw, 2.5rem)' }}
            >
              A gente só dispara quando o gráfico despenca de verdade
            </h2>
            <p className="text-sm sm:text-[15px] text-[#A3A199] leading-relaxed">
              Se a loja subiu o preço ontem para fingir desconto hoje, nosso filtro bloqueia na hora. Você só recebe quedas abaixo da média real dos últimos meses.
            </p>
          </div>

          {/* Right 7 Cols */}
          <div className="lg:col-span-7">
            <div
              role="tablist"
              aria-label="Marcas monitoradas"
              className="flex flex-wrap gap-2 mb-4"
            >
              {MONITORED_BRANDS.map((brand, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={brand.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                      isActive
                        ? 'text-[#0E0E0C] font-semibold'
                        : 'bg-[#151513] border border-[#2A2925] text-[#A3A199] hover:text-[#EDECE8]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-brand-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#FF6A1A]"
                      />
                    )}
                    <span className="relative z-10">{brand.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#151513] border border-[#2A2925] p-6 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBrand.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
                >
                  <div className="sm:col-span-7">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-display text-2xl font-semibold text-[#EDECE8]">
                        {activeBrand.name}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-[#FF6A1A] tabular-nums">
                        {activeBrand.avgDrop}
                      </span>
                    </div>
                    <p className="text-sm text-[#A3A199] leading-relaxed mb-4">
                      {activeBrand.tagline}
                    </p>
                    <p className="font-mono text-[11px] text-[#8C8A81] mb-1">
                      {activeBrand.store}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-[#EDECE8]">
                      {activeBrand.latestDrop}
                    </p>
                  </div>

                  {/* Real Historical Price-Drop Curve Visual */}
                  <div className="sm:col-span-5 rounded-xl bg-[#0E0E0C] border border-[#2A2925] p-4">
                    <div className="flex items-center justify-between font-mono text-[11px] mb-2">
                      <span className="text-[#8C8A81]">Média: {activeBrand.normalPrice}</span>
                      <span className="text-[#FF6A1A] font-semibold">Alerta: {activeBrand.alertPrice}</span>
                    </div>

                    <svg
                      viewBox="0 0 300 92"
                      className="w-full h-20 overflow-visible"
                      aria-label={`Curva de queda de preço ${activeBrand.name}`}
                    >
                      {/* Reference horizontal guide lines */}
                      <line x1="8" y1="25" x2="292" y2="25" stroke="#2A2925" strokeDasharray="3 4" />
                      <line x1="8" y1="74" x2="292" y2="74" stroke="rgba(255,106,26,0.22)" strokeDasharray="3 4" />

                      {/* Animated Price Drop Path */}
                      <motion.path
                        d={activeBrand.curvePath}
                        fill="none"
                        stroke="#FF6A1A"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.85, ease: EASE_SMOOTH }}
                      />

                      {/* Alert Trigger Node */}
                      <motion.circle
                        cx={activeBrand.dropPoint.x}
                        cy={activeBrand.dropPoint.y}
                        r="8"
                        fill="rgba(255,106,26,0.2)"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                      />
                      <motion.circle
                        cx={activeBrand.dropPoint.x}
                        cy={activeBrand.dropPoint.y}
                        r="4"
                        fill="#FF6A1A"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                      />
                    </svg>

                    <div className="flex items-center justify-between font-mono text-[10px] text-[#8C8A81] mt-1">
                      <span>90 dias</span>
                      <span className="text-[#FF8B47]">Disparo no grupo</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3. INTERACTIVE PHYSICS PLAYGROUND ("Aqui dá pra mexer em tudo" — aibuildersbr.tech SEC 11)
// ---------------------------------------------------------------------------
export function PhysicsPlaygroundSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#2A2925] bg-[#11110F]">
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-3">
            Feito pra quem põe a mão na massa
          </p>
          <h2
            className="font-display font-semibold text-[#EDECE8] tracking-[-0.03em] leading-[1.06] text-balance mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Aqui dá pra mexer em tudo.
          </h2>
          <p className="text-sm sm:text-[15px] text-[#A3A199] leading-relaxed mb-7">
            Começa pela grade ao lado: pega um ponto laranja e puxa. O nosso grupo funciona igual — direto, responsivo e feito pra quem exige ferramenta de verdade sem pagar o dobro na prateleira.
          </p>

          <motion.a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.025, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="btn-orange-primary btn-orange-shimmer w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#0E0E0C] shrink-0" />
            <span>Fazer parte no WhatsApp</span>
            <ArrowRight className="w-4 h-4 text-[#0E0E0C] shrink-0" />
          </motion.a>
        </div>

        <div className="lg:col-span-7">
          <InteractiveSpringMeshCanvas />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 4. LIVE COUNTDOWN + WEEKLY SCHEDULE ("O que vem por aí" + seg..dom)
// ---------------------------------------------------------------------------
interface ScheduleDay {
  short: string;
  full: string;
  focus: string;
  time: string;
  highlight?: boolean;
}

const WEEKLY_SCHEDULE: ScheduleDay[] = [
  { short: 'seg', full: 'Segunda', focus: 'Varredura de abertura semanal no Mercado Livre Full', time: '09h – 21h' },
  { short: 'ter', full: 'Terça', focus: 'Especial Linha 20V Brushless (DeWalt, Makita e Bosch)', time: '20h00', highlight: true },
  { short: 'qua', full: 'Quarta', focus: 'Cupons relâmpago testados + Amazon Prime', time: '10h – 22h' },
  { short: 'qui', full: 'Quinta', focus: 'Quinta dos Kits Cromo-Vanádio e maletas profissionais', time: '20h00', highlight: true },
  { short: 'sex', full: 'Sexta', focus: 'Queimas de estoque de distribuidoras antes do fim de semana', time: '11h – 21h' },
  { short: 'sáb', full: 'Sábado', focus: 'Radar contínuo de lavadoras, medição a laser e hobistas', time: '09h – 19h' },
  { short: 'dom', full: 'Domingo', focus: 'Resumo dos melhores achados ainda com estoque ativo', time: '18h00' },
];

function getTimeUntilNextDrop() {
  const now = new Date();
  const target = new Date(now);
  target.setHours(20, 0, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0'),
    hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
    minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
    seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
  };
}

export function CountdownScheduleSection() {
  const [countdown, setCountdown] = useState(getTimeUntilNextDrop);
  const [selectedDayIdx, setSelectedDayIdx] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTimeUntilNextDrop());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const selectedDay = WEEKLY_SCHEDULE[selectedDayIdx];

  return (
    <section
      id="agenda"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#2A2925]"
    >
      <div className="max-w-[1160px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-2">
              Ritmo de disparos
            </p>
            <h2
              className="font-display font-semibold text-[#EDECE8] tracking-[-0.03em] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 3vw, 2.5rem)' }}
            >
              O que vem por aí
            </h2>
          </div>

          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A199] hover:text-[#FF6A1A] transition-colors whitespace-nowrap"
          >
            <span>Entrar antes do próximo lote</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Featured Next Drop Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_SMOOTH }}
          className="rounded-2xl bg-[#151513] border border-[#2A2925] p-6 sm:p-8 lg:p-10 mb-5"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-[#FF6A1A] mb-2.5 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Próxima janela nobre · Hoje, 20:00 (Brasília)</span>
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#EDECE8] tracking-[-0.025em] mb-3">
                Varredura Relâmpago de Queima de Estoque
              </h3>
              <p className="text-sm sm:text-[15px] text-[#A3A199] leading-relaxed max-w-xl">
                Todo dia às 20h soltamos o fechamento principal de cupons testados e lotes com queda brusca em DeWalt, Makita, Bosch e Gedore.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-stretch lg:items-end gap-5">
              <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-[340px] lg:ml-auto">
                {[
                  { value: countdown.days, label: 'dias' },
                  { value: countdown.hours, label: 'horas' },
                  { value: countdown.minutes, label: 'min' },
                  { value: countdown.seconds, label: 'seg' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-[#0E0E0C] border border-[#2A2925] py-3 px-2 text-center"
                  >
                    <span className="block font-mono text-xl sm:text-2xl font-semibold text-[#EDECE8] tabular-nums leading-none">
                      {unit.value}
                    </span>
                    <span className="block font-mono text-[10px] text-[#8C8A81] mt-1.5">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>

              <motion.a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.025, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="btn-orange-primary btn-orange-shimmer w-full max-w-[340px] lg:ml-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#0E0E0C] shrink-0" />
                <span>Garantir vaga no WhatsApp</span>
              </motion.a>
            </div>
          </div>
        </motion.div>

        {/* Weekly Interactive Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl bg-[#151513] border border-[#2A2925] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="grid grid-cols-7 gap-1.5 mb-5">
                {WEEKLY_SCHEDULE.map((day, idx) => {
                  const isSelected = idx === selectedDayIdx;
                  return (
                    <button
                      key={day.short}
                      type="button"
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`relative min-h-[40px] rounded-lg font-mono text-[11px] sm:text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                        isSelected
                          ? 'text-[#0E0E0C] font-semibold'
                          : day.highlight
                          ? 'bg-[#1C1B18] border border-[#FF6A1A]/35 text-[#EDECE8] hover:border-[#FF6A1A]'
                          : 'bg-[#0E0E0C] border border-[#2A2925] text-[#8C8A81] hover:text-[#EDECE8]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="active-day-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#FF6A1A]"
                        />
                      )}
                      <span className="relative z-10">{day.short}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDay.short}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-base font-semibold text-[#EDECE8]">
                      {selectedDay.full} no radar
                    </h3>
                    <span className="font-mono text-xs text-[#FF6A1A] tabular-nums">
                      {selectedDay.time}
                    </span>
                  </div>
                  <p className="text-sm text-[#A3A199] leading-relaxed">
                    {selectedDay.focus}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="font-mono text-[11px] text-[#8C8A81] pt-3 border-t border-[#2A2925]">
              Toque em qualquer dia para conferir o foco do garimpo
            </p>
          </div>

          <div className="lg:col-span-3 rounded-2xl bg-[#151513] border border-[#2A2925] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#FF6A1A] mb-2">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Toda terça, 20h00</span>
              </div>
              <h3 className="text-base font-semibold text-[#EDECE8] mb-2">
                Especial Linha 20V
              </h3>
              <p className="text-xs sm:text-sm text-[#A3A199] leading-relaxed">
                Parafusadeiras Brushless, chaves de impacto e combos com bateria 5.0Ah no piso histórico.
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#8C8A81]">
              DeWalt · Makita · Bosch
            </span>
          </div>

          <div className="lg:col-span-3 rounded-2xl bg-[#151513] border border-[#2A2925] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#FF6A1A] mb-2">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Toda quinta, 20h00</span>
              </div>
              <h3 className="text-base font-semibold text-[#EDECE8] mb-2">
                Quinta dos Kits Cr-V
              </h3>
              <p className="text-xs sm:text-sm text-[#A3A199] leading-relaxed">
                Jogos de soquetes, catracas 72 dentes e maletas completas direto de distribuidoras oficiais.
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#8C8A81]">
              Gedore Red · Vonder · Sata
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 5. INTERACTIVE CATEGORY EXPLORER + REAL-TIME ANNUAL SAVINGS ESTIMATOR
// ---------------------------------------------------------------------------
interface ToolCategorySpec {
  id: string;
  label: string;
  description: string;
  brands: string[];
  avgSavings: string;
  savingsRate: number;
  tags: string[];
}

const TOOL_CATEGORIES: ToolCategorySpec[] = [
  {
    id: 'parafusadeiras',
    label: 'Parafusadeiras',
    description:
      'Modelos 12V e 18V/20V Brushless com impacto, baterias de lítio e combos fechados muito abaixo da loja física.',
    brands: ['DeWalt', 'Makita', 'Bosch', 'Stanley'],
    avgSavings: '35% a 52% OFF',
    savingsRate: 0.44,
    tags: ['Brushless', 'Impacto 20V', 'Bateria 5.0Ah'],
  },
  {
    id: 'marteletes',
    label: 'Marteletes',
    description:
      'Marteletes perfuradores e rompedores SDS-Plus 800W+ com 3 modos, maleta rígida e jogo de ponteiros.',
    brands: ['DeWalt', 'Bosch', 'Makita'],
    avgSavings: '30% a 44% OFF',
    savingsRate: 0.39,
    tags: ['SDS-Plus', '800W+', 'Rompedor'],
  },
  {
    id: 'chaves',
    label: 'Chaves & Soquetes Cr-V',
    description:
      'Jogos de soquetes em aço cromo-vanádio forjado, catracas 72 dentes, chaves combinadas e torquímetros.',
    brands: ['Gedore Red', 'Tramontina Pro', 'Sata', 'Vonder'],
    avgSavings: '34% a 48% OFF',
    savingsRate: 0.42,
    tags: ['Cromo-Vanádio', '72 Dentes', 'Encaixe 1/2"'],
  },
  {
    id: 'esmerilhadeiras',
    label: 'Esmerilhadeiras',
    description:
      'Esmerilhadeiras angulares 4-1/2" e 5" (125mm) acima de 850W com empunhadura antivibração e kits de discos.',
    brands: ['Bosch', 'Makita', 'DeWalt', 'Metabo'],
    avgSavings: '32% a 48% OFF',
    savingsRate: 0.41,
    tags: ['125mm', '900W+', 'Corte & Desbaste'],
  },
  {
    id: 'serras',
    label: 'Serras Elétricas',
    description:
      'Serras circulares 7-1/4", serras tico-tico, meia-esquadria e discos de wídea para marcenaria e obra.',
    brands: ['DeWalt', 'Makita', 'Bosch', 'Skil'],
    avgSavings: '28% a 44% OFF',
    savingsRate: 0.38,
    tags: ['Circular 7-1/4"', '1400W+', 'Disco Wídea'],
  },
  {
    id: 'laser',
    label: 'Medição & Laser',
    description:
      'Níveis a laser de feixe verde com linhas cruzadas autonivelantes, trenas a laser e multímetros profissionais.',
    brands: ['Bosch', 'Huepar', 'DeWalt', 'Vonder'],
    avgSavings: '35% a 46% OFF',
    savingsRate: 0.4,
    tags: ['Feixe Verde', 'Autonivelante', 'Tripé Incluso'],
  },
  {
    id: 'lavadoras',
    label: 'Lavadoras de Pressão',
    description:
      'Lavadoras de alta pressão de 1600 a 2200 PSI para oficina, garagem e limpeza pesada direto de fábrica.',
    brands: ['Kärcher', 'WAP', 'Vonder'],
    avgSavings: '30% a 45% OFF',
    savingsRate: 0.4,
    tags: ['1740 PSI+', 'Motor Indução', 'Mangueira Reforçada'],
  },
  {
    id: 'kits',
    label: 'Kits de Oficina',
    description:
      'Maletas completas de 110 a 150 peças, carrinhos organizadores e combos que saem mais baratos que os avulsos.',
    brands: ['Vonder', 'Gedore Red', 'Stanley', 'Irwin'],
    avgSavings: '33% a 50% OFF',
    savingsRate: 0.43,
    tags: ['110+ Peças', 'Maleta Rígida', 'Combo Fechado'],
  },
];

export function CategoryExplorerSection() {
  const [selectedId, setSelectedId] = useState(TOOL_CATEGORIES[0].id);
  const [annualBudget, setAnnualBudget] = useState(2500);

  const current =
    TOOL_CATEGORIES.find((cat) => cat.id === selectedId) ?? TOOL_CATEGORIES[0];
  const estimatedSavings = Math.round(annualBudget * current.savingsRate);

  return (
    <section
      id="categorias"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#2A2925] bg-[#11110F]"
    >
      <div className="max-w-[1160px] mx-auto">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="font-mono text-xs text-[#FF6A1A] tracking-wide mb-2">
            Radar completo &amp; simulador
          </p>
          <h2
            className="font-display font-semibold text-[#EDECE8] tracking-[-0.03em] leading-tight text-balance"
            style={{ fontSize: 'clamp(1.65rem, 3vw, 2.5rem)' }}
          >
            Escolhe uma categoria e simula sua economia
          </h2>
        </div>

        {/* Clickable Category Buttons with Spring Active Indicator */}
        <div
          role="tablist"
          aria-label="Categorias de ferramentas monitoradas"
          className="flex flex-wrap gap-2 sm:gap-2.5 mb-6"
        >
          {TOOL_CATEGORIES.map((cat) => {
            const isSelected = cat.id === selectedId;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setSelectedId(cat.id)}
                className={`relative min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                  isSelected
                    ? 'text-[#0E0E0C] font-semibold'
                    : 'bg-[#151513] border border-[#2A2925] text-[#A3A199] hover:text-[#EDECE8]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-cat-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#FF6A1A] shadow-[0_8px_22px_-6px_rgba(255,106,26,0.5)]"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Category Detail + Live Savings Calculator */}
        <div className="rounded-2xl bg-[#151513] border border-[#2A2925] p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                >
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#EDECE8]">
                      {current.label}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#FF6A1A] tabular-nums">
                      {current.avgSavings}
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#A3A199] leading-relaxed mb-5 max-w-2xl">
                    {current.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8C8A81] font-mono">
                    <span>Marcas: {current.brands.join(' · ')}</span>
                    <span aria-hidden="true" className="text-[#3D3B35]">
                      /
                    </span>
                    <span className="text-[#EDECE8]">{current.tags.join(' · ')}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Savings Estimator */}
            <div className="lg:col-span-5 rounded-xl bg-[#0E0E0C] border border-[#2A2925] p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#A3A199]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF6A1A]" />
                  <span>Gasto anual em ferramentas</span>
                </span>
                <span className="font-mono text-sm font-semibold text-[#EDECE8] tabular-nums">
                  {formatBRL(annualBudget)}
                </span>
              </div>

              <input
                type="range"
                min={500}
                max={10000}
                step={250}
                value={annualBudget}
                onChange={(e) => setAnnualBudget(Number(e.target.value))}
                aria-label="Quanto você gasta por ano em ferramentas"
                className="w-full accent-[#FF6A1A] cursor-pointer mb-4"
              />

              <div className="flex items-baseline justify-between gap-2 pt-3 border-t border-[#2A2925] mb-4">
                <span className="text-xs text-[#8C8A81]">
                  Economia estimada no grupo
                </span>
                <span className="font-mono text-xl sm:text-2xl font-bold text-[#FF6A1A] tabular-nums">
                  +{formatBRL(estimatedSavings)}/ano
                </span>
              </div>

              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-orange-primary btn-orange-shimmer min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A]"
              >
                <span>Economizar nessa categoria</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
