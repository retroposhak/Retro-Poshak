import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, User, Mail, Phone, CalendarDays, Users,
  UserCheck, UserPlus, Copy, Check, Sparkles, X
} from 'lucide-react';
import { adminService } from '../../services/adminService';

// Deterministic pastel gradient from a name/email
const AVATAR_GRADIENTS = [
  'from-rose-200 to-rose-400',
  'from-amber-200 to-amber-400',
  'from-emerald-200 to-emerald-400',
  'from-sky-200 to-sky-400',
  'from-indigo-200 to-indigo-400',
  'from-fuchsia-200 to-fuchsia-400',
  'from-teal-200 to-teal-400',
  'from-orange-200 to-orange-400',
];

const gradientFor = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
};

const initialsOf = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase() || '').join('') || '?';

const relativeDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const now = new Date();
  const days = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
};

export default function AdminUsers() {
  const [data, setData] = useState({ users: [], pagination: { page: 1, pages: 1 } });
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(null);

  const load = async (page = 1, search = q) => {
    setLoading(true);
    try {
      const res = await adminService.users.list({ q: search, page, limit: 20 });
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* ignore */ }
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data.users;
    return data.users.filter((u) =>
      [u.name, u.email, u.phone].filter(Boolean).some((v) =>
        String(v).toLowerCase().includes(term)
      )
    );
  }, [data.users, q]);

  const summary = useMemo(() => {
    const now = Date.now();
    const week = 7 * 24 * 60 * 60 * 1000;
    const month = 30 * 24 * 60 * 60 * 1000;
    let newThisWeek = 0, newThisMonth = 0, withPhone = 0;
    data.users.forEach((u) => {
      const t = new Date(u.createdAt).getTime();
      if (now - t <= week) newThisWeek++;
      if (now - t <= month) newThisMonth++;
      if (u.phone) withPhone++;
    });

    const total = data.pagination.total || data.users.length;
    return {
      total,
      newThisWeek,
      newThisMonth,
      withPhone,
      pctWeek: total ? Math.round((newThisWeek / total) * 100) : 0,
      pctMonth: total ? Math.round((newThisMonth / total) * 100) : 0,
      pctPhone: total ? Math.round((withPhone / total) * 100) : 0,
    };
  }, [data.users, data.pagination.total]);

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
            Community · Directory
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide leading-none">
              Customers<span className="text-[#b33a3a]">.</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[11px] font-bold tracking-wider shadow-md">
              <Sparkles size={11} className="text-[#C8A97E]" />
              {data.pagination.total} Members
            </span>
          </div>
          <p className="text-sm text-[#1A1715]/55 mt-3">
            Your growing community — search, copy contact info, and review join dates.
          </p>
        </div>

        <div className="relative group w-full sm:w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full pl-11 pr-10 h-12 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-all shadow-sm focus:shadow-md placeholder:text-[#1A1715]/40"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#EBE4D8] text-[#1A1715]/60 hover:bg-[#1A1715] hover:text-[#F7F3EC] transition-colors flex items-center justify-center"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Total Customers"
          value={summary.total}
          tone="ink"
          caption="active directory"
          pct={100}
        />
        <SummaryCard
          icon={UserPlus}
          label="New This Week"
          value={summary.newThisWeek}
          tone="emerald"
          caption={summary.newThisWeek ? `${summary.pctWeek}% growth` : 'quiet week'}
          pct={summary.pctWeek}
        />
        <SummaryCard
          icon={Sparkles}
          label="New This Month"
          value={summary.newThisMonth}
          tone="amber"
          caption={summary.newThisMonth ? `${summary.pctMonth}% growth` : 'waiting'}
          pct={summary.pctMonth}
        />
        <SummaryCard
          icon={Phone}
          label="With Phone"
          value={summary.withPhone}
          tone="sky"
          caption={summary.withPhone ? `${summary.pctPhone}% verified` : 'no numbers yet'}
          pct={summary.pctPhone}
        />
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="rounded-[2rem] bg-[#FCFAF5] border border-[#1A1715]/5 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-2xl bg-[#EBE4D8]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 bg-[#EBE4D8] rounded" />
                  <div className="h-2 w-1/2 bg-[#EBE4D8] rounded" />
                </div>
              </div>
              <div className="h-8 w-full bg-[#EBE4D8] rounded-xl mb-2" />
              <div className="h-8 w-full bg-[#EBE4D8] rounded-xl" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="relative text-center py-24 bg-[#FCFAF5] rounded-[2rem] border border-dashed border-[#1A1715]/20 overflow-hidden">
          <div className="pointer-events-none absolute -inset-8 bg-gradient-to-br from-[#C8A97E]/10 to-transparent rounded-[40px] blur-2xl" />
          <div className="relative">
            <div className="h-20 w-20 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-5 ring-4 ring-[#EBE4D8]/60">
              <Users size={32} />
            </div>
            <p className="font-serif text-2xl text-[#1A1715]">
              {q ? 'No customers match' : 'No customers yet'}
            </p>
            <p className="text-sm text-[#1A1715]/55 mt-2 max-w-sm mx-auto">
              {q ? 'Try a different search term or clear filters.' : 'Customers will appear here after their first sign-up.'}
            </p>
            {q && (
              <button
                onClick={() => setQ('')}
                className="mt-5 px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/60 hover:text-[#1A1715] hover:bg-[#EBE4D8] border border-[#1A1715]/10 transition-colors"
              >
                Clear search
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((u, idx) => (
              <CustomerCard
                key={u.id || u._id || u.email}
                user={u}
                index={idx}
                copied={copied}
                onCopy={copyToClipboard}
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

const TONE = {
  ink:     'bg-[#1A1715]/5 text-[#1A1715]/70 ring-[#1A1715]/10',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-400/20',
  amber:   'bg-amber-50 text-amber-700 ring-amber-400/20',
  sky:     'bg-sky-50 text-sky-700 ring-sky-400/20',
};

const TONE_BARS = {
  ink:     'bg-[#1A1715]',
  emerald: 'bg-emerald-500',
  amber:   'bg-amber-400',
  sky:     'bg-sky-500',
};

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

function CustomerCard({ user: u, index, copied, onCopy }) {
  const gradient = gradientFor(u.email || u.name || '');
  const initials = initialsOf(u.name);
  const uid = u.id || u._id || u.email;
  const joinDate = new Date(u.createdAt).toLocaleDateString('en-IN', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.03, duration: 0.4 }}
      whileHover={{ y: -6 }}
      className="group relative bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] p-5 shadow-sm hover:shadow-xl transition-shadow flex flex-col overflow-hidden"
    >
      {/* Ambient corner blob on hover */}
      <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#C8A97E]/[0.08] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Top row: avatar + name */}
      <div className="flex items-start gap-3 mb-4 relative">
        <div className="relative shrink-0">
          <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-[#1A1715] font-serif text-lg shadow-sm ring-4 ring-white/40`}>
            {initials}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-[#FCFAF5]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg text-[#1A1715] leading-tight truncate group-hover:text-[#b33a3a] transition-colors">
            {u.name || 'Unnamed'}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-1 flex items-center gap-1">
            <CalendarDays size={10} /> Joined {joinDate}
          </p>
        </div>
      </div>

      {/* Contact rows */}
      <div className="space-y-2 mb-4 relative">
        <ContactRow
          icon={Mail}
          value={u.email}
          onCopy={() => onCopy(u.email, `${uid}-email`)}
          copied={copied === `${uid}-email`}
        />
        <ContactRow
          icon={Phone}
          value={u.phone || 'No phone provided'}
          muted={!u.phone}
          onCopy={u.phone ? () => onCopy(u.phone, `${uid}-phone`) : undefined}
          copied={copied === `${uid}-phone`}
        />
      </div>

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-[#1A1715]/10 flex items-center justify-between relative">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40">
          {relativeDate(u.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/50 group-hover:text-[#b33a3a] transition-colors bg-[#EBE4D8]/60 group-hover:bg-[#b33a3a]/10 px-2.5 py-1 rounded-full">
          <UserCheck size={11} /> Customer
        </span>
      </div>
    </motion.div>
  );
}

function ContactRow({ icon: Icon, value, muted, onCopy, copied }) {
  return (
    <div className={`flex items-center gap-2 rounded-xl px-3 py-2 transition-colors ${
      muted ? 'bg-[#EBE4D8]/30' : 'bg-[#EBE4D8]/55 hover:bg-[#EBE4D8]'
    }`}>
      <Icon size={13} className={`shrink-0 ${muted ? 'text-[#1A1715]/30' : 'text-[#1A1715]/55'}`} />
      <span className={`text-xs truncate flex-1 ${muted ? 'text-[#1A1715]/40 italic' : 'text-[#1A1715] font-medium'}`}>
        {value}
      </span>
      {onCopy && !muted && (
        <button
          type="button"
          onClick={onCopy}
          className="p-1.5 rounded-lg text-[#1A1715]/35 hover:text-[#1A1715] hover:bg-white transition-colors shrink-0"
          title="Copy"
        >
          {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
        </button>
      )}
    </div>
  );
}