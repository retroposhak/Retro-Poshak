import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [data, setData] = useState({ orders: [], pagination: { page: 1, pages: 1 } });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (page = 1, s = status) => {
    setLoading(true);
    try {
      const res = await adminService.orders.list({ status: s, page, limit: 20 });
      setData(res);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1, status); /* eslint-disable-next-line */ }, [status]);

  const changeStatus = async (id, next) => {
    try {
      await adminService.orders.updateStatus(id, next);
      toast.success(`Order marked ${next}`);
      load(data.pagination.page, status);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="font-serif text-4xl text-[#1A1715]">Orders</h1>
      <p className="text-sm text-[#1A1715]/50 mt-1">{data.pagination.total} total orders</p>

      <div className="mt-8 flex gap-2 flex-wrap pb-6 border-b border-[#1A1715]/10">
        <button onClick={() => setStatus('')} className={`px-5 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${!status ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md' : 'bg-[#FCFAF5] text-[#1A1715]/50 hover:bg-[#EBE4D8]'}`}>All Orders</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-5 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] capitalize transition-all ${status === s ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md' : 'bg-[#FCFAF5] text-[#1A1715]/50 hover:bg-[#EBE4D8]'}`}>{s}</button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#1A1715]/10 bg-[#FCFAF5] shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#EBE4D8]/50 text-left text-[11px] font-bold uppercase tracking-widest text-[#1A1715]/60 border-b border-[#1A1715]/10">
            <tr>
              <th className="px-6 py-5">Order</th>
              <th className="px-6 py-5">Customer</th>
              <th className="px-6 py-5">Total</th>
              <th className="px-6 py-5">Payment</th>
              <th className="px-6 py-5">Fulfillment</th>
              <th className="px-6 py-5 text-right">Tracking</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="6" className="px-6 py-12 text-center text-[#1A1715]/40 animate-pulse">Loading orders...</td></tr>}
            {!loading && data.orders.length === 0 && <tr><td colSpan="6" className="px-6 py-12 text-center text-[#1A1715]/40">No orders found.</td></tr>}
            
            <AnimatePresence>
              {data.orders.map((o) => (
                <motion.tr key={o._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[#1A1715]/5 last:border-0 hover:bg-white transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#1A1715] tracking-wide">#{o.orderId}</p>
                    <p className="text-[10px] text-[#1A1715]/50 font-cond uppercase tracking-widest mt-1">{new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-[#1A1715]">{o.user?.name || 'Guest'}</p>
                    <p className="text-[11px] text-[#1A1715]/50 mt-0.5">{o.user?.email || '—'}</p>
                  </td>
                  <td className="px-6 py-4 font-medium text-[#1A1715]">{formatINR(o.total)}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBE4D8]/50 text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/70">
                      {o.paymentMethod} · <span className={o.paymentStatus === 'paid' ? 'text-green-700' : 'text-[#b33a3a]'}>{o.paymentStatus}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o._id, e.target.value)}
                      className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider cursor-pointer rounded-full border-0 ring-1 ring-inset outline-none appearance-none ${
                        o.status === 'delivered' ? 'bg-green-500/10 text-green-700 ring-green-500/20' :
                        o.status === 'cancelled' ? 'bg-[#b33a3a]/10 text-[#b33a3a] ring-[#b33a3a]/20' :
                        'bg-[#EBE4D8] text-[#1A1715] ring-[#1A1715]/10'
                      }`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <TrackingInput
                      value={o.trackingNumber}
                      onSave={(v) => adminService.orders.updateTracking(o._id, v).then(() => toast.success('Tracking saved')).catch(() => toast.error('Failed'))}
                    />
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {data.pagination.pages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: data.pagination.pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => load(i + 1, status)}
              className={`h-10 min-w-[40px] rounded-full text-sm font-medium transition-all duration-300 ${
                data.pagination.page === i + 1 ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md scale-105' : 'bg-[#FCFAF5] text-[#1A1715]/60 hover:bg-[#EBE4D8] border border-[#1A1715]/10'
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

function TrackingInput({ value, onSave }) {
  const [v, setV] = useState(value || '');
  return (
    <div className="flex items-center justify-end gap-2">
      <input
        placeholder="Add tracking #"
        value={v}
        onChange={(e) => setV(e.target.value)}
        className="px-3 py-1.5 text-xs w-32 bg-[#F7F3EC] border border-[#1A1715]/10 rounded-md focus:bg-white focus:border-[#1A1715] outline-none transition-colors"
      />
      <button onClick={() => onSave(v)} className="text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/50 hover:text-[#1A1715] bg-[#EBE4D8] px-2.5 py-1.5 rounded-md transition-colors">
        Save
      </button>
    </div>
  );
}