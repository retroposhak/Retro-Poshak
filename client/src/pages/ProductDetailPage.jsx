import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Heart, Star, ShoppingBag, Minus, Plus,
  ShieldCheck, RefreshCw, Truck, Bell, Zap, Check, Sparkles
} from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/products/ProductCard';
import ProductGallery from '../components/products/ProductGallery';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { reviewService } from '../services/reviewService';
import { formatINR } from '../utils/formatCurrency';

// Fallback rows for products with no admin-saved details yet
const fallbackDetails = (product) => [
  { label: 'Description', value: product.description || 'A premium oversized fit designed for everyday comfort and nostalgia.' },
  { label: 'Garment Type', value: product.garmentType },
  { label: 'Fabric', value: 'Premium Heavyweight Cotton Blend' },
  { label: 'Fit', value: 'Oversized, Drop Shoulder' },
  { label: 'Care', value: 'Machine wash cold, inside out. Do not iron directly on the print.' },
  { label: 'Country of Origin', value: 'India' },
];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggle } = useWishlist();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [colorVariants, setColorVariants] = useState([]);

  const [size, setSize] = useState('');
  const [colour, setColour] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifying, setNotifying] = useState(false);
  const [notified, setNotified] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [postingReview, setPostingReview] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    window.scrollTo(0, 0);

    productService
      .get(slug)
      .then(async (res) => {
        if (!alive) return;
        setProduct(res.product);
        setRelated(res.related);

        const defaultColor = res.product.colors?.[0] || '';
        setColour(defaultColor);

        const defaultImages = res.product.colorImages?.[defaultColor] || res.product.images || [];
        setActiveImage(defaultImages[0] || '');

        setSize(res.product.sizes?.includes('M') ? 'M' : res.product.sizes?.[0] || '');

        try {
          const allRes = await productService.list({ limit: 50 });
          const sameNameProducts = allRes.items.filter((p) => p.name === res.product.name);
          setColorVariants(sameNameProducts);
        } catch (e) {
          console.error('Failed to fetch color variants', e);
        }
      })
      .catch(() => {
        if (alive) {
          toast.error('Product not found');
          navigate('/shop', { replace: true });
        }
      })
      .finally(() => alive && setLoading(false));

    return () => { alive = false; };
  }, [slug, navigate]);

  useEffect(() => {
    if (product?.id) {
      reviewService.list(product.id).then(setReviews).catch(() => {});
    }
  }, [product?.id]);

  const stockFor = useMemo(() => {
    if (!product) return 0;
    const v = product.variants.find((v) => v.size === size && v.colour === colour);
    return v?.stock ?? 0;
  }, [product, size, colour]);

  const currentGallery = useMemo(() => {
    if (!product) return [];
    return product.colorImages?.[colour] || product.images || [];
  }, [product, colour]);

  const displayDetails = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.details) && product.details.length) return product.details;
    return fallbackDetails(product);
  }, [product]);

  const handleColorVariantClick = (variantProduct) => {
    if (variantProduct.slug === product.slug) return;
    navigate(`/shop/${variantProduct.slug}`);
  };

  const handleSizeSelect = (newSize) => {
    setSize(newSize);
    setNotified(false);
    setNotifyEmail('');
  };

  const addToBag = async () => {
    if (!product) return;
    if (!size || !colour) { toast.error('Choose a size and colour'); return; }
    if (stockFor <= 0) { toast.error('Out of stock'); return; }
    setAdding(true);
    try {
      await add({ product, size, colour, quantity });
      toast.success('Added to bag');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not add to bag');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    if (!size || !colour) { toast.error('Choose a size and colour'); return; }
    if (stockFor <= 0) { toast.error('Out of stock'); return; }
    setBuyingNow(true);
    try {
      await add({ product, size, colour, quantity });
      navigate('/checkout');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not proceed to checkout');
      setBuyingNow(false);
    }
  };

  const handleNotify = async (e) => {
    e.preventDefault();
    if (!notifyEmail) return;
    setNotifying(true);
    setTimeout(() => {
      toast.success("We'll email you when this size is back in stock!");
      setNotified(true);
      setNotifying(false);
    }, 800);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setPostingReview(true);
    try {
      const r = await reviewService.create(product.id, reviewForm);
      setReviews((prev) => [r, ...prev]);
      setReviewForm({ rating: 5, title: '', body: '' });
      toast.success('Review posted — thank you!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not post review');
    } finally {
      setPostingReview(false);
    }
  };

  if (loading) {
    return (
      <main className="bg-[#F7F3EC] min-h-screen pt-20">
        <div className="max-w-7xl mx-auto px-4 grid gap-12 lg:grid-cols-2 animate-pulse">
          <div className="aspect-[3/4] bg-[#EBE4D8] rounded-3xl" />
          <div className="space-y-6 pt-10">
            <div className="h-10 w-2/3 bg-[#EBE4D8] rounded-full" />
            <div className="h-4 w-1/3 bg-[#EBE4D8] rounded-full" />
            <div className="h-6 w-1/4 bg-[#EBE4D8] rounded-full" />
            <div className="h-32 w-full bg-[#EBE4D8] rounded-2xl" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) return null;
  const wishlisted = isWishlisted(product.id);

  const discountPct = product.compareAt > product.price && product.compareAt > 0
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  return (
    <main
      className="min-h-screen pb-24 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(1200px 800px at 15% 10%, rgba(200,169,126,0.10), transparent 55%), ' +
          'radial-gradient(1000px 700px at 90% 30%, rgba(179,58,58,0.05), transparent 55%), ' +
          'linear-gradient(180deg, #FBF8F2 0%, #F6EFE4 40%, #F1E7D7 100%)',
      }}
    >
      {/* Global paper grain */}
      <div
        className="pointer-events-none fixed inset-0 z-[100] opacity-[0.05] mix-blend-multiply"
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper-3.png")' }}
      />

      {/* Warm ambient glows */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-[520px] h-[520px] rounded-full bg-[#C8A97E]/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-[#b33a3a]/[0.06] blur-3xl" />

      {/* Breadcrumb */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <Link
          to="/shop"
          className="group inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] uppercase text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors"
        >
          <span className="h-7 w-7 rounded-full bg-[#EBE4D8] group-hover:bg-[#b33a3a]/10 flex items-center justify-center transition-colors">
            <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
          </span>
          Back to Shop
        </Link>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16 xl:gap-20">
          {/* LEFT — Gallery */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-gradient-to-br from-[#C8A97E]/10 to-transparent rounded-[40px] blur-2xl pointer-events-none" />
            <ProductGallery images={currentGallery} activeImage={activeImage} setActiveImage={setActiveImage} />
          </motion.div>

          {/* RIGHT — Info Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col pt-2 lg:pt-4"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-3">
              <span className="h-px w-8 bg-[#b33a3a]/50" />
              <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#b33a3a]">
                Retro Poshak
              </span>
            </div>

            {/* Title + wishlist */}
            <div className="flex justify-between items-start gap-4">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-5xl md:text-6xl lg:text-7xl text-[#1A1715] leading-[0.95] tracking-tight"
              >
                {product.name}
              </motion.h1>
              <button
                onClick={() => {
                  toggle(product.id);
                  toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                }}
                aria-label="Toggle wishlist"
                className={`mt-2 h-12 w-12 flex items-center justify-center rounded-full border-2 transition-all shrink-0 ${
                  wishlisted
                    ? 'border-[#b33a3a] bg-[#b33a3a]/10 text-[#b33a3a] scale-105'
                    : 'border-[#1A1715]/10 hover:border-[#b33a3a] text-[#1A1715]/60 hover:text-[#b33a3a] hover:scale-105'
                }`}
              >
                <Heart size={19} fill={wishlisted ? '#b33a3a' : 'none'} />
              </button>
            </div>

            {/* Subtitle */}
            {product.subtitle && (
              <p className="mt-4 font-serif italic text-2xl md:text-3xl text-[#1A1715]/50">
                {product.subtitle}
              </p>
            )}

            {/* Price + discount badge */}
            <div className="mt-6 flex items-center flex-wrap gap-4">
              <div className="flex items-baseline gap-3 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl px-5 py-3 shadow-sm">
                <span className="font-serif text-4xl text-[#1A1715]">{formatINR(product.price)}</span>
                {product.compareAt > product.price && (
                  <span className="text-lg text-[#1A1715]/40 line-through">
                    {formatINR(product.compareAt)}
                  </span>
                )}
              </div>
              {discountPct > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2c7a4a] text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                  <Sparkles size={11} /> Save {discountPct}%
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-6 text-sm leading-relaxed text-[#1A1715]/70 font-sans max-w-md">
                {product.description}
              </p>
            )}

            {/* Hairline */}
            <div className="my-8 relative">
              <div className="h-px w-full bg-gradient-to-r from-[#1A1715]/15 via-[#1A1715]/5 to-transparent" />
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#b33a3a]" />
            </div>

            {/* COLOUR VARIANTS */}
            <div>
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1A1715] mb-4">
                Colour
                <span className="text-[#1A1715]/40">—</span>
                <span className="text-[#b33a3a] font-serif italic text-sm normal-case tracking-normal">
                  {colour}
                </span>
              </h3>
              <div className="flex gap-3 flex-wrap">
                {colorVariants.map((v) => {
                  const isCurrent = v.slug === product.slug;
                  const variantColor = v.colors[0];
                  const isColorOutOfStock = v.variants.every((variant) => variant.stock <= 0);

                  return (
                    <motion.button
                      key={v.id}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleColorVariantClick(v)}
                      disabled={isColorOutOfStock}
                      title={isColorOutOfStock ? `${variantColor} (Out of Stock)` : variantColor}
                      className={`relative w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${
                        isColorOutOfStock
                          ? 'opacity-40 cursor-not-allowed border-transparent'
                          : isCurrent
                            ? 'border-[#1A1715] shadow-lg ring-4 ring-[#C8A97E]/20'
                            : 'border-[#1A1715]/15 hover:border-[#1A1715]/50 shadow-sm'
                      }`}
                    >
                      <span
                        className="w-10 h-10 rounded-full shadow-inner border border-[#1A1715]/10"
                        style={{ background: v.colorHex?.[variantColor] || '#ccc' }}
                      />

                      {isCurrent && !isColorOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <Check size={18} className={variantColor === 'Black' ? 'text-white' : 'text-[#1A1715]'} />
                        </div>
                      )}

                      {isColorOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-[70%] h-[2px] bg-red-500 rotate-45 transform origin-center rounded-full" />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* SIZE SELECTION */}
            <div className="mt-8">
              <div className="flex justify-between items-baseline mb-4">
                <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1A1715]">
                  Size
                </h3>
                {stockFor > 0 && stockFor <= 5 && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#b33a3a]/10 text-[#b33a3a] text-[10px] font-bold uppercase tracking-wider">
                    Only {stockFor} left
                  </span>
                )}
                {stockFor === 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#1A1715]/5 text-[#1A1715]/60 text-[10px] font-bold uppercase tracking-wider">
                    Out of stock
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((s) => {
                  const v = product.variants.find((v) => v.size === s && v.colour === colour);
                  const out = !v || v.stock <= 0;
                  return (
                    <motion.button
                      key={s}
                      whileHover={!out ? { y: -2 } : {}}
                      whileTap={!out ? { scale: 0.95 } : {}}
                      onClick={() => handleSizeSelect(s)}
                      disabled={out}
                      className={`relative h-12 min-w-[60px] rounded-2xl px-5 text-sm font-bold uppercase tracking-wider transition-all ${
                        size === s
                          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-lg ring-4 ring-[#C8A97E]/25'
                          : out
                          ? 'border border-[#1A1715]/10 text-[#1A1715]/20 line-through cursor-not-allowed'
                          : 'bg-[#FCFAF5] border border-[#1A1715]/15 text-[#1A1715] hover:border-[#1A1715] hover:bg-white'
                      }`}
                    >
                      {s}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* QUANTITY + ACTIONS */}
            <div className="mt-10">
              {stockFor <= 0 ? (
                <div className="bg-[#FCFAF5] border border-[#1A1715]/10 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-[#1A1715]/80">
                    <div className="h-9 w-9 rounded-full bg-[#b33a3a]/10 text-[#b33a3a] flex items-center justify-center">
                      <Bell size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Out of stock</p>
                      <p className="text-[11px] text-[#1A1715]/50">Get notified the moment it's back</p>
                    </div>
                  </div>

                  {notified ? (
                    <div className="bg-emerald-50 text-emerald-800 text-sm py-3 px-4 rounded-2xl border border-emerald-200 font-medium">
                      ✨ You're on the list! We'll email you as soon as it's back.
                    </div>
                  ) : (
                    <form onSubmit={handleNotify} className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="email"
                        placeholder="you@email.com"
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        required
                        className="flex-1 bg-white border border-[#1A1715]/15 px-5 py-3 text-sm rounded-full outline-none focus:border-[#1A1715] shadow-sm transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={notifying}
                        className="bg-[#1A1715] text-[#F7F3EC] text-xs font-bold tracking-wider uppercase px-8 py-3 rounded-full hover:bg-[#b33a3a] transition-colors disabled:opacity-50 whitespace-nowrap shadow-md"
                      >
                        {notifying ? 'Sending...' : 'Notify Me'}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex gap-3 flex-wrap">
                    {/* Quantity stepper */}
                    <div className="flex items-center border-2 border-[#1A1715]/15 h-14 bg-[#FCFAF5] rounded-full overflow-hidden px-1.5 w-36 shrink-0">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-10 h-full flex items-center justify-center text-[#1A1715]/50 hover:text-[#1A1715] transition-colors rounded-full hover:bg-[#EBE4D8]/60"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="flex-1 text-center text-base font-serif font-medium">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(stockFor, q + 1))}
                        className="w-10 h-full flex items-center justify-center text-[#1A1715]/50 hover:text-[#1A1715] transition-colors rounded-full hover:bg-[#EBE4D8]/60"
                        aria-label="Increase quantity"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* Add to bag */}
                    <button
                      onClick={addToBag}
                      disabled={adding}
                      className="group relative flex-1 min-w-[200px] h-14 bg-[#1A1715] text-[#F7F3EC] text-xs font-bold tracking-[0.2em] uppercase rounded-full hover:bg-[#b33a3a] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        {adding ? 'Adding...' : <><ShoppingBag size={16} /> Add to Bag</>}
                      </span>
                      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    </button>
                  </div>

                  {/* Buy now */}
                  <button
                    onClick={handleBuyNow}
                    disabled={buyingNow}
                    className="group relative w-full h-14 bg-gradient-to-r from-[#C8A97E] to-[#d8bc91] text-[#1A1715] text-xs font-bold tracking-[0.2em] uppercase rounded-full hover:from-[#b3956e] hover:to-[#C8A97E] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {buyingNow ? 'Processing...' : <><Zap size={16} /> Buy Now</>}
                    </span>
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  </button>
                </div>
              )}
            </div>

            {/* TRUST BADGES */}
            <div className="mt-12 grid grid-cols-2 gap-3">
              {[
                { icon: ShieldCheck, text: 'Premium Fabric' },
                { icon: Truck, text: 'Free shipping above ₹1,499' },
                { icon: RefreshCw, text: '7-Day Returns' },
                { icon: ShoppingBag, text: 'COD Available' },
              ].map((b, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl px-4 py-3 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="h-9 w-9 rounded-full bg-[#C8A97E]/15 flex items-center justify-center text-[#8f6c2e] shrink-0">
                    <b.icon size={15} />
                  </div>
                  <span className="text-[11px] font-medium text-[#1A1715]/70 leading-tight">
                    {b.text}
                  </span>
                </div>
              ))}
            </div>

            {/* PRODUCT DETAILS */}
            <div className="mt-12 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6 border-b border-[#1A1715]/10 pb-4">
                <h3 className="font-serif text-2xl text-[#1A1715]">Product Details</h3>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#b33a3a] flex items-center gap-1">
                  <Sparkles size={11} /> Specs
                </span>
              </div>
              <div className="divide-y divide-[#1A1715]/5">
                {displayDetails.map((d, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.04 }}
                    className="grid grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 pt-0.5">
                      {d.label}
                    </span>
                    <span className="text-sm text-[#1A1715]/80 font-sans leading-relaxed">
                      {d.value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RELATED PRODUCTS */}
        {related.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="mt-28 pt-16 border-t border-[#1A1715]/10"
          >
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <span className="text-[11px] font-cond font-bold tracking-[0.3em] uppercase text-[#b33a3a]">
                  Curated for you
                </span>
                <h2 className="mt-2 font-serif text-3xl md:text-4xl text-[#1A1715] leading-tight">
                  You might also <span className="italic text-[#b33a3a]/80">like.</span>
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-[11px] font-cond tracking-[0.2em] uppercase border-b border-[#1A1715] pb-1 hover:text-[#C8A97E] hover:border-[#C8A97E] transition-colors"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} activeColors={[colour]} />
              ))}
            </div>
          </motion.section>
        )}

        {/* REVIEWS */}
        <section className="mt-24 max-w-4xl border-t border-[#1A1715]/10 pt-16">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <span className="text-[11px] font-cond font-bold tracking-[0.3em] uppercase text-[#b33a3a]">
                Community voices
              </span>
              <h2 className="mt-2 font-serif text-3xl md:text-4xl text-[#1A1715]">
                Reviews<span className="text-[#b33a3a]">.</span>
              </h2>
            </div>
            {product.rating > 0 && (
              <div className="flex items-center gap-3 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl px-5 py-3 shadow-sm">
                <div className="flex text-[#C8A97E]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill={i < Math.round(product.rating) ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <span className="font-serif text-lg text-[#1A1715]">{product.rating}</span>
                <span className="text-xs text-[#1A1715]/50">({product.reviewCount})</span>
              </div>
            )}
          </div>

          {isAuthenticated && (
            <form
              onSubmit={submitReview}
              className="relative bg-[#FCFAF5] border border-[#1A1715]/10 p-6 sm:p-8 mb-12 rounded-3xl shadow-sm overflow-hidden"
            >
              <div className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full bg-[#C8A97E]/15 blur-3xl" />
              <div className="relative">
                <h3 className="font-serif text-xl mb-5">Share your thoughts</h3>

                <div className="flex items-center gap-1.5 mb-6">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                      className={`text-3xl transition-all hover:scale-110 ${
                        n <= reviewForm.rating ? 'text-[#C8A97E]' : 'text-[#1A1715]/15 hover:text-[#1A1715]/40'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <input
                  placeholder="Title (optional)"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full bg-transparent border-b-2 border-[#1A1715]/15 px-0 py-3 text-sm outline-none focus:border-[#1A1715] mb-4 placeholder:text-[#1A1715]/40 transition-colors"
                />
                <textarea
                  placeholder="Your review..."
                  value={reviewForm.body}
                  onChange={(e) => setReviewForm((f) => ({ ...f, body: e.target.value }))}
                  rows={3}
                  className="w-full bg-white border border-[#1A1715]/15 p-4 text-sm outline-none focus:border-[#1A1715] mb-5 placeholder:text-[#1A1715]/40 resize-none rounded-2xl transition-colors"
                />
                <button
                  disabled={postingReview}
                  className="bg-[#1A1715] text-[#F7F3EC] text-xs font-bold tracking-widest uppercase px-8 py-3 rounded-full hover:bg-[#b33a3a] transition-colors disabled:opacity-50 shadow-md"
                >
                  {postingReview ? 'Posting...' : 'Post Review'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-5">
            {reviews.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#EBE4D8] text-[#1A1715]/70 flex items-center justify-center font-serif text-base">
                      {r.userName?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-serif text-base text-[#1A1715] leading-tight">{r.userName}</p>
                      <p className="text-[10px] text-[#1A1715]/40 font-sans mt-0.5">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <p className="text-[#C8A97E] text-sm tracking-wider">{'★'.repeat(r.rating)}</p>
                </div>
                {r.title && <p className="font-medium text-sm text-[#1A1715] mt-3 mb-1">{r.title}</p>}
                {r.body && <p className="text-[#1A1715]/70 text-sm leading-relaxed mt-1">{r.body}</p>}
              </motion.div>
            ))}
            {reviews.length === 0 && !isAuthenticated && (
              <div className="text-center py-16 bg-[#FCFAF5] border border-dashed border-[#1A1715]/15 rounded-3xl">
                <div className="h-14 w-14 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-4">
                  <Star size={22} />
                </div>
                <p className="font-serif text-xl text-[#1A1715]">No reviews yet</p>
                <p className="text-sm text-[#1A1715]/50 mt-1">Login to be the first to share your thoughts.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}