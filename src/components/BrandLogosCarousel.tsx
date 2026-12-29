import { useEffect, useState, type ReactNode } from 'react';

interface ToolBrandItem {
  id: string;
  name: string;
  renderLogo: () => ReactNode;
}

const TOOL_BRANDS: ToolBrandItem[] = [
  {
    id: 'makita',
    name: 'Makita',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 44"
        className="w-[74px] sm:w-[86px] h-auto"
        aria-hidden="true"
      >
        <text
          x="60"
          y="30"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="27"
          letterSpacing="-1.2"
        >
          Makita
        </text>
        <rect x="16" y="35" width="88" height="2.4" rx="1.2" fill="currentColor" opacity="0.55" />
      </svg>
    ),
  },
  {
    id: 'dewalt',
    name: 'DeWalt',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 48"
        className="w-[76px] sm:w-[88px] h-auto"
        aria-hidden="true"
      >
        <path
          d="M12 8 H108 L114 14 V34 L108 40 H12 L6 34 V14 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        />
        <text
          x="60"
          y="30.5"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="21.5"
          letterSpacing="0.6"
        >
          DEWALT
        </text>
      </svg>
    ),
  },
  {
    id: 'bosch',
    name: 'Bosch',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 56"
        className="w-[76px] sm:w-[86px] h-auto"
        aria-hidden="true"
      >
        {/* Classic Bosch circular armature emblem */}
        <g transform="translate(60, 16)">
          <circle cx="0" cy="0" r="11.5" fill="none" stroke="currentColor" strokeWidth="2.3" />
          <path
            d="M-5.5 -6.5 V6.5 M5.5 -6.5 V6.5 M-5.5 0 H5.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M-7.5 -5.5 A8.5 8.5 0 0 0 -7.5 5.5 M7.5 -5.5 A8.5 8.5 0 0 1 7.5 5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </g>
        <text
          x="60"
          y="46"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="18.5"
          letterSpacing="1.8"
        >
          BOSCH
        </text>
      </svg>
    ),
  },
  {
    id: 'gedore',
    name: 'Gedore',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 52"
        className="w-[76px] sm:w-[88px] h-auto"
        aria-hidden="true"
      >
        {/* Forged wrench icon bar */}
        <path
          d="M28 13 H92 M22 9.5 C19 11.2 19 14.8 22 16.5 L28 15 V11 Z M98 9.5 C101 11.2 101 14.8 98 16.5 L92 15 V11 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="60"
          y="39"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="20.5"
          letterSpacing="1.1"
        >
          GEDORE
        </text>
      </svg>
    ),
  },
  {
    id: 'tramontina',
    name: 'Tramontina',
    renderLogo: () => (
      <svg
        viewBox="0 0 132 50"
        className="w-[82px] sm:w-[94px] h-auto"
        aria-hidden="true"
      >
        {/* Signature slanted parallelogram emblem */}
        <polygon
          points="16,10 124,10 116,40 8,40"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <text
          x="66"
          y="29.5"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="13.5"
          letterSpacing="0.5"
        >
          TRAMONTINA
        </text>
      </svg>
    ),
  },
  {
    id: 'vonder',
    name: 'Vonder',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 48"
        className="w-[76px] sm:w-[88px] h-auto"
        aria-hidden="true"
      >
        <polygon points="15,15 24,15 20,27 11,27" fill="currentColor" opacity="0.85" />
        <text
          x="68"
          y="31"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="22"
          letterSpacing="-0.6"
        >
          vonder
        </text>
        <rect x="26" y="36" width="76" height="2.4" rx="1.2" fill="currentColor" opacity="0.45" />
      </svg>
    ),
  },
  {
    id: 'black-decker',
    name: 'Black+Decker',
    renderLogo: () => (
      <svg
        viewBox="0 0 120 56"
        className="w-[76px] sm:w-[88px] h-auto"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="6"
          width="100"
          height="44"
          rx="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <text
          x="60"
          y="24"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="13.5"
          letterSpacing="1"
        >
          BLACK+
        </text>
        <text
          x="60"
          y="41.5"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="13.5"
          letterSpacing="1"
        >
          DECKER
        </text>
      </svg>
    ),
  },
];

const SEGMENT_COUNT = 8;
const CYCLE_MS = 1900;

export function BrandLogosCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progressStep, setProgressStep] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Drive the signature segmented pixel-bar timer inside the active tile
  useEffect(() => {
    if (isPaused) return;

    const stepMs = Math.round(CYCLE_MS / SEGMENT_COUNT);
    const interval = window.setInterval(() => {
      setProgressStep((prev) => {
        if (prev >= SEGMENT_COUNT) {
          setActiveIndex((idx) => (idx + 1) % TOOL_BRANDS.length);
          return 1;
        }
        return prev + 1;
      });
    }, stepMs);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Duplicate twice so translate3d(-50%, 0, 0) loops seamlessly without any jump
  const trackSets = [0, 1];

  return (
    <div
      className="w-full max-w-[920px] mx-auto mb-7 sm:mb-9"
      aria-label="Marcas monitoradas no grupo"
    >
      <div
        className="brands-marquee-wrapper relative overflow-hidden ml-edge-mask py-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="flex w-max animate-brands-marquee">
          {trackSets.map((setIdx) => (
            <div
              key={setIdx}
              aria-hidden={setIdx === 1}
              className="flex items-center gap-2.5 sm:gap-3.5 pr-2.5 sm:pr-3.5"
            >
              {TOOL_BRANDS.map((brand, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${setIdx}-${brand.id}`}
                    type="button"
                    tabIndex={setIdx === 0 ? 0 : -1}
                    aria-label={brand.name}
                    onClick={() => {
                      setActiveIndex(idx);
                      setProgressStep(1);
                    }}
                    className={`relative w-[96px] h-[86px] sm:w-[114px] sm:h-[98px] rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A1A] ${
                      isActive
                        ? '-translate-y-1.5 bg-[#191916] border border-[#EDECE8]/90 text-[#EDECE8] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(255,106,26,0.3)]'
                        : 'bg-[#141412]/92 border border-[#262521] text-[#8E8C84] hover:border-[#3E3C35] hover:text-[#CFCDC6]'
                    }`}
                  >
                    <div className="px-2 flex items-center justify-center">
                      {brand.renderLogo()}
                    </div>

                    {/* Signature segmented bottom pixel progress bar from reference */}
                    {isActive && (
                      <div
                        aria-hidden="true"
                        className="absolute bottom-[5px] left-2.5 flex items-center gap-[3px]"
                      >
                        {Array.from({ length: SEGMENT_COUNT }).map((_, segIdx) => {
                          const lit = segIdx < progressStep;
                          return (
                            <span
                              key={segIdx}
                              className={`block w-[3px] h-[5px] rounded-[1px] transition-colors duration-150 ${
                                lit ? 'bg-[#EDECE8]' : 'bg-[#EDECE8]/18'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
