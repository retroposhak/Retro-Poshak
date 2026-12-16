import { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Ticket,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Sparkles,
  Store,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, hint: 'Overview' },
  { to: '/admin/products', label: 'Products', icon: Package, hint: 'Catalog' },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, hint: 'Fulfillment' },
  { to: '/admin/users', label: 'Customers', icon: Users, hint: 'Directory' },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket, hint: 'Promotions' },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentLink = links.find((l) =>
    l.end ? location.pathname === l.to : location.pathname.startsWith(l.to)
  );

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="min-h-[100dvh] bg-[#F7F3EC] flex font-sans text-[#1A1715] selection:bg-[#b33a3a]/20 selection:text-[#1A1715]">
      {/* ── DESKTOP SIDEBAR ── */}
      <motion.aside
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-72 flex-shrink-0 border-r border-[#1A1715]/10 bg-[#FCFAF5] hidden md:flex flex-col shadow-[4px_0_32px_rgba(26,23,21,0.03)] z-20 relative overflow-hidden"
      >
        {/* Subtle ambient glow inside sidebar */}
        <div className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#C8A97E]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -right-16 w-48 h-48 rounded-full bg-[#b33a3a]/[0.06] blur-3xl" />

        {/* Brand Header */}
        <div className="p-7 pb-6 relative z-10">
          <div className="flex items-center justify-between mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors group"
            >
              <span className="h-6 w-6 rounded-full bg-[#EBE4D8] group-hover:bg-[#b33a3a]/10 flex items-center justify-center transition-colors">
                <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
              </span>
              Back to store
            </Link>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBE4D8]/70 text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/60">
              <Clock size={11} className="text-[#b33a3a]" />
              {todayStr}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center font-serif text-lg shadow-md shrink-0">
              RP
            </div>
            <div>
              <h1 className="font-serif text-2xl tracking-wide leading-none flex items-center gap-1">
                Admin<span className="text-[#b33a3a]">.</span>
              </h1>
              <p className="font-script text-lg text-[#1A1715]/45 mt-0.5">Retro Poshak</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 px-4 mt-2 relative z-10 overflow-y-auto hide-scrollbar">
          <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1715]/35">
            Workspace
          </p>
          {links.map(({ to, label, icon: Icon, end, hint }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium transition-all duration-300 group ${
                  isActive
                    ? 'text-[#F7F3EC]'
                    : 'text-[#1A1715]/65 hover:bg-[#EBE4D8]/55 hover:text-[#1A1715]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-[#1A1715] rounded-2xl shadow-lg shadow-[#1A1715]/15 -z-0"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}

                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center transition-colors relative z-10 shrink-0 ${
                      isActive
                        ? 'bg-[#F7F3EC]/15 text-[#C8A97E]'
                        : 'bg-[#EBE4D8]/70 text-[#1A1715]/50 group-hover:text-[#1A1715]'
                    }`}
                  >
                    <Icon size={16} />
                  </div>

                  <div className="relative z-10 flex-1 min-w-0">
                    <span className="block leading-tight font-medium">{label}</span>
                    <span
                      className={`block text-[10px] tracking-wide transition-colors ${
                        isActive ? 'text-[#F7F3EC]/55' : 'text-[#1A1715]/35'
                      }`}
                    >
                      {hint}
                    </span>
                  </div>

                  {isActive && (
                    <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#b33a3a] shadow-[0_0_8px_#b33a3a]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 space-y-2 border-t border-[#1A1715]/10 relative z-10 bg-[#FCFAF5]/80 backdrop-blur-sm">
          <Link
            to="/"
            className="flex items-center justify-between w-full rounded-2xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1A1715]/60 hover:text-[#1A1715] hover:bg-[#EBE4D8]/60 transition-colors group"
          >
            <span className="flex items-center gap-2.5">
              <Store size={15} className="text-[#1A1715]/40 group-hover:text-[#1A1715] transition-colors" />
              View Storefront
            </span>
            <ExternalLink size={13} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </Link>

          <button
            onClick={logout}
            className="flex items-center justify-between w-full rounded-2xl px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#b33a3a] hover:bg-[#b33a3a]/10 transition-colors group"
          >
            <span className="flex items-center gap-2.5">
              <LogOut size={15} className="group-hover:-translate-x-0.5 transition-transform" />
              Sign Out
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#b33a3a]/10 text-[#b33a3a]">
              Admin
            </span>
          </button>
        </div>
      </motion.aside>

      {/* ── MOBILE SLIDE-OVER DRAWER ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#1A1715]/50 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#FCFAF5] z-50 md:hidden flex flex-col shadow-2xl border-r border-[#1A1715]/10"
            >
              <div className="p-6 pb-4 flex items-center justify-between border-b border-[#1A1715]/10">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center font-serif text-sm">
                    RP
                  </div>
                  <div>
                    <p className="font-serif text-lg leading-none">
                      Admin<span className="text-[#b33a3a]">.</span>
                    </p>
                    <p className="font-script text-sm text-[#1A1715]/45">Retro Poshak</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="h-9 w-9 rounded-full bg-[#EBE4D8] flex items-center justify-center text-[#1A1715]/70"
                >
                  <X size={16} />
                </button>
              </div>

              <nav className="flex-1 space-y-1.5 p-4 overflow-y-auto">
                {links.map(({ to, label, icon: Icon, end, hint }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-[#1A1715] text-[#F7F3EC] shadow-md'
                          : 'text-[#1A1715]/70 hover:bg-[#EBE4D8]/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={17} className={isActive ? 'text-[#C8A97E]' : 'text-[#1A1715]/45'} />
                        <div>
                          <span className="block leading-tight">{label}</span>
                          <span
                            className={`block text-[10px] ${
                              isActive ? 'text-[#F7F3EC]/55' : 'text-[#1A1715]/35'
                            }`}
                          >
                            {hint}
                          </span>
                        </div>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="p-4 border-t border-[#1A1715]/10 space-y-2">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 w-full rounded-2xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1A1715]/60 hover:bg-[#EBE4D8]"
                >
                  <Store size={15} /> View Storefront
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-2.5 w-full rounded-2xl px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#b33a3a] hover:bg-[#b33a3a]/10"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 min-w-0 flex flex-col h-[100dvh] overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden border-b border-[#1A1715]/10 bg-[#FCFAF5]/90 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="h-10 w-10 rounded-xl bg-[#EBE4D8]/70 flex items-center justify-center text-[#1A1715]"
            aria-label="Open admin menu"
          >
            <Menu size={18} />
          </button>

          <div className="flex items-center gap-2">
            <span className="font-serif text-lg leading-none">
              Admin<span className="text-[#b33a3a]">.</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EBE4D8] text-[#1A1715]/60">
              {currentLink?.label || 'Panel'}
            </span>
          </div>

          <Link
            to="/"
            className="h-10 w-10 rounded-xl bg-[#EBE4D8]/70 flex items-center justify-center text-[#1A1715]/70 hover:text-[#b33a3a] transition-colors"
            title="Back to store"
          >
            <Store size={17} />
          </Link>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:p-10 relative bg-[#F7F3EC]">
          {/* Subtle paper grain */}
          <div
            className="pointer-events-none fixed inset-0 z-0 opacity-[0.035] mix-blend-multiply"
            style={{
              backgroundImage:
                'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
            }}
          />

          {/* Soft warm ambient glow at top right */}
          <div className="pointer-events-none fixed top-0 right-0 w-[480px] h-[480px] rounded-full bg-[#C8A97E]/[0.08] blur-3xl -z-0" />

          <div className="mx-auto max-w-7xl relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}