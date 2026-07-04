import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  Globe,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../hooks/useApi';

interface AuthenticationProps {
  onLoginSuccess: (role: string) => void;
}

export const Authentication: React.FC<AuthenticationProps> = ({ onLoginSuccess }) => {
  const { login, isLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'credentials' | 'empid'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [empId, setEmpId] = useState('');
  const [pin, setPin] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // 2FA step (UI only — real 2FA would be a separate backend step)
  const [is2faRequired, setIs2faRequired] = useState(false);
  const [twoFaCode, setTwoFaCode] = useState('');

  // Forgot password
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  // Error / success feedback
  const [errorMessage, setErrorMessage] = useState('');

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    setPasswordStrength(score);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    calculatePasswordStrength(val);
  };

  // ── Real API login ────────────────────────────────────────────────────────
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const loginEmail =
      activeTab === 'credentials' ? email : `${empId}@helix-hrms.com`;
    const loginPassword = activeTab === 'credentials' ? password : pin;

    if (!loginEmail || !loginPassword) return;

    // Simulate 2FA gate before actual login
    if (!is2faRequired) {
      setIs2faRequired(true);
      return;
    }
  };

  const handle2faVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFaCode.length < 6) return;

    setErrorMessage('');
    try {
      await login(email, password);
      // useAuth.login throws on failure; on success get role from context
      // We fire onLoginSuccess with the role after login
      // App.tsx will read from context directly
      onLoginSuccess('from-api');
    } catch (err) {
      setErrorMessage(getApiError(err));
      setIs2faRequired(false);
      setTwoFaCode('');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotLoading(true);
    try {
      const { default: api } = await import('../lib/api');
      await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMessage('Reset link sent! Check your inbox.');
    } catch (err) {
      setForgotMessage(getApiError(err));
    } finally {
      setForgotLoading(false);
    }
  };

  // ── Quick-login helper for seeded demo accounts ───────────────────────────
  const quickLogin = async (demoEmail: string, demoPassword: string) => {
    setErrorMessage('');
    try {
      await login(demoEmail, demoPassword);
      onLoginSuccess('from-api');
    } catch (err) {
      setErrorMessage(getApiError(err));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 bg-grid-pattern relative overflow-hidden px-4">
      {/* Dynamic background glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-violet-600/10 blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-indigo-650/10 blur-3xl animate-pulse-slow"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="p-8 rounded-3xl border border-slate-800/60 bg-slate-900/60 backdrop-blur-xl shadow-2xl space-y-6">

          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="h-14 w-14 rounded-2xl bg-white overflow-hidden p-1 flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/10">
              <img src="/logo.png" alt="Helix Logo" className="h-full w-full object-contain rounded-xl" />
            </div>
            <h1 className="font-outfit text-2xl font-extrabold tracking-tight text-white">
              Helix HRMS
            </h1>
            <p className="text-[11px] text-slate-400 font-semibold tracking-wide uppercase">
              Secure Enterprise HR Management
            </p>
          </div>

          {/* Global error banner */}
          {errorMessage && (
            <div className="flex items-start space-x-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[11px]">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!is2faRequired ? (
            <div className="space-y-5">
              {/* Tab Switches */}
              <div className="flex p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('credentials')}
                  className={`flex-1 py-2 rounded-lg transition-colors ${activeTab === 'credentials' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
                >
                  Email Credentials
                </button>
                <button
                  onClick={() => setActiveTab('empid')}
                  className={`flex-1 py-2 rounded-lg transition-colors ${activeTab === 'empid' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
                >
                  Employee ID
                </button>
              </div>

              {/* Demo accounts quick-login */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-400">
                <span className="font-semibold text-[10px] text-indigo-400 uppercase tracking-wider block">Quick Demo Login</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => quickLogin('admin@helix-hrms.com', 'Admin@1234')}
                    disabled={isLoading}
                    className="py-1.5 px-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 text-[10px] font-semibold transition-colors disabled:opacity-50"
                  >
                    Super Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLogin('hr@helix-hrms.com', 'HRManager@1234')}
                    disabled={isLoading}
                    className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition-colors disabled:opacity-50"
                  >
                    HR Manager
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLogin('vikram.mehta@helix-hrms.com', 'Employee@1234')}
                    disabled={isLoading}
                    className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition-colors disabled:opacity-50 col-span-2"
                  >
                    Employee (Vikram Mehta)
                  </button>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                {activeTab === 'credentials' ? (
                  <>
                    <div className="space-y-1.5">
                      <label className="block text-slate-450 font-medium">Work Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="block text-slate-455 font-medium">Password</label>
                        <button type="button" onClick={() => setShowForgot(true)} className="text-[10px] font-bold text-indigo-400 hover:underline">
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={handlePasswordChange}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3.5 text-slate-500 hover:text-white"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {password.length > 0 && (
                        <div className="space-y-1 pt-1.5">
                          <div className="flex justify-between items-center text-[10px] text-slate-500">
                            <span>Password security level</span>
                            <span className="font-semibold">
                              {passwordStrength === 4 ? 'Very Strong' : passwordStrength === 3 ? 'Strong' : passwordStrength === 2 ? 'Fair' : 'Weak'}
                            </span>
                          </div>
                          <div className="flex space-x-1">
                            {Array.from({ length: 4 }).map((_, i) => (
                              <div key={i} className={`h-1.5 flex-1 rounded-full ${i < passwordStrength ? (passwordStrength >= 3 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-850'}`}></div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="block text-slate-450 font-medium">Employee Identifier ID</label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <input
                          type="text"
                          required
                          value={empId}
                          onChange={(e) => setEmpId(e.target.value)}
                          placeholder="EMP-2026-XXXX"
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-slate-450 font-medium">Security Access PIN</label>
                      <div className="relative">
                        <Key className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <input
                          type="password"
                          required
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          placeholder="••••"
                          maxLength={4}
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-650/15 transition-all duration-200 mt-2 flex items-center justify-center space-x-2 disabled:opacity-70"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>Authorize System Session</span>
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider py-1.5">
                <div className="flex-1 h-0.5 bg-slate-800"></div>
                <span>Or connect with SSO</span>
                <div className="flex-1 h-0.5 bg-slate-800"></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => quickLogin('admin@helix-hrms.com', 'Admin@1234')}
                  disabled={isLoading}
                  className="flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-all disabled:opacity-50"
                >
                  <Globe className="h-4 w-4" />
                  <span>Google Login</span>
                </button>
                <button
                  onClick={() => quickLogin('hr@helix-hrms.com', 'HRManager@1234')}
                  disabled={isLoading}
                  className="flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4 text-sky-500" />
                  <span>Microsoft SSO</span>
                </button>
              </div>
            </div>
          ) : (
            /* 2FA verification step */
            <form onSubmit={handle2faVerify} className="space-y-5 animate-in fade-in duration-200 text-xs">
              <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-start space-x-2 text-[11px] text-indigo-300">
                <AlertCircle className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">2FA Verification Required</span>
                  Enter any 6-digit code to proceed (demo mode).
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-400 font-medium">Authenticator Pin Code *</label>
                <input
                  type="text"
                  required
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  maxLength={6}
                  className="w-full px-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-center font-mono text-xl tracking-widest focus:outline-none focus:border-indigo-500 placeholder-slate-700"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || twoFaCode.length < 6}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-650/15 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-70"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Verify & Grant Access</span>
              </button>

              <button
                type="button"
                onClick={() => { setIs2faRequired(false); setTwoFaCode(''); }}
                className="w-full text-slate-500 hover:text-white text-[10px] font-bold"
              >
                Cancel Authorization
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <form
            onSubmit={handleForgotSubmit}
            className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="font-outfit text-sm font-bold text-white">Reset Account Access</h3>
              <button type="button" onClick={() => { setShowForgot(false); setForgotMessage(''); }} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                <X className="h-4 w-4 text-slate-450" />
              </button>
            </div>

            {forgotMessage ? (
              <p className={`text-xs font-medium ${forgotMessage.includes('sent') ? 'text-emerald-400' : 'text-rose-400'}`}>
                {forgotMessage}
              </p>
            ) : (
              <p className="text-[11px] text-slate-400 leading-normal">
                Enter your corporate email address to receive an encrypted reset link.
              </p>
            )}

            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-400 font-medium">Work Email Address</label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button type="button" onClick={() => setShowForgot(false)} className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-950 text-slate-500 hover:text-slate-300">
                Cancel
              </button>
              <button
                type="submit"
                disabled={forgotLoading}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-650/10 flex items-center space-x-1.5 disabled:opacity-70"
              >
                {forgotLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Request reset link</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
