'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { HiCheckCircle } from 'react-icons/hi';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      if (sessionId) {
        try {
          await api.get(`/payments/verify/${sessionId}`);
          if (!cancelled) setVerified(true);
        } catch {
          // Payment verification failed
        } finally {
          if (!cancelled) setLoading(false);
        }
      } else if (!cancelled) {
        setLoading(false);
      }
    };
    verify();
    return () => { cancelled = true; };
  }, [sessionId]);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center bg-card rounded-2xl border border-border p-12 max-w-md mx-auto animate-fade-in">
        <HiCheckCircle className="h-20 w-20 text-success mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-foreground mb-3">Payment Successful!</h1>
        <p className="text-muted-foreground mb-8">
          {verified ? 'Your plan has been upgraded. Enjoy your new features!' : 'Your payment is being processed.'}
        </p>
        <div className="flex flex-col gap-3">
          <Link href="/advertiser" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary-hover transition-colors">
            Go to Dashboard
          </Link>
          <Link href="/listings" className="text-primary hover:underline text-sm">
            Browse Listings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
