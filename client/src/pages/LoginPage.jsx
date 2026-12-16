import { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, CheckCircle2, Eye, EyeOff, Mail, Lock, Sparkles,
  ShieldCheck, KeyRound, Heart, ShoppingBag, Stamp
} from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function Field({
  id, label, type = 'text', icon: Icon, error, register,
  placeholder, autoComplete, trailing, badge
}) {
  return (
    <div className="group relative">
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor={id}
            className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1A1715]/55 transition-colors group-focus-within:text-[#b33a3a]"
          >
            {label}
          </label>
          {badge}
        </div>
        {trailing}
      </div>

      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-xl bg-[#EBE4D8]/80 flex items-center justify-center text-[#1A1715]/50 transition-all duration-300 group-focus-within:bg-[#b33a3a]/10 group-focus-within:text-[#b33a3a]">
            <Icon size={15} />
          </div>
        )}
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          {...register}
          style={Icon ? { paddingLeft: '3.15rem' } : undefined}
          className={`login-input w-full rounded-2xl border bg-[#FDFBF6] py-3 pr-4 ${
            Icon ? 'pl-13' : 'pl-4'
          } text-sm font-medium text-[#1A1715] outline-none transition-all duration-300 placeholder:text-[#1A1715]/25 ${
            error
              ? 'border-[#b33a3a]/60 bg-[#b33a3a]/[0.04] shadow-[0_0_0_3px_rgba(179,58,58,0.08)]'
              : 'border-[#1A1715]/12 hover:border-[#1A1715]/25 focus:border-[#b33a3a]/60 focus:bg-white focus:shadow-[0_0_0_4px_rgba(179,58,58,0.08)]'
          }`}
        />
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-1 text-[11px] font-medium text-[#b33a3a]"
          >
            {error.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';

  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting }, setError
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const email = watch('email', '');
  const password = watch('password', '');

  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passReady = password.length >= 4;
  const unlocked = emailValid && passReady;

  const initials = useMemo(() => {
    const local = email.split('@')[0] || '';
    const parts = local.split(/[._-]/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return local.slice(0, 2).toUpperCase() || '';
  }, [email]);

  const onSubmit = async ({ email: em, password: pw }) => {
    try {
      const u = await login(em, pw);
      setSuccess(true);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      setTimeout(() => navigate(redirect, { replace: true }), 900);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Login failed';
      setError('password', { message: msg });
    }
  };

  return (
    <AuthLayout variant="right">
      <style>{`
        .login-input:-webkit-autofill,
        .login-input:-webkit-autofill:hover,
        .login-input:-webkit-autofill:focus {
          -webkit-text-fill-color: #1A1715 !important;
          -webkit-box-shadow: 0 0 0px 1000px #FDFBF6 inset !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
      >
        <motion.div variants={fadeUp} className="mb-3.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b33a3a]/25 bg-[#b33a3a]/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#b33a3a]">
            <Sparkles size={11} /> Welcome back
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
              unlocked
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-400/25'
                : 'bg-[#EBE4D8]/70 text-[#1A1715]/50 border border-[#1A1715]/8'
            }`}
          >
            <KeyRound size={11} />
            {unlocked ? 'Ready to sign in' : 'Enter credentials'}
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="font-serif text-[2.15rem] leading-[1.03] text-[#1A1715] md:text-[2.5rem]"
        >
          Login to your
          <br />
          <em className="relative inline-block">
            <span className="relative z-10">yaadein</span>
            <span className="absolute bottom-1 left-0 -z-0 h-2 w-full bg-[#D9C08A]/60 -rotate-1" />
          </em>
        </motion.h1>

        <motion.p variants={fadeUp} className="mt-1.5 text-xs sm:text-sm text-[#1A1715]/55 font-sans">
          Enter your details to continue your journey.
        </motion.p>

        {/* Mini Live Member Pass with favicon.svg */}
        <motion.div
          variants={fadeUp}
          className="mt-3 rounded-2xl bg-gradient-to-br from-[#1A1715] to-[#2c2522] text-[#F7F3EC] p-3 shadow-md relative overflow-hidden"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#C8A97E]/20 blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-[#C8A97E]/15 border border-[#C8A97E]/35 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src="/favicon.svg"
                  alt="Retro Poshak"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D9C08A]/80">
                  Retro Poshak · Member Pass
                </p>
                <p className="font-serif text-sm truncate">
                  {email.trim() ? email.split('@')[0] : 'Welcome back'}
                </p>
                <p className="text-[10px] text-[#F7F3EC]/55 truncate">
                  {email.trim() || 'Sign in to sync wishlist & orders'}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C8A97E]/20 text-[#D9C08A] text-[9px] font-bold uppercase tracking-wider">
                <Stamp size={10} /> {unlocked ? 'Unlocked' : 'Locked'}
              </span>
              <p className="text-[9px] text-[#F7F3EC]/40 mt-1">Est. 2026</p>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="my-3 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
          <span className="font-script text-xs text-[#1A1715]/40">yaadon ka safar</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <motion.div variants={fadeUp}>
            <Field
              id="email"
              label="Email"
              type="email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email}
              badge={
                emailValid ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    <CheckCircle2 size={10} /> Valid
                  </span>
                ) : null
              }
              register={register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
              })}
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <Field
              id="password"
              label="Password"
              type={showPass ? 'text' : 'password'}
              icon={Lock}
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password}
              register={register('password', { required: 'Password is required' })}
              trailing={
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#1A1715]/45 transition-colors hover:text-[#1A1715]"
                  >
                    {showPass ? <EyeOff size={12} /> : <Eye size={12} />}
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                  <span className="h-3 w-px bg-[#1A1715]/15" />
                  <Link
                    to="/forgot-password"
                    className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#b33a3a] transition-colors hover:text-[#1A1715]"
                  >
                    Forgot?
                  </Link>
                </div>
              }
            />
          </motion.div>

          <motion.button
            variants={fadeUp}
            type="submit"
            disabled={isSubmitting || success}
            whileHover={!isSubmitting && !success ? { scale: 1.01 } : {}}
            whileTap={!isSubmitting && !success ? { scale: 0.985 } : {}}
            className={`group relative mt-1 flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-full text-[11px] font-bold uppercase tracking-[0.22em] transition-colors duration-300 shadow-lg ${
              success ? 'bg-[#2c7a4a] text-[#F7F3EC]' : 'bg-[#1A1715] text-[#F7F3EC] hover:bg-[#b33a3a]'
            }`}
          >
            {!success && !isSubmitting && (
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            )}

            {success ? (
              <><CheckCircle2 size={18} /> Welcome back</>
            ) : isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Signing in…
              </span>
            ) : (
              <>
                Login
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </>
            )}
          </motion.button>
        </form>

        <motion.div
          variants={fadeUp}
          className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#FCFAF5] border border-[#1A1715]/10 px-3 py-2 text-[10px] text-[#1A1715]/55"
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-[#2c7a4a] shrink-0" />
            Encrypted
          </span>
          <span className="h-3 w-px bg-[#1A1715]/10" />
          <span className="inline-flex items-center gap-1.5">
            <Heart size={11} className="text-[#b33a3a] shrink-0" />
            Wishlist synced
          </span>
          <span className="h-3 w-px bg-[#1A1715]/10" />
          <span className="inline-flex items-center gap-1.5">
            <ShoppingBag size={11} className="text-[#8f6c2e] shrink-0" />
            Orders ready
          </span>
        </motion.div>

        <motion.p variants={fadeUp} className="mt-4 text-center text-xs sm:text-sm font-sans text-[#1A1715]/55">
          New here?{' '}
          <Link to="/signup" className="font-bold text-[#1A1715] underline-offset-4 transition-colors hover:text-[#b33a3a] hover:underline">
            Create an account
          </Link>
        </motion.p>
      </motion.div>
    </AuthLayout>
  );
}