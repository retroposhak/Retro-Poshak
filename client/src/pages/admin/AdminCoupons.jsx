import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, Tag, CheckCircle2, Ticket, Percent, IndianRupee,
  ShoppingBag, Clock, Copy, Check, Sparkles, Power,
  Plus, Eye, Gift, ArrowRight, CalendarDays
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const TONE = {
  active:   { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-400/20', dot: 'bg-emerald-500' },
  disabled: { bg: 'bg-[#1A1715]/5', text: 'text-[#1A1715]/50', ring: 'ring-[#1A1715]/10', dot: 'bg-[#1A1715]/30' },
};

const EMPTY_FORM = {
  code: '', description: '', type: 'percent', value: 10,
  minOrderValue: 0, maxDiscount: 0, usageLimit: 0, isActive: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filter, setFilter] = useState('all'); // all | active | disabled
  const [copied, setCopied] = useState(null);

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
    if (!form.code.trim()) return toast.error('Coupon code is required');
    try {
      await adminService.coupons.create(form);
      toast.success('Coupon created');
      setForm(EMPTY_FORM);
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

  const copyCode = async (code, id) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* ignore */ }
  };

  const filtered = useMemo(() => {
    if (filter === 'active') return coupons.filter((c) => c.isActive);
    if (filter === 'disabled') return coupons.filter((c) => !c.isActive);
    return coupons;
  }, [coupons, filter]);

  const summary = useMemo(() => {
    const active = coupons.filter((c) => c.isActive).length;
    const totalUses = coupons.reduce((s, c) => s + (c.usedCount || 0), 0);
    const totalSavings = coupons.reduce((s, c) => s + (c.usedCount || 0) * (c.type === 'flat' ? c.value : 0), 0);
    return { total: coupons.length, active, totalUses, totalSavings };
  }, [coupons]);

  const formActive = form.code.trim().length > 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="pb-24">
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide">
            Coupons<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {coupons.length} promotions · create, toggle, and track redemptions
          </p>
        </div>
      </div>

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard icon={Ticket} label="Total Coupons" value={summary.total} tone="ink" />
        <SummaryCard icon={Power} label="Active Now" value={summary.active} tone="emerald" />
        <SummaryCard icon={ShoppingBag} label="Total Redemptions" value={summary.totalUses} tone="amber" />
        <SummaryCard icon={Gift} label="Flat Savings" value={formatINR(summary.totalSavings)} tone="rose" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px] items-start">
        {/* ── Left: Coupon list ── */}
        <div>
          {/* Filter tabs */}
          <div className="flex gap-2 flex-wrap mb-6 pb-4 border-b border-[#1A1715]/10">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} count={coupons.length}>
              All
            </FilterChip>
            <FilterChip active={filter === 'active'} onClick={() => setFilter('active')} count={summary.active}>
              Active
            </FilterChip>
            <FilterChip active={filter === 'disabled'} onClick={() => setFilter('disabled')} count={coupons.length - summary.active}>
              Disabled
            </FilterChip>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-3xl bg-[#FCFAF5] border border-[#1A1715]/5 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-[#FCFAF5] rounded-3xl border border-[#1A1715]/10">
              <div className="h-16 w-16 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-4">
                <Ticket size={28} />
              </div>
              <p className="font-serif text-xl text-[#1A1715]">
                {filter === 'all' ? 'No coupons yet' : `No ${filter} coupons`}
              </p>
              <p className="text-xs text-[#1A1715]/50 mt-1">
                {filter === 'all' ? 'Create your first promotion on the right.' : 'Try a different filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((c, idx) => (
                  <CouponTicket
                    key={c._id}
                    coupon={c}
                    index={idx}
                    copied={copied === c._id}
                    onCopy={() => copyCode(c.code, c._id)}
                    onToggle={() => toggle(c)}
                    onDelete={() => remove(c._id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ── Right: Create form + live preview ── */}
        <div className="sticky top-10 space-y-6">
          {/* Live preview */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1A1715] text-[#F7F3EC] rounded-3xl p-6 shadow-xl overflow-hidden relative"
          >
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#b33a3a]/20 blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-[#C8A97E]/20 blur-2xl" />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#F7F3EC]/50 mb-3 flex items-center gap-1.5">
                <Eye size={12} /> Live Preview
              </p>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-serif text-3xl tracking-widest">
                    {form.code || 'YOURCODE'}
                  </p>
                  <p className="text-xs text-[#F7F3EC]/60 mt-2">
                    {form.type === 'percent'
                      ? `${form.value}% off${form.maxDiscount > 0 ? ` (max ${formatINR(form.maxDiscount)})` : ''}`
                      : `${formatINR(form.value)} off`}
                    {form.minOrderValue > 0 && ` · min ${formatINR(form.minOrderValue)}`}
                  </p>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-[#b33a3a] flex items-center justify-center shrink-0 shadow-lg">
                  {form.type === 'percent' ? <Percent size={22} /> : <IndianRupee size={22} />}
                </div>
              </div>
              {form.description && (
                <p className="text-[11px] text-[#F7F3EC]/50 mt-3 italic">"{form.description}"</p>
              )}
            </div>
          </motion.div>

          {/* Create form */}
          <form onSubmit={submit} className="bg-[#FCFAF5] rounded-3xl p-6 md:p-8 space-y-4 border border-[#1A1715]/10 shadow-sm">
            <h3 className="font-serif text-2xl mb-2 pb-4 border-b border-[#1A1715]/10 flex items-center gap-2">
              <Sparkles size={20} className="text-[#b33a3a]" /> Create Promo
            </h3>

            <Field label="Coupon Code *">
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/\s/g, '') })}
                placeholder="WELCOME10"
                className="input bg-[#F7F3EC] font-bold tracking-widest text-sm uppercase"
              />
            </Field>

            <Field label="Description">
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Welcome offer for new customers"
                className="input bg-[#F7F3EC] text-sm"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input bg-[#F7F3EC] font-medium cursor-pointer"
                >
                  <option value="percent">Percentage %</option>
                  <option value="flat">Flat ₹</option>
                </select>
              </Field>
              <Field label="Value *">
                <input
                  type="number" min="0" required
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                  placeholder="10"
                  className="input bg-[#F7F3EC]"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Min Order ₹">
                <input
                  type="number" min="0"
                  value={form.minOrderValue}
                  onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })}
                  placeholder="0"
                  className="input bg-[#F7F3EC]"
                />
              </Field>
              <Field label="Max Discount ₹">
                <input
                  type="number" min="0"
                  value={form.maxDiscount}
                  onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
                  placeholder="0 = no cap"
                  className="input bg-[#F7F3EC]"
                />
              </Field>
            </div>

            <Field label="Usage Limit">
              <input
                type="number" min="0"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                placeholder="0 = unlimited"
                className="input bg-[#F7F3EC]"
              />
            </Field>

            <button
              type="submit"
              disabled={!formActive}
              className="btn-primary w-full mt-4 py-3 rounded-full flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus size={16} /> Create Coupon
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────

function SummaryCard({ icon: Icon, label, value, tone = 'ink' }) {
  const tones = {
    ink: 'bg-[#1A1715]/5 text-[#1A1715]/70 ring-[#1A1715]/10',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-400/20',
    amber: 'bg-amber-50 text-amber-700 ring-amber-400/20',
    rose: 'bg-rose-50 text-rose-700 ring-rose-400/20',
  };
  return (
    <div className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ring-1 ring-inset ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-serif text-[#1A1715] leading-none truncate">{value}</p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-1.5">{label}</p>
      </div>
    </div>
  );
}

function FilterChip({ active, onClick, count, children }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${
        active
          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md'
          : 'bg-[#FCFAF5] text-[#1A1715]/60 hover:bg-[#EBE4D8] border border-[#1A1715]/10'
      }`}
    >
      {children}
      <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[9px] ${
        active ? 'bg-[#F7F3EC]/20 text-[#F7F3EC]' : 'bg-[#1A1715]/10 text-[#1A1715]/60'
      }`}>
        {count}
      </span>
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50">
        {label}
      </label>
      {children}
    </div>
  );
}

function CouponTicket({ coupon: c, index, copied, onCopy, onToggle, onDelete }) {
  const meta = c.isActive ? TONE.active : TONE.disabled;
  const usagePct = c.usageLimit ? Math.min(100, Math.round((c.usedCount / c.usageLimit) * 100)) : null;
  const isPercent = c.type === 'percent';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group relative bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl shadow-sm hover:shadow-xl transition-shadow overflow-hidden"
    >
      {/* Left value stripe */}
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
        c.isActive ? 'bg-gradient-to-b from-[#b33a3a] to-[#C8A97E]' : 'bg-[#1A1715]/20'
      }`} />

      {/* Ticket notches (perforation illusion) */}
      <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F7F3EC] border border-[#1A1715]/10" />
      <div className="absolute right-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F7F3EC] border border-[#1A1715]/10" />

      <div className="flex flex-col sm:flex-row">
        {/* Value block */}
        <div className="p-5 sm:w-36 flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-2 sm:border-r sm:border-dashed sm:border-[#1A1715]/15">
          <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${
            c.isActive ? 'bg-[#b33a3a] text-white' : 'bg-[#1A1715]/10 text-[#1A1715]/40'
          } shadow-md`}>
            {isPercent ? <Percent size={18} /> : <IndianRupee size={18} />}
          </div>
          <div className="text-center sm:text-left">
            <p className="font-serif text-2xl text-[#1A1715] leading-none">
              {isPercent ? `${c.value}%` : formatINR(c.value).replace('₹', '₹')}
            </p>
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-1">
              {isPercent ? 'off' : 'flat off'}
            </p>
          </div>
        </div>

        {/* Details block */}
        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <button
                onClick={onCopy}
                className="font-bold tracking-[0.2em] text-[#1A1715] hover:text-[#b33a3a] transition-colors inline-flex items-center gap-1.5 text-lg"
                title="Copy code"
              >
                {c.code}
                {copied
                  ? <Check size={14} className="text-emerald-600" />
                  : <Copy size={13} className="opacity-0 group-hover:opacity-40 transition-opacity" />}
              </button>
              {c.description && (
                <p className="text-[11px] text-[#1A1715]/50 italic mt-0.5">"{c.description}"</p>
              )}
            </div>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ring-1 ring-inset shrink-0 ${meta.bg} ${meta.text} ${meta.ring}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {c.isActive ? 'Active' : 'Disabled'}
            </span>
          </div>

          {/* Rule chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {isPercent && c.maxDiscount > 0 && (
              <RuleChip icon={Gift}>Max {formatINR(c.maxDiscount)}</RuleChip>
            )}
            {c.minOrderValue > 0 && (
              <RuleChip icon={ShoppingBag}>Min {formatINR(c.minOrderValue)}</RuleChip>
            )}
            {!c.usageLimit && (
              <RuleChip icon={Clock}>Unlimited uses</RuleChip>
            )}
          </div>

          {/* Usage bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/50 mb-1.5">
              <span>Usage</span>
              <span className="text-[#1A1715]">
                {c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ' / ∞'}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#EBE4D8] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: usagePct === null ? '8%' : `${usagePct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 }}
                className={`h-full rounded-full ${
                  usagePct === null ? 'bg-[#C8A97E]/40' :
                  usagePct >= 90 ? 'bg-rose-500' :
                  usagePct >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 pt-3 border-t border-[#1A1715]/5 flex items-center justify-end gap-2">
            <button
              onClick={onToggle}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                c.isActive
                  ? 'bg-[#1A1715]/5 text-[#1A1715]/60 hover:bg-[#1A1715] hover:text-[#F7F3EC]'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white'
              }`}
            >
              <Power size={11} /> {c.isActive ? 'Disable' : 'Enable'}
            </button>
            <button
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/40 hover:bg-[#b33a3a] hover:text-white transition-colors"
            >
              <Trash2 size={11} /> Delete
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function RuleChip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#EBE4D8]/60 text-[10px] font-medium text-[#1A1715]/60">
      <Icon size={10} /> {children}
    </span>
  );
}