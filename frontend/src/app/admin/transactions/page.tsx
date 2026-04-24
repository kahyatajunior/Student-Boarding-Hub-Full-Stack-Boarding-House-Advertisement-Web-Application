'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Transaction, Pagination } from '@/lib/types';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set('status', statusFilter);
        params.set('page', String(page));
        const res = await api.get(`/admin/transactions?${params.toString()}`);
        setTransactions(res.data.data.transactions);
        setPagination(res.data.data.pagination);
      } catch { toast.error('Failed to load transactions'); }
      finally { setLoading(false); }
    };
    fetchTransactions();
  }, [statusFilter, page]);

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      succeeded: 'bg-success/10 text-success',
      pending: 'bg-warning/10 text-warning',
      failed: 'bg-danger/10 text-danger',
      refunded: 'bg-muted text-muted-foreground',
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${colors[status] || ''}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Transaction History</h1>

      <div className="mb-6">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="">All Status</option>
          <option value="succeeded">Succeeded</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Plan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((t) => {
                  const tUser = typeof t.user === 'object' ? t.user : null;
                  return (
                    <tr key={t._id} className="hover:bg-muted/50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-foreground">{tUser?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{tUser?.email}</p>
                      </td>
                      <td className="px-6 py-4 capitalize text-foreground">{t.plan}</td>
                      <td className="px-6 py-4 font-semibold text-foreground">{formatPrice(t.amount / 100)}</td>
                      <td className="px-6 py-4">{statusBadge(t.paymentStatus)}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(t.transactionDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-border">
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
