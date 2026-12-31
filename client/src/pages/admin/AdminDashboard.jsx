import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, ShoppingBag, Users, IndianRupee, ArrowRight,
  TrendingUp, TrendingDown, AlertTriangle, Sparkles,
  Clock, CheckCircle2, XCircle, Truck,
  Activity, Zap, ArrowUpRight, CalendarDays, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

// ── Animation variants ──────────────────────────────────────────
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.7, type: 'spring', bounce: 0.35 },
  }),
};

const STATUS_META = {
  pending:   { label: 'Pending',   icon: Clock,        text: 'text-amber-700',   bg: 'bg-amber-50',   dot: 'bg-amber-400',   ring: 'ring-amber-400/20' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, text: 'text-sky-700',     bg: 'bg-sky-50',     dot: 'bg-sky-400',     ring: 'ring-sky-400/20' },
  shipped:   { label: 'Shipped',   icon: Truck,        text: 'text-indigo-700',  bg: 'bg-indigo-50',  dot: 'bg-indigo-400',  ring: 'ring-indigo-400/20' },
  delivered: { label: 'Delivered', icon: CheckCircle2, text: 'text-emerald-700', bg: 'bg-emerald-50', dot: 'bg-emerald-500', ring: 'ring-emerald-400/20' },
  cancelled: { label: 'Cancelled', icon: XCircle,      text: 'text-rose-700',    bg: 'bg-rose-50',    dot: 'bg-rose-500',    ring: 'ring-rose-400/20' },
};

// ── Chart tooltip ──────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1A1715] text-[#F7F3EC] p-3.5 rounded-2xl shadow-2xl border border-[#C8A97E]/30 text-xs font-sans">
      <p className="font-bold mb-1.5 tracking-[0.15em] uppercase text-[#E8DCC4]/60 text-[9px]">{label}</p>
      <p className="text-[#C8A97E] font-serif text-xl tracking-tight">{formatINR(payload[0].value)}</p>
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.stats().then(setStats).catch(() => {});
  }, []);

  // Mock weekly revenue distribution
  const revenueData = useMemo(() => {
    if (!stats) return [];
    const w = [0.10, 0.15, 0.12, 0.25, 0.20, 0.10, 0.08];
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name, i) => ({
      name,
      revenue: Math.round(stats.revenue * w[i]),
    }));
  }, [stats]);

  const insights = useMemo(() => {
    if (!stats) return null;
    const avgOrder = stats.orders ? stats.revenue / stats.orders : 0;
    const bestDay = revenueData.reduce((a, b) => (b.revenue > a.revenue ? b : a), revenueData[0] || {});
    const lowStockCount = stats.lowStock?.length || 0;
    const peakRevenue = Math.max(...revenueData.map(d => d.revenue), 1);
    return { avgOrder, bestDay, lowStockCount, peakRevenue };
  }, [stats, revenueData]);

  if (!stats) return <DashboardSkeleton />;

  const { avgOrder, bestDay, lowStockCount, peakRevenue } = insights;

  // Percent share for the "Revenue Overview" badge
  const bestDayPct = stats.revenue ? Math.round((bestDay.revenue / stats.revenue) * 100) : 0;

  return (
    <div className="pb-24 font-sans space-y-8">
      {/* ── Light Editorial Hero Strip ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] p-8 sm:p-10 overflow-hidden shadow-sm"
      >
        {/* Soft warm decorative blobs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#b33a3a]/[0.06] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#C8A97E]/[0.12] blur-3xl pointer-events-none" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#b33a3a] mb-2.5 flex items-center gap-2">
              <Sparkles size={13} /> Admin Control Room
            </p>
            <h1 className="font-serif text-4xl lg:text-5xl tracking-wide text-[#1A1715] leading-none">
              Dashboard<span className="text-[#b33a3a]">.</span>
            </h1>
            <p className="text-sm text-[#1A1715]/55 mt-3 max-w-md leading-relaxed">
              A live snapshot of Retro Poshak — revenue, orders, customers, and stock health at a glance.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 flex items-center justify-end gap-1.5">
                <CalendarDays size={12} /> Today
              </p>
              <p className="text-sm font-medium text-[#1A1715] mt-1">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long', day: 'numeric', month: 'long',
                })}
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-[#EBE4D8] text-[#1A1715] flex items-center justify-center border border-[#1A1715]/5 shadow-inner">
              <Zap size={20} className="text-[#b33a3a]" />
            </div>
          </div>
        </div>

        {/* Insight strip */}
        <div className="relative mt-8 pt-6 border-t border-[#1A1715]/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InsightPill
            icon={IndianRupee}
            label="Avg Order Value"
            value={formatINR(Math.round(avgOrder))}
            accent="gold"
            meter={Math.min(100, Math.round((avgOrder / 2000) * 100))}
          />
          <InsightPill
            icon={TrendingUp}
            label="Best Day"
            value={bestDay?.name || '—'}
            hint={bestDay?.revenue ? `${formatINR(bestDay.revenue)} · ${bestDayPct}% of week` : ''}
            accent="emerald"
            meter={bestDayPct}
          />
          <InsightPill
            icon={Activity}
            label="Active Orders"
            value={stats.orders}
            hint="lifetime"
            accent="rose"
            meter={null}
          />
        </div>
      </motion.div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          index={0}
          icon={IndianRupee}
          label="Total Revenue"
          value={formatINR(stats.revenue)}
          trend="+12.5%"
          trendUp
          accent="gold"
          caption="gross"
        />
        <StatCard
          index={1}
          icon={ShoppingBag}
          label="Total Orders"
          value={stats.orders}
          trend="+8.2%"
          trendUp
          accent="ink"
          caption="lifetime"
        />
        <StatCard
          index={2}
          icon={Users}
          label="Customers"
          value={stats.customers}
          trend="+4.1%"
          trendUp
          accent="sky"
          caption="registered"
        />
        <StatCard
          index={3}
          icon={Package}
          label="Low Stock Alerts"
          value={lowStockCount}
          tone={lowStockCount > 0 ? 'warn' : 'ok'}
          trend={lowStockCount > 0 ? 'Needs Attention' : 'All Good'}
          trendUp={lowStockCount === 0}
          accent="rose"
          caption="variants ≤ 3"
        />
      </div>

      {/* ── Charts Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div
          variants={cardVariants}
          custom={4}
          initial="hidden"
          animate="visible"
          className="lg:col-span-2 bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] p-6 sm:p-8 shadow-sm relative overflow-hidden"
        >
          {/* ambient corner blob */}
          <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#C8A97E]/10 blur-3xl" />

          <div className="flex items-center justify-between mb-8 flex-wrap gap-3 relative">
            <div>
              <h2 className="font-serif text-2xl text-[#1A1715]">Revenue Overview</h2>
              <p className="text-xs text-[#1A1715]/50 mt-1">Estimated sales for the last 7 days</p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ring-emerald-400/20">
                <TrendingUp size={12} /> Trending Up
              </span>
              <div className="h-10 w-10 rounded-full bg-[#C8A97E]/15 flex items-center justify-center text-[#C8A97E]">
                <BarChart3 size={18} />
              </div>
            </div>
          </div>

          <div className="h-[320px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8A97E" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#C8A97E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorRevenueRose" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#b33a3a" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#b33a3a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#1A1715" strokeOpacity={0.06} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#1A1715', opacity: 0.45, fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#1A1715', opacity: 0.45, fontSize: 12 }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: '#C8A97E', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                {/* Secondary softer area for depth */}
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#b33a3a"
                  strokeWidth={0}
                  fillOpacity={1}
                  fill="url(#colorRevenueRose)"
                />
                {/* Main gold area */}
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C8A97E"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 6, fill: '#b33a3a', stroke: '#FCFAF5', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Peak indicator footer */}
          <div className="mt-6 pt-5 border-t border-[#1A1715]/10 flex items-center justify-between text-[11px] font-sans flex-wrap gap-3">
            <span className="text-[#1A1715]/50 flex items-center gap-1.5">
              <Activity size={11} className="text-[#b33a3a]" />
              Peak day
            </span>
            <span className="text-[#1A1715] font-serif text-base">
              {bestDay?.name}
              <span className="text-[#1A1715]/40 text-xs font-sans ml-2">
                {bestDay?.revenue ? formatINR(bestDay.revenue) : '—'}
              </span>
            </span>
          </div>
        </motion.div>

        {/* Inventory Health */}
        <motion.div
          variants={cardVariants}
          custom={5}
          initial="hidden"
          animate="visible"
          className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] p-6 sm:p-8 shadow-sm flex flex-col relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-[#b33a3a]/[0.06] blur-3xl" />

          <div className="flex items-center justify-between mb-6 relative">
            <div>
              <h2 className="font-serif text-2xl text-[#1A1715]">Inventory Health</h2>
              <p className="text-xs text-[#1A1715]/50 mt-1">Stock alerts requiring action</p>
            </div>
            <Link
              to="/admin/products"
              className="text-[10px] font-bold uppercase tracking-widest text-[#b33a3a] hover:text-[#1A1715] transition-colors flex items-center gap-1"
            >
              Manage <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-4 relative">
            {lowStockCount === 0 ? (
              <div className="text-center py-10">
                <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 ring-4 ring-emerald-400/10">
                  <Package size={24} />
                </div>
                <p className="font-serif text-lg text-[#1A1715]">All stocked up!</p>
                <p className="text-xs text-[#1A1715]/50 mt-1">No products are running low.</p>
              </div>
            ) : (
              stats.lowStock.slice(0, 4).map((p, idx) => {
                const out = p.minStock === 0;
                const pct = out ? 100 : Math.min(100, (p.minStock / 10) * 100);
                return (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.05 }}
                    className={`group relative rounded-2xl border p-3.5 transition-all hover:shadow-md ${
                      out
                        ? 'border-rose-300/40 bg-rose-50/40'
                        : 'border-amber-300/30 bg-amber-50/30'
                    }`}
                  >
                    <div className="flex justify-between items-end mb-2">
                      <div className="flex items-center gap-2 min-w-0 pr-3">
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                          out ? 'bg-rose-500/15 text-rose-600' : 'bg-amber-500/15 text-amber-600'
                        }`}>
                          <Package size={13} />
                        </div>
                        <span className="font-medium text-[13px] text-[#1A1715] truncate">{p.name}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 ${
                          out ? 'text-rose-600' : 'text-amber-700'
                        }`}
                      >
                        {out && <AlertTriangle size={10} className="animate-pulse" />}
                        {out ? 'Out' : `${p.minStock} left`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/70 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.9, delay: 0.2 + idx * 0.05, ease: 'easeOut' }}
                        className={`h-full rounded-full ${out ? 'bg-rose-500' : 'bg-amber-400'}`}
                      />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {lowStockCount > 4 && (
            <Link
              to="/admin/products"
              className="mt-6 pt-4 border-t border-[#1A1715]/10 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#b33a3a] hover:text-[#1A1715] transition-colors relative"
            >
              + {lowStockCount - 4} more alerts <ArrowRight size={12} />
            </Link>
          )}
        </motion.div>
      </div>

      {/* ── Recent Orders ── */}
      <motion.div
        variants={cardVariants}
        custom={6}
        initial="hidden"
        animate="visible"
        className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-[2rem] p-6 sm:p-8 shadow-sm relative overflow-hidden"
      >
        <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#C8A97E]/[0.08] blur-3xl" />

        <div className="flex items-center justify-between mb-8 flex-wrap gap-3 relative">
          <div>
            <h2 className="font-serif text-2xl text-[#1A1715]">Recent Orders</h2>
            <p className="text-xs text-[#1A1715]/50 mt-1">Your latest incoming sales</p>
          </div>
          <Link
            to="/admin/orders"
            className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1A1715] hover:text-[#b33a3a] transition-colors"
          >
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-16 w-16 mx-auto rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/30 mb-4">
              <ShoppingBag size={24} />
            </div>
            <p className="font-serif text-lg text-[#1A1715]">No orders yet</p>
            <p className="text-xs text-[#1A1715]/50 mt-1">Time to make some sales!</p>
          </div>
        ) : (
          <div className="overflow-x-auto relative">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 border-b border-[#1A1715]/10">
                <tr>
                  <th className="pb-4 font-bold">Order</th>
                  <th className="pb-4 font-bold">Status</th>
                  <th className="pb-4 font-bold">Date</th>
                  <th className="pb-4 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o, idx) => (
                  <motion.tr
                    key={o._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx }}
                    className="group border-b border-[#1A1715]/5 last:border-0 hover:bg-[#EBE4D8]/40 transition-colors"
                  >
                    <td className="py-4">
                      <Link
                        to="/admin/orders"
                        className="font-bold text-[#1A1715] group-hover:text-[#b33a3a] transition-colors tracking-wide inline-flex items-center gap-2.5"
                      >
                        <span className="h-8 w-8 rounded-xl bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center text-[10px] font-bold group-hover:bg-[#b33a3a] transition-colors">
                          #
                        </span>
                        <span>{o.orderId}</span>
                      </Link>
                    </td>
                    <td className="py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-4 text-[#1A1715]/60 text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={11} className="text-[#1A1715]/30" />
                        {new Date(o.createdAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="py-4 text-right font-serif text-base text-[#1A1715]">
                      {formatINR(o.total)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────

function InsightPill({ icon: Icon, label, value, hint, accent = 'gold', meter = null }) {
  const accents = {
    gold:    'bg-[#C8A97E]/15 text-[#8f6c2e]',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose:    'bg-rose-50 text-[#b33a3a]',
  };
  const meters = {
    gold:    'bg-[#C8A97E]',
    emerald: 'bg-emerald-500',
    rose:    'bg-[#b33a3a]',
  };

  return (
    <div className="relative flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#EBE4D8]/45 border border-[#1A1715]/5 overflow-hidden">
      {meter !== null && (
        <div className="absolute bottom-0 left-0 h-[3px] bg-[#EBE4D8]" style={{ width: '100%' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${meter}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full ${meters[accent]}`}
          />
        </div>
      )}
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${accents[accent]}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/45">{label}</p>
        <p className="text-base font-serif text-[#1A1715] truncate leading-snug mt-0.5">
          {value}
          {hint && <span className="text-[#1A1715]/45 text-[11px] font-sans ml-1.5 font-normal">{hint}</span>}
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tone = 'ok', trend, trendUp, index, accent = 'ink', caption }) {
  const isWarn = tone === 'warn';
  const accents = {
    gold: { bg: 'bg-[#C8A97E]/15', text: 'text-[#8f6c2e]', blob: 'bg-[#C8A97E]' },
    ink:  { bg: 'bg-[#1A1715]/5',  text: 'text-[#1A1715]',  blob: 'bg-[#1A1715]' },
    sky:  { bg: 'bg-sky-50',        text: 'text-sky-600',    blob: 'bg-sky-400' },
    rose: { bg: 'bg-rose-50',       text: 'text-[#b33a3a]',  blob: 'bg-[#b33a3a]' },
  };
  const a = isWarn ? accents.rose : accents[accent];

  return (
    <motion.div
      variants={cardVariants}
      custom={index}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -6 }}
      className={`relative bg-[#FCFAF5] border rounded-[2rem] p-6 shadow-sm overflow-hidden group transition-all duration-300 ${
        isWarn ? 'border-[#b33a3a]/30 shadow-[#b33a3a]/5' : 'border-[#1A1715]/10 hover:shadow-xl'
      }`}
    >
      <div
        className={`absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-[0.07] transition-transform duration-700 group-hover:scale-150 ${a.blob}`}
      />

      <div className="flex items-start justify-between relative z-10">
        <div className={`p-3 rounded-2xl ${a.bg} ${a.text}`}>
          <Icon size={22} strokeWidth={1.6} />
        </div>
        {trend && (
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 ${
              trendUp ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-[#b33a3a]'
            }`}
          >
            {trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {trend}
          </span>
        )}
      </div>

      <div className="mt-6 relative z-10">
        <p className="text-4xl font-serif text-[#1A1715] tracking-tight leading-none">{value}</p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50 mt-2.5">{label}</p>
        {caption && (
          <p className="text-[10px] text-[#1A1715]/35 mt-1 font-sans italic">{caption}</p>
        )}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${meta.bg} ${meta.text} ring-1 ring-inset ${meta.ring}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <Icon size={10} />
      {meta.label}
    </span>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-8 pb-24">
      <div className="h-64 rounded-[2rem] bg-[#EBE4D8]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 rounded-[2rem] bg-[#EBE4D8]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-96 rounded-[2rem] bg-[#EBE4D8]" />
        <div className="h-96 rounded-[2rem] bg-[#EBE4D8]" />
      </div>
      <div className="h-80 rounded-[2rem] bg-[#EBE4D8]" />
    </div>
  );
}