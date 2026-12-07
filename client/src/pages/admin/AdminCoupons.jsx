import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Tag, CheckCircle2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '', description: '', type: 'percent', value: 10,
    minOrderValue: 0, maxDiscount: 0, usageLimit: 0, isActive: true,
  });

  const load = async () => {
    setLoading(true);
    try {
      setCoupons(await adminService.coupons.list());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await adminService.coupons.create(form);
      toast.success('Coupon created');
      setForm({ code: '', description: '', type: 'percent', value: 10, minOrderValue: 0, maxDiscount: 0, usageLimit: 0, isActive: true });
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    await adminService.coupons.remove(id);
    toast.success('Deleted');
    load();
  };

  const toggle = async (c) => {
    await adminService.coupons.update(c._id, { isActive: !c.isActive });
    load();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="font-serif text-4xl text-[#1A1715]">Coupons</h1>
      <p className="text-sm text-[#1A1715]/50 mt-1">{coupons.length} active promotions</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] items-start">
        
        {/* Coupon List */}
        <div className="overflow-x-auto rounded-2xl border border-[#1A1715]/10 bg-[#FCFAF5] shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#EBE4D8]/50 text-left text-[11px] font-bold uppercase tracking-widest text-[#1A1715]/60 border-b border-[#1A1715]/10">
              <tr>
                <th className="px-6 py-5">Code & Rule</th>
                <th className="px-6 py-5">Usage</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan="4" className="px-6 py-12 text-center text-[#1A1715]/40 animate-pulse">Loading coupons...</td></tr>}
              {!loading && coupons.length === 0 && <tr><td colSpan="4" className="px-6 py-12 text-center text-[#1A1715]/40">No coupons found. Create one to get started.</td></tr>}
              <AnimatePresence>
                {coupons.map((c) => (
                  <motion.tr key={c._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[#1A1715]/5 last:border-0 hover:bg-white transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-[#1A1715]/5 flex items-center justify-center text-[#1A1715]/40 group-hover:text-[#b33a3a] transition-colors">
                          <Tag size={18} />
                        </div>
                        <div>
                          <p className="font-bold tracking-widest text-[#1A1715] flex items-center gap-2">
                            {c.code}
                            {c.description && <span className="text-[10px] font-normal text-[#1A1715]/60 bg-[#EBE4D8] px-2 py-0.5 rounded-full">{c.description}</span>}
                          </p>
                          <p className="text-[11px] text-[#1A1715]/50 mt-1">
                            {c.type === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} off`}
                            {c.maxDiscount > 0 && c.type === 'percent' && ` (max ${formatINR(c.maxDiscount)})`}
                            {c.minOrderValue > 0 && ` · min ${formatINR(c.minOrderValue)}`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-[#1A1715]/60">
                      {c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ' / ∞'}
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => toggle(c)} className={`px-3 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold transition-colors ${c.isActive ? 'bg-green-500/10 text-green-700' : 'bg-[#1A1715]/10 text-[#1A1715]/50'}`}>
                        {c.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => remove(c._id)} className="p-2.5 rounded-full hover:bg-[#b33a3a]/10 text-[#1A1715]/30 hover:text-[#b33a3a] transition-colors opacity-0 group-hover:opacity-100" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Create Form */}
        <form onSubmit={submit} className="bg-[#FCFAF5] rounded-2xl p-6 md:p-8 space-y-4 border border-[#1A1715]/5 shadow-sm sticky top-10">
          <h3 className="font-serif text-2xl mb-4 border-b border-[#1A1715]/10 pb-4 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-[#b33a3a]" /> Create Promo
          </h3>
          
          <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CODE (e.g. WELCOME10)" className="input bg-[#F7F3EC] font-bold tracking-widest text-sm" />
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description (optional)" className="input bg-[#F7F3EC] text-sm" />
          
          <div className="grid grid-cols-2 gap-3">
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input bg-[#F7F3EC] font-medium cursor-pointer">
              <option value="percent">Percentage %</option>
              <option value="flat">Flat Amount ₹</option>
            </select>
            <input type="number" min="0" required value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} placeholder="Value" className="input bg-[#F7F3EC]" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })} placeholder="Min order ₹" className="input bg-[#F7F3EC]" />
            <input type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} placeholder="Max discount ₹" className="input bg-[#F7F3EC]" />
          </div>
          
          <input type="number" min="0" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} placeholder="Usage limit (0 = Unlimited)" className="input bg-[#F7F3EC]" />
          
          <button className="btn-primary w-full mt-6 py-3">Create Coupon</button>
        </form>
      </div>
    </motion.div>
  );
}