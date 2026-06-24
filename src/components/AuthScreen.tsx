/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Key, UserPlus, LogIn, Sparkles, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  allUsers: UserProfile[];
  onRegisterUser: (newUser: UserProfile) => void;
}

const AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
];

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, allUsers, onRegisterUser }) => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [referralCode, setReferralCode] = useState<string>('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(AVATARS[0]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email || !password) {
      setErrorMessage('Please fill in all basic fields');
      return;
    }

    if (isLogin) {
      // Find User (Hashed emulation checking)
      const user = allUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (!user) {
        setErrorMessage('Invalid email or password matching credentials.');
        return;
      }

      if (user.isSuspended) {
        setErrorMessage('This user account has been suspended by administration.');
        return;
      }

      setSuccessMessage('Logged in successfully!');
      setTimeout(() => {
        onLoginSuccess(user);
      }, 800);
    } else {
      // Register New User
      if (!username) {
        setErrorMessage('Username is required for registry');
        return;
      }

      const emailExists = allUsers.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (emailExists) {
        setErrorMessage('Email is already registered in our flight database.');
        return;
      }

      // Check refer code if provided
      let referredByUser: UserProfile | undefined;
      if (referralCode.trim()) {
        referredByUser = allUsers.find(
          (u) => u.username.toLowerCase() === referralCode.trim().toLowerCase()
        );
      }

      const startingBalance = referredByUser ? 1500 : 1000; // Bonus of 500 Virtual Paisa for using referral code

      const newUser: UserProfile = {
        email: email.trim(),
        username: username.trim(),
        avatar: selectedAvatar,
        balance: startingBalance,
        registeredAt: new Date().toISOString(),
        isSuspended: false,
        referredBy: referredByUser?.username,
        referralCount: 0,
      };

      onRegisterUser(newUser);

      setSuccessMessage('Account created with 1,000 Virtual Paisa bonus!');
      setTimeout(() => {
        onLoginSuccess(newUser);
      }, 1000);
    }
  };

  const handleDemoLogin = (role: 'user' | 'admin') => {
    if (role === 'admin') {
      const adminUser = allUsers.find(u => u.username === 'REHAN_BHAI');
      if (adminUser) {
        onLoginSuccess(adminUser);
      }
    } else {
      const demoUser = allUsers.find(u => u.username === 'LuckyAviator');
      if (demoUser) {
        onLoginSuccess(demoUser);
      }
    }
  };

  return (
    <div id="auth-screen-container" className="min-h-screen bg-[#0d0e12] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Runway Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-3xl pointer-events-none"></div>

      <div id="auth-panel" className="w-full max-w-md bg-[#111318] border border-white/5 rounded-2xl shadow-2xl p-6 relative z-10">
        
        {/* Logo Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="p-2 bg-red-600 text-white rounded-lg font-black text-xl tracking-widest animate-pulse flex items-center justify-center">
              ✈
            </span>
            <span className="text-2xl font-black text-white tracking-widest uppercase">
              REHAN <span className="text-red-500">AVIATOR</span>
            </span>
          </div>
          <p className="text-xs text-zinc-400">High-Fidelity Virtual Flight Crasher</p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/5 mb-6 bg-[#0d0e12]/40 p-1 rounded-lg">
          <button
            id="tab-login"
            onClick={() => { setIsLogin(true); setErrorMessage(''); }}
            className={`flex-1 py-2 text-center text-xs font-bold uppercase rounded-md transition-all ${
              isLogin 
                ? 'bg-red-600/10 text-red-500 font-black border border-red-900/30' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            id="tab-register"
            onClick={() => { setIsLogin(false); setErrorMessage(''); }}
            className={`flex-1 py-2 text-center text-xs font-bold uppercase rounded-md transition-all ${
              !isLogin 
                ? 'bg-red-600/10 text-red-500 font-black border border-red-900/30' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div id="auth-error" className="mb-4 p-3 bg-red-950/40 border border-red-900 text-red-400 rounded-lg text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div id="auth-success" className="mb-4 p-3 bg-green-950/40 border border-green-900 text-green-400 rounded-lg text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-green-500" /> {successMessage}
          </div>
        )}

        {/* Auth Forms */}
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Email Address</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-zinc-500"><User className="w-4 h-4" /></span>
              <input
                id="auth-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full bg-[#0d0e12] border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Username</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-zinc-500"><UserPlus className="w-4 h-4" /></span>
                <input
                  id="auth-username-input"
                  type="text"
                  required={!isLogin}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="LuckyPilot"
                  className="w-full bg-[#0d0e12] border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-zinc-500"><Key className="w-4 h-4" /></span>
              <input
                id="auth-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0d0e12] border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Referral Code (Optional)</label>
                <input
                  id="auth-referral-input"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="Enter pilot username for 500 bonus"
                  className="w-full bg-[#0d0e12] border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-400 mb-2">Select Pilot Avatar</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATARS.map((avatar, idx) => (
                    <button
                      id={`avatar-btn-${idx}`}
                      type="button"
                      key={idx}
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`relative rounded-full overflow-hidden aspect-square border-2 transition-all ${
                        selectedAvatar === avatar ? 'border-red-500 scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={avatar} alt="avatar option" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase rounded-lg shadow-lg shadow-red-600/30 hover:shadow-red-500/40 transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isLogin ? <LogIn className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            {isLogin ? 'Initialize System' : 'Launch New Account'}
          </button>
        </form>

        {/* Quick Demo Access System */}
        <div className="mt-6 pt-6 border-t border-white/5 text-center space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Quick Demo Access Gateways</p>
          <div className="flex gap-2">
            <button
              id="demo-user-btn"
              onClick={() => handleDemoLogin('user')}
              className="flex-1 py-1.5 bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold rounded border border-white/5 transition-all"
            >
              🚀 Play as LuckyPilot
            </button>
            <button
              id="demo-admin-btn"
              onClick={() => handleDemoLogin('admin')}
              className="flex-1 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold rounded border border-red-500/20 transition-all"
            >
              👑 Admin Console
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
