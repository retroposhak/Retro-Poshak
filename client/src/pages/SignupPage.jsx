import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, CheckCircle2, User, Mail, Phone, Lock, Eye, EyeOff,
  Sparkles, ShieldCheck, Check, Crown, PackageCheck, Heart, Stamp
} from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function Field({
  id, label, type = 'text', icon: Icon, error, register,
  placeholder, autoComplete, optional, trailing, badge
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
            {optional && (
              <span className="ml-1.5 font-normal normal-case tracking-normal text-[#1A1715]/35">
                (optional)
              </span>
            )}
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
          className={`signup-input w-full rounded-2xl border bg-[#FDFBF6] py-3 pr-4 ${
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

function StrengthConsole({ password = '' }) {
  const rules = useMemo(() => [
    { label: '8+ chars', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
    { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(password) },
  ], [password]);

  const score = rules.filter((r) => r.ok).length;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#b33a3a', '#b33a3a', '#c98a3a', '#7a8a3a', '#2c7a4a'];

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="mt-2 rounded-2xl bg-[#EBE4D8]/50 border border-[#1A1715]/8 p-2.5"
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#1A1715]/55">
          Password Strength
        </span>
        <span
          className="text-[9px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full"
          style={{ color: colors[score], backgroundColor: `${colors[score]}15` }}
        >
          {labels[score]}
        </span>
      </div>

      <div className="flex gap-1.5 mb-2">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i < score ? colors[score] : 'rgba(26,23,21,0.1)' }}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {rules.map((r) => (
          <div
            key={r.label}
            className={`flex items-center gap-1.5 text-[10px] font-medium transition-colors ${
              r.ok ? 'text-emerald-700' : 'text-[#1A1715]/45'
            }`}
          >
            <span
              className={`h-3.5 w-3.5 rounded-full flex items-center justify-center transition-colors ${
                r.ok ? 'bg-emerald-500/20 text-emerald-700' : 'bg-[#1A1715]/8 text-[#1A1715]/30'
              }`}
            >
              <Check size={9} strokeWidth={3} />
            </span>
            {r.label}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting }, setError
  } = useForm();

  const name = watch('name', '');
  const email = watch('email', '');
  const phone = watch('phone', '');
  const password = watch('password', '');

  const completedSteps = [
    name.trim().length >= 2,
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    phone.trim().length >= 6,
    password.length >= 8,
  ];
  const completedCount = completedSteps.filter(Boolean).length;
  const progressPct = Math.round((completedCount / 4) * 100);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('');

  const onSubmit = async (data) => {
    try {
      await signup(data);
      setSuccess(true);
      toast.success('Account created — welcome to Retro Poshak!');
      setTimeout(() => navigate('/', { replace: true }), 950);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Signup failed';
      setError('email', { message: msg });
    }
  };

  const postcards = [
    { src: 'assets/images/shopbystory/golawalekigali.jpeg', caption: 'dosti' },
    { src: 'assets/images/shopbystory/galicricket.jpeg', caption: 'bachpan' },
    { src: 'assets/images/shopbystory/readysetbachpan.jpeg', caption: 'yaadein' },
  ];

  return (
    <AuthLayout
      variant="left"
      eyebrow="JOIN THE STORY"
      headline={<>Pehno<br /><em>yaadein.</em></>}
      sub="Create your account and start collecting memories."
      photos={postcards}
      footLabel="Since 2026 · Wear your nostalgia"
    >
      <style>{`
        .signup-input:-webkit-autofill,
        .signup-input:-webkit-autofill:hover,
        .signup-input:-webkit-autofill:focus {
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
        <motion.div variants={fadeUp} className="mb-3 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b33a3a]/25 bg-[#b33a3a]/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#b33a3a]">
            <Sparkles size={11} /> New here
          </span>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {completedSteps.map((done, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    done ? 'w-4 bg-[#1A1715]' : 'w-2 bg-[#1A1715]/15'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] font-bold tracking-wider text-[#1A1715]/50">
              {completedCount}/4
            </span>
          </div>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="font-serif text-[2rem] leading-[1.03] text-[#1A1715] md:text-[2.3rem]"
        >
          Create your
          <br />
          <em className="relative inline-block">
            <span className="relative z-10">account</span>
            <span className="absolute bottom-1 left-0 -z-0 h-2 w-full bg-[#D9C08A]/60 -rotate-1" />
          </em>
        </motion.h1>

        <motion.p variants={fadeUp} className="mt-1.5 text-xs sm:text-sm text-[#1A1715]/55 font-sans">
          A few details and you're in. No spam, ever.
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="mt-3 rounded-2xl bg-[#FCFAF5] border border-[#1A1715]/10 p-2.5 shadow-sm"
        >
          <div className="grid grid-cols-3 gap-2 divide-x divide-[#1A1715]/8">
            {[
              { icon: PackageCheck, title: 'Live Tracking', sub: 'Every order' },
              { icon: Crown, title: 'Early Drops', sub: 'First access' },
              { icon: Heart, title: 'Wishlist', sub: 'Save fits' },
            ].map((perk, idx) => (
              <div key={perk.title} className={`flex items-center gap-2 ${idx > 0 ? 'pl-2' : ''}`}>
                <div className="h-7 w-7 rounded-lg bg-[#EBE4D8]/70 text-[#b33a3a] flex items-center justify-center shrink-0">
                  <perk.icon size={13} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1A1715] leading-tight truncate">
                    {perk.title}
                  </p>
                  <p className="text-[9px] text-[#1A1715]/45 leading-tight truncate">
                    {perk.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="my-3 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
          <span className="font-script text-xs text-[#1A1715]/40">shuruaat yahan se</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <motion.div variants={fadeUp}>
            <Field
              id="name"
              label="Full name"
              icon={User}
              autoComplete="name"
              placeholder="Aarav Sharma"
              error={errors.name}
              badge={
                initials ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EBE4D8] text-[10px] font-bold text-[#1A1715]/75">
                    <span className="h-4 w-4 rounded-full bg-[#1A1715] text-[#F7F3EC] flex items-center justify-center text-[8px]">
                      {initials}
                    </span>
                    {initials}
                  </span>
                ) : null
              }
              register={register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'At least 2 characters' },
              })}
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <Field
              id="email"
              label="Email"
              type="email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email}
              register={register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
              })}
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <Field
              id="phone"
              label="Phone"
              optional
              type="tel"
              icon={Phone}
              autoComplete="tel"
              placeholder="+91 98765 43210"
              error={errors.phone}
              register={register('phone')}
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <Field
              id="password"
              label="Password"
              type={showPass ? 'text' : 'password'}
              icon={Lock}
              autoComplete="new-password"
              placeholder="••••••••"
              error={errors.password}
              register={register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
              })}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#1A1715]/45 transition-colors hover:text-[#b33a3a]"
                >
                  {showPass ? <EyeOff size={12} /> : <Eye size={12} />}
                  {showPass ? 'Hide' : 'Show'}
                </button>
              }
            />
            <StrengthConsole password={password} />
          </motion.div>

          {/* Mini Live Member Pass with favicon.svg */}
          <motion.div
            variants={fadeUp}
            className="rounded-2xl bg-gradient-to-br from-[#1A1715] to-[#2c2522] text-[#F7F3EC] p-3 shadow-md relative overflow-hidden"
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
                    Member Pass Preview
                  </p>
                  <p className="font-serif text-sm truncate">
                    {name.trim() || 'Your Name'}
                  </p>
                  <p className="text-[10px] text-[#F7F3EC]/55 truncate">
                    {email.trim() || 'you@example.com'}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C8A97E]/20 text-[#D9C08A] text-[9px] font-bold uppercase tracking-wider">
                  <Stamp size={10} /> {progressPct === 100 ? 'Ready' : `${progressPct}%`}
                </span>
                <p className="text-[9px] text-[#F7F3EC]/40 mt-1">Est. 2026</p>
              </div>
            </div>
          </motion.div>

          <motion.p variants={fadeUp} className="text-[10px] leading-relaxed text-[#1A1715]/45 flex items-start gap-1.5">
            <ShieldCheck size={13} className="text-[#2c7a4a] shrink-0 mt-0.5" />
            <span>
              By creating an account you agree to our{' '}
              <Link to="/terms" className="underline underline-offset-2 hover:text-[#b33a3a]">Terms</Link>{' '}
              &{' '}
              <Link to="/privacy" className="underline underline-offset-2 hover:text-[#b33a3a]">Privacy Policy</Link>.
            </span>
          </motion.p>

          <motion.button
            variants={fadeUp}
            type="submit"
            disabled={isSubmitting || success}
            whileHover={!isSubmitting && !success ? { scale: 1.01 } : {}}
            whileTap={!isSubmitting && !success ? { scale: 0.985 } : {}}
            className={`group relative flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-full text-[11px] font-bold uppercase tracking-[0.22em] transition-colors duration-300 shadow-lg ${
              success ? 'bg-[#2c7a4a] text-[#F7F3EC]' : 'bg-[#1A1715] text-[#F7F3EC] hover:bg-[#b33a3a]'
            }`}
          >
            {!success && !isSubmitting && (
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            )}

            {success ? (
              <><CheckCircle2 size={18} /> Account created</>
            ) : isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Creating account…
              </span>
            ) : (
              <>
                Create account
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </>
            )}
          </motion.button>
        </form>

        <motion.p variants={fadeUp} className="mt-4 text-center text-xs sm:text-sm font-sans text-[#1A1715]/55">
          Already a member?{' '}
          <Link to="/login" className="font-bold text-[#1A1715] underline-offset-4 transition-colors hover:text-[#b33a3a] hover:underline">
            Sign in
          </Link>
        </motion.p>
      </motion.div>
    </AuthLayout>
  );
}