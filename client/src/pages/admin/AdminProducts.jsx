import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Pencil, Trash2, Search, Image as ImageIcon,
  Package, AlertTriangle, CheckCircle2, EyeOff,
  IndianRupee, Layers, Sparkles, SlidersHorizontal, Copy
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
    return { total, inStock, low, out, active };
  }, [data.items]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="pb-24">
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide">
            Products<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {data.pagination.total} items in catalog · manage your collection
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="btn-primary flex items-center gap-2 group px-6 py-3 rounded-full shadow-lg shadow-[#1A1715]/10"
        >
          <Plus size={16} className="transition-transform group-hover:rotate-90" />
          <span>New Product</span>
        </Link>
      </div>

      {/* ── Health summary strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard icon={Layers} label="Total Items" value={summary.total} tone="ink" />
        <SummaryCard icon={CheckCircle2} label="Healthy Stock" value={summary.inStock} tone="emerald" />
        <SummaryCard icon={AlertTriangle} label="Low Stock" value={summary.low} tone="amber" />
        <SummaryCard icon={EyeOff} label="Out of Stock" value={summary.out} tone="rose" />
      </div>

      {/* ── Search bar ── */}
      <form
        onSubmit={(e) => { e.preventDefault(); load(1); }}
        className="mb-8 flex gap-3 max-w-xl"
      >
        <div className="relative flex-1 group">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, category, garment type..."
            className="w-full pl-11 pr-4 h-12 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-colors shadow-sm placeholder:text-[#1A1715]/40"
          />
        </div>
        <button className="btn-ghost rounded-full px-6 whitespace-nowrap shadow-sm border border-[#1A1715]/10">
          <SlidersHorizontal size={14} className="inline mr-1.5" /> Search
        </button>
      </form>

      {/* ── Content ── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="rounded-3xl bg-[#FCFAF5] border border-[#1A1715]/5 animate-pulse">
              <div className="aspect-[4/5] bg-[#EBE4D8] rounded-t-3xl" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-3/4 bg-[#EBE4D8] rounded" />
                <div className="h-3 w-1/2 bg-[#EBE4D8] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-[#FCFAF5] rounded-3xl border border-[#1A1715]/10">
          <div className="h-20 w-20 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-5">
            <Package size={32} />
          </div>
          <p className="font-serif text-2xl text-[#1A1715]">
            {q ? 'No matches found' : 'Your catalog is empty'}
          </p>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {q ? 'Try a different search term.' : 'Add your first product to get started.'}
          </p>
          {!q && (
            <Link to="/admin/products/new" className="btn-primary inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full">
              <Plus size={16} /> Add Product
            </Link>
          )}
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
        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: data.pagination.pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => load(i + 1)}
              className={`h-10 min-w-[40px] rounded-full text-sm font-medium transition-all duration-300 ${
                data.pagination.page === i + 1
                  ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md scale-105'
                  : 'bg-[#FCFAF5] text-[#1A1715]/60 hover:bg-[#EBE4D8] border border-[#1A1715]/10'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────

function SummaryCard({ icon: Icon, label, value, tone = 'ink' }) {
  return (
    <div className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ring-1 ring-inset ${TONE[tone]}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-2xl font-serif text-[#1A1715] leading-none">{value}</p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-1.5">{label}</p>
      </div>
    </div>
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
      className="group bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col"
    >
      {/* Image area */}
      <div className="relative aspect-[4/5] bg-[#EBE4D8] overflow-hidden">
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

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {p.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider shadow-md">
              <Sparkles size={10} /> Featured
            </span>
          )}
          {!p.isActive && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#b33a3a] text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider shadow-md">
              <EyeOff size={10} /> Hidden
            </span>
          )}
        </div>

        {discountPct > 0 && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#2c7a4a] text-white text-[10px] font-bold shadow-md">
            −{discountPct}%
          </span>
        )}

        {/* Desktop hover actions */}
        <div className="absolute inset-x-0 bottom-0 p-3 hidden sm:flex items-center justify-between opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-gradient-to-t from-[#1A1715]/70 to-transparent">
          <Link
            to={`/admin/products/${p._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white text-[#1A1715] text-[10px] font-bold uppercase tracking-wider hover:bg-[#1A1715] hover:text-white transition-colors"
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={(e) => { e.preventDefault(); onDuplicate(); }}
            className="ml-2 h-9 w-9 rounded-full bg-white/90 text-[#1A1715] flex items-center justify-center hover:bg-[#C8A97E] hover:text-white transition-colors shrink-0"
            title="Duplicate product"
          >
            <Copy size={13} />
          </button>
          <button
            onClick={onDelete}
            className="ml-2 h-9 w-9 rounded-full bg-white/90 text-[#b33a3a] flex items-center justify-center hover:bg-[#b33a3a] hover:text-white transition-colors shrink-0"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 truncate">
            {p.categories?.[0] || p.garmentType || 'Uncategorized'}
          </p>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ring-1 ring-inset shrink-0 ${TONE[meta.tone]}`}>
            <MetaIcon size={9} /> {stock}
          </span>
        </div>

        <h3 className="font-serif text-lg text-[#1A1715] leading-tight line-clamp-2 mb-2">
          {p.name}
        </h3>

        {p.subtitle && (
          <p className="text-[11px] text-[#1A1715]/50 line-clamp-1 mb-3">{p.subtitle}</p>
        )}

        <div className="mt-auto pt-3 border-t border-[#1A1715]/5 flex items-end justify-between">
          <div>
            <p className="font-serif text-xl text-[#1A1715] flex items-center gap-0.5">
              <IndianRupee size={14} className="text-[#1A1715]/40" />
              {formatINR(p.price).replace('₹', '')}
            </p>
            {hasCompare && (
              <p className="text-[10px] text-[#1A1715]/40 line-through mt-0.5">
                {formatINR(p.compareAt)}
              </p>
            )}
          </div>
          <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${
            p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {p.isActive ? 'Active' : 'Hidden'}
          </span>
        </div>

        {/* Mobile action row — always visible on small screens */}
        <div className="sm:hidden mt-3 pt-3 border-t border-[#1A1715]/5 flex gap-2">
          <Link
            to={`/admin/products/${p._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[10px] font-bold uppercase tracking-wider"
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={(e) => { e.preventDefault(); onDuplicate(); }}
            className="h-9 w-9 rounded-full bg-[#C8A97E]/20 text-[#8f6c2e] flex items-center justify-center"
            title="Duplicate"
          >
            <Copy size={13} />
          </button>
          <button
            onClick={onDelete}
            className="h-9 w-9 rounded-full bg-rose-50 text-[#b33a3a] flex items-center justify-center"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}