import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ShieldCheck, Mail, Lock, User, AlertTriangle, Loader2 } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all input fields.');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err || 'Failed to create account. Email might already be taken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Decorative corporate styling circles */}
      <div className="absolute top-1/6 left-1/6 w-96 h-96 bg-accent-soft/30 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/6 right-1/6 w-96 h-96 bg-accent-soft/20 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md animate-slide-up z-10">
        {/* Logo and Intro */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-accent-primary/10 border border-accent-primary/20 rounded-2xl text-accent-primary mb-4 shadow-sm">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-text-primary tracking-tight">LEGISCRIBE AI</h2>
          <p className="text-xs text-text-secondary mt-1.5 font-medium">Enterprise Legal Document Summarization & Audit Platform</p>
        </div>

        {/* Register Form Panel */}
        <div className="premium-card p-8 shadow-sm">
          <h3 className="text-lg font-bold text-text-primary mb-6">Create Account</h3>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-2.5 text-rose-700 text-xs">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
              <p className="leading-relaxed font-semibold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4.5">
            {/* Name Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-secondary" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary placeholder-[#9CA3AF] focus:outline-none transition-colors"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-secondary" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary placeholder-[#9CA3AF] focus:outline-none transition-colors"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-secondary" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary placeholder-[#9CA3AF] focus:outline-none transition-colors"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 bg-accent-primary hover:bg-opacity-95 active:scale-[0.98] disabled:bg-[#D1D5DB] disabled:text-[#9CA3AF] disabled:scale-100 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition-all flex items-center justify-center space-x-2 shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          </form>

          {/* Form Footer */}
          <p className="text-center text-xs text-text-secondary mt-6 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-accent-primary hover:underline font-bold transition-colors">
              Sign In here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
