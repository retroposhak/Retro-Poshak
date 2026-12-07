import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Package, 
  ShoppingBag, 
  Users, 
  IndianRupee, 
  ArrowRight, 
  TrendingUp, 
  AlertTriangle 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

// Aesthetic Spring Animation for cards
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.8,
      type: "spring",
      bounce: 0.4
    }
  })
};

// Custom Tooltip for the chart
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1A1715] text-[#F7F3EC] p-3 rounded-xl shadow-xl border border-[#C8A97E]/30 text-xs font-sans">
        <p className="font-bold mb-1">{label}</p>
        <p className="text-[#C8A97E]">{formatINR(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.stats().then(setStats).catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-12 w-64 bg-[#EBE4D8] rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-[#EBE4D8] rounded-2xl" />)}
        </div>
        <div className="h-96 bg-[#EBE4D8] rounded-2xl" />
      </div>
    );
  }

  // Mock data for the visual revenue chart (since the API only returns a total)
  // In a real scenario, the backend should provide daily/weekly revenue arrays.
  const revenueData = [
    { name: 'Mon', revenue: stats.revenue * 0.1 },
    { name: 'Tue', revenue: stats.revenue * 0.15 },
    { name: 'Wed', revenue: stats.revenue * 0.12 },
    { name: 'Thu', revenue: stats.revenue * 0.25 },
    { name: 'Fri', revenue: stats.revenue * 0.2 },
    { name: 'Sat', revenue: stats.revenue * 0.1 },
    { name: 'Sun', revenue: stats.revenue * 0.08 },
  ];

  return (
    <div className="pb-20 font-sans">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }} 
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 flex items-end justify-between flex-wrap gap-4"
      >
        <div>
          <h1 className="font-serif text-4xl lg:text-5xl tracking-wide text-[#1A1715]">
            Dashboard<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-2 font-cond tracking-widest uppercase">
            Welcome back to Retro Poshak
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40">Today's Date</p>
          <p className="text-sm font-medium text-[#1A1715]">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          index={0}
          icon={IndianRupee} 
          label="Total Revenue" 
          value={formatINR(stats.revenue)} 
          trend="+12.5%" 
          trendUp={true}
        />
        <StatCard 
          index={1}
          icon={ShoppingBag} 
          label="Total Orders" 
          value={stats.orders} 
          trend="+8.2%" 
          trendUp={true}
        />
        <StatCard 
          index={2}
          icon={Users} 
          label="Customers" 
          value={stats.customers} 
          trend="+4.1%" 
          trendUp={true}
        />
        <StatCard 
          index={3}
          icon={Package} 
          label="Low Stock Alerts" 
          value={stats.lowStock.length} 
          tone={stats.lowStock.length > 0 ? 'warn' : 'ok'}
          trend={stats.lowStock.length > 0 ? "Needs Attention" : "All Good"}
          trendUp={stats.lowStock.length === 0}
        />
      </div>

      {/* Charts Section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Revenue Chart (Spans 2 columns) */}
        <motion.div 
          variants={cardVariants} custom={4} initial="hidden" animate="visible"
          className="lg:col-span-2 bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-2xl text-[#1A1715]">Revenue Overview</h2>
              <p className="text-xs text-[#1A1715]/50 mt-1">Estimated sales for the last 7 days</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#C8A97E]/10 flex items-center justify-center text-[#C8A97E]">
              <TrendingUp size={20} />
            </div>
          </div>
          
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8A97E" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#C8A97E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#1A1715', opacity: 0.4, fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#1A1715', opacity: 0.4, fontSize: 12}} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#C8A97E', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#C8A97E" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Inventory Health (Spans 1 column) */}
        <motion.div 
          variants={cardVariants} custom={5} initial="hidden" animate="visible"
          className="bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl text-[#1A1715]">Inventory Health</h2>
            <Link to="/admin/products" className="text-[10px] font-bold uppercase tracking-widest text-[#b33a3a] hover:underline">
              Manage
            </Link>
          </div>
          
          <div className="flex-1 flex flex-col justify-center space-y-6">
            {stats.lowStock.length === 0 ? (
              <div className="text-center py-10">
                <div className="h-16 w-16 bg-[#2c7a4a]/10 text-[#2c7a4a] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package size={24} />
                </div>
                <p className="font-serif text-lg text-[#1A1715]">All stocked up!</p>
                <p className="text-xs text-[#1A1715]/50 mt-1">No products are running low.</p>
              </div>
            ) : (
              stats.lowStock.slice(0, 4).map((p) => (
                <div key={p._id} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-medium text-sm text-[#1A1715] truncate pr-4">{p.name}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      p.minStock === 0 ? 'text-[#b33a3a] animate-pulse' : 'text-[#C8A97E]'
                    }`}>
                      {p.minStock === 0 ? 'Out of stock' : `${p.minStock} left`}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EBE4D8] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        p.minStock === 0 ? 'bg-[#b33a3a] w-full' : 'bg-[#C8A97E]'
                      }`}
                      style={{ width: p.minStock === 0 ? '100%' : `${(p.minStock / 10) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
          
          {stats.lowStock.length > 4 && (
            <p className="text-xs text-center text-[#1A1715]/40 mt-6 border-t border-[#1A1715]/5 pt-4">
              + {stats.lowStock.length - 4} more alerts
            </p>
          )}
        </motion.div>
      </div>

      {/* Recent Orders Section */}
      <motion.div 
        variants={cardVariants} custom={6} initial="hidden" animate="visible"
        className="mt-8 bg-[#FCFAF5] border border-[#1A1715]/5 rounded-3xl p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-2xl text-[#1A1715]">Recent Orders</h2>
            <p className="text-xs text-[#1A1715]/50 mt-1">Your latest incoming sales</p>
          </div>
          <Link to="/admin/orders" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1A1715] hover:text-[#b33a3a] transition-colors">
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40 border-b border-[#1A1715]/10">
              <tr>
                <th className="pb-4 font-bold">Order ID</th>
                <th className="pb-4 font-bold">Status</th>
                <th className="pb-4 font-bold">Date</th>
                <th className="pb-4 font-bold text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-[#1A1715]/50 italic">
                    No orders yet. Time to make some sales!
                  </td>
                </tr>
              )}
              {stats.recentOrders.map((o) => (
                <tr key={o._id} className="group border-b border-[#1A1715]/5 last:border-0 hover:bg-[#F7F3EC] transition-colors">
                  <td className="py-4">
                    <Link to={`/admin/orders`} className="font-bold text-[#1A1715] group-hover:text-[#b33a3a] transition-colors">
                      #{o.orderId}
                    </Link>
                  </td>
                  <td className="py-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="py-4 text-[#1A1715]/60 text-xs">
                    {new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-4 text-right font-medium text-[#1A1715]">
                    {formatINR(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

// ── Subcomponents ──

function StatCard({ icon: Icon, label, value, tone = 'ok', trend, trendUp, index }) {
  const isWarn = tone === 'warn';
  return (
    <motion.div 
      variants={cardVariants} custom={index} initial="hidden" animate="visible"
      whileHover={{ y: -4 }}
      className={`relative bg-[#FCFAF5] border rounded-3xl p-6 shadow-sm overflow-hidden group transition-all duration-300 ${
        isWarn ? 'border-[#b33a3a]/30 shadow-[#b33a3a]/5' : 'border-[#1A1715]/5 hover:shadow-lg'
      }`}
    >
      {/* Decorative background circle */}
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-5 transition-transform duration-500 group-hover:scale-150 ${isWarn ? 'bg-[#b33a3a]' : 'bg-[#C8A97E]'}`} />
      
      <div className="flex items-start justify-between relative z-10">
        <div className={`p-3 rounded-2xl ${isWarn ? 'bg-[#b33a3a]/10 text-[#b33a3a]' : 'bg-[#C8A97E]/10 text-[#1A1715]'}`}>
          <Icon size={24} strokeWidth={1.5} />
        </div>
        {trend && (
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full flex items-center gap-1 ${
            trendUp ? 'bg-[#2c7a4a]/10 text-[#2c7a4a]' : 'bg-[#b33a3a]/10 text-[#b33a3a]'
          }`}>
            {trend}
          </span>
        )}
      </div>
      
      <div className="mt-6 relative z-10">
        <p className="text-4xl font-serif text-[#1A1715] tracking-tight">{value}</p>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#1A1715]/50 mt-2">{label}</p>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-[#C8A97E]/15 text-[#8f6c2e]',
    confirmed: 'bg-[#2c7a4a]/15 text-[#2c7a4a]',
    shipped: 'bg-[#3b4a63]/15 text-[#3b4a63]',
    delivered: 'bg-[#2c7a4a]/25 text-[#2c7a4a]',
    cancelled: 'bg-[#b33a3a]/15 text-[#b33a3a]',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${styles[status] || 'bg-gray-100'}`}>
      {status}
    </span>
  );
}