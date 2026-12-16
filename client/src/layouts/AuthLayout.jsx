import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, ShieldCheck, Heart } from 'lucide-react';

const DEFAULT_PHOTOS = [
  { src: 'assets/images/shopbystory/dostonkibaithak.jpeg', caption: 'dosti', note: 'Evenings that never ended' },
  { src: 'assets/images/shopbystory/wohlambicalls.jpeg', caption: 'yaadein', note: 'Waiting for the 6:15 local' },
  { src: 'assets/images/shopbystory/ekchaihazaarkisse.jpeg', caption: 'bachpan', note: 'A thousand stories over one chai' },
];

export default function AuthLayout({
  variant = 'left',
  eyebrow = 'WELCOME BACK',
  headline = (
    <>
      Wear your
      <br />
      <em>Yaadein.</em>
    </>
  ),
  sub = 'Sign in to track orders, save favourites, and relive the memories.',
  photos = DEFAULT_PHOTOS,
  footLabel = 'Est. 2026 · Made in India',
  children,
}) {
  const isLeft = variant === 'left';
  const [activePhoto, setActivePhoto] = useState(0);

  const cards = photos.map((p, i) =>
    typeof p === 'string'
      ? {
          src: p,
          caption: DEFAULT_PHOTOS[i]?.caption || ['dosti', 'yaadein', 'bachpan'][i] || 'yaad',
          note: DEFAULT_PHOTOS[i]?.note || 'A piece of nostalgia',
        }
      : p
  );

  const curveRadius = '112px';
  const curveStyle = {
    borderTopLeftRadius: isLeft ? 0 : curveRadius,
    borderBottomLeftRadius: isLeft ? 0 : curveRadius,
    borderTopRightRadius: isLeft ? curveRadius : 0,
    borderBottomRightRadius: isLeft ? curveRadius : 0,
  };

  const active = cards[activePhoto] || cards[0];

  return (
    <main className="h-[100dvh] w-full flex overflow-hidden bg-[#F4EDE1] selection:bg-[#b33a3a]/20 selection:text-[#1A1715]">
      {/* ═══════════ DARK EDITORIAL STORY PANEL ═══════════ */}
      <section
        className={`hidden lg:flex flex-col justify-between lg:w-[52%] relative overflow-hidden p-8 xl:p-11 ${
          isLeft ? 'order-1' : 'order-2'
        }`}
        style={curveStyle}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#3A2C25] via-[#261B15] to-[#150F0C]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(217,192,138,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_75%,rgba(179,58,58,0.18),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.45)_100%)]" />

        <div
          className="absolute inset-0 opacity-[0.16] mix-blend-screen pointer-events-none"
          style={{
            backgroundImage: 'url("https://www.transparenttextures.com/patterns/natural-paper.png")',
          }}
        />

        <div
          className={`absolute top-1/2 -translate-y-1/2 font-serif italic text-[24rem] xl:text-[29rem] leading-none text-white/[0.025] select-none pointer-events-none ${
            isLeft ? '-left-10' : '-right-10'
          }`}
        >
          Y
        </div>

        <div className="absolute left-8 top-16 bottom-16 w-px bg-gradient-to-b from-transparent via-[#D9C08A]/15 to-transparent pointer-events-none" />
        <div className="absolute right-8 top-20 bottom-20 w-px bg-gradient-to-b from-transparent via-[#D9C08A]/15 to-transparent pointer-events-none" />

        {/* Top Row */}
        <div className="relative z-20 flex items-center justify-between w-full">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#FDFBF6]/60 hover:text-[#D9C08A] transition-colors group"
          >
            <span className="h-7 w-7 rounded-full border border-[#D9C08A]/35 bg-[#D9C08A]/10 flex items-center justify-center text-[#D9C08A] group-hover:bg-[#D9C08A] group-hover:text-[#1A1715] transition-all">
              <ArrowLeft size={12} />
            </span>
            Retro Poshak
          </Link>

          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#D9C08A]/50" />
            <span className="text-[10px] font-bold tracking-[0.32em] uppercase text-[#D9C08A]">
              {eyebrow}
            </span>
          </div>
        </div>

        {/* Center Zone */}
        <div
          className={`relative z-30 my-auto grid grid-cols-1 xl:grid-cols-[1fr_auto] items-center gap-6 ${
            isLeft ? '' : 'xl:grid-cols-[auto_1fr]'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, x: isLeft ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className={isLeft ? 'text-left' : 'text-right xl:order-2'}
          >
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-white/[0.05] border border-[#D9C08A]/20 backdrop-blur-sm">
              <Sparkles size={11} className="text-[#D9C08A]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#FDFBF6]/75">
                Wear your nostalgia
              </span>
            </div>

            <h2 className="font-serif text-4xl xl:text-5xl text-[#FDFBF6] leading-[1.05] drop-shadow-md">
              {headline}
            </h2>

            <p
              className={`mt-4 text-sm text-[#FDFBF6]/65 font-sans leading-relaxed max-w-[280px] ${
                isLeft ? '' : 'ml-auto'
              }`}
            >
              {sub}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: isLeft ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, rotate: isLeft ? 3 : -3 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
            className="relative w-48 xl:w-56 mx-auto xl:mx-0"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#D9C08A]/85 mix-blend-multiply rotate-1 rounded-sm z-20 shadow-sm" />

            <div className="bg-[#FDFBF6] p-2.5 pb-10 shadow-[0_20px_44px_rgba(0,0,0,0.45)] rounded-sm relative">
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#EBE4D8] relative">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active?.src}
                    src={active?.src}
                    alt={active?.caption || ''}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="h-full w-full object-cover sepia-[0.18] contrast-[1.02]"
                  />
                </AnimatePresence>

                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#1A1715]/65 backdrop-blur-sm text-[#FDFBF6] text-[9px] font-bold uppercase tracking-wider">
                  0{activePhoto + 1} / 0{cards.length}
                </span>
              </div>

              <div className="absolute bottom-1.5 inset-x-0 text-center px-3">
                <span className="font-script text-xl text-[#1A1715]/80 block leading-none">
                  {active?.caption}
                </span>
                <span className="text-[8px] uppercase tracking-[0.16em] text-[#1A1715]/45 block mt-0.5 truncate">
                  {active?.note}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Row */}
        <div className="relative z-20 flex items-end justify-between gap-4 w-full">
          <div className="flex items-center gap-2">
            {cards.map((c, idx) => (
              <button
                key={c.src || idx}
                type="button"
                onMouseEnter={() => setActivePhoto(idx)}
                onClick={() => setActivePhoto(idx)}
                className={`group relative h-9 w-9 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                  activePhoto === idx
                    ? 'border-[#D9C08A] scale-110 shadow-lg'
                    : 'border-white/15 opacity-60 hover:opacity-100 hover:scale-105'
                }`}
                title={c.caption}
              >
                <img src={c.src} alt={c.caption} className="h-full w-full object-cover sepia-[0.2]" />
              </button>
            ))}
            <span className="ml-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FDFBF6]/45 hidden xl:inline">
              Hover memories
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FDFBF6]/45">
            <span className="h-px w-5 bg-[#FDFBF6]/25" />
            <span>{footLabel}</span>
          </div>
        </div>
      </section>

      {/* ═══════════ LIGHT FORM PANEL ═══════════ */}
      <section
        className={`w-full lg:w-[48%] h-[100dvh] flex flex-col relative overflow-hidden bg-[#F4EDE1] ${
          isLeft ? 'order-2' : 'order-1'
        }`}
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#b33a3a]/[0.05] rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#D9C08A]/25 rounded-full blur-[90px] pointer-events-none" />

        <div
          className="absolute inset-0 opacity-[0.16] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #1A1715 0.7px, transparent 0.7px)',
            backgroundSize: '24px 24px',
            maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 78%)',
          }}
        />

        <span
          className={`absolute top-5 font-script italic text-[#1A1715]/[0.06] text-2xl pointer-events-none hidden xl:block ${
            isLeft ? 'right-7' : 'left-7'
          }`}
        >
          yaadon ka safar
        </span>

        {/* Top utility bar */}
        <div className="relative z-20 flex items-center justify-between px-6 pt-4 sm:px-8 lg:px-7 xl:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors"
          >
            <ArrowLeft size={12} /> Back to store
          </Link>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1715]/40">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b33a3a]" />
            Retro Poshak · 2026
          </span>
        </div>

        {/* Centered non-scrolling content area */}
        <div className="relative z-10 flex-1 flex items-center justify-center overflow-y-auto overflow-x-hidden">
          <motion.div
            initial={{ opacity: 0, x: isLeft ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
            className="w-full max-w-[400px] px-6 py-2 sm:px-8 lg:px-6 xl:px-8"
          >
            {/* Mobile brand header using favicon.svg */}
            <Link to="/" className="mb-5 inline-flex items-center gap-2.5 lg:hidden">
              <span className="h-9 w-9 rounded-xl bg-[#1A1715] flex items-center justify-center p-1.5 shadow-sm">
                <img
                  src="/favicon.svg"
                  alt="Retro Poshak"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-script text-3xl text-[#1A1715]">Retro Poshak</span>
            </Link>

            {children}
          </motion.div>
        </div>

        {/* Bottom trust micro-bar */}
        <div className="relative z-20 px-6 pb-3.5 sm:px-8 lg:px-7 xl:px-10 hidden sm:flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1715]/35">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-[#2c7a4a]" /> Secure Auth
          </span>
          <span className="inline-flex items-center gap-1.5">
            Made with <Heart size={11} className="text-[#b33a3a]" /> in India
          </span>
        </div>
      </section>
    </main>
  );
}