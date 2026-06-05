import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { LogOut, Bot, User } from 'lucide-react';

const Header = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'Employee';

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <header className="bg-black border-b border-zinc-800 px-6 py-4 flex items-center justify-between shadow-lg">
      {/* Brand Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="bg-white/10 p-2.5 rounded-xl border border-zinc-850 shadow-inner">
          <Bot className="w-6 h-6 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white tracking-tight">HR Q&A Agent</h1>
          <p className="text-xs text-zinc-400 font-medium">Smart Workspace Assistant</p>
        </div>
      </div>
      
      {/* Profile & Controls */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
          <User className="w-4 h-4 text-zinc-400" />
          <span className="text-sm text-zinc-200 font-semibold">{username}</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 hover:text-white border border-zinc-800 px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 transition-all duration-200 focus:outline-none"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
