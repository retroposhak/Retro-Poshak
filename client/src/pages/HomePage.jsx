import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';

// ── Animation variants ──────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

// ── Hero Carousel Data ──────────────────────────────────────────
const HERO_SLIDES = [
  {
    id: 1,
    title: 'WOMANIYA HOODIE',
    subtitle: 'For the queens of our childhood streets.',
    videoDesktop: 'assets/images/products/Womaniya Hoodie/Womaniya_Desktop_Black_Hero.mp4',
    videoMobile: 'assets/images/products/Womaniya Hoodie/Womaniya_Mobile_Black_Hero.mp4',
    isVideo: true,
  },
  {
    id: 2,
    title: 'RETRO BEATS HOODIE',
    subtitle: 'The soundtrack of our lives.',
    videoDesktop: 'assets/images/products/Retro Beats Hoodie/RetroBeats_Desktop_OffWhite_Hero.mp4',
    videoMobile: 'assets/images/products/Retro Beats Hoodie/RetroBeats_Mobile_OffWhite_Hero.mp4',
    isVideo: true,
  },
];

// ── Inline aesthetic fallback (instant, zero network dependency) ─
const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
      <defs>
        <radialGradient id="g" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#F5EFE4"/>
          <stop offset="100%" stop-color="#E5D9C5"/>
        </radialGradient>
      </defs>
      <rect width="400" height="600" fill="url(#g)"/>
      <circle cx="200" cy="240" r="70" fill="none" stroke="#C8A97E" stroke-width="1.5" opacity="0.35"/>
      <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
        font-family="Georgia, serif" font-style="italic" font-size="30" fill="#1A1715" opacity="0.4">
        Yaadein
      </text>
      <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle"
        font-family="sans-serif" font-size="11" letter-spacing="3" fill="#1A1715" opacity="0.25">
        RETRO POSHAK
      </text>
    </svg>`
  );

// ── Instant synchronous image URL resolver ──────────────────────
const getImageUrl = (path) => {
  if (!path) return FALLBACK_IMG;
  const str = String(path).trim();
  if (!str) return FALLBACK_IMG;
  if (/^(https?:)?\/\//i.test(str) || str.startsWith('data:')) return str;

  const cleaned = str.replace(/^\/+/, '');
  const encoded = cleaned
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `/${encoded}`;
};

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auto-advance hero carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Fetch products
  useEffect(() => {
    let isMounted = true;

    productService
      .list({ limit: 50 })
      .then((res) => {
        if (isMounted) {
          const sorted = [...res.items].sort((a, b) =>
            String(a.id).localeCompare(String(b.id))
          );
          setProducts(sorted);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load products:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const hoodies = useMemo(
    () => products.filter((p) => p.garmentType === 'Hoodie'),
    [products]
  );
  const tshirts = useMemo(
    () => products.filter((p) => p.garmentType === 'T-Shirt'),
    [products]
  );

  // Tag Us marquee logic
  const marqueeImages = useMemo(() => {
    const base = [];
    products.forEach((product) => {
      if (product.images && product.images.length > 0) {
        base.push(product.images[0]);
        if (product.images.length > 1) base.push(product.images[1]);
      }
    });
    return base.length > 0 ? [...base, ...base, ...base] : [];
  }, [products]);

  return (
    <div
      className="text-[#1A1715] overflow-x-hidden font-sans min-h-screen relative w-full"
      style={{
        background:
          'radial-gradient(1200px 800px at 15% 10%, rgba(200,169,126,0.10), transparent 55%), ' +
          'radial-gradient(1000px 700px at 90% 30%, rgba(179,58,58,0.05), transparent 55%), ' +
          'linear-gradient(180deg, #FBF8F2 0%, #F6EFE4 40%, #F1E7D7 100%)',
      }}
    >
      {/* Global paper grain overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-[100] opacity-[0.05] mix-blend-multiply"
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper-3.png")' }}
      />

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative w-full min-h-[92vh] lg:min-h-[100vh] flex items-center overflow-hidden bg-[#1A1715]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="absolute inset-0 z-0 w-full h-full"
          >
            {HERO_SLIDES[currentSlide].isVideo ? (
              <video
                key={HERO_SLIDES[currentSlide].id}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="w-full h-full object-cover object-[center_20%]"
              >
                <source
                  media="(min-width: 768px)"
                  src={getImageUrl(HERO_SLIDES[currentSlide].videoDesktop)}
                  type="video/mp4"
                />
                <source
                  src={getImageUrl(HERO_SLIDES[currentSlide].videoMobile)}
                  type="video/mp4"
                />
              </video>
            ) : (
              <picture className="w-full h-full">
                <source media="(min-width: 1024px)" srcSet={getImageUrl(HERO_SLIDES[currentSlide].imgDesktop)} />
                <source media="(min-width: 640px)" srcSet={getImageUrl(HERO_SLIDES[currentSlide].imgTablet)} />
                <img
                  src={getImageUrl(HERO_SLIDES[currentSlide].imgMobile || HERO_SLIDES[currentSlide].img)}
                  alt={HERO_SLIDES[currentSlide].title}
                  className="w-full h-full object-cover object-[center_20%]"
                  decoding="sync"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
              </picture>
            )}

            {/* Layered cinematic gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1715] via-[#1A1715]/50 to-transparent lg:bg-gradient-to-r lg:from-[#1A1715] lg:via-[#1A1715]/55 lg:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#b33a3a]/10 via-transparent to-[#C8A97E]/10 mix-blend-overlay" />
            <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
          </motion.div>
        </AnimatePresence>

        {/* Warm ambient glow behind headline */}
        <div className="pointer-events-none absolute top-1/3 left-0 lg:left-1/4 w-[520px] h-[520px] rounded-full bg-[#C8A97E]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-[#b33a3a]/10 blur-3xl" />

        {/* Floating decorative rings */}
        <div className="pointer-events-none absolute top-24 right-10 lg:right-24 w-40 h-40 rounded-full border border-[#C8A97E]/20 animate-[spin_30s_linear_infinite]" />
        <div className="pointer-events-none absolute bottom-24 right-20 lg:right-40 w-24 h-24 rounded-full border border-[#C8A97E]/15" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-32 pb-20 lg:px-8 lg:py-24">
          <div className="max-w-2xl text-center lg:text-left flex flex-col items-center lg:items-start mx-auto lg:mx-0">

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center lg:items-start leading-none drop-shadow-2xl mb-4"
            >
              <span className="font-serif italic text-6xl sm:text-7xl md:text-8xl lg:text-[130px] text-[#F7F3EC] tracking-tight">
                Pehno
              </span>
              <span className="font-script text-7xl sm:text-8xl md:text-9xl lg:text-[150px] text-[#C8A97E] -mt-2 sm:-mt-4 lg:-mt-8 ml-4 sm:ml-12 lg:ml-20 drop-shadow-xl">
                Yaadein
                <span className="text-[#F7F3EC] not-italic font-sans text-5xl lg:text-7xl">.</span>
              </span>
            </motion.h1>

            <div className="min-h-[4rem] lg:min-h-[5rem] mt-4 lg:mt-8 flex justify-center lg:justify-start">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentSlide}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                  className="font-serif italic text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#E8DCC4] drop-shadow-md text-center lg:text-left max-w-xs sm:max-w-sm lg:max-w-lg"
                >
                  "{HERO_SLIDES[currentSlide].subtitle}"
                </motion.p>
              </AnimatePresence>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-10 flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto"
            >
              <Link
                to="/shop"
                className="group relative inline-flex items-center justify-center w-full sm:w-auto gap-3 bg-[#F7F3EC] text-[#1A1715] font-cond tracking-[0.2em] uppercase text-xs px-10 py-4 lg:py-5 rounded-full hover:bg-[#C8A97E] hover:text-white transition duration-500 shadow-2xl overflow-hidden"
              >
                <span className="relative z-10">Shop the Collection</span>
                <ArrowRight
                  size={16}
                  className="relative z-10 group-hover:translate-x-1.5 transition-transform"
                />
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </Link>

              <div className="flex gap-2.5">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1.5 transition-all duration-500 rounded-full ${
                      currentSlide === idx ? 'w-8 lg:w-10 bg-[#C8A97E]' : 'w-2 bg-white/40 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-[#F7F3EC]/50"
        >
          <span className="text-[9px] font-cond tracking-[0.3em] uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-[#F7F3EC]/60 to-transparent" />
        </motion.div>
      </section>

      {/* ═══════════ FEATURES MARQUEE ═══════════ */}
      <div
        className="border-y border-[#1A1715]/10 backdrop-blur-md py-6 relative z-10 overflow-hidden w-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,248,242,0.95) 0%, rgba(241,231,215,0.95) 100%)',
        }}
      >
        <motion.div
          animate={{ x: [0, -1200] }}
          transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
          className="flex whitespace-nowrap gap-24 items-center w-max"
        >
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex gap-24 items-center">
              <FeatureItem icon={<ShirtIcon />} title="Premium Fabric" desc="Designed to last" />
              <FeatureItem icon={<LeafIcon />} title="Skin-Friendly" desc="All-day comfort" />
              <FeatureItem icon={<FitIcon />} title="Relaxed Fit" desc="Modern silhouette" />
              <FeatureItem icon={<PrintIcon />} title="Premium Print" desc="Long Lasting" />
              <FeatureItem icon={<TruckIcon />} title="Free Shipping" desc="On orders above ₹1499" />
              <FeatureItem icon={<WalletIcon />} title="COD Available" desc="Across India" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* ═══════════ THE FIRST CHAPTER ═══════════ */}
      <section
        className="relative z-10 w-full py-24 overflow-hidden"
        style={{
          background:
            'radial-gradient(900px 600px at 85% 10%, rgba(200,169,126,0.12), transparent 55%), ' +
            'radial-gradient(700px 500px at 10% 90%, rgba(179,58,58,0.06), transparent 60%), ' +
            'linear-gradient(180deg, #F6EFE4 0%, #F1E7D7 100%)',
        }}
      >
        <div className="pointer-events-none absolute top-0 right-0 w-[420px] h-[420px] rounded-full bg-[#C8A97E]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-[360px] h-[360px] rounded-full bg-[#b33a3a]/[0.07] blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-20 relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-8 border-b border-[#1A1715]/10 pb-6"
            >
              <div>
                <span className="text-[11px] font-cond font-bold tracking-[0.3em] uppercase text-[#b33a3a]">
                  The First Chapter
                </span>
                <h2 className="font-serif text-5xl md:text-6xl text-[#1A1715] mt-3 leading-[1.05]">
                  Four stories.{' '}
                  <span className="italic text-[#b33a3a]/80">Countless memories.</span>
                </h2>
              </div>
              <div className="flex flex-col items-start md:items-end gap-4">
                <Link
                  to="/shop"
                  className="text-[11px] font-cond tracking-[0.2em] uppercase border-b border-[#1A1715] pb-1 hover:text-[#C8A97E] hover:border-[#C8A97E] transition group flex items-center gap-2 mt-2"
                >
                  View All
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>

            <div className="space-y-20">
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[3/4] bg-[#E4D8C5] mb-4 rounded-2xl" />
                      <div className="h-4 bg-[#E4D8C5] w-2/3 mb-2 rounded" />
                      <div className="h-3 bg-[#E4D8C5] w-1/3 rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {hoodies.length > 0 && (
                    <EditSection
                      title="The Winter Edit"
                      subtitle="Layers that carry the chill and the chai."
                      index="01"
                    >
                      {hoodies.map((product, index) => (
                        <ProductMockCard
                          key={product.id}
                          variants={fadeUp}
                          product={product}
                          isPriority={index < 4}
                        />
                      ))}
                    </EditSection>
                  )}

                  {tshirts.length > 0 && (
                    <EditSection
                      title="The Everyday Edit"
                      subtitle="Oversized tees for gali cricket afternoons."
                      index="02"
                    >
                      {tshirts.map((product, index) => (
                        <ProductMockCard
                          key={product.id}
                          variants={fadeUp}
                          product={product}
                          isPriority={index < 4}
                        />
                      ))}
                    </EditSection>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ REVIEWS ═══════════ */}
      <section
        className="py-28 relative z-10 overflow-hidden w-full border-t border-[#1A1715]/5"
        style={{
          background:
            'radial-gradient(1000px 700px at 50% 0%, rgba(200,169,126,0.14), transparent 60%), ' +
            'linear-gradient(180deg, #EFE5D3 0%, #E9DDC8 100%)',
        }}
      >
        <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full border border-[#1A1715]/5" />
        <div className="pointer-events-none absolute top-0 left-0 w-[380px] h-[380px] rounded-full bg-[#C8A97E]/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-[#b33a3a]/[0.06] blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col justify-center"
            >
              <span className="text-[11px] font-cond tracking-[0.3em] uppercase text-[#b33a3a] block mb-3">
                Loved by the Poshak Community
              </span>
              <div className="flex items-baseline gap-3 mt-2">
                <div className="flex text-[#C8A97E] text-xl">★★★★★</div>
                <span className="font-serif text-6xl text-[#1A1715]">
                  4.8<span className="text-4xl text-[#1A1715]/40">/5</span>
                </span>
              </div>
              <p className="font-serif italic text-base text-[#1A1715]/60 mt-5 border-l-2 border-[#b33a3a]/40 pl-4">
                from 500+ happy customers
              </p>
            </motion.div>

            {[
              {
                quote: 'Premium quality and the print is just amazing. Feels like a piece of my childhood.',
                name: 'Aman S.',
              },
              {
                quote: 'Perfect oversized fit and super comfortable. The design brings so many memories back.',
                name: 'Neha K.',
              },
              {
                quote: 'Great fabric and print quality. Finally a brand that gets nostalgia right!',
                name: 'Rohit M.',
              },
            ].map((review, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                whileHover={{ y: -6 }}
                className="relative bg-white p-8 shadow-xl border border-[#1A1715]/5 mt-6 lg:mt-0 transition-shadow hover:shadow-2xl"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-8 bg-[#EBE4D8]/90 backdrop-blur-sm shadow-sm rotate-1 mix-blend-multiply" />
                <div className="flex text-[#C8A97E] text-sm mb-4 gap-0.5">
                  {[...Array(5)].map((_, s) => (
                    <Star key={s} size={13} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <span className="absolute top-6 right-6 text-5xl font-serif text-[#1A1715]/10 leading-none">"</span>
                <p className="font-serif italic text-[#1A1715]/80 mb-8 leading-relaxed text-base">
                  {review.quote}
                </p>
                <div className="flex items-center gap-3 border-t border-[#1A1715]/10 pt-5">
                  <div className="h-10 w-10 rounded-full bg-[#EBE4D8] border border-[#1A1715]/10 flex items-center justify-center text-sm font-bold text-[#1A1715]/60">
                    {review.name.charAt(0)}
                  </div>
                  <p className="text-xs font-cond uppercase tracking-widest text-[#1A1715]/70">— {review.name}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Auto-scrolling community carousel */}
          <div className="mt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6 border-b border-[#1A1715]/10 pb-6"
            >
              <div>
                <span className="text-[11px] font-cond tracking-[0.3em] uppercase text-[#b33a3a] block mb-3">
                  Worn by the Poshak Community
                </span>
                <p className="font-serif text-3xl text-[#1A1715]">
                  Tag us{' '}
                  <strong className="font-sans not-italic font-semibold text-xl">@retro_poshak</strong>
                </p>
              </div>
            </motion.div>

            <div className="relative w-full overflow-hidden py-10">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#EFE5D3] to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#E9DDC8] to-transparent z-10" />

              {marqueeImages.length === 0 ? (
                <p className="text-center text-sm text-[#1A1715]/40 italic py-10">
                  Community photos coming soon.
                </p>
              ) : (
                <motion.div
                  className="flex gap-6 w-max"
                  animate={{ x: ['0%', '-33.33%'] }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 40 }}
                >
                  {marqueeImages.map((img, i) => (
                    <div
                      key={i}
                      className="relative w-56 md:w-64 shrink-0 bg-white p-4 pb-10 shadow-lg cursor-pointer hover:shadow-2xl transition-all duration-300 group hover:-rotate-1"
                    >
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#E8DCC4]/90 backdrop-blur-sm mix-blend-multiply rotate-2 z-10 shadow-sm" />
                      <div className="aspect-square overflow-hidden bg-[#EBE4D8] flex items-center justify-center p-2">
                        <img
                          src={getImageUrl(img)}
                          alt="Community"
                          className="w-full h-full object-contain transition duration-700 group-hover:scale-105"
                          loading="eager"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                      </div>
                      <p className="absolute bottom-4 left-0 w-full text-center font-script text-2xl text-[#1A1715]/60">
                        yaadein
                      </p>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Edit Section Wrapper ────────────────────────────────────────
function EditSection({ title, subtitle, index, children }) {
  return (
    <div>
      <div className="flex items-end gap-4 mb-8">
        <span className="font-serif italic text-3xl md:text-4xl text-[#1A1715]/15 leading-none select-none">
          {index}
        </span>
        <div className="flex-1">
          <h3 className="font-serif text-2xl md:text-3xl text-[#1A1715] leading-tight">{title}</h3>
          <p className="text-sm text-[#1A1715]/50 mt-1 font-serif italic">{subtitle}</p>
        </div>
        <div className="h-px flex-1 bg-gradient-to-r from-[#1A1715]/10 to-transparent mb-3" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">{children}</div>
    </div>
  );
}

// ── Feature Item ────────────────────────────────────────────────
function FeatureItem({ icon, title, desc }) {
  return (
    <div className="flex items-center gap-4 mx-4">
      <div className="text-[#C8A97E]">{icon}</div>
      <div>
        <p className="text-xs font-cond uppercase tracking-[0.15em] font-bold text-[#1A1715]">{title}</p>
        <p className="text-[11px] text-[#1A1715]/60 font-light mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

// ── Product Card ────────────────────────────────────────────────
function ProductMockCard({ variants, product, isPriority = false }) {
  const [hovered, setHovered] = useState(false);
  const { add } = useCart();
  const { isWishlisted, toggle } = useWishlist();

  const wishlisted = isWishlisted(product.id);

  // ⚡ Memoize the resolved URLs per product — avoids React re-runs
  // re-issuing network requests on every parent re-render.
  const primaryImg = useMemo(
    () => getImageUrl(product.images?.[0] || product.heroImage),
    [product.images, product.heroImage]
  );
  const hoverImg = useMemo(
    () => (product.images?.[1] ? getImageUrl(product.images[1]) : primaryImg),
    [product.images, primaryImg]
  );

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
    toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await add({
        product,
        size: 'M',
        colour: product.colors?.[0] || 'Beige',
        quantity: 1,
      });
      toast.success('Added to bag');
    } catch (err) {
      toast.error('Could not add to bag');
    }
  };

  return (
    <motion.div variants={variants}>
      <Link
        to={`/shop/${product.slug}`}
        className="group block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative aspect-[3/4] bg-gradient-to-br from-[#F5EFE4] to-[#E5D9C5] overflow-hidden mb-5 shadow-sm rounded-2xl p-4 sm:p-6 transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
          {/* soft inner glow on hover */}
          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_30%,rgba(200,169,126,0.18),transparent_65%)]" />

          <motion.img
            animate={{ scale: hovered ? 1.06 : 1, rotate: hovered ? -1 : 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            src={hovered ? hoverImg : primaryImg}
            alt={product.name}
            className="w-full h-full object-contain drop-shadow-xl relative z-[1]"
            // ⚡ The key fix: only the first 4 cards load eagerly.
            // Everything else loads lazily so mobile browsers aren't
            // choked by 13 concurrent high-priority image requests.
            loading={isPriority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={isPriority ? 'high' : 'low'}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMG;
            }}
          />

          {/* Quick view pill on hover */}
          <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur text-[9px] font-bold uppercase tracking-widest text-[#1A1715] shadow-md">
              Quick view
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleWishlist}
            className="absolute top-4 right-4 h-9 w-9 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white text-[#1A1715] transition z-10 shadow-md"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart
              size={16}
              fill={wishlisted ? '#b33a3a' : 'none'}
              stroke={wishlisted ? '#b33a3a' : 'currentColor'}
            />
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            onClick={handleAddToCart}
            className="absolute bottom-4 right-4 h-9 w-9 bg-[#1A1715]/90 backdrop-blur-md rounded-full flex items-center justify-center text-[#F7F3EC] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400 hover:bg-[#b33a3a] z-10 shadow-md"
            aria-label="Add to bag"
          >
            <ShoppingBag size={16} />
          </motion.button>
        </div>

        <h3 className="font-serif text-xl text-[#1A1715] group-hover:text-[#b33a3a] transition-colors">
          {product.name}
        </h3>
        <p className="text-xs text-[#1A1715]/60 mt-1.5 line-clamp-1">{product.subtitle}</p>
        <div className="flex justify-between items-center mt-4">
          <span className="text-sm font-medium tracking-wide">
            ₹{product.price?.toLocaleString('en-IN')}
          </span>
          <div className="flex gap-2">
            {product.colors?.slice(0, 3).map((color, idx) => (
              <span
                key={idx}
                className="h-3.5 w-3.5 rounded-full border border-[#1A1715]/20 shadow-sm"
                style={{ backgroundColor: product.colorHex?.[color] || '#ccc' }}
              />
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ── Custom SVGs ─────────────────────────────────────────────────
const ShirtIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
  </svg>
);
const LeafIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
);
const FitIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18" />
    <path d="M15 3v18" />
  </svg>
);
const PrintIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
);
const TruckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
    <path d="M15 18H9" />
    <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
    <circle cx="17" cy="18" r="2" />
    <circle cx="7" cy="18" r="2" />
  </svg>
);
const WalletIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);