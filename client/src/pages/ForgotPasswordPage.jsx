import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, Mail, Sparkles, ShieldCheck, Clock, RefreshCw, Send, Check, Stamp
} from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { authService } from '../services/authService';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function Field({ id, label, type = 'text', icon: Icon, error, register, placeholder, autoComplete, badge }) {
  return (
    <div className="relative group">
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
          className={`forgot-input w-full rounded-2xl border bg-[#FDFBF6] py-3 pr-4 ${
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

function maskEmail(email = '') {
  const [user, domain] = email.split('@');
  if (!user || !domain) return email;
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${'•'.repeat(Math.max(3, user.length - 2))}@${domain}`;
}

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' } });

  const email = watch('email', '');
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const sendReset = async (targetEmail) => {
    try {
      await authService.forgotPassword(targetEmail);
    } catch {
      /* even errors → generic success (no enumeration) */
    }
    setSentEmail(targetEmail);
    setSent(true);
    toast.success('Reset link dispatched!');
  };

  const onSubmit = async ({ email: em }) => {
    await sendReset(em);
  };

  const handleResend = async () => {
    if (!sentEmail) return;
    await sendReset(sentEmail);
  };

  return (
    <AuthLayout
      variant="right"
      eyebrow="RESET PASSWORD"
      headline={<>Let&apos;s get you<br /><em>back inside.</em></>}
      sub="Enter the email you used to sign up. We'll send a secure reset link."
    >
      <style>{`
        .forgot-input:-webkit-autofill,
        .forgot-input:-webkit-autofill:hover,
        .forgot-input:-webkit-autofill:focus {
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
            <Sparkles size={11} /> Recovery
          </span>

          <div className="flex items-center gap-1.5">
            {[0, 1].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  sent
                    ? 'w-5 bg-emerald-500'
                    : emailValid
                    ? 'w-5 bg-[#1A1715]'
                    : step === 0
                    ? 'w-5 bg-[#1A1715]'
                    : 'w-2.5 bg-[#1A1715]/15'
                }`}
              />
            ))}
            <span className="ml-1 text-[10px] font-bold tracking-wider text-[#1A1715]/50">
              {sent ? 'Link Sent' : emailValid ? 'Ready' : 'Step 1/2'}
            </span>
          </div>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="font-serif text-[2rem] leading-[1.03] text-[#1A1715] md:text-[2.35rem]"
        >
          Forgot your
          <br />
          <em className="relative inline-block">
            <span className="relative z-10">password?</span>
            <span className="absolute bottom-1 left-0 -z-0 h-2 w-full bg-[#D9C08A]/60 -rotate-1" />
          </em>
        </motion.h1>

        <motion.p variants={fadeUp} className="mt-1.5 text-xs sm:text-sm text-[#1A1715]/55 font-sans">
          We'll email you a link to choose a new password.
        </motion.p>

        {/* Mini Live Dispatch Pass with favicon.svg */}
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
                  Secure Reset Dispatch
                </p>
                <p className="font-serif text-sm truncate">
                  {email.trim() || 'Enter your email'}
                </p>
                <p className="text-[10px] text-[#F7F3EC]/55 truncate">
                  {sent ? 'Check your inbox for the magic link' : '10-minute single-use link'}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                  sent
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : emailValid
                    ? 'bg-[#C8A97E]/20 text-[#D9C08A]'
                    : 'bg-white/10 text-[#F7F3EC]/50'
                }`}
              >
                <Stamp size={10} />
                {sent ? 'Sent' : emailValid ? 'Ready' : 'Waiting'}
              </span>
              <p className="text-[9px] text-[#F7F3EC]/40 mt-1">Est. 2026</p>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="my-3 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
          <span className="font-script text-xs text-[#1A1715]/40">wapsi ka raasta</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#1A1715]/15 to-[#1A1715]/15" />
        </motion.div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[#2c7a4a]/25 bg-[#FCFAF5] p-4 shadow-sm relative overflow-hidden"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2c7a4a]/12 text-[#2c7a4a]">
                  <CheckCircle2 size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif text-lg text-[#1A1715]">Check your inbox</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2c7a4a]/10 text-[#2c7a4a] text-[9px] font-bold uppercase tracking-wider">
                      <Check size={10} /> Dispatched
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#1A1715]/60 leading-relaxed">
                    We sent a secure reset link to{' '}
                    <strong className="text-[#1A1715] font-semibold">{maskEmail(sentEmail)}</strong>.
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5 rounded-xl bg-[#EBE4D8]/60 px-2.5 py-1.5 text-[10px] text-[#1A1715]/70">
                  <Clock size={12} className="text-[#b33a3a] shrink-0" />
                  <span>Expires in 10 min</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-[#EBE4D8]/60 px-2.5 py-1.5 text-[10px] text-[#1A1715]/70">
                  <ShieldCheck size={12} className="text-[#2c7a4a] shrink-0" />
                  <span>Single-use link</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#1A1715]/8 flex items-center justify-between gap-2 flex-wrap">
                <p className="text-[10px] text-[#1A1715]/45">
                  Didn't receive it? Check spam folder.
                </p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[10px] font-bold uppercase tracking-wider hover:bg-[#b33a3a] transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={11} className={isSubmitting ? 'animate-spin' : ''} />
                  Resend
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-3.5"
              noValidate
            >
              <motion.div variants={fadeUp}>
                <Field
                  id="email"
                  label="Email Address"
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
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email',
                    },
                  })}
                />
              </motion.div>

              <motion.button
                variants={fadeUp}
                type="submit"
                disabled={isSubmitting}
                whileHover={!isSubmitting ? { scale: 1.01 } : {}}
                whileTap={!isSubmitting ? { scale: 0.985 } : {}}
                className="group relative flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-[#1A1715] text-[11px] font-bold uppercase tracking-[0.22em] text-[#F7F3EC] transition-colors duration-300 hover:bg-[#b33a3a] shadow-lg"
              >
                {!isSubmitting && (
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                )}

                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending link…
                  </span>
                ) : (
                  <>
                    Send Reset Link
                    <Send size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </>
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        <motion.p variants={fadeUp} className="mt-4 text-center text-xs sm:text-sm font-sans text-[#1A1715]/55">
          Remembered it?{' '}
          <Link
            to="/login"
            className="font-bold text-[#1A1715] underline-offset-4 transition-colors hover:text-[#b33a3a] hover:underline"
          >
            Back to login
          </Link>
        </motion.p>
      </motion.div>
    </AuthLayout>
  );
}