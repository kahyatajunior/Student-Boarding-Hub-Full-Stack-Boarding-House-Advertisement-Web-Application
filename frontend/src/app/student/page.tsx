'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { HiHeart, HiChat, HiUser, HiSearch } from 'react-icons/hi';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ favorites: 0, unread: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [favRes, unreadRes] = await Promise.all([
          api.get('/favorites?limit=1').catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
          api.get('/messages/unread').catch(() => ({ data: { data: { unreadCount: 0 } } })),
        ]);
        setStats({
          favorites: favRes.data.data.pagination?.total || 0,
          unread: unreadRes.data.data.unreadCount || 0,
        });
      } catch {} finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}!</h1>
        <p className="text-muted-foreground mt-1">Your student dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { icon: HiHeart, label: 'Saved Listings', value: stats.favorites, color: 'text-danger', href: '/student/favorites' },
          { icon: HiChat, label: 'Unread Messages', value: stats.unread, color: 'text-primary', href: '/messages' },
          { icon: HiSearch, label: 'Browse Listings', value: 'Search', color: 'text-success', href: '/listings' },
          { icon: HiUser, label: 'My Profile', value: 'Edit', color: 'text-warning', href: '/profile' },
        ].map((item) => (
          <Link key={item.label} href={item.href}
            className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
            <item.icon className={`h-8 w-8 ${item.color} mb-3`} />
            <p className="text-2xl font-bold text-foreground">{item.value}</p>
            <p className="text-sm text-muted-foreground">{item.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
