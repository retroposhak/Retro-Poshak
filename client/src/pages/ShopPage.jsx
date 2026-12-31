import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, Sparkles, Check } from 'lucide-react';
import { productService } from '../services/productService';
import ProductGrid from '../components/products/ProductGrid';
import EmptyState from '../components/common/EmptyState';
import useDebounce from '../hooks/useDebounce';

const TABS = [
  { id: '', label: 'All Products', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'hoodies', label: 'Hoodies', garmentType: 'Hoodie', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'tshirts', label: 'T-Shirts', garmentType: 'T-Shirt', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'childhood', label: 'Childhood', dbSlugs: ['ready-set-bachpan', 'school-ka-vo-safar'], icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"></path></svg> },
  { id: 'vintage', label: 'Vintage', dbSlugs: ['woh-gaane-woh-din'], icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="1"></rect><circle cx="7" cy="12" r="2"></circle><circle cx="17" cy="12" r="2"></circle><path d="M9 12h6"></path></svg> },
  { id: 'indian-streets', label: 'Indian Streets', dbSlugs: ['gali-cricket', 'ek-chai-hazaar-kisse'], icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01M9 13h.01M15 13h.01"></path></svg> },
  { id: 'everyday', label: 'Everyday Memories', dbSlugs: ['doston-ki-baithak', 'gola-wale-ki-gali'], icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 8 6H4l4 4-3 3 3 3-4 4h4l4 4 4-4h4l-4-4 3-3-3-3 4-4h-4z"></path></svg> },
];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ items: [], pagination: { page: 1, pages: 1, total: 0 } });
  const [searchInput, setSearchInput] = useState(params.get('q') || '');
  const debouncedSearch = useDebounce(searchInput, 350);

  const filters = useMemo(() => {
    return {
      q: params.get('q') || '',
      category: params.get('category') || '',
      maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : 2000,
      sort: params.get('sort') || 'featured',
      page: Number(params.get('page') || 1),
    };
  }, [params]);

  useEffect(() => {
    if (debouncedSearch === filters.q) return;
    const next = new URLSearchParams(params);
    if (debouncedSearch) next.set('q', debouncedSearch);
    else next.delete('q');
    next.set('page', '1');
    setParams(next, { replace: true });
  }, [debouncedSearch]);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    let dbCategory = filters.category;
    let garmentType = '';

    if (filters.category !== '') {
      const tab = TABS.find((t) => t.id === filters.category);
      if (tab) {
        if (tab.dbSlugs) dbCategory = tab.dbSlugs[0];
        if (tab.garmentType) {
          garmentType = tab.garmentType;
          dbCategory = '';
        }
      }
    }

    productService
      .list({
        q: filters.q,
        category: dbCategory,
        garmentType: garmentType,
        maxPrice: filters.maxPrice,
        sort: filters.sort,
        page: filters.page,
        limit: 50,
      })
      .then((res) => alive && setData(res))
      .catch((e) => console.error(e))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [filters]);

  const updateFilters = (next) => {
    const p = new URLSearchParams();
    if (next.q) p.set('q', next.q);
    if (next.category) p.set('category', next.category);
    if (next.maxPrice && next.maxPrice < 2000) p.set('maxPrice', String(next.maxPrice));
    if (next.sort && next.sort !== 'featured') p.set('sort', next.sort);
    if (next.page && next.page > 1) p.set('page', String(next.page));
    setParams(p, { replace: true });
  };

  const clearAllFilters = () => {
    setParams(new URLSearchParams());
    setSearchInput('');
  };

  const groupedProducts = useMemo(() => {
    if (filters.sort !== 'featured') return null;

    const groups = {
      'Off-White / Beige': [],
      Black: [],
      Other: [],
    };

    data.items.forEach((p) => {
      const primaryColor = p.colors?.[0];
      if (primaryColor === 'OffWhite' || primaryColor === 'Beige') {
        groups['Off-White / Beige'].push(p);
      } else if (primaryColor === 'Black') {
        groups.Black.push(p);
      } else {
        groups.Other.push(p);
      }
    });

    const sortHoodieFirst = (a, b) => {
      if (a.garmentType === 'Hoodie' && b.garmentType !== 'Hoodie') return -1;
      if (a.garmentType !== 'Hoodie' && b.garmentType === 'Hoodie') return 1;
      return 0;
    };

    groups['Off-White / Beige'].sort(sortHoodieFirst);
    groups.Black.sort(sortHoodieFirst);
    groups.Other.sort(sortHoodieFirst);

    return groups;
  }, [data.items, filters.sort]);

  const hasActiveFilters = filters.q || filters.category || filters.maxPrice < 2000;

  return (
    <main
      className="min-h-screen relative overflow-hidden"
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

      {/* ═══════════ SHOP HERO BANNER ═══════════ */}
      <div className="relative h-[42vh] md:h-[80vh] flex items-center justify-center overflow-hidden bg-[#1A1715]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/assets/images/shop-mobile.png" />
          <img
            src="/assets/images/shop-desktop.png"
            alt="Shop Retro Poshak"
            className="absolute inset-0 w-full h-full object-cover object-center md:object-top opacity-90 scale-105"
            loading="eager"
          />
        </picture>

        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1715] via-[#1A1715]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#b33a3a]/10 via-transparent to-[#C8A97E]/10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />

        <div className="pointer-events-none absolute top-20 right-10 w-40 h-40 rounded-full border border-[#C8A97E]/20 animate-[spin_30s_linear_infinite] hidden md:block" />
        <div className="pointer-events-none absolute bottom-16 left-16 w-24 h-24 rounded-full border border-[#C8A97E]/15 hidden md:block" />

        <div className="pointer-events-none absolute top-1/3 left-1/4 w-[420px] h-[420px] rounded-full bg-[#C8A97E]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-10 w-[360px] h-[360px] rounded-full bg-[#b33a3a]/10 blur-3xl" />

        <div className="relative z-10 text-center px-4 flex flex-col items-center justify-center h-full pt-10">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 text-[#E8DCC4] text-[10px] md:text-[11px] font-cond tracking-[0.4em] uppercase mb-4 drop-shadow-md"
          >
            <Sparkles size={11} className="text-[#C8A97E]" />
            Explore Our Collection
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-6xl md:text-8xl lg:text-[110px] text-[#F7F3EC] italic drop-shadow-2xl mb-4"
          >
            Shop
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="font-script text-3xl md:text-5xl text-[#E8DCC4] rotate-[-2deg] drop-shadow-md"
          >
            Nostalgia you can wear.
          </motion.p>
        </div>
      </div>

      {/* ═══════════ CATEGORY TAB BAR ═══════════ */}
      <div
        className="border-b border-[#1A1715]/10 shadow-sm relative z-20 sticky top-[80px] backdrop-blur-md"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,248,242,0.95) 0%, rgba(241,231,215,0.95) 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 md:gap-3 overflow-x-auto hide-scrollbar py-4">
            {TABS.map((tab, idx) => {
              const isActive = filters.category === tab.id;
              return (
                <button
                  key={idx}
                  onClick={() => updateFilters({ ...filters, category: tab.id, page: 1 })}
                  className={`group relative flex items-center gap-2 px-4 md:px-5 py-2.5 rounded-full transition-all duration-300 min-w-fit whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1A1715] text-[#F7F3EC] shadow-lg scale-[1.02]'
                      : 'bg-[#FCFAF5] text-[#1A1715]/60 border border-[#1A1715]/10 hover:border-[#1A1715]/30 hover:text-[#1A1715] hover:bg-white'
                  }`}
                >
                  <span className={`${isActive ? 'text-[#C8A97E]' : 'text-[#1A1715]/50 group-hover:text-[#1A1715]'} transition-colors`}>
                    {tab.icon}
                  </span>
                  <span className={`text-[11px] font-cond tracking-[0.15em] uppercase ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#C8A97E] shadow-[0_0_8px_#C8A97E]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══════════ MAIN CONTENT ═══════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid gap-12 lg:grid-cols-[260px_1fr]">

          {/* ── SIDEBAR FILTERS ── */}
          <aside className="hidden lg:block">
            <div className="sticky top-[180px] bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6 border-b border-[#1A1715]/10 pb-4">
                <h3 className="font-serif text-xl text-[#1A1715] flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-[#b33a3a]" />
                  Filters
                </h3>
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="text-[10px] font-cond uppercase tracking-[0.15em] text-[#b33a3a] hover:text-[#1A1715] transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mb-8 border-b border-[#1A1715]/10 pb-6">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1715]/50 mb-4">
                  Category
                </h4>
                <ul className="space-y-2.5">
                  {TABS.map((tab) => {
                    const isActive = filters.category === tab.id;
                    return (
                      <li key={tab.id}>
                        <label className="flex items-center gap-3 cursor-pointer group py-1.5">
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                              isActive
                                ? 'border-[#1A1715] bg-[#1A1715] scale-105'
                                : 'border-[#1A1715]/30 group-hover:border-[#1A1715]'
                            }`}
                          >
                            {isActive && (
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#C8A97E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            )}
                          </div>
                          <span
                            className={`text-[13px] font-sans transition-colors ${
                              isActive
                                ? 'text-[#1A1715] font-medium'
                                : 'text-[#1A1715]/60 group-hover:text-[#1A1715]'
                            }`}
                          >
                            {tab.label}
                          </span>
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={isActive}
                            onChange={() => updateFilters({ ...filters, category: tab.id, page: 1 })}
                          />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1715]/50 mb-4">
                  Max Price
                </h4>
                <div className="px-1">
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step="50"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilters({ ...filters, maxPrice: Number(e.target.value), page: 1 })}
                    className="w-full accent-[#b33a3a] h-1.5 rounded-full"
                  />
                  <div className="flex justify-between text-[11px] font-sans text-[#1A1715]/60 mt-3">
                    <span>₹0</span>
                    <span className="font-bold text-[#1A1715] bg-[#EBE4D8] px-2 py-0.5 rounded-full">
                      ₹{filters.maxPrice}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* ── PRODUCTS AREA ── */}
          <div>
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-cond uppercase tracking-[0.2em] text-[#1A1715]/60">
                  {loading ? 'Loading stories…' : 'Showing'}
                </span>
                {!loading && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[11px] font-bold tracking-wider shadow-md">
                    <Sparkles size={11} className="text-[#C8A97E]" />
                    {data.pagination.total} {data.pagination.total === 1 ? 'Product' : 'Products'}
                  </span>
                )}
              </div>

              {/* ✨ NEW — custom aesthetic sort dropdown */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#1A1715]/50 whitespace-nowrap hidden sm:inline">
                  Sort
                </span>
                <SortDropdown
                  value={filters.sort}
                  options={SORT_OPTIONS}
                  onChange={(next) => updateFilters({ ...filters, sort: next, page: 1 })}
                />
              </div>
            </div>

            {/* Grid Area */}
            {loading ? (
              <ProductGrid loading={true} />
            ) : data.items.length === 0 ? (
              <div className="relative">
                <div className="pointer-events-none absolute -inset-8 bg-gradient-to-br from-[#C8A97E]/10 to-transparent rounded-[40px] blur-2xl" />
                <div className="relative bg-[#FCFAF5] border border-dashed border-[#1A1715]/20 rounded-3xl p-8">
                  <EmptyState
                    icon="🔍"
                    title="No stories match"
                    description="Try a different category or search term."
                    ctaLabel="Clear filters"
                    onCtaClick={clearAllFilters}
                  />
                </div>
              </div>
            ) : groupedProducts ? (
              <div className="space-y-24">
                {groupedProducts['Off-White / Beige'].length > 0 && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.5 }}
                  >
                    <SectionHeading
                      eyebrow="01 · Light Palette"
                      title="The Light Edit"
                      count={groupedProducts['Off-White / Beige'].length}
                    />
                    <ProductGrid
                      products={groupedProducts['Off-White / Beige']}
                      activeColors={['OffWhite', 'Beige']}
                    />
                  </motion.section>
                )}

                {groupedProducts.Black.length > 0 && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.5 }}
                  >
                    <SectionHeading
                      eyebrow="02 · Midnight Palette"
                      title="The Midnight Edit"
                      count={groupedProducts.Black.length}
                    />
                    <ProductGrid products={groupedProducts.Black} activeColors={['Black']} />
                  </motion.section>
                )}

                {groupedProducts.Other.length > 0 && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.5 }}
                  >
                    <SectionHeading
                      eyebrow="03 · Mixed Palette"
                      title="More Colors"
                      count={groupedProducts.Other.length}
                    />
                    <ProductGrid products={groupedProducts.Other} activeColors={[]} />
                  </motion.section>
                )}
              </div>
            ) : (
              <ProductGrid products={data.items} activeColors={[]} />
            )}

            {/* Pagination */}
            {data.pagination.pages > 1 && (
              <div className="mt-24 flex items-center justify-center gap-2">
                {Array.from({ length: data.pagination.pages }).map((_, i) => {
                  const page = i + 1;
                  const active = page === filters.page;
                  return (
                    <button
                      key={page}
                      onClick={() => updateFilters({ ...filters, page })}
                      className={`h-11 min-w-[44px] rounded-full text-xs font-cond uppercase tracking-wider transition-all duration-300 ${
                        active
                          ? 'bg-[#1A1715] text-[#C8A97E] shadow-lg ring-4 ring-[#C8A97E]/20 scale-110'
                          : 'bg-[#FCFAF5] text-[#1A1715]/60 border border-[#1A1715]/10 hover:bg-[#EBE4D8] hover:text-[#1A1715]'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* ─────────────────────────── Sort Dropdown ─────────────────────────────── */
function SortDropdown({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)));
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const current = options.find((o) => o.value === value) || options[0];

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Keep highlight in sync with value when it changes externally
  useEffect(() => {
    const idx = options.findIndex((o) => o.value === value);
    if (idx >= 0) setHighlight(idx);
  }, [value, options]);

  // Keyboard navigation when open
  const onKeyDown = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(options.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = options[highlight];
      if (picked) {
        onChange(picked.value);
        setOpen(false);
      }
    }
  };

  const choose = (opt) => {
    onChange(opt.value);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative w-full sm:w-56">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-full text-left transition-all duration-300 outline-none ${
          open
            ? 'bg-white border border-[#1A1715] shadow-lg ring-4 ring-[#C8A97E]/15'
            : 'bg-[#FCFAF5] border border-[#1A1715]/15 hover:border-[#1A1715]/40 shadow-sm hover:shadow-md'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-cond uppercase tracking-[0.2em] text-[#1A1715]/40 shrink-0">
          </span>
          <span className="text-[13px] font-medium text-[#1A1715] truncate">
            {current?.label}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="text-[#1A1715]/60 shrink-0"
        >
          <ChevronDown size={15} />
        </motion.span>
      </button>

      {/* Menu */}
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 left-0 z-40 mt-2 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl shadow-2xl overflow-hidden origin-top"
          >
            {/* subtle gold accent bar at top */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-[#C8A97E] to-transparent" />

            {options.map((opt, idx) => {
              const selected = opt.value === value;
              const isHighlighted = idx === highlight;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setHighlight(idx)}
                    onClick={() => choose(opt)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-[13px] transition-colors ${
                      selected
                        ? 'bg-[#1A1715] text-[#F7F3EC]'
                        : isHighlighted
                        ? 'bg-[#EBE4D8] text-[#1A1715]'
                        : 'text-[#1A1715]/70 hover:bg-[#EBE4D8] hover:text-[#1A1715]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      {selected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C8A97E] shadow-[0_0_6px_#C8A97E]" />
                      )}
                      {opt.label}
                    </span>
                    {selected && <Check size={14} className="text-[#C8A97E] shrink-0" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────── Section Heading ────────────────────────────── */
function SectionHeading({ eyebrow, title, count }) {
  return (
    <div className="mb-10">
      <div className="flex items-end justify-between gap-4 mb-3">
        <span className="text-[10px] font-cond font-bold tracking-[0.3em] uppercase text-[#b33a3a]">
          {eyebrow}
        </span>
        {count !== undefined && (
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1715]/40 px-2.5 py-1 rounded-full bg-[#EBE4D8]">
            {count} {count === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <h2 className="font-serif text-3xl md:text-4xl italic text-[#1A1715] leading-tight">
          {title}
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-[#1A1715]/15 via-[#C8A97E]/20 to-transparent" />
      </div>
    </div>
  );
}