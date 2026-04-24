'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { Listing } from '@/lib/types';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { HiPlus, HiEye, HiChat, HiPencil, HiTrash, HiClock, HiCheckCircle, HiXCircle } from 'react-icons/hi';

export default function AdvertiserDashboard() {
  const { user } = useAuthStore();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/listings/my-listings?limit=50');
        const all = res.data.data.listings;
        setListings(all);
        setStats({
          total: all.length,
          approved: all.filter((l: Listing) => l.status === 'approved').length,
          pending: all.filter((l: Listing) => l.status === 'pending').length,
          rejected: all.filter((l: Listing) => l.status === 'rejected').length,
        });
      } catch { toast.error('Failed to load listings'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const deleteListing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete listing'); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const statusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <HiCheckCircle className="h-5 w-5 text-success" />;
      case 'pending': return <HiClock className="h-5 w-5 text-warning" />;
      case 'rejected': return <HiXCircle className="h-5 w-5 text-danger" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Advertiser Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome, {user?.name} | Plan: <span className="capitalize font-medium text-primary">{user?.plan}</span></p>
        </div>
        <Link href="/advertiser/listings/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary-hover transition-colors">
          <HiPlus className="h-5 w-5" /> New Listing
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total', value: stats.total, color: 'text-foreground' },
          { label: 'Approved', value: stats.approved, color: 'text-success' },
          { label: 'Pending', value: stats.pending, color: 'text-warning' },
          { label: 'Rejected', value: stats.rejected, color: 'text-danger' },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-border p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl border border-border">
          <p className="text-xl text-muted-foreground mb-4">No listings yet</p>
          <Link href="/advertiser/listings/new" className="text-primary hover:underline font-medium">
            Create your first listing
          </Link>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Listing</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Views</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Inquiries</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((listing) => (
                  <tr key={listing._id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <Link href={`/listings/${listing._id}`} className="font-medium text-foreground hover:text-primary">
                        {listing.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{listing.location.city}</p>
                    </td>
                    <td className="px-6 py-4 text-foreground">{formatPrice(listing.price)}</td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 capitalize">{statusIcon(listing.status)} {listing.status}</span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground flex items-center gap-1"><HiEye className="h-4 w-4" /> {listing.views}</td>
                    <td className="px-6 py-4 text-muted-foreground flex items-center gap-1"><HiChat className="h-4 w-4" /> {listing.inquiries}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(listing.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/advertiser/listings/${listing._id}/edit`} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-primary">
                          <HiPencil className="h-4 w-4" />
                        </Link>
                        <button onClick={() => deleteListing(listing._id)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-danger">
                          <HiTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link href="/pricing" className="text-primary hover:underline font-medium">
          Upgrade your plan for more features
        </Link>
      </div>
    </div>
  );
}
