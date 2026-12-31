import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, ChevronDown, ChevronUp, Search, Phone, Mail,
  Truck, Package, CheckCircle2, XCircle, Clock, CreditCard,
  IndianRupee, Hash, CalendarDays, Copy, Check, RefreshCw,
  Sparkles, X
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
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-24 space-y-8">

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#b33a3a] mb-2.5 flex items-center gap-2">
            <span className="h-px w-6 bg-[#b33a3a]/50" />
            Fulfillment · Operations
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide leading-none">
              Orders<span className="text-[#b33a3a]">.</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[11px] font-bold tracking-wider shadow-md">
              <Sparkles size={11} className="text-[#C8A97E]" />
              {data.pagination.total} Total
            </span>
          </div>
          <p className="text-sm text-[#1A1715]/55 mt-3">
            Track fulfillment, delivery, and Shiprocket sync — all in one view.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order, AWB, customer, city..."
              className="pl-11 pr-10 h-12 w-72 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-all shadow-sm focus:shadow-md"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#EBE4D8] text-[#1A1715]/60 hover:bg-[#1A1715] hover:text-[#F7F3EC] transition-colors flex items-center justify-center"
              >
                <X size={12} />
              </button>
            )}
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
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-[2rem] bg-[#FCFAF5] border border-[#1A1715]/5 animate-pulse overflow-hidden">
              <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="h-12 bg-[#EBE4D8] rounded-xl" />
                <div className="h-12 bg-[#EBE4D8] rounded-xl" />
                <div className="h-12 bg-[#EBE4D8] rounded-xl" />
                <div className="h-12 bg-[#EBE4D8] rounded-xl" />
              </div>
              <div className="px-6 pb-6 flex justify-between items-center">
                <div className="h-4 w-64 bg-[#EBE4D8] rounded-full" />
                <div className="h-10 w-32 bg-[#EBE4D8] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="relative text-center py-20 bg-[#FCFAF5] rounded-[2rem] border border-dashed border-[#1A1715]/20 overflow-hidden">
          <div className="pointer-events-none absolute -inset-8 bg-gradient-to-br from-[#C8A97E]/10 to-transparent rounded-[40px] blur-2xl" />
          <div className="relative">
            <div className="h-16 w-16 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-4 ring-4 ring-[#EBE4D8]/60">
              <Package size={28} />
            </div>
            <p className="font-serif text-2xl text-[#1A1715]">No orders found</p>
            <p className="text-sm text-[#1A1715]/55 mt-2 max-w-sm mx-auto">
              {query ? 'Try a different search term or clear the search.' : 'Orders will appear here once customers check out.'}
            </p>
            {query && (
              <button
                onClick={() => setQuery('')}
                className="mt-5 px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/60 hover:text-[#1A1715] hover:bg-[#EBE4D8] border border-[#1A1715]/10 transition-colors"
              >
                Clear search
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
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
                  whileHover={{ y: -3 }}
                  className="relative bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] shadow-sm hover:shadow-xl transition-shadow overflow-hidden group"
                >
                  {/* ambient corner */}
                  <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#C8A97E]/[0.06] blur-2xl" />

                  {/* Top row */}
                  <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr_1.1fr_auto] gap-5 items-start relative">

                    {/* Order ID + date */}
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-2xl bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center shrink-0 group-hover:bg-[#b33a3a] transition-colors relative">
                          <Hash size={16} className="text-[#C8A97E]" />
                          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#FCFAF5]" />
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

                    {/* Customer */}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-2">Customer</p>
                      <div className="flex items-start gap-2.5">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#EBE4D8] to-[#DCD1B8] flex items-center justify-center text-[#1A1715] font-serif text-sm shrink-0 shadow-inner">
                          {(o.user?.name || addr.fullName || 'G').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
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
                      </div>
                    </div>

                    {/* Delivery address */}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-2 flex items-center gap-1">
                        <MapPin size={11} className="text-[#b33a3a]" /> Deliver To
                      </p>
                      {addr.line1 ? (
                        <div className="bg-gradient-to-br from-[#EBE4D8]/70 to-[#E5D9C5]/50 rounded-2xl p-3.5 border border-[#1A1715]/5">
                          <p className="text-xs font-medium text-[#1A1715] leading-snug line-clamp-2">
                            {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}
                          </p>
                          <p className="text-[11px] text-[#1A1715]/60 mt-1">
                            {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleExpand(o._id)}
                            className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#b33a3a] hover:text-[#1A1715] transition-colors bg-white/60 hover:bg-white px-2.5 py-1 rounded-full border border-[#b33a3a]/10"
                          >
                            {isOpen ? 'Hide details' : 'Full address'}
                            {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#1A1715]/40 italic">No address on file</span>
                      )}
                    </div>

                    {/* Total + payment */}
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-2">Total</p>
                      <p className="font-serif text-3xl text-[#1A1715] flex items-center justify-end gap-1 leading-none">
                        <IndianRupee size={16} className="text-[#1A1715]/40 italic" />
                        {formatINR(o.total).replace('₹', '')}
                      </p>
                      <span
                        className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${
                          o.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-400/20'
                            : 'bg-[#b33a3a]/10 text-[#b33a3a] ring-[#b33a3a]/20'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${o.paymentStatus === 'paid' ? 'bg-emerald-500' : 'bg-[#b33a3a]'}`} />
                        <CreditCard size={11} /> {o.paymentMethod} · {o.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Timeline + controls */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-wrap items-center gap-4 justify-between border-t border-[#1A1715]/10 pt-5 relative">
                    <div className="flex-1 min-w-[280px]">
                      <Timeline status={o.status} />
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Shiprocket AWB badge OR sync button */}
                      {o.awbCode ? (
                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 ring-1 ring-inset ring-emerald-400/30 shadow-sm">
                          <div className="h-6 w-6 rounded-full bg-emerald-500/15 flex items-center justify-center">
                            <Truck size={12} className="text-emerald-700" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {o.courierName || 'Shiprocket'}
                          </span>
                          <span className="h-3 w-px bg-emerald-300" />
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
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C8A97E] text-[#1A1715] hover:bg-[#1A1715] hover:text-[#F7F3EC] transition-colors disabled:opacity-40 shadow-sm"
                        >
                          <RefreshCw size={11} className={syncing === o._id ? 'animate-spin' : ''} />
                          {syncing === o._id ? 'Syncing…' : 'Sync Shiprocket'}
                        </button>
                      )}

                      {/* Status selector */}
                      <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full ring-1 ring-inset shadow-sm ${meta.ring} ${meta.bg}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                        <select
                          value={o.status}
                          onChange={(e) => changeStatus(o._id, e.target.value)}
                          className={`bg-transparent text-[10px] font-bold uppercase tracking-wider outline-none cursor-pointer pr-1 ${meta.text}`}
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
                        className="overflow-hidden border-t border-[#1A1715]/10 bg-gradient-to-br from-[#EBE4D8]/40 to-[#E5D9C5]/30"
                      >
                        <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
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
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: data.pagination.pages }).map((_, i) => {
            const active = data.pagination.page === i + 1;
            return (
              <button
                key={i}
                onClick={() => load(i + 1, status)}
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

// ── Subcomponents ──────────────────────────────────────────────

function FilterChip({ active, onClick, count, icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${
        active
          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md scale-[1.03]'
          : 'bg-[#FCFAF5] text-[#1A1715]/60 hover:bg-[#EBE4D8] hover:text-[#1A1715] border border-[#1A1715]/10'
      }`}
    >
      {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C8A97E] shadow-[0_0_8px_#C8A97E]" />}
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
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 ring-1 ring-inset ring-rose-400/20 px-3 py-2 rounded-full w-fit">
        <XCircle size={14} /> Order cancelled
      </div>
    );
  }
  const currentIdx = TIMELINE.indexOf(status);
  const progressPct = currentIdx < 0 ? 0 : (currentIdx / (TIMELINE.length - 1)) * 100;

  return (
    <div className="relative">
      {/* Progress rail */}
      <div className="absolute left-[14px] right-[14px] top-3 h-[2px] bg-[#EBE4D8] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full bg-[#1A1715]"
        />
      </div>

      <div className="flex items-center gap-0 relative">
        {TIMELINE.map((step, i) => {
          const meta = STATUS_META[step];
          const done = i <= currentIdx;
          const current = i === currentIdx;
          return (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div className={`h-7 w-7 rounded-full flex items-center justify-center transition-all relative z-10 ${
                  done ? 'bg-[#1A1715] text-[#F7F3EC]' : 'bg-[#EBE4D8] text-[#1A1715]/30'
                } ${current ? 'ring-4 ring-[#C8A97E]/30 scale-110' : ''}`}>
                  <meta.icon size={12} />
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider ${
                  done ? 'text-[#1A1715]' : 'text-[#1A1715]/30'
                }`}>
                  {meta.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailBlock({ label, value }) {
  return (
    <div className="bg-white/60 rounded-2xl p-3.5 border border-[#1A1715]/5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mb-1">{label}</p>
      <p className="text-[#1A1715] font-medium break-words text-sm">{value || '—'}</p>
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
    <div className="flex items-center gap-2 bg-[#F7F3EC] rounded-full pl-3 pr-1 py-1 border border-[#1A1715]/10 focus-within:border-[#1A1715] focus-within:bg-white transition-colors shadow-sm">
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