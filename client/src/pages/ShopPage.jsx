import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { productService } from '../services/productService';
import ProductGrid from '../components/products/ProductGrid';
import EmptyState from '../components/common/EmptyState';
import useDebounce from '../hooks/useDebounce';

const TABS = [
  { id: '', label: 'All Products', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'hoodies', label: 'Hoodies', garmentType: 'Hoodie', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'tshirts', label: 'T-Shirts', garmentType: 'T-Shirt', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> },
  { id: 'childhood', label: 'Childhood', dbSlugs: ['ready-set-bachpan', 'school-ka-vo-safar'], icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"></path></svg> },
  { id: 'vintage', label: 'Vintage', dbSlugs: ['woh-gaane-woh-din'], icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="1"></rect><circle cx="7" cy="12" r="2"></circle><circle cx="17" cy="12" r="2"></circle><path d="M9 12h6"></path></svg> },
  { id: 'indian-streets', label: 'Indian Streets', dbSlugs: ['gali-cricket', 'ek-chai-hazaar-kisse'], icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01M9 13h.01M15 13h.01"></path></svg> },
  { id: 'everyday', label: 'Everyday Memories', dbSlugs: ['doston-ki-baithak', 'gola-wale-ki-gali'], icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 8 6H4l4 4-3 3 3 3-4 4h4l4 4 4-4h4l-4-4 3-3-3-3 4-4h-4z"></path></svg> },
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
      const tab = TABS.find(t => t.id === filters.category);
      if (tab) {
        if (tab.dbSlugs) dbCategory = tab.dbSlugs[0];
        if (tab.garmentType) {
          garmentType = tab.garmentType;
          dbCategory = ''; // Clear category if we are filtering by Garment Type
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
      'Black': [],
      'Other': []
    };

    data.items.forEach(p => {
      const primaryColor = p.colors?.[0];
      if (primaryColor === 'OffWhite' || primaryColor === 'Beige') {
        groups['Off-White / Beige'].push(p);
      } else if (primaryColor === 'Black') {
        groups['Black'].push(p);
      } else {
        groups['Other'].push(p);
      }
    });

    const sortHoodieFirst = (a, b) => {
      if (a.garmentType === 'Hoodie' && b.garmentType !== 'Hoodie') return -1;
      if (a.garmentType !== 'Hoodie' && b.garmentType === 'Hoodie') return 1;
      return 0;
    };

    groups['Off-White / Beige'].sort(sortHoodieFirst);
    groups['Black'].sort(sortHoodieFirst);
    groups['Other'].sort(sortHoodieFirst);

    return groups;
  }, [data.items, filters.sort]);

  const hasActiveFilters = filters.q || filters.category || filters.maxPrice < 2000;

  return (
    <main className="bg-[#F7F3EC] min-h-screen">
      
      {/* SHOP HERO BANNER */}
      <div className="relative h-[40vh] md:h-[80vh] flex items-center justify-center overflow-hidden bg-[#1A1715]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/assets/images/shop-mobile.png" />
          <img
            src="/assets/images/shop-desktop.png"
            alt="Shop Retro Poshak"
            // ✅ Changed mobile to object-cover to remove black bars, Desktop remains object-cover object-top
            className="absolute inset-0 w-full h-full object-cover object-center md:object-top opacity-90"
            loading="eager"
          />
        </picture>
        
        {/* Aesthetic Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1715]/90 via-[#1A1715]/40 to-transparent" />
        
        {/* Centered Text */}
        <div className="relative z-10 text-center px-4 flex flex-col items-center justify-center h-full pt-10">
          <motion.span 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-[#E8DCC4] text-[10px] md:text-[11px] font-cond tracking-[0.4em] uppercase mb-4 block drop-shadow-md"
          >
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

      {/* HORIZONTAL CATEGORY TABS - Aesthetic & Stylish */}
      <div className="bg-[#F7F3EC] border-b border-[#1A1715]/10 shadow-sm relative z-20 sticky top-[80px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-start md:justify-center gap-4 md:gap-8 overflow-x-auto hide-scrollbar py-2">
            {TABS.map((tab, idx) => {
              const isActive = filters.category === tab.id;
              return (
                <button
                  key={idx}
                  onClick={() => updateFilters({ ...filters, category: tab.id, page: 1 })}
                  className={`group flex flex-col items-center gap-2 py-4 px-3 border-b-2 transition-all duration-300 min-w-[90px] ${
                    isActive 
                      ? 'border-[#b33a3a] text-[#b33a3a]' 
                      : 'border-transparent text-[#1A1715]/50 hover:text-[#1A1715] hover:border-[#1A1715]/20'
                  }`}
                >
                  <span className={`${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform duration-300`}>
                    {tab.icon}
                  </span>
                  <span className={`text-[12px] font-cond tracking-[0.1em] uppercase whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-12 lg:grid-cols-[240px_1fr]">
          
          {/* SIDEBAR FILTERS - Hidden on Mobile */}
          <aside className="hidden lg:block text-[#1A1715]">
            <div className="flex items-center justify-between mb-8 border-b border-[#1A1715]/10 pb-4">
              <h3 className="font-serif text-2xl flex items-center gap-2">
                Filters
              </h3>
              {hasActiveFilters && (
                <button 
                  onClick={clearAllFilters}
                  className="text-[10px] font-cond uppercase tracking-[0.15em] text-[#b33a3a] hover:text-[#1A1715] transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="mb-8 border-b border-[#1A1715]/10 pb-8">
              <h4 className="text-[11px] font-bold uppercase tracking-widest mb-4">Category</h4>
              <ul className="space-y-3">
                {TABS.map((tab) => {
                  const isActive = filters.category === tab.id;
                  return (
                    <li key={tab.id}>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-4 h-4 border flex items-center justify-center transition-colors rounded-sm ${isActive ? 'border-[#1A1715] bg-[#1A1715]' : 'border-[#1A1715]/30 group-hover:border-[#1A1715]'}`}>
                          {isActive && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                        </div>
                        <span className={`text-sm font-sans ${isActive ? 'text-[#1A1715] font-medium' : 'text-[#1A1715]/60 group-hover:text-[#1A1715]'}`}>{tab.label}</span>
                        <input type="checkbox" className="hidden" checked={isActive} onChange={() => updateFilters({ ...filters, category: tab.id, page: 1 })} />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Price */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-widest mb-4">Price</h4>
              <div className="px-1">
                <input
                  type="range"
                  min={0}
                  max={2000}
                  step="50"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilters({ ...filters, maxPrice: Number(e.target.value), page: 1 })}
                  className="w-full accent-[#1A1715]"
                />
                <div className="flex justify-between text-xs font-sans text-[#1A1715]/60 mt-2">
                  <span>₹0</span>
                  <span>₹{filters.maxPrice}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* PRODUCTS AREA */}
          <div>
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <span className="text-xs font-cond uppercase tracking-widest text-[#1A1715]/60">
                {loading ? 'Loading stories...' : `${data.pagination.total} Products`}
              </span>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <div className="flex items-center gap-2 text-sm font-sans w-full sm:w-auto">
                  <span className="text-[11px] uppercase tracking-wider text-[#1A1715]/60 whitespace-nowrap hidden sm:inline">Sort by:</span>
                  <div className="relative w-full sm:w-auto group">
                    <select
                      value={filters.sort}
                      onChange={(e) => updateFilters({ ...filters, sort: e.target.value, page: 1 })}
                      className="appearance-none border-b border-[#1A1715]/20 bg-transparent px-1 py-2 pr-8 outline-none focus:border-[#1A1715] w-full text-[#1A1715] text-xs font-medium cursor-pointer"
                    >
                      {SORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-[#1A1715]/60 group-hover:text-[#1A1715] transition-colors" />
                  </div>
                </div>
              </div>
            </div>

            {/* Grid Area */}
            {loading ? (
              <ProductGrid loading={true} />
            ) : data.items.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="No stories match"
                description="Try a different category or search term."
                ctaLabel="Clear filters"
                onCtaClick={clearAllFilters}
              />
            ) : groupedProducts ? (
              // ── THE COLOR CONTAINER VIEW ──
              <div className="space-y-20">
                {groupedProducts['Off-White / Beige'].length > 0 && (
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <h2 className="font-serif text-3xl italic text-[#1A1715]">The Light Edit</h2>
                      <div className="h-px flex-1 bg-[#1A1715]/10" />
                    </div>
                    <ProductGrid products={groupedProducts['Off-White / Beige']} activeColors={['OffWhite', 'Beige']} />
                  </section>
                )}
                
                {groupedProducts['Black'].length > 0 && (
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <h2 className="font-serif text-3xl italic text-[#1A1715]">The Midnight Edit</h2>
                      <div className="h-px flex-1 bg-[#1A1715]/10" />
                    </div>
                    <ProductGrid products={groupedProducts['Black']} activeColors={['Black']} />
                  </section>
                )}

                {groupedProducts['Other'].length > 0 && (
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <h2 className="font-serif text-3xl italic text-[#1A1715]">More Colors</h2>
                      <div className="h-px flex-1 bg-[#1A1715]/10" />
                    </div>
                    <ProductGrid products={groupedProducts['Other']} activeColors={[]} />
                  </section>
                )}
              </div>
            ) : (
              // ── STANDARD VIEW ──
              <ProductGrid products={data.items} activeColors={[]} />
            )}

            {/* Pagination */}
            {data.pagination.pages > 1 && (
              <div className="mt-20 flex items-center justify-center gap-3">
                {Array.from({ length: data.pagination.pages }).map((_, i) => {
                  const page = i + 1;
                  const active = page === filters.page;
                  return (
                    <button
                      key={page}
                      onClick={() => updateFilters({ ...filters, page })}
                      className={`h-10 min-w-[40px] rounded-full text-xs font-cond uppercase tracking-wider transition-all duration-300 ${
                        active 
                          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-lg scale-110' 
                          : 'bg-transparent text-[#1A1715]/50 hover:text-[#1A1715]'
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