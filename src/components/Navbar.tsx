/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, LogIn, LogOut, Shield, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  isAdminViewing: boolean;
  onAdminToggle: (view: boolean) => void;
}

export default function Navbar({
  currentUser,
  onLoginClick,
  onLogoutClick,
  isAdminViewing,
  onAdminToggle
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Branding */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onAdminToggle(false)}>
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 shadow-xs ring-2 ring-blue-50">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">
                StudyShare
              </h1>
              <span className="text-[11px] font-semibold text-blue-600 tracking-wide">
                Resource Sharing Hub
              </span>
            </div>
          </div>

          {/* User Section & Mode Toggles */}
          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-3">
                {/* Admin Mode Toggle */}
                {currentUser.role === 'admin' && (
                  <button
                    id="admin-view-toggle"
                    onClick={() => onAdminToggle(!isAdminViewing)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all shadow-xs cursor-pointer border ${
                      isAdminViewing
                        ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                        : 'bg-emerald-50 hover:bg-emerald-100/80 text-emerald-750 border-emerald-200'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {isAdminViewing ? 'Standard Hub' : 'Admin Panel'}
                  </button>
                )}

                {/* Profile Badge */}
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-800 leading-tight">
                    {currentUser.name}
                  </span>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    {currentUser.role === 'admin' ? (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded uppercase leading-none">
                        Faculty Admin
                      </span>
                    ) : (
                      <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded uppercase leading-none">
                        Student Access
                      </span>
                    )}
                  </div>
                </div>

                {/* Avatar Display */}
                <div className={`w-8 h-8 rounded-full ${currentUser.avatarColor} flex items-center justify-center text-white font-extrabold text-xs shadow-inner ring-2 ring-slate-100`}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>

                {/* Logout Button */}
                <button
                  id="navbar-logout-btn"
                  onClick={onLogoutClick}
                  title="Sign out from account"
                  className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 hover:border-red-100 cursor-pointer transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="navbar-login-btn"
                onClick={onLoginClick}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs uppercase tracking-wide px-4.5 py-2 rounded-lg shadow-xs cursor-pointer transition-all border border-slate-900"
              >
                <LogIn className="w-3.5 h-3.5" />
                Login / Signup
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
