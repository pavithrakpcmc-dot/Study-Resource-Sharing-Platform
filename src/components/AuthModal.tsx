/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Mail, Lock, User as UserIcon, Shield, Sparkles } from 'lucide-react';
import { getStoredUsers, saveUsers, DEFAULT_USERS } from '../mockData';
import { User, UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleQuickLogin = (type: 'student' | 'admin') => {
    const creds = type === 'student' 
      ? { email: 'student@school.edu', pass: 'student123' }
      : { email: 'admin@school.edu', pass: 'admin123' };
    
    setEmail(creds.email);
    setPassword(creds.pass);
    setIsLogin(true);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const users = getStoredUsers();

    if (isLogin) {
      // Find matching user from storage
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (found) {
        const loggedUser: User = {
          id: found.id,
          name: found.name,
          email: found.email,
          role: found.role,
          avatarColor: found.avatarColor,
          createdAt: found.createdAt
        };
        onLoginSuccess(loggedUser);
        onClose();
      } else {
        setError('Invalid email or password combination.');
      }
    } else {
      // Sign up process
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('Please fill in all standard credentials.');
        return;
      }

      const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        setError('An account with this email already exists.');
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }

      // Determine avatar color randomly
      const colors = [
        'bg-indigo-500', 'bg-emerald-500', 'bg-violet-500', 
        'bg-teal-500', 'bg-sky-500', 'bg-purple-500', 'bg-pink-500'
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newUser = {
        id: 'usr_' + Date.now(),
        name: name.trim(),
        email: email.trim(),
        password: password,
        role: role,
        avatarColor: randomColor,
        createdAt: new Date().toISOString()
      };

      const updatedUsers = [...users, newUser];
      saveUsers(updatedUsers);

      setSuccessMsg('Account registered successfully! Logging you in...');
      setTimeout(() => {
        onLoginSuccess({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          avatarColor: newUser.avatarColor,
          createdAt: newUser.createdAt
        });
        onClose();
      }, 1000);
    }
  };

  return (
    <div id="auth-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md overflow-hidden bg-white rounded-2xl shadow-xl border border-slate-100"
      >
        {/* Modal Decorative Header */}
        <div className="p-6 text-white bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-black/10 hover:bg-black/20 text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-200 fill-indigo-200/20" />
            <span className="text-xs font-semibold tracking-wider uppercase text-indigo-200">StudyShare Hub</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isLogin ? 'Welcome Back!' : 'Get Started'}
          </h2>
          <p className="text-sm mt-1 text-indigo-100/90">
            {isLogin 
              ? 'Sign in to access, download, and contribute learning materials.' 
              : 'Create an account to join the study sharing network.'}
          </p>
        </div>

        <div className="p-6">
          {/* Quick login helper buttons */}
          {isLogin && (
            <div className="mb-6 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                ⚡ Demo Auto-Fill (Professor & Student accounts)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('student')}
                  className="flex-1 py-1.5 px-3 bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-600 text-xs font-medium rounded-lg shadow-sm hover:border-indigo-200 transition-all flex items-center justify-center gap-1.5"
                >
                  <UserIcon className="w-3.5 h-3.5 text-indigo-500" />
                  Student Account
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  className="flex-1 py-1.5 px-3 bg-white hover:bg-emerald-50 border border-slate-200 text-emerald-600 text-xs font-medium rounded-lg shadow-sm hover:border-emerald-200 transition-all flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-500" />
                  Professor (Admin)
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg border border-emerald-100">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@school.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  Select Hub Access Level (Role)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`p-2.5 text-xs font-medium rounded-xl border flex flex-col items-center gap-1 transition-all ${
                      role === 'student'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <UserIcon className={`w-4 h-4 ${role === 'student' ? 'text-indigo-600' : 'text-slate-400'}`} />
                    Student Access
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-2.5 text-xs font-medium rounded-xl border flex flex-col items-center gap-1 transition-all ${
                      role === 'admin'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Shield className={`w-4 h-4 ${role === 'admin' ? 'text-emerald-600' : 'text-slate-400'}`} />
                    Faculty Admin Access
                  </button>
                </div>
              </div>
            )}

            <button
              id="submit-auth-btn"
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {isLogin ? 'Sign In To Platform' : 'Create Student Profile'}
            </button>
          </form>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative px-3 bg-white text-xs text-slate-400 font-medium">Or swap access</span>
          </div>

          <button
            id="toggle-auth-mode-btn"
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccessMsg('');
            }}
            className="w-full text-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
          >
            {isLogin 
              ? "Don't have an account yet? Register here" 
              : 'Already registered on StudyShare? Log In instead'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
