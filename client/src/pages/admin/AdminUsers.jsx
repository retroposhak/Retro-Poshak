import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, User, Mail, Phone, CalendarDays, Users,
  UserCheck, UserPlus, Copy, Check, Sparkles, ArrowUpRight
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

  // Client-side live filter
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data.users;
    return data.users.filter((u) =>
      [u.name, u.email, u.phone].filter(Boolean).some((v) =>
        String(v).toLowerCase().includes(term)
      )
    );
  }, [data.users, q]);

  // Quick stats for the summary strip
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
    return { total: data.pagination.total || data.users.length, newThisWeek, newThisMonth, withPhone };
  }, [data.users, data.pagination.total]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="pb-24">
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide">
            Customers<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {data.pagination.total} registered users · your growing community
          </p>
        </div>
        <div className="relative group w-full sm:w-72">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1715]/40 group-focus-within:text-[#1A1715] transition-colors" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full pl-11 pr-4 h-12 rounded-full bg-[#FCFAF5] border border-[#1A1715]/10 text-sm outline-none focus:border-[#1A1715] transition-colors shadow-sm placeholder:text-[#1A1715]/40"
          />
        </div>
      </div>

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard icon={Users} label="Total Customers" value={summary.total} tone="ink" />
        <SummaryCard icon={UserPlus} label="New This Week" value={summary.newThisWeek} tone="emerald" />
        <SummaryCard icon={Sparkles} label="New This Month" value={summary.newThisMonth} tone="amber" />
        <SummaryCard icon={Phone} label="With Phone" value={summary.withPhone} tone="sky" />
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="rounded-3xl bg-[#FCFAF5] border border-[#1A1715]/5 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-2xl bg-[#EBE4D8]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 bg-[#EBE4D8] rounded" />
                  <div className="h-2 w-1/2 bg-[#EBE4D8] rounded" />
                </div>
              </div>
              <div className="h-2 w-full bg-[#EBE4D8] rounded mb-2" />
              <div className="h-2 w-2/3 bg-[#EBE4D8] rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-[#FCFAF5] rounded-3xl border border-[#1A1715]/10">
          <div className="h-20 w-20 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-5">
            <Users size={32} />
          </div>
          <p className="font-serif text-2xl text-[#1A1715]">
            {q ? 'No customers match' : 'No customers yet'}
          </p>
          <p className="text-sm text-[#1A1715]/50 mt-2">
            {q ? 'Try a different search term.' : 'Customers will appear here after their first sign-up.'}
          </p>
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

const TONE = {
  ink:     'bg-[#1A1715]/5 text-[#1A1715]/70 ring-[#1A1715]/10',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-400/20',
  amber:   'bg-amber-50 text-amber-700 ring-amber-400/20',
  sky:     'bg-sky-50 text-sky-700 ring-sky-400/20',
};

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
      className="group bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl p-5 shadow-sm hover:shadow-xl transition-shadow flex flex-col"
    >
      {/* Top row: avatar + name */}
      <div className="flex items-start gap-3 mb-4">
        <div className={`relative h-12 w-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-[#1A1715] font-serif text-lg shadow-sm shrink-0`}>
          {initials}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#FCFAF5]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg text-[#1A1715] leading-tight truncate">{u.name || 'Unnamed'}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 mt-0.5 flex items-center gap-1">
            <CalendarDays size={10} /> Joined {joinDate}
          </p>
        </div>
      </div>

      {/* Contact rows */}
      <div className="space-y-2 mb-4">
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

      {/* Footer: relative join time + subtle action */}
      <div className="mt-auto pt-3 border-t border-[#1A1715]/5 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40">
          {relativeDate(u.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/40 group-hover:text-[#b33a3a] transition-colors">
          <UserCheck size={11} /> Customer
        </span>
      </div>
    </motion.div>
  );
}

function ContactRow({ icon: Icon, value, muted, onCopy, copied }) {
  return (
    <div className={`flex items-center gap-2 rounded-xl px-3 py-2 transition-colors ${
      muted ? 'bg-[#EBE4D8]/30' : 'bg-[#EBE4D8]/50 hover:bg-[#EBE4D8]'
    }`}>
      <Icon size={13} className={`shrink-0 ${muted ? 'text-[#1A1715]/30' : 'text-[#1A1715]/50'}`} />
      <span className={`text-xs truncate flex-1 ${muted ? 'text-[#1A1715]/40 italic' : 'text-[#1A1715] font-medium'}`}>
        {value}
      </span>
      {onCopy && !muted && (
        <button
          type="button"
          onClick={onCopy}
          className="p-1 rounded-md text-[#1A1715]/30 hover:text-[#1A1715] hover:bg-white/60 transition-colors shrink-0"
          title="Copy"
        >
          {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
        </button>
      )}
    </div>
  );
}