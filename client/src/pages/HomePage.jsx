import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

// Hero Carousel Data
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
  }
];

// Utility to safely format paths
const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return path.replace(/ /g, '%20');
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

  // ✅ Simplified Fetch logic using the productService cache
  useEffect(() => {
    let isMounted = true;

    productService.list({ limit: 50 }) 
      .then((res) => {
        if (isMounted) {
          const sorted = res.items.sort((a, b) => a.id.localeCompare(b.id));
          setProducts(sorted);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load products:', err);
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  // 1. Filter strictly by garmentType
  const hoodies = products.filter(p => p.garmentType === 'Hoodie');
  const tshirts = products.filter(p => p.garmentType === 'T-Shirt');

  // 2. Tag Us Logic
  const marqueeBaseImages = [];
  products.forEach(product => {
    if (product.images && product.images.length > 0) {
      marqueeBaseImages.push(product.images[0]);
      if (product.images.length > 1) {
        marqueeBaseImages.push(product.images[1]);
      }
    }
  });

  // 3. Repeat exactly 3 times for a seamless infinite scroll loop
  const marqueeImages = marqueeBaseImages.length > 0 
    ? [...marqueeBaseImages, ...marqueeBaseImages, ...marqueeBaseImages] 
    : [];

  return (
    <div 
      className="text-[#1A1715] overflow-x-hidden font-sans min-h-screen relative bg-[#F7F3EC] w-full"
      style={{
        backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
      }}
    >
      {/* Subtle Global Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-[100] opacity-[0.04] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper-3.png")' }} />

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative w-full min-h-[90vh] lg:min-h-[100vh] flex items-center overflow-hidden bg-[#1A1715]">
        
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="absolute inset-0 z-0 w-full h-full"
          >
            {HERO_SLIDES[currentSlide].isVideo ? (
              <video 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover object-[center_20%]"
                poster={HERO_SLIDES[currentSlide].img || ''}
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
                />
              </picture>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1715] via-[#1A1715]/40 to-transparent lg:bg-gradient-to-r lg:from-[#1A1715] lg:via-[#1A1715]/60 lg:to-transparent" />
            <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
          </motion.div>
        </AnimatePresence>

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
                Yaadein<span className="text-[#F7F3EC] not-italic font-sans text-5xl lg:text-7xl">.</span>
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
              className="mt-8 flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto"
            >
              <Link 
                to="/shop" 
                className="inline-flex items-center justify-center w-full sm:w-auto gap-3 bg-[#F7F3EC] text-[#1A1715] font-cond tracking-[0.2em] uppercase text-xs px-10 py-4 lg:py-5 rounded-full hover:scale-[1.02] hover:bg-[#C8A97E] hover:text-white transition duration-500 group shadow-2xl"
              >
                Shop the Collection 
                <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
              </Link>
              
              <div className="flex gap-2.5">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-1.5 transition-all duration-500 rounded-full ${
                      currentSlide === idx ? 'w-8 lg:w-10 bg-[#C8A97E]' : 'w-2 bg-white/40 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURES MARQUEE ═══════════ */}
      <div className="border-y border-[#1A1715]/10 bg-[#F7F3EC]/90 backdrop-blur-md py-6 relative z-10 overflow-hidden w-full">
        <motion.div 
          animate={{ x: [0, -1200] }}
          transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10 w-full space-y-20">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeUp} className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8 border-b border-[#1A1715]/10 pb-6">
            <div>
              <span className="text-[11px] font-cond font-bold tracking-[0.3em] uppercase text-red">The First Chapter</span>
              <h2 className="font-serif text-5xl md:text-6xl text-[#1A1715] mt-3">Four stories. Countless memories.</h2>
            </div>
            <div className="flex flex-col items-start md:items-end gap-4">
              <Link to="/shop" className="text-[11px] font-cond tracking-[0.2em] uppercase border-b border-[#1A1715] pb-1 hover:text-[#C8A97E] hover:border-[#C8A97E] transition group flex items-center gap-2 mt-2">
                View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.div>

          <div className="space-y-16">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
                {[1,2,3,4].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] bg-[#EBE4D8] mb-4 rounded-xl"></div>
                    <div className="h-4 bg-[#EBE4D8] w-2/3 mb-2"></div>
                    <div className="h-3 bg-[#EBE4D8] w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* The Winter Edit (Hoodies) */}
                {hoodies.length > 0 && (
                  <div>
                    <div className="flex items-center gap-4 mb-6">
                      <h3 className="font-serif text-2xl text-[#1A1715]">The Winter Edit</h3>
                      <div className="h-px flex-1 bg-[#1A1715]/10" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
                      {hoodies.map((product, index) => (
                        <ProductMockCard key={product.id} variants={fadeUp} product={product} isPriority={index < 4} />
                      ))}
                    </div>
                  </div>
                )}

                {/* The Everyday Edit (T-Shirts) */}
                {tshirts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-4 mb-6">
                      <h3 className="font-serif text-2xl text-[#1A1715]">The Everyday Edit</h3>
                      <div className="h-px flex-1 bg-[#1A1715]/10" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
                      {tshirts.map((product, index) => (
                        <ProductMockCard key={product.id} variants={fadeUp} product={product} isPriority={index < 4} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* ═══════════ REVIEWS ═══════════ */}
      <section className="bg-[#F7F3EC] py-28 relative z-10 overflow-hidden w-full border-t border-[#1A1715]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col justify-center"
            >
              <span className="text-[11px] font-cond tracking-[0.3em] uppercase text-red block mb-3">Loved by the Poshak Community</span>
              <div className="flex items-baseline gap-3 mt-2">
                <div className="flex text-[#C8A97E] text-xl">★★★★★</div>
                <span className="font-serif text-6xl text-[#1A1715]">4.8<span className="text-4xl text-[#1A1715]/40">/5</span></span>
              </div>
              <p className="font-serif italic text-base text-[#1A1715]/60 mt-5 border-l-2 border-red/40 pl-4">
                from 500+ happy customers
              </p>
            </motion.div>
            
            {[
              { quote: "Premium quality and the print is just amazing. Feels like a piece of my childhood.", name: "Aman S." },
              { quote: "Perfect oversized fit and super comfortable. The design brings so many memories back.", name: "Neha K." },
              { quote: "Great fabric and print quality. Finally a brand that gets nostalgia right!", name: "Rohit M." }
            ].map((review, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="relative bg-[#FCFAF5] p-8 shadow-xl border border-[#1A1715]/5 mt-6 lg:mt-0"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-8 bg-[#EBE4D8]/90 backdrop-blur-sm shadow-sm rotate-1 mix-blend-multiply" />
                <div className="text-[#C8A97E] text-sm mb-4">★★★★★</div>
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

          {/* ═══════════ AUTO-SCROLLING COMMUNITY CAROUSEL ═══════════ */}
          <div className="mt-32">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6 border-b border-[#1A1715]/10 pb-6"
            >
              <div>
                <span className="text-[11px] font-cond tracking-[0.3em] uppercase text-red block mb-3">Worn by the Poshak Community</span>
                <p className="font-serif text-3xl text-[#1A1715]">
                  Tag us <strong className="font-sans not-italic font-semibold text-xl">@retro_poshak</strong>
                </p>
              </div>
            </motion.div>

            <div className="relative w-full overflow-hidden py-10">
              <motion.div 
                className="flex gap-6 w-max"
                animate={{ x: ["0%", "-33.33%"] }}
                transition={{ repeat: Infinity, ease: "linear", duration: 40 }}
              >
                {marqueeImages.map((img, i) => (
                  <div 
                    key={i}
                    className="relative w-56 md:w-64 shrink-0 bg-white p-4 pb-10 shadow-lg cursor-pointer hover:shadow-2xl transition-all duration-300 group"
                  >
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#E8DCC4]/90 backdrop-blur-sm mix-blend-multiply rotate-2 z-10 shadow-sm" />
                    <div className="aspect-square overflow-hidden bg-[#EBE4D8] flex items-center justify-center p-2">
                      <img 
                        src={getImageUrl(img)} 
                        alt="Community" 
                        className="w-full h-full object-contain transition duration-700 group-hover:scale-105" 
                        loading="lazy"
                        onError={(e) => { e.target.src = 'https://placehold.co/400x400/EBE4D8/1A1715?text=Yaadein'; }}
                      />
                    </div>
                    <p className="absolute bottom-4 left-0 w-full text-center font-script text-2xl text-[#1A1715]/60">yaadein</p>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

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

function ProductMockCard({ variants, product, isPriority = false }) {
  const [hovered, setHovered] = useState(false);
  const { add } = useCart();
  const { isWishlisted, toggle } = useWishlist();

  const wishlisted = isWishlisted(product.id);

  const handleWishlist = (e) => {
    e.preventDefault();
    toggle(product.id);
    toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    try {
      await add({ 
        product, 
        size: 'M', 
        colour: product.colors?.[0] || 'Beige', 
        quantity: 1 
      });
      toast.success('Added to bag');
    } catch (err) {
      toast.error('Could not add to bag');
    }
  };

  const primaryImg = getImageUrl(product.images?.[0] || product.heroImage);
  const hoverImg = getImageUrl(product.images?.[1] || primaryImg);

  return (
    <motion.div variants={variants}>
      <Link to={`/shop/${product.slug}`} className="group block" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        
        <div className="relative aspect-[3/4] bg-[#EBE4D8] overflow-hidden mb-5 shadow-sm rounded-xl p-4 sm:p-6 transition-all duration-500 group-hover:bg-[#E5D9C5]">
          <motion.img 
            animate={{ scale: hovered ? 1.05 : 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            src={hovered ? hoverImg : primaryImg} 
            alt={product.name} 
            className="w-full h-full object-contain drop-shadow-xl" 
            loading={isPriority ? 'eager' : 'lazy'}
            fetchPriority={isPriority ? 'high' : 'auto'}
            onError={(e) => { e.target.src = 'https://placehold.co/400x600/EBE4D8/1A1715?text=Image'; }}
          />
          
          <motion.button 
            whileTap={{ scale: 0.8 }}
            onClick={handleWishlist}
            className="absolute top-4 right-4 h-9 w-9 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white text-[#1A1715] transition z-10 shadow-md"
          >
            <Heart size={16} fill={wishlisted ? '#b33a3a' : 'none'} stroke={wishlisted ? '#b33a3a' : 'currentColor'} />
          </motion.button>

          <motion.button 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            onClick={handleAddToCart}
            className="absolute bottom-4 right-4 h-9 w-9 bg-[#1A1715]/90 backdrop-blur-md rounded-full flex items-center justify-center text-[#F7F3EC] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400 hover:bg-[#1A1715] z-10 shadow-md"
          >
            <ShoppingBag size={16} />
          </motion.button>
        </div>
        
        <h3 className="font-serif text-xl text-[#1A1715] group-hover:text-red transition-colors">{product.name}</h3>
        <p className="text-xs text-[#1A1715]/60 mt-1.5 line-clamp-1">{product.subtitle}</p>
        <div className="flex justify-between items-center mt-4">
          <span className="text-sm font-medium tracking-wide">₹{product.price?.toLocaleString('en-IN')}</span>
          <div className="flex gap-2">
            {product.colors?.slice(0, 3).map((color, idx) => (
              <span key={idx} className="h-3.5 w-3.5 rounded-full border border-[#1A1715]/20 shadow-sm" style={{ backgroundColor: product.colorHex?.[color] || '#ccc' }}></span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ── Custom SVGs ──
const ShirtIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>;
const LeafIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>;
const FitIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>;
const PrintIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>;
const TruckIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>;
const WalletIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>;