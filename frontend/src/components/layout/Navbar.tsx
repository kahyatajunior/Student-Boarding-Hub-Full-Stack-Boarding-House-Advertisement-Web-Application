'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { HiMenu, HiX, HiSun, HiMoon, HiHome, HiSearch, HiHeart, HiChat, HiUser, HiLogout, HiViewGrid } from 'react-icons/hi';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'advertiser') return '/advertiser';
    return '/student';
  };

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <HiHome className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-foreground hidden sm:block">
                Student Boarding Hub
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/listings" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              <HiSearch className="h-4 w-4" /> Browse
            </Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
            {isAuthenticated && user?.role === 'student' && (
              <Link href="/student/favorites" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                <HiHeart className="h-4 w-4" /> Favorites
              </Link>
            )}
            {isAuthenticated && (
              <Link href="/messages" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                <HiChat className="h-4 w-4" /> Messages
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <HiSun className="h-5 w-5 text-warning" /> : <HiMoon className="h-5 w-5 text-muted-foreground" />}
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-foreground">{user?.name}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg border border-border py-1 z-50">
                    <div className="px-4 py-2 border-b border-border">
                      <p className="text-sm font-medium text-foreground">{user?.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                    <Link
                      href={getDashboardLink()}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      <HiViewGrid className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      <HiUser className="h-4 w-4" /> Profile
                    </Link>
                    <button
                      onClick={() => { logout(); setProfileOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-danger hover:bg-secondary transition-colors"
                    >
                      <HiLogout className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary rounded-lg transition-colors">
                  Login
                </Link>
                <Link href="/register" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-colors">
                  Sign Up
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              {mobileOpen ? <HiX className="h-6 w-6" /> : <HiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="px-4 py-3 space-y-2">
            <Link href="/listings" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-foreground">
              <HiSearch className="h-5 w-5" /> Browse Listings
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-foreground">
              Pricing
            </Link>
            {isAuthenticated && (
              <>
                <Link href={getDashboardLink()} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-foreground">
                  <HiViewGrid className="h-5 w-5" /> Dashboard
                </Link>
                <Link href="/messages" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-foreground">
                  <HiChat className="h-5 w-5" /> Messages
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
