import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Bot, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isRegister) {
        await authService.register(username, email, password);
        setSuccessMsg('Account registered successfully! You can now log in.');
        setIsRegister(false);
        setPassword('');
      } else {
        await authService.login(username, password);
        navigate('/');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full w-full flex items-center justify-center bg-black px-4 relative overflow-hidden">
      {/* Monochrome Glow Backdrops */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-800/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Auth Panel */}
      <div className="max-w-md w-full space-y-6 bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in">
        {/* Branding header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="bg-white/10 p-3 rounded-2xl border border-zinc-700 shadow-inner">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isRegister ? 'Create Workspace Account' : 'Authenticate User'}
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            {isRegister ? 'Register your employee credentials' : 'Log in to access multi-agent policy resolutions'}
          </p>
        </div>

        {/* Error panel */}
        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/20 border border-red-900/30 p-3 rounded-xl animate-fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{errorMsg}</span>
          </div>
        )}

        {/* Success panel */}
        {successMsg && (
          <div className="flex items-center gap-2 text-xs text-green-400 bg-green-950/20 border border-green-900/30 p-3 rounded-xl animate-fade-in">
            <CheckCircle className="w-4.5 h-4.5 flex-shrink-0 text-green-400" />
            <span className="truncate">{successMsg}</span>
          </div>
        )}

        {/* Form elements */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-400">Username</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. johndoe"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-500 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none placeholder-zinc-700 text-zinc-200"
              />
            </div>
          </div>

          {isRegister && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. johndoe@company.com"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-500 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none placeholder-zinc-700 text-zinc-200"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-400">Security Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-500 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none placeholder-zinc-700 text-zinc-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-650 text-black rounded-xl text-sm font-bold transition-all duration-200 active:scale-[0.98] focus:outline-none"
          >
            {loading ? 'Processing...' : isRegister ? 'Register Account' : 'Authenticate'}
          </button>
        </form>

        {/* View Toggle */}
        <div className="text-center pt-2">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className="text-xs text-zinc-400 hover:text-white font-semibold transition-colors"
          >
            {isRegister ? 'Already registered? Log in' : 'Create new workspace account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
