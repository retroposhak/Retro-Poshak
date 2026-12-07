import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Image as ImageIcon } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const resolveImage = (src) => {
  if (!src) return null;
  const clean = src.replace(/^\/+/, '');
  return clean.startsWith('http') || clean.startsWith('assets') ? `/${clean}` : `/${clean}`; 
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

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-8">
        <div>
          <h1 className="font-serif text-4xl text-[#1A1715]">Products</h1>
          <p className="text-sm text-[#1A1715]/50 mt-1">{data.pagination.total} items in catalog</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary flex items-center gap-2 group px-6 py-3">
          <Plus size={16} className="transition-transform group-hover:rotate-90" /> 
          <span>New Product</span>
        </Link>
      </div>

      <div className="mb-6">
        <form
          onSubmit={(e) => { e.preventDefault(); load(1); }}
          className="flex gap-3 max-w-md relative group"
        >
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors">
            <Search size={16} />
          </div>
          <input 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="Search products..." 
            className="input pl-11 h-12 shadow-sm rounded-full bg-[#FCFAF5]" 
          />
          <button className="btn-ghost rounded-full px-6 whitespace-nowrap shadow-sm">Search</button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#1A1715]/10 bg-[#FCFAF5] shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#EBE4D8]/50 text-left text-[11px] font-bold uppercase tracking-widest text-[#1A1715]/60 border-b border-[#1A1715]/10">
            <tr>
              <th className="px-6 py-5">Product Details</th>
              <th className="px-6 py-5">Price</th>
              <th className="px-6 py-5">Inventory</th>
              <th className="px-6 py-5">Status</th>
              <th className="px-6 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="5" className="px-6 py-12 text-center text-[#1A1715]/40 animate-pulse">Loading catalog...</td></tr>
            )}
            {!loading && data.items.length === 0 && (
              <tr><td colSpan="5" className="px-6 py-12 text-center text-[#1A1715]/40">No products found.</td></tr>
            )}
            <AnimatePresence>
              {data.items.map((p) => {
                const stock = p.variants?.reduce((s, v) => s + v.stock, 0) || 0;
                return (
                  <motion.tr 
                    key={p._id} 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="border-b border-[#1A1715]/5 last:border-0 hover:bg-white transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-12 rounded-lg bg-[#EBE4D8] border border-[#1A1715]/5 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {p.images?.[0] ? (
                            <img 
                              src={resolveImage(p.images[0])} 
                              alt="" 
                              className="h-full w-full object-cover transition-transform group-hover:scale-110 duration-500" 
                              onError={(e) => { 
                                e.target.style.display = 'none'; 
                                e.target.nextSibling.style.display = 'block'; 
                              }} 
                            />
                          ) : null}
                          <ImageIcon size={18} className="text-[#1A1715]/20 hidden" />
                        </div>
                        <div>
                          <p className="font-serif text-lg text-[#1A1715]">{p.name}</p>
                          <p className="text-[10px] text-[#1A1715]/50 font-cond uppercase tracking-widest mt-1">{p.categories?.[0] || 'Uncategorized'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-[#1A1715]">{formatINR(p.price)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        stock === 0 ? 'bg-[#b33a3a]/10 text-[#b33a3a]' : stock < 10 ? 'bg-[#C8A97E]/20 text-[#8f6c2e]' : 'bg-green-500/10 text-green-700'
                      }`}>
                        {stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        p.isActive ? 'bg-[#1A1715]/5 text-[#1A1715]/60' : 'bg-[#b33a3a]/10 text-[#b33a3a]'
                      }`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link to={`/admin/products/${p._id}`} className="p-2.5 rounded-full hover:bg-[#EBE4D8] text-[#1A1715]/40 hover:text-[#1A1715] transition-colors" title="Edit">
                          <Pencil size={16} />
                        </Link>
                        <button onClick={() => remove(p._id, p.name)} className="p-2.5 rounded-full hover:bg-[#b33a3a]/10 text-[#1A1715]/40 hover:text-[#b33a3a] transition-colors" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {data.pagination.pages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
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