import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/Logo';
import { Eye, EyeOff, LogIn, Shield, Search } from 'lucide-react';

const LoginPage = () => {
  const [systemId, setSystemId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const roleRoutes = {
    admin: '/admin',
    receptionist: '/receptionist',
    support_agent: '/agent',
    moderator: '/moderator',
    supervisor: '/supervisor',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(systemId, password);
      const route = roleRoutes[user.role] || '/login';
      navigate(route, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-400 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <Logo size="lg" showTagline />
        </div>

        {/* Login Card */}
        <div className="card-glass animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-primary-500" />
            <h2 className="text-xl font-semibold">Dashboard Login</h2>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm animate-slide-down">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">System ID</label>
              <input
                type="text"
                value={systemId}
                onChange={(e) => setSystemId(e.target.value.toUpperCase())}
                placeholder="e.g. AD-ABC123"
                className="input-field font-mono tracking-wider"
                required
                autoFocus
                autoComplete="username"
              />
              <p className="text-xs text-muted mt-1">Enter your assigned system ID</p>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-field pr-12"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>

        {/* Customer tracking link */}
        <div className="mt-6 text-center animate-fade-in">
          <Link
            to="/track"
            className="inline-flex items-center gap-2 text-muted hover:text-primary-500 transition-colors text-sm"
          >
            <Search className="w-4 h-4" />
            Track your ticket status
          </Link>
        </div>

        <p className="text-center text-muted/50 text-xs mt-8">
          &copy; {new Date().getFullYear()} DAVEX iCUSTOMER. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
