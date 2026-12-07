import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { policyService } from '../services/policyService';

export default function PolicyPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    policyService.get(slug).then(setPage).catch(() => setPage(null));
  }, [slug]);

  if (!page) {
    return (
      <main className="bg-[#F7F3EC] min-h-screen pt-32 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#b33a3a]"></div>
      </main>
    );
  }

  // Extract headings for sticky sidebar
  const headings = page.sections?.map(s => s.heading) || [];
  if (page.faqs?.length > 0) headings.push("Frequently Asked Questions");
  if (page.sizeTable?.headers?.length > 0) headings.push("Size Chart");

  return (
    <main className="bg-[#F7F3EC] min-h-screen py-16 relative overflow-hidden">
      
      {/* Subtle Background Texture */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply" 
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }} 
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to="/" className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors mb-12 group">
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
        </Link>

        {/* Header */}
        <div className="text-center mb-20 relative">
          <motion.span 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-bold tracking-[0.4em] uppercase text-[#b33a3a] block mb-6"
          >
            {page.eyebrow}
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="font-serif text-5xl sm:text-6xl md:text-7xl text-[#1A1715] leading-[1.1] tracking-tight"
          >
            {page.title}
          </motion.h1>
          {page.subtitle && (
            <motion.p 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className="mt-6 text-base md:text-lg text-[#1A1715]/60 font-sans max-w-2xl mx-auto leading-relaxed"
            >
              {page.subtitle}
            </motion.p>
          )}
          {page.updatedAtLabel && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="mt-8 inline-block border border-[#1A1715]/10 px-4 py-1.5 rounded-full"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1A1715]/40">
                {page.updatedAtLabel}
              </p>
            </motion.div>
          )}
        </div>

        <div className="grid gap-16 lg:grid-cols-[280px_1fr] items-start">
          
          {/* Sticky Sidebar Navigation */}
          <aside className="hidden lg:block sticky top-32">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1A1715]/40 mb-6 flex items-center gap-2">
              <span className="h-px w-4 bg-[#1A1715]/20" /> On this page
            </h3>
            <ul className="space-y-1 border-l-2 border-[#1A1715]/10">
              {headings.map((h, i) => (
                <li key={i}>
                  <a 
                    href={`#section-${i}`}
                    className="block pl-5 py-2 text-sm font-sans text-[#1A1715]/60 hover:text-[#b33a3a] hover:font-medium transition-all -ml-[2px] border-l-2 border-transparent hover:border-[#b33a3a]"
                  >
                    {h}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          {/* Main Content Area */}
          <div className="space-y-10">
            
            {/* Sections */}
            {page.sections?.map((s, i) => (
              <motion.div 
                key={i} 
                id={`section-${i}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-8 sm:p-12 shadow-[0_10px_40px_rgba(0,0,0,0.03)]"
              >
                <h2 className="font-serif text-3xl text-[#1A1715] mb-6 flex items-start gap-4">
                  <span className="text-[#b33a3a]/30 font-display text-2xl mt-1">0{i + 1}.</span>
                  {s.heading}
                </h2>
                
                {s.body && (
                  <p className="text-[15px] sm:text-base text-[#1A1715]/70 leading-[1.8] font-sans mb-6">
                    {s.body}
                  </p>
                )}
                
                {s.bullets?.length > 0 && (
                  <ul className="space-y-4 mt-6">
                    {s.bullets.map((b, j) => (
                      <li key={j} className="flex items-start gap-4 text-[15px] sm:text-base text-[#1A1715]/70 font-sans leading-relaxed">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#b33a3a]/60 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                
                {s.note && (
                  <div className="mt-8 relative overflow-hidden bg-[#EBE4D8]/60 border border-[#C8A97E]/20 rounded-2xl p-6">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#C8A97E]" />
                    <p className="text-sm text-[#1A1715]/80 font-sans italic">
                      <strong className="text-[#1A1715] not-italic">Note:</strong> {s.note}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}

            {/* FAQs */}
            {page.faqs?.length > 0 && (
              <motion.div 
                id={`section-${page.sections?.length || 0}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-4 sm:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.03)]"
              >
                <h2 className="font-serif text-3xl text-[#1A1715] mb-8 px-4 sm:px-6 pt-4">Frequently Asked Questions</h2>
                <div className="divide-y divide-[#1A1715]/10">
                  {page.faqs.map((f, i) => (
                    <div key={i} className="px-4 sm:px-6">
                      <button
                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="flex w-full items-center justify-between py-6 text-left group gap-4"
                      >
                        <span className="font-serif text-xl text-[#1A1715] group-hover:text-[#b33a3a] transition-colors leading-snug">
                          {f.question}
                        </span>
                        <div className={`h-8 w-8 rounded-full border border-[#1A1715]/10 flex items-center justify-center shrink-0 transition-all duration-300 ${openFaq === i ? 'bg-[#1A1715] text-[#F7F3EC] border-[#1A1715]' : 'text-[#1A1715]/40 group-hover:border-[#1A1715]/30'}`}>
                          <ChevronDown 
                            size={16} 
                            className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} 
                          />
                        </div>
                      </button>
                      <AnimatePresence>
                        {openFaq === i && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <p className="pb-8 text-[15px] sm:text-base text-[#1A1715]/70 leading-[1.8] font-sans pr-12">
                              {f.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Size guide table */}
            {page.sizeTable?.headers?.length > 0 && (
              <motion.div 
                id={`section-${(page.sections?.length || 0) + (page.faqs?.length > 0 ? 1 : 0)}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-8 sm:p-12 shadow-[0_10px_40px_rgba(0,0,0,0.03)] overflow-hidden"
              >
                <h2 className="font-serif text-3xl text-[#1A1715] mb-8">Size Chart</h2>
                <div className="overflow-x-auto rounded-2xl border border-[#1A1715]/10 bg-[#F7F3EC]/50">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EBE4D8]/50">
                      <tr>
                        {page.sizeTable.headers.map((h, i) => (
                          <th key={i} className="py-5 px-6 font-bold uppercase tracking-[0.15em] text-[11px] text-[#1A1715]/60 border-b border-[#1A1715]/10">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {page.sizeTable.rows.map((row, i) => (
                        <tr key={i} className="border-b border-[#1A1715]/5 last:border-0 hover:bg-white transition-colors">
                          {row.map((cell, j) => (
                            <td key={j} className={`py-5 px-6 font-sans ${j === 0 ? 'font-serif font-bold text-lg text-[#1A1715]' : 'text-[#1A1715]/70 font-medium'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}