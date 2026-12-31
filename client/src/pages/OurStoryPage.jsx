import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const OUR_STORY_HERO_DESKTOP = '/assets/images/our-story-desktop.png';
const OUR_STORY_HERO_MOBILE  = '/assets/images/our-story-mobile.png';

export default function OurStoryPage() {
  return (
    <main className="bg-[#1A1715] min-h-screen font-sans selection:bg-[#b33a3a] selection:text-[#F7F3EC] relative overflow-hidden">
      
      {/* Global Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-[100] opacity-[0.05] mix-blend-overlay" 
           style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper-3.png")' }} />

      {/* ═══════════ MAIN CINEMATIC SECTION ═══════════ */}
      <section className="relative w-full min-h-screen flex items-center justify-center lg:justify-start overflow-hidden py-24 lg:py-20">
        
        {/* FULL BACKGROUND IMAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full z-0"
        >
          {/* Rich multi-layer gradient vignette for depth */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1A1715]/75 via-[#1A1715]/40 to-[#1A1715]/85 z-10 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1715] via-transparent to-[#1A1715]/60 z-10" />
          
          <picture>
            <source media="(max-width: 1023px)" srcSet={OUR_STORY_HERO_MOBILE} />
            <img
              src={OUR_STORY_HERO_DESKTOP}
              alt="Retro Poshak — nostalgia-inspired Indian street memories"
              className="w-full h-full object-cover object-center scale-105"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </motion.div>

        {/* Ambient warm glows & spinning rings */}
        <div className="pointer-events-none absolute top-20 left-10 w-[450px] h-[450px] rounded-full bg-[#C8A97E]/15 blur-3xl z-10" />
        <div className="pointer-events-none absolute bottom-10 right-10 w-[400px] h-[400px] rounded-full bg-[#b33a3a]/15 blur-3xl z-10" />
        <div className="pointer-events-none absolute top-28 right-16 w-44 h-44 rounded-full border border-[#C8A97E]/20 animate-[spin_40s_linear_infinite] z-10 hidden lg:block" />
        <div className="pointer-events-none absolute bottom-28 left-16 w-28 h-28 rounded-full border border-[#C8A97E]/15 z-10 hidden lg:block" />

        {/* FLOATING SCRAPBOOK CARD CONTAINER */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center">
          
          {/* The Paper Card */}
          <motion.div
            initial={{ opacity: 0, rotate: -5, y: 50 }}
            animate={{ opacity: 1, rotate: -2, y: 0 }}
            transition={{ duration: 1, type: "spring", bounce: 0.4 }}
            whileHover={{ rotate: -1, scale: 1.01 }}
            className="relative w-full lg:w-[60%] xl:w-[52%] bg-[#FCFAF5] p-8 sm:p-12 lg:p-16 xl:p-20 shadow-[0_35px_70px_rgba(0,0,0,0.65)]"
            style={{
              backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
              clipPath: 'polygon(0 0, 100% 1%, 98% 100%, 1% 99%)',
            }}
          >
            {/* Inner warm paper edge border */}
            <div className="pointer-events-none absolute inset-3 border border-[#1A1715]/5" />

            {/* Masking Tape - Top Left */}
            <div className="absolute -top-4 -left-6 w-44 h-11 bg-[#C8A97E]/65 backdrop-blur-sm -rotate-12 shadow-md mix-blend-multiply z-30 flex items-center justify-center">
              <div className="w-full h-px bg-white/30" />
            </div>
            
            {/* Masking Tape - Bottom Right */}
            <div className="absolute -bottom-4 -right-6 w-44 h-11 bg-[#E8DCC4]/80 backdrop-blur-sm rotate-12 shadow-md mix-blend-multiply z-30 flex items-center justify-center">
              <div className="w-full h-px bg-white/40" />
            </div>

            {/* Decorative corner fold hint */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-[#1A1715]/10 to-transparent pointer-events-none" />

            <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="relative z-10">
              <motion.span variants={fadeUp} className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.4em] uppercase text-[#b33a3a] block mb-6">
                <span className="h-px w-8 bg-[#b33a3a]/50 inline-block" />
                Our Story
              </motion.span>

              <motion.h1 variants={fadeUp} className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[85px] text-[#1A1715] leading-[0.95] tracking-tighter mb-6">
                More Than<br />Just Tees.
              </motion.h1>

              <motion.div variants={fadeUp} className="mb-10 relative inline-block">
                <p className="font-script text-5xl sm:text-6xl text-[#b33a3a] rotate-[-3deg] drop-shadow-sm">
                  It's a feeling.
                </p>
                {/* Hand-drawn style underline swoosh */}
                <svg className="absolute -bottom-3 left-0 w-full h-3 text-[#b33a3a]/50" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                  <path d="M2 8C50 2 150 2 198 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </motion.div>

              <motion.div variants={fadeUp} className="space-y-6 text-[#1A1715]/80 leading-relaxed text-[15px] sm:text-base font-sans">
                <p className="first-letter:text-7xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#b33a3a] first-letter:italic">
                  Retro Poshak was born from a simple idea: the things we grew up with
                  deserve to be worn, not forgotten. The gully cricket matches, the
                  school-bag swings, the chai tapri addas, the radio songs on Sunday
                  mornings, the kites tangled on rooftops — these are the memories
                  that shaped us.
                </p>
                <p>
                  Every design starts with a memory. We sketch from old photographs,
                  faded posters, street signage and the small, ordinary details of
                  Indian life — then translate them into premium oversized tees you
                  can wear today. No shortcuts, no borrowed ideas; just real nostalgia.
                </p>
                <p className="font-medium text-[#1A1715] italic font-serif text-lg border-l-2 border-[#b33a3a] pl-5 py-1 bg-[#EBE4D8]/40 rounded-r-lg">
                  Retro Poshak is for everyone who carries a piece of that childhood forward — the kids we were and the adults we are now.
                </p>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-12 flex flex-wrap items-center gap-6">
                <Link
                  to="/shop"
                  className="group relative inline-flex items-center justify-center gap-3 bg-[#1A1715] text-[#F7F3EC] px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#b33a3a] transition-all duration-300 group shadow-xl overflow-hidden rounded-full"
                >
                  <span className="relative z-10">Shop the Collection</span>
                  <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1.5 transition-transform" />
                  <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                </Link>
                
                <div className="font-script text-3xl text-[#1A1715]/40 rotate-[-5deg] select-none">
                  Est. 2026
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Floating Cursive Note (Attached to the right side) */}
          <motion.div
            initial={{ opacity: 0, x: 50, rotate: 6 }}
            animate={{ opacity: 1, x: 0, rotate: 3 }}
            transition={{ delay: 0.6, duration: 0.8, type: "spring" }}
            whileHover={{ y: -6, rotate: 1, scale: 1.03 }}
            className="hidden lg:block absolute right-8 xl:right-20 top-1/2 -translate-y-1/2 bg-[#FCFAF5] p-8 shadow-[0_25px_50px_rgba(0,0,0,0.55)] max-w-[260px] border border-[#1A1715]/10 z-30"
            style={{
              backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
              clipPath: 'polygon(1% 0, 99% 2%, 100% 98%, 0 100%)',
            }}
          >
            {/* Pinned washi tape */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-8 bg-[#C8A97E]/65 mix-blend-multiply rotate-[-2deg] shadow-sm" />
            {/* Decorative gold pin */}
            <div className="absolute top-3 right-4 h-3 w-3 rounded-full bg-[#b33a3a]/80 shadow-inner" />
            
            <p className="font-script text-4xl text-[#1A1715] leading-tight text-center">
              Same<br />streets.<br />Different<br />generations.<br />
              <em className="text-[#b33a3a] not-italic mt-2 block text-3xl">Same feelings.</em>
            </p>
          </motion.div>

        </div>
      </section>

      {/* ═══════════ VALUES STRIP ═══════════ */}
      <section
        className="relative py-20 md:py-28 border-t border-[#1A1715]/10 z-20 overflow-hidden"
        style={{
          background:
            'radial-gradient(900px 500px at 50% 0%, rgba(200,169,126,0.18), transparent 65%), ' +
            'linear-gradient(180deg, #EFE5D3 0%, #E5D9C5 100%)',
        }}
      >
        {/* Subtle paper texture + ambient corner glows */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30 mix-blend-multiply"
          style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }}
        />
        <div className="pointer-events-none absolute -top-20 left-1/4 w-[360px] h-[360px] rounded-full bg-[#C8A97E]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/4 w-[320px] h-[320px] rounded-full bg-[#b33a3a]/[0.06] blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-6 divide-x-0 md:divide-x divide-[#1A1715]/10"
          >
            {[
              {
                title: 'Real Stories',
                desc: 'Inspired by everyday Indian life.',
                icon: (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1A1715]/70 group-hover:text-[#b33a3a] transition-colors duration-300">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                    <path d="M8 7h6" />
                    <path d="M8 11h8" />
                  </svg>
                ),
              },
              {
                title: 'Nostalgic Soul',
                desc: 'Rooted in the places, people and moments we love.',
                icon: (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1A1715]/70 group-hover:text-[#b33a3a] transition-colors duration-300">
                    <circle cx="5.5" cy="17.5" r="3.5" />
                    <circle cx="18.5" cy="17.5" r="3.5" />
                    <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
                  </svg>
                ),
              },
              {
                title: 'Timeless Designs',
                desc: 'Made for today. Inspired by yesterday.',
                icon: (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1A1715]/70 group-hover:text-[#b33a3a] transition-colors duration-300">
                    <rect x="2" y="6" width="20" height="12" rx="1" />
                    <circle cx="7" cy="12" r="2" />
                    <circle cx="17" cy="12" r="2" />
                    <path d="M9 12h6" />
                  </svg>
                ),
              },
              {
                title: 'Made for Everyone',
                desc: 'For the kids we were, and the adults we are now.',
                icon: (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1A1715]/70 group-hover:text-[#b33a3a] transition-colors duration-300">
                    <path d="M3 6h18" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                ),
              },
            ].map((v) => (
              <motion.div
                key={v.title}
                variants={fadeUp}
                className="group flex flex-col items-center text-center px-4 md:px-6 cursor-default"
              >
                <motion.div
                  whileHover={{ y: -6, scale: 1.06 }}
                  className="relative h-20 w-20 mb-6 flex items-center justify-center bg-[#F7F3EC] rounded-full shadow-md group-hover:shadow-xl transition-all duration-300 border border-[#1A1715]/5"
                >
                  {/* Inner gold ring */}
                  <div className="absolute inset-1.5 rounded-full border border-[#C8A97E]/30" />
                  <div className="relative z-10">{v.icon}</div>
                </motion.div>
                <h4 className="text-[12px] font-cond font-bold tracking-[0.15em] uppercase text-[#1A1715] mb-3 group-hover:text-[#b33a3a] transition-colors">
                  {v.title}
                </h4>
                <p className="text-[13px] text-[#1A1715]/60 leading-relaxed font-sans max-w-[200px]">
                  {v.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </main>
  );
}