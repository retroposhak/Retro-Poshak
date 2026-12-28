import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, ChevronDown, ChevronUp, Search, Phone, Mail,
  Truck, Package, CheckCircle2, XCircle, Clock, CreditCard,
  IndianRupee, Hash, CalendarDays, Copy, Check, RefreshCw
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const STATUS_META = {
  pending:   { label: 'Pending',   icon: Clock,        ring: 'ring-amber-400/30',  bg: 'bg-amber-50',   text: 'text-amber-700',  dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, ring: 'ring-sky-400/30',    bg: 'bg-sky-50',     text: 'text-sky-700',    dot: 'bg-sky-400' },
  shipped:   { label: 'Shipped',   icon: Truck,        ring: 'ring-indigo-400/30', bg: 'bg-indigo-50',  text: 'text-indigo-700', dot: 'bg-indigo-400' },
  delivered: { label: 'Delivered', icon: CheckCircle2, ring: 'ring-emerald-400/30',bg: 'bg-emerald-50', text: 'text-emerald-700',dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', icon: XCircle,      ring: 'ring-rose-400/30',   bg: 'bg-rose-50',    text: 'text-rose-700',   dot: 'bg-rose-500' },
};

const TIMELINE = ['pending', 'confirmed', 'shipped', 'delivered'];

export default function AdminOrders() {
  const [data, setData] = useState({ orders: [], pagination: { page: 1, pages: 1 } });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(null);
  const [syncing, setSyncing] = useState(null);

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

  // NEW — manual Shiprocket sync
  const syncShiprocket = async (id) => {
    setSyncing(id);
    try {
      const res = await adminService.orders.syncShiprocket(id);
      if (res.awbCode) {
        toast.success(`AWB ${res.awbCode} assigned`);
      } else {
        toast.success('Sent to Shiprocket — AWB pending');
      }
      load(data.pagination.page, status);
    } catch (err) {
      toast.error(err?.message || 'Sync failed');
    } finally {
      setSyncing(null);
    }
  };

  const toggleExpand = (id) => setExpanded((prev) => (prev === id ? null : id));

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* ignore */ }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.orders;
    return data.orders.filter((o) => {
      const addr = o.shippingAddress || {};
      return [
        o.orderId, o.user?.name, o.user?.email, addr.fullName,
        addr.city, addr.pincode, addr.state, addr.phone,
        o.awbCode, o.trackingNumber,
      ].some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [data.orders, query]);

  const counts = useMemo(() => {
    const c = { all: data.orders.length };
    STATUSES.forEach((s) => { c[s] = data.orders.filter((o) => o.status === s).length; });
    return c;
  }, [data.orders]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide">
            Orders<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {data.pagination.total} total orders · manage fulfillment & delivery
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order, AWB, customer, city..."
              className="pl-11 pr-4 h-12 w-64 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-colors shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Status filter chips */}
      <div className="flex gap-2 flex-wrap pb-6 border-b border-[#1A1715]/10">
        <FilterChip active={!status} onClick={() => setStatus('')} count={counts.all}>
          All Orders
        </FilterChip>
        {STATUSES.map((s) => {
          const meta = STATUS_META[s];
          const Icon = meta.icon;
          return (
            <FilterChip
              key={s}
              active={status === s}
              onClick={() => setStatus(s)}
              count={counts[s]}
              icon={<Icon size={13} />}
            >
              {meta.label}
            </FilterChip>
          );
        })}
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#FCFAF5] border border-[#1A1715]/5 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-16 text-center py-20 bg-[#FCFAF5] rounded-3xl border border-[#1A1715]/10">
          <div className="h-16 w-16 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-4">
            <Package size={28} />
          </div>
          <p className="font-serif text-xl text-[#1A1715]">No orders found</p>
          <p className="text-xs text-[#1A1715]/50 mt-1">
            {query ? 'Try a different search term.' : 'Orders will appear here once customers check out.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((o, idx) => {
              const addr = o.shippingAddress || {};
              const meta = STATUS_META[o.status] || STATUS_META.pending;
              const isOpen = expanded === o._id;
              return (
                <motion.div
                  key={o._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ delay: idx * 0.03, duration: 0.4 }}
                  className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden group"
                >
                  {/* Top row */}
                  <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr_1.1fr_auto] gap-5 items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-2xl bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center shrink-0">
                          <Hash size={16} />
                        </div>
                        <div className="min-w-0">
                          <button
                            onClick={() => copyToClipboard(`#${o.orderId}`, o._id)}
                            className="font-bold text-[#1A1715] tracking-wide hover:text-[#b33a3a] transition-colors inline-flex items-center gap-1.5"
                            title="Copy order ID"
                          >
                            #{o.orderId}
                            {copied === o._id
                              ? <Check size={12} className="text-emerald-600" />
                              : <Copy size={12} className="opacity-0 group-hover:opacity-40 transition-opacity" />}
                          </button>
                          <p className="text-[10px] text-[#1A1715]/50 font-cond uppercase tracking-widest mt-0.5 flex items-center gap-1">
                            <CalendarDays size={11} />
                            {new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-1.5">Customer</p>
                      <p className="font-medium text-[#1A1715] truncate">{o.user?.name || addr.fullName || 'Guest'}</p>
                      {o.user?.email && (
                        <p className="text-[11px] text-[#1A1715]/50 mt-0.5 flex items-center gap-1 truncate">
                          <Mail size={11} /> {o.user.email}
                        </p>
                      )}
                      {addr.phone && (
                        <p className="text-[11px] text-[#1A1715]/50 mt-0.5 flex items-center gap-1">
                          <Phone size={11} /> {addr.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-1.5 flex items-center gap-1">
                        <MapPin size={11} className="text-[#b33a3a]" /> Deliver To
                      </p>
                      {addr.line1 ? (
                        <div className="bg-[#EBE4D8]/50 rounded-2xl p-3 border border-[#1A1715]/5">
                          <p className="text-xs font-medium text-[#1A1715] leading-snug line-clamp-2">
                            {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}
                          </p>
                          <p className="text-[11px] text-[#1A1715]/60 mt-1">
                            {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleExpand(o._id)}
                            className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#b33a3a] hover:text-[#1A1715] transition-colors"
                          >
                            {isOpen ? 'Hide details' : 'Full address'}
                            {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#1A1715]/40 italic">No address on file</span>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-1.5">Total</p>
                      <p className="font-serif text-2xl text-[#1A1715] flex items-center justify-end gap-1">
                        <IndianRupee size={16} className="text-[#1A1715]/40" />
                        {formatINR(o.total).replace('₹', '')}
                      </p>
                      <span className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        o.paymentStatus === 'paid'
                          ? 'bg-emerald-500/10 text-emerald-700'
                          : 'bg-[#b33a3a]/10 text-[#b33a3a]'
                      }`}>
                        <CreditCard size={11} /> {o.paymentMethod} · {o.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Timeline + controls */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-wrap items-center gap-4 justify-between border-t border-[#1A1715]/5 pt-4">
                    <div className="flex-1 min-w-[280px]">
                      <Timeline status={o.status} />
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Shiprocket AWB badge */}
                      {o.awbCode ? (
                        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-50 ring-1 ring-inset ring-emerald-400/30">
                          <Truck size={13} className="text-emerald-600" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {o.courierName || 'Shiprocket'}
                          </span>
                          <button
                            onClick={() => copyToClipboard(o.awbCode, `${o._id}-awb`)}
                            className="text-[11px] font-mono font-bold text-emerald-800 hover:text-[#1A1715] transition-colors inline-flex items-center gap-1"
                            title="Copy AWB"
                          >
                            {o.awbCode}
                            {copied === `${o._id}-awb` ? <Check size={11} /> : <Copy size={10} className="opacity-40" />}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => syncShiprocket(o._id)}
                          disabled={syncing === o._id || o.status === 'cancelled'}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1A1715] text-[#F7F3EC] hover:bg-[#b33a3a] transition-colors disabled:opacity-40"
                        >
                          <RefreshCw size={11} className={syncing === o._id ? 'animate-spin' : ''} />
                          {syncing === o._id ? 'Syncing…' : 'Sync Shiprocket'}
                        </button>
                      )}

                      <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full ring-1 ring-inset ${meta.ring} ${meta.bg}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                        <select
                          value={o.status}
                          onChange={(e) => changeStatus(o._id, e.target.value)}
                          className={`bg-transparent text-[10px] font-bold uppercase tracking-wider outline-none cursor-pointer ${meta.text}`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{STATUS_META[s].label}</option>
                          ))}
                        </select>
                      </div>

                      <TrackingInput
                        value={o.trackingNumber}
                        onSave={(v) =>
                          adminService.orders.updateTracking(o._id, v)
                            .then(() => toast.success('Tracking saved'))
                            .catch(() => toast.error('Failed'))
                        }
                      />
                    </div>
                  </div>

                  {/* Expanded full address */}
                  <AnimatePresence>
                    {isOpen && addr.line1 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden border-t border-[#1A1715]/5 bg-[#EBE4D8]/30"
                      >
                        <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                          <DetailBlock label="Full Name" value={addr.fullName} />
                          <DetailBlock label="Phone" value={addr.phone} />
                          <DetailBlock label="Address Line 1" value={addr.line1} />
                          <DetailBlock label="Address Line 2" value={addr.line2 || '—'} />
                          <DetailBlock label="City" value={addr.city} />
                          <DetailBlock label="State" value={addr.state} />
                          <DetailBlock label="Pincode" value={addr.pincode} />
                          <DetailBlock label="Country" value={addr.country || 'India'} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {data.pagination.pages > 1 && (
        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: data.pagination.pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => load(i + 1, status)}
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

// ── Subcomponents ──────────────────────────────────────────────

function FilterChip({ active, onClick, count, icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${
        active
          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md'
          : 'bg-[#FCFAF5] text-[#1A1715]/60 hover:bg-[#EBE4D8] border border-[#1A1715]/10'
      }`}
    >
      {icon}
      {children}
      {count !== undefined && (
        <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[9px] ${
          active ? 'bg-[#F7F3EC]/20 text-[#F7F3EC]' : 'bg-[#1A1715]/10 text-[#1A1715]/60'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}

function Timeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 text-[11px] font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-full w-fit">
        <XCircle size={14} /> Order cancelled
      </div>
    );
  }
  const currentIdx = TIMELINE.indexOf(status);
  return (
    <div className="flex items-center gap-0">
      {TIMELINE.map((step, i) => {
        const meta = STATUS_META[step];
        const done = i <= currentIdx;
        const current = i === currentIdx;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className={`h-6 w-6 rounded-full flex items-center justify-center transition-all ${
                done ? 'bg-[#1A1715] text-[#F7F3EC]' : 'bg-[#EBE4D8] text-[#1A1715]/30'
              } ${current ? 'ring-4 ring-[#1A1715]/10 scale-110' : ''}`}>
                <meta.icon size={12} />
              </div>
              <span className={`text-[9px] font-bold uppercase tracking-wider ${
                done ? 'text-[#1A1715]' : 'text-[#1A1715]/30'
              }`}>
                {meta.label}
              </span>
            </div>
            {i < TIMELINE.length - 1 && (
              <div className={`flex-1 h-[2px] mx-1 mb-4 rounded-full transition-all ${
                i < currentIdx ? 'bg-[#1A1715]' : 'bg-[#EBE4D8]'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function DetailBlock({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-1">{label}</p>
      <p className="text-[#1A1715] font-medium break-words">{value || '—'}</p>
    </div>
  );
}

function TrackingInput({ value, onSave }) {
  const [v, setV] = useState(value || '');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await onSave(v);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="flex items-center gap-2 bg-[#F7F3EC] rounded-full pl-3 pr-1 py-1 border border-[#1A1715]/10 focus-within:border-[#1A1715] transition-colors">
      <Truck size={13} className="text-[#1A1715]/40 shrink-0" />
      <input
        placeholder="Tracking #"
        value={v}
        onChange={(e) => setV(e.target.value)}
        className="bg-transparent text-xs w-28 outline-none placeholder:text-[#1A1715]/30"
      />
      <button
        onClick={handleSave}
        className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all shrink-0 ${
          saved
            ? 'bg-emerald-500 text-white'
            : 'bg-[#1A1715] text-[#F7F3EC] hover:bg-[#b33a3a]'
        }`}
      >
        {saved ? 'Saved' : 'Save'}
      </button>
    </div>
  );
}