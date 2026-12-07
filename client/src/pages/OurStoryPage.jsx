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
    <main className="bg-[#1A1715] min-h-screen font-sans selection:bg-[#b33a3a] selection:text-[#F7F3EC]">
      
      {/* Global Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-[100] opacity-[0.04] mix-blend-overlay" 
           style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper-3.png")' }} />

      {/* ═══════════ MAIN CINEMATIC SECTION ═══════════ */}
      <section className="relative w-full min-h-screen flex items-center justify-center lg:justify-start overflow-hidden py-20">
        
        {/* FULL BACKGROUND IMAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full z-0"
        >
          {/* Deepened overlay to make the paper card pop */}
          <div className="absolute inset-0 bg-[#1A1715]/50 z-10 mix-blend-multiply" />
          
          <picture>
            <source media="(max-width: 1023px)" srcSet={OUR_STORY_HERO_MOBILE} />
            <img
              src={OUR_STORY_HERO_DESKTOP}
              alt="Retro Poshak — nostalgia-inspired Indian street memories"
              className="w-full h-full object-cover object-center"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </motion.div>

        {/* FLOATING SCRAPBOOK CARD CONTAINER */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center">
          
          {/* The Paper Card */}
          <motion.div
            initial={{ opacity: 0, rotate: -5, y: 50 }}
            animate={{ opacity: 1, rotate: -2, y: 0 }}
            transition={{ duration: 1, type: "spring", bounce: 0.4 }}
            className="relative w-full lg:w-[60%] xl:w-[50%] bg-[#FCFAF5] p-8 sm:p-12 lg:p-16 xl:p-20 shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
            style={{
              backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
              clipPath: 'polygon(0 0, 100% 1%, 98% 100%, 1% 99%)', // Slight irregular cut
            }}
          >
            {/* Masking Tape - Top Left */}
            <div className="absolute -top-4 -left-6 w-40 h-10 bg-[#C8A97E]/60 backdrop-blur-sm -rotate-12 shadow-md mix-blend-multiply z-30" />
            
            {/* Masking Tape - Bottom Right */}
            <div className="absolute -bottom-4 -right-6 w-40 h-10 bg-[#E8DCC4]/80 backdrop-blur-sm rotate-12 shadow-md mix-blend-multiply z-30" />

            <motion.div initial="hidden" animate="visible" variants={staggerContainer}>
              <motion.span variants={fadeUp} className="text-[11px] font-bold tracking-[0.4em] uppercase text-[#b33a3a] block mb-6">
                Our Story
              </motion.span>

              <motion.h1 variants={fadeUp} className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[85px] text-[#1A1715] leading-[0.95] tracking-tighter mb-6">
                More Than<br />Just Tees.
              </motion.h1>

              <motion.div variants={fadeUp} className="mb-10">
                <p className="font-script text-5xl sm:text-6xl text-[#b33a3a] rotate-[-3deg] drop-shadow-sm">
                  It's a feeling.
                </p>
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
                <p className="font-medium text-[#1A1715] italic font-serif text-lg border-l-2 border-[#b33a3a] pl-5 py-1">
                  Retro Poshak is for everyone who carries a piece of that childhood forward — the kids we were and the adults we are now.
                </p>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-12 flex items-center gap-6">
                <Link to="/shop" className="inline-flex items-center justify-center gap-3 bg-[#1A1715] text-[#F7F3EC] px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#b33a3a] transition-all duration-300 group shadow-xl">
                  Shop the Collection
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
                </Link>
                
                <div className="font-script text-3xl text-[#1A1715]/40 rotate-[-5deg]">
                  Est. 2026
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Floating Cursive Note (Attached to the right side) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="hidden lg:block absolute right-8 xl:right-24 top-1/2 -translate-y-1/2 bg-[#FCFAF5] p-8 shadow-2xl max-w-[260px] border border-[#1A1715]/10 rotate-3 z-30"
            style={{
              backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
            }}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-[#C8A97E]/60 mix-blend-multiply rotate-[-2deg] shadow-sm" />
            <p className="font-script text-4xl text-[#1A1715] leading-tight text-center">
              Same<br />streets.<br />Different<br />generations.<br />
              <em className="text-[#b33a3a] not-italic mt-2 block text-3xl">Same feelings.</em>
            </p>
          </motion.div>

        </div>
      </section>

      {/* ═══════════ VALUES STRIP ═══════════ */}
      <section className="relative bg-[#EBE4D8] py-20 md:py-28 border-t border-[#1A1715]/10 z-20">
        <div
          className="absolute inset-0 pointer-events-none opacity-30 mix-blend-multiply"
          style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }}
        />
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
                  whileHover={{ y: -5, scale: 1.05 }}
                  className="h-20 w-20 mb-6 flex items-center justify-center bg-[#F7F3EC] rounded-full shadow-sm group-hover:shadow-lg transition-all duration-300 border border-[#1A1715]/5"
                >
                  {v.icon}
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