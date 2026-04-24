'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { DashboardStats } from '@/lib/types';
import { formatPrice, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { HiUsers, HiHome, HiCurrencyDollar, HiChat, HiStar, HiClipboardList, HiCash, HiTrendingUp } from 'react-icons/hi';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;
  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform overview and management</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: HiUsers, label: 'Total Users', value: stats.users.total, color: 'text-primary' },
          { icon: HiHome, label: 'Total Listings', value: stats.listings.total, color: 'text-success' },
          { icon: HiCurrencyDollar, label: 'Revenue', value: formatPrice(stats.revenue.total / 100), color: 'text-warning' },
          { icon: HiClipboardList, label: 'Pending', value: stats.listings.pending, color: 'text-danger' },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-border p-5">
            <s.icon className={`h-8 w-8 ${s.color} mb-2`} />
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <HiUsers className="h-5 w-5 text-primary" /> User Breakdown
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Students</span><span className="font-semibold text-foreground">{stats.users.students}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Advertisers</span><span className="font-semibold text-foreground">{stats.users.advertisers}</span></div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <HiHome className="h-5 w-5 text-success" /> Listing Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Approved</span><span className="font-semibold text-success">{stats.listings.approved}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Pending</span><span className="font-semibold text-warning">{stats.listings.pending}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Rejected</span><span className="font-semibold text-danger">{stats.listings.rejected}</span></div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <HiCash className="h-5 w-5 text-warning" /> Revenue by Plan
          </h3>
          <div className="space-y-3">
            {stats.revenue.byPlan.map((p) => (
              <div key={p._id} className="flex justify-between">
                <span className="text-muted-foreground capitalize">{p._id}</span>
                <span className="font-semibold text-foreground">{formatPrice(p.revenue / 100)} ({p.count})</span>
              </div>
            ))}
            {stats.revenue.byPlan.length === 0 && <p className="text-sm text-muted-foreground">No revenue yet</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <HiTrendingUp className="h-5 w-5" /> Engagement
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><HiStar className="h-4 w-4" /> Reviews</span><span className="font-semibold">{stats.engagement.reviews}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><HiChat className="h-4 w-4" /> Messages</span><span className="font-semibold">{stats.engagement.messages}</span></div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Users</h3>
          <div className="space-y-2">
            {stats.recentUsers.map((u) => (
              <div key={u._id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-foreground">{u.name}</span>
                  <span className="text-muted-foreground ml-2 capitalize">({u.role})</span>
                </div>
                <span className="text-muted-foreground">{formatDate(u.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Manage Users', href: '/admin/users', icon: HiUsers },
          { label: 'Moderate Listings', href: '/admin/listings', icon: HiHome },
          { label: 'Transactions', href: '/admin/transactions', icon: HiCurrencyDollar },
        ].map((link) => (
          <Link key={link.href} href={link.href}
            className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow flex items-center gap-3">
            <link.icon className="h-8 w-8 text-primary" />
            <span className="font-semibold text-foreground">{link.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
