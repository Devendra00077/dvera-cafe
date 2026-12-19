import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/ui/BrandLogo';
import { useApp } from '../../context/AppContext';
import { authApi } from '../../api';

export function LoginPage() {
  const { loginUser, apiLive } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await loginUser({ email, password });
    setLoading(false);
    if (res.ok) {
      navigate(res.user.role === 'admin' ? '/admin' : '/');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-sand p-7 shadow-card-hover space-y-6">
        <div className="text-center flex flex-col items-center gap-3">
          <BrandLogo />
          <div>
            <h1 className="text-[22px] font-extrabold text-espresso">Welcome Back</h1>
            <p className="text-[13px] text-cocoa">
              Sign in to order food &amp; reserve tables
            </p>
            {apiLive && (
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-herb-soft text-herb text-[11px] font-bold">
                Connected to Live MongoDB
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-espresso mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-[12px] font-semibold text-espresso">Password</label>
              <Link to="/forgot-password" className="text-[12px] font-semibold text-terracotta">
                Forgot?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white font-bold text-[14.5px] shadow-pill transition"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-[13px] text-cocoa">
          New to D&apos;VERA?{' '}
          <Link to="/register" className="font-bold text-terracotta">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { registerUser } = useApp();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await registerUser(form);
    setLoading(false);
    if (res.ok) navigate('/');
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-sand p-7 shadow-card-hover space-y-6">
        <div className="text-center flex flex-col items-center gap-3">
          <BrandLogo />
          <div>
            <h1 className="text-[22px] font-extrabold text-espresso">Create Account</h1>
            <p className="text-[13px] text-cocoa">Join for faster ordering &amp; table reservations</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
          />
          <input
            required
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-espresso hover:bg-espresso-soft disabled:opacity-60 text-white font-bold text-[14.5px] transition"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-[13px] text-cocoa">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-terracotta">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { apiLive } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (apiLive) {
      await authApi.forgotPassword(email).catch(() => {});
    }
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-sand p-7 shadow-card-hover space-y-5 text-center">
        <div className="flex justify-center"><BrandLogo /></div>
        <h1 className="text-[22px] font-extrabold text-espresso">Reset Password</h1>
        {sent ? (
          <p className="text-[13.5px] text-herb font-semibold bg-herb-soft p-4 rounded-2xl">
            If an account exists for that email, password reset instructions have been sent.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full px-4 py-3 rounded-xl bg-cream border border-sand text-[14px] focus:outline-none focus:border-terracotta"
            />
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-terracotta text-white font-bold text-[14px]"
            >
              Send Reset Link
            </button>
          </form>
        )}
        <Link to="/login" className="inline-block text-[13px] font-bold text-terracotta">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
