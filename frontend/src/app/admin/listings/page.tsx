'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Listing, Pagination } from '@/lib/types';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { HiSearch, HiCheckCircle, HiXCircle, HiExternalLink } from 'react-icons/hi';

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter) params.set('status', statusFilter);
        params.set('page', String(page));
        const res = await api.get(`/admin/listings?${params.toString()}`);
        setListings(res.data.data.listings);
        setPagination(res.data.data.pagination);
      } catch { toast.error('Failed to load listings'); }
      finally { setLoading(false); }
    };
    fetchListings();
  }, [search, statusFilter, page]);

  const moderate = async (id: string, status: 'approved' | 'rejected', reason?: string) => {
    try {
      await api.put(`/admin/listings/${id}/moderate`, { status, rejectionReason: reason });
      setListings((prev) => prev.map((l) => l._id === id ? { ...l, status } : l));
      setRejectId(null);
      setRejectReason('');
      toast.success(`Listing ${status}`);
    } catch { toast.error('Failed to moderate listing'); }
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      approved: 'bg-success/10 text-success',
      pending: 'bg-warning/10 text-warning',
      rejected: 'bg-danger/10 text-danger',
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${colors[status] || ''}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Listing Moderation</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search listings..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="space-y-4">
          {listings.map((listing) => {
            const adv = typeof listing.advertiser === 'object' ? listing.advertiser : null;
            return (
              <div key={listing._id} className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-foreground">{listing.title}</h3>
                      {statusBadge(listing.status)}
                      {listing.isFeatured && <span className="px-2 py-0.5 bg-warning/10 text-warning rounded-full text-xs font-medium">Featured</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{listing.location.address}, {listing.location.city}</p>
                    <p className="text-sm text-muted-foreground mt-1">Price: {formatPrice(listing.price)}/mo | Plan: <span className="capitalize">{listing.plan}</span> | By: {adv?.name || 'Unknown'} ({adv?.email})</p>
                    <p className="text-sm text-muted-foreground">Created: {formatDate(listing.createdAt)}</p>
                  </div>
                  <Link href={`/listings/${listing._id}`} className="text-primary hover:underline flex items-center gap-1 text-sm shrink-0">
                    <HiExternalLink className="h-4 w-4" /> View
                  </Link>
                </div>

                {listing.status === 'pending' && (
                  <div className="flex gap-3 mt-4 pt-4 border-t border-border">
                    <button onClick={() => moderate(listing._id, 'approved')}
                      className="flex items-center gap-1 px-4 py-2 bg-success text-white rounded-lg text-sm font-medium hover:bg-success/90 transition-colors">
                      <HiCheckCircle className="h-4 w-4" /> Approve
                    </button>
                    <button onClick={() => setRejectId(rejectId === listing._id ? null : listing._id)}
                      className="flex items-center gap-1 px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium hover:bg-danger/90 transition-colors">
                      <HiXCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                )}

                {rejectId === listing._id && (
                  <div className="mt-3 flex gap-2">
                    <input type="text" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Rejection reason (optional)"
                      className="flex-1 px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    <button onClick={() => moderate(listing._id, 'rejected', rejectReason)}
                      className="px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium">Confirm Reject</button>
                  </div>
                )}
              </div>
            );
          })}

          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded text-sm ${page === i + 1 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
