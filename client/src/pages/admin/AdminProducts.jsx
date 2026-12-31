import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Pencil, Trash2, Search, Image as ImageIcon,
  Package, AlertTriangle, CheckCircle2, EyeOff,
  IndianRupee, Layers, Sparkles, SlidersHorizontal, Copy, X
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const resolveImage = (src) => {
  if (!src) return null;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  const clean = src.replace(/^\/+/, '');
  return `/${clean}`;
};

const stockMeta = (stock) => {
  if (stock === 0) return { label: 'Out of stock', tone: 'rose', icon: AlertTriangle };
  if (stock < 10) return { label: 'Low stock', tone: 'amber', icon: AlertTriangle };
  return { label: 'In stock', tone: 'emerald', icon: CheckCircle2 };
};

const TONE = {
  rose:    'bg-rose-50 text-rose-700 ring-rose-400/20',
  amber:   'bg-amber-50 text-amber-700 ring-amber-400/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-400/20',
  ink:     'bg-[#1A1715]/5 text-[#1A1715]/70 ring-[#1A1715]/10',
};

const TONE_BARS = {
  rose:    'bg-rose-500',
  amber:   'bg-amber-400',
  emerald: 'bg-emerald-500',
  ink:     'bg-[#1A1715]',
};

export default function AdminProducts() {
  const [data, setData] = useState({ items: [], pagination: { page: 1, pages: 1 } });
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (page = 1, search = q) => {
    setLoading(true);
    try {
      const res = await adminService.products.list({ q: search, page, limit: 20 });
      setData(res);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const remove = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await adminService.products.remove(id);
      toast.success('Product deleted');
      load(data.pagination.page);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete');
    }
  };

  const duplicate = async (product) => {
    try {
      const payload = {
        name: `${product.name} (Copy)`,
        subtitle: product.subtitle || '',
        description: product.description || '',
        garmentType: product.garmentType || 'T-Shirt',
        price: product.price,
        compareAt: product.compareAt || 0,
        images: product.images || [],
        colors: product.colors || [],
        sizes: product.sizes || [],
        categories: product.categories || [],
        isFeatured: false,
        isActive: false,
        defaultStock: 0,
        variantStocks: (product.variants || []).reduce((acc, v) => {
          acc[`${v.colour}|${v.size}`] = v.stock;
          return acc;
        }, {}),
      };
      await adminService.products.create(payload);
      toast.success('Product duplicated — edit the copy to customise');
      load(data.pagination.page);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to duplicate');
    }
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data.items;
    return data.items.filter((p) =>
      [p.name, p.subtitle, p.categories?.join(' '), p.garmentType]
        .filter(Boolean).some((v) => String(v).toLowerCase().includes(term))
    );
  }, [data.items, q]);

  const summary = useMemo(() => {
    const total = data.items.length;
    let inStock = 0, low = 0, out = 0, active = 0;
    data.items.forEach((p) => {
      const stock = p.variants?.reduce((s, v) => s + v.stock, 0) || 0;
      if (stock === 0) out++; else if (stock < 10) low++; else inStock++;
      if (p.isActive) active++;
    });
    return {
      total, inStock, low, out, active,
      pctIn: total ? Math.round((inStock / total) * 100) : 0,
      pctLow: total ? Math.round((low / total) * 100) : 0,
      pctOut: total ? Math.round((out / total) * 100) : 0,
    };
  }, [data.items]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="pb-24 space-y-8"
    >
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#b33a3a] mb-2.5 flex items-center gap-2">
            <span className="h-px w-6 bg-[#b33a3a]/50" />
            Catalog · Management
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide leading-none">
              Products<span className="text-[#b33a3a]">.</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[11px] font-bold tracking-wider shadow-md">
              <Sparkles size={11} className="text-[#C8A97E]" />
              {data.pagination.total} Items
            </span>
          </div>
          <p className="text-sm text-[#1A1715]/55 mt-3">
            Manage your collection — edit, duplicate, or publish with a click.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A1715] text-[#F7F3EC] text-xs font-bold uppercase tracking-[0.15em] shadow-lg shadow-[#1A1715]/15 overflow-hidden hover:bg-[#b33a3a] transition-colors"
        >
          <Plus size={16} className="relative z-10 transition-transform group-hover:rotate-90" />
          <span className="relative z-10">New Product</span>
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </Link>
      </div>

      {/* ── Health summary strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          icon={Layers}
          label="Total Items"
          value={summary.total}
          tone="ink"
          caption="in catalog"
          pct={100}
        />
        <SummaryCard
          icon={CheckCircle2}
          label="Healthy Stock"
          value={summary.inStock}
          tone="emerald"
          caption={`${summary.pctIn}% healthy`}
          pct={summary.pctIn}
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Low Stock"
          value={summary.low}
          tone="amber"
          caption={summary.low ? 'needs restock' : 'all good'}
          pct={summary.pctLow}
        />
        <SummaryCard
          icon={EyeOff}
          label="Out of Stock"
          value={summary.out}
          tone="rose"
          caption={summary.out ? 'urgent' : 'none'}
          pct={summary.pctOut}
        />
      </div>

      {/* ── Search bar ── */}
      <form
        onSubmit={(e) => { e.preventDefault(); load(1); }}
        className="flex gap-3 max-w-2xl"
      >
        <div className="relative flex-1 group">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, category, garment type..."
            className="w-full pl-11 pr-10 h-12 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-all shadow-sm focus:shadow-md placeholder:text-[#1A1715]/40"
          />
          {q && (
            <button
              type="button"
              onClick={() => { setQ(''); }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#EBE4D8] text-[#1A1715]/60 hover:bg-[#1A1715] hover:text-[#F7F3EC] transition-colors flex items-center justify-center"
            >
              <X size={12} />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 h-12 rounded-full bg-[#1A1715] text-[#F7F3EC] text-xs font-bold uppercase tracking-[0.15em] shadow-md hover:bg-[#b33a3a] transition-colors whitespace-nowrap"
        >
          <SlidersHorizontal size={14} /> Search
        </button>
      </form>

      {/* ── Content ── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="rounded-[2rem] bg-[#FCFAF5] border border-[#1A1715]/5 animate-pulse">
              <div className="aspect-[4/5] bg-[#EBE4D8] rounded-t-[2rem]" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-3/4 bg-[#EBE4D8] rounded" />
                <div className="h-3 w-1/2 bg-[#EBE4D8] rounded" />
                <div className="h-8 w-1/3 bg-[#EBE4D8] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="relative text-center py-24 bg-[#FCFAF5] rounded-[2rem] border border-dashed border-[#1A1715]/20 overflow-hidden">
          <div className="pointer-events-none absolute -inset-8 bg-gradient-to-br from-[#C8A97E]/10 to-transparent rounded-[40px] blur-2xl" />
          <div className="relative">
            <div className="h-20 w-20 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-5 ring-4 ring-[#EBE4D8]/60">
              <Package size={32} />
            </div>
            <p className="font-serif text-2xl text-[#1A1715]">
              {q ? 'No matches found' : 'Your catalog is empty'}
            </p>
            <p className="text-sm text-[#1A1715]/50 mt-2 max-w-sm mx-auto">
              {q ? 'Try a different search term or clear filters.' : 'Add your first product to get started.'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {q && (
                <button
                  onClick={() => setQ('')}
                  className="px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/60 hover:text-[#1A1715] hover:bg-[#EBE4D8] border border-[#1A1715]/10 transition-colors"
                >
                  Clear search
                </button>
              )}
              {!q && (
                <Link
                  to="/admin/products/new"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A1715] text-[#F7F3EC] text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#b33a3a] transition-colors"
                >
                  <Plus size={15} /> Add Product
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, idx) => (
              <ProductCard
                key={p._id}
                product={p}
                index={idx}
                onDelete={() => remove(p._id, p.name)}
                onDuplicate={() => duplicate(p)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── Pagination ── */}
      {data.pagination.pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: data.pagination.pages }).map((_, i) => {
            const active = data.pagination.page === i + 1;
            return (
              <button
                key={i}
                onClick={() => load(i + 1)}
                className={`h-11 min-w-[44px] rounded-full text-xs font-cond uppercase tracking-wider transition-all duration-300 ${
                  active
                    ? 'bg-[#1A1715] text-[#C8A97E] shadow-lg ring-4 ring-[#C8A97E]/20 scale-110'
                    : 'bg-[#FCFAF5] text-[#1A1715]/60 border border-[#1A1715]/10 hover:bg-[#EBE4D8] hover:text-[#1A1715] hover:-translate-y-0.5'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────

function SummaryCard({ icon: Icon, label, value, tone = 'ink', caption, pct }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="relative bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
    >
      {pct !== undefined && (
        <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#EBE4D8]/70">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full ${TONE_BARS[tone]}`}
          />
        </div>
      )}
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ring-1 ring-inset shrink-0 ${TONE[tone]}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-3xl font-serif text-[#1A1715] leading-none">{value}</p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-1.5">{label}</p>
        {caption && (
          <p className="text-[10px] text-[#1A1715]/35 mt-0.5 font-sans italic">{caption}</p>
        )}
      </div>
    </motion.div>
  );
}

function ProductCard({ product: p, index, onDelete, onDuplicate }) {
  const stock = p.variants?.reduce((s, v) => s + v.stock, 0) || 0;
  const meta = stockMeta(stock);
  const MetaIcon = meta.icon;
  const hasImage = !!p.images?.[0];
  const hasCompare = p.compareAt && p.compareAt > p.price;
  const discountPct = hasCompare ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.03, duration: 0.4 }}
      whileHover={{ y: -6 }}
      className="group bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col"
    >
      {/* Image area */}
      <div className="relative aspect-[4/5] bg-gradient-to-br from-[#F5EFE4] to-[#E5D9C5] overflow-hidden">
        {hasImage ? (
          <img
            src={resolveImage(p.images[0])}
            alt={p.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className={`absolute inset-0 items-center justify-center text-[#1A1715]/20 ${hasImage ? 'hidden' : 'flex'}`}
        >
          <ImageIcon size={40} />
        </div>

        {/* soft inner glow on hover */}
        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_30%,rgba(200,169,126,0.18),transparent_65%)]" />

        {/* Category chip */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[9px] font-bold uppercase tracking-wider text-[#1A1715] shadow-sm">
          {p.categories?.[0] || p.garmentType || 'Uncategorized'}
        </span>

        {/* Featured / hidden badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
          {discountPct > 0 && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#2c7a4a] text-white text-[10px] font-bold shadow-md">
              −{discountPct}%
            </span>
          )}
          {p.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider shadow-md">
              <Sparkles size={10} className="text-[#C8A97E]" /> Featured
            </span>
          )}
          {!p.isActive && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#b33a3a] text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider shadow-md">
              <EyeOff size={10} /> Hidden
            </span>
          )}
        </div>

        {/* Desktop hover actions */}
        <div className="absolute inset-x-0 bottom-0 p-3 hidden sm:flex items-center justify-between opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-gradient-to-t from-[#1A1715]/80 via-[#1A1715]/30 to-transparent">
          <Link
            to={`/admin/products/${p._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-white text-[#1A1715] text-[10px] font-bold uppercase tracking-wider hover:bg-[#1A1715] hover:text-white transition-colors"
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={(e) => { e.preventDefault(); onDuplicate(); }}
            className="ml-2 h-10 w-10 rounded-full bg-white/95 text-[#1A1715] flex items-center justify-center hover:bg-[#C8A97E] hover:text-white transition-colors shrink-0"
            title="Duplicate product"
          >
            <Copy size={13} />
          </button>
          <button
            onClick={onDelete}
            className="ml-2 h-10 w-10 rounded-full bg-white/95 text-[#b33a3a] flex items-center justify-center hover:bg-[#b33a3a] hover:text-white transition-colors shrink-0"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 truncate">
            {p.categories?.[0] || p.garmentType || 'Uncategorized'}
          </p>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ring-1 ring-inset shrink-0 ${TONE[meta.tone]}`}>
            <MetaIcon size={9} /> {stock}
          </span>
        </div>

        <h3 className="font-serif text-lg text-[#1A1715] leading-tight line-clamp-2 mb-1.5 group-hover:text-[#b33a3a] transition-colors">
          {p.name}
        </h3>

        {p.subtitle && (
          <p className="text-[11px] text-[#1A1715]/50 line-clamp-1 mb-3">{p.subtitle}</p>
        )}

        <div className="mt-auto pt-3 border-t border-[#1A1715]/5 flex items-end justify-between">
          <div>
            <p className="font-serif text-2xl text-[#1A1715] flex items-center gap-0.5 leading-none">
              <IndianRupee size={14} className="text-[#1A1715]/40" />
              {formatINR(p.price).replace('₹', '')}
            </p>
            {hasCompare && (
              <p className="text-[10px] text-[#1A1715]/40 line-through mt-1">
                {formatINR(p.compareAt)}
              </p>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ring-1 ring-inset ${
              p.isActive
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-400/20'
                : 'bg-rose-50 text-rose-700 ring-rose-400/20'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${p.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {p.isActive ? 'Active' : 'Hidden'}
          </span>
        </div>

        {/* Mobile action row — always visible on small screens */}
        <div className="sm:hidden mt-4 pt-3 border-t border-[#1A1715]/5 flex gap-2">
          <Link
            to={`/admin/products/${p._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[10px] font-bold uppercase tracking-wider shadow-md hover:bg-[#b33a3a] transition-colors"
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={(e) => { e.preventDefault(); onDuplicate(); }}
            className="h-10 w-10 rounded-full bg-[#C8A97E]/20 text-[#8f6c2e] flex items-center justify-center hover:bg-[#C8A97E] hover:text-white transition-colors"
            title="Duplicate"
          >
            <Copy size={14} />
          </button>
          <button
            onClick={onDelete}
            className="h-10 w-10 rounded-full bg-rose-50 text-[#b33a3a] flex items-center justify-center hover:bg-[#b33a3a] hover:text-white transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}