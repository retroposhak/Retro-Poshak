import { NavLink, Link, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Ticket,
  ArrowLeft,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/users', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
];

export default function AdminLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-[100dvh] bg-[#F7F3EC] flex font-sans text-[#1A1715]">
      
      {/* ── SIDEBAR ── */}
      <motion.aside 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-64 flex-shrink-0 border-r border-[#1A1715]/10 bg-[#FCFAF5] hidden md:flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20 relative"
      >
        <div className="p-8 pb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors">
            <ArrowLeft size={14} /> Back to store
          </Link>
          <h1 className="mt-6 font-serif text-3xl tracking-wide flex items-center gap-1">
            Admin<span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="font-script text-xl text-[#1A1715]/40 mt-1">Retro Poshak</p>
        </div>

        <nav className="flex-1 space-y-2 px-4 mt-4">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive 
                    ? 'text-[#F7F3EC]' 
                    : 'text-[#1A1715]/60 hover:bg-[#EBE4D8]/50 hover:text-[#1A1715]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-[#F7F3EC]' : 'text-[#1A1715]/40'} />
                  <span className="relative z-10">{label}</span>
                  {isActive && (
                    <motion.div layoutId="nav-indicator" className="absolute inset-0 bg-[#1A1715] rounded-xl shadow-md -z-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#1A1715]/10">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-[#b33a3a] hover:bg-[#b33a3a]/10 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </motion.aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 min-w-0 flex flex-col h-[100dvh] overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden border-b border-[#1A1715]/10 bg-[#FCFAF5]/90 backdrop-blur-md p-4 flex items-center justify-between sticky top-0 z-30">
          <Link to="/" className="text-xs font-bold text-[#1A1715]/50 hover:text-[#b33a3a] flex items-center gap-1">
            <ArrowLeft size={14} /> Store
          </Link>
          <span className="font-serif text-lg">Admin<span className="text-[#b33a3a]">.</span></span>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 lg:p-10 relative bg-[#F7F3EC]">
          {/* Subtle paper texture */}
          <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.03] mix-blend-multiply" 
               style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }} />
          <div className="mx-auto max-w-7xl relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}