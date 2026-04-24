import Link from 'next/link';
import { HiXCircle } from 'react-icons/hi';

export default function PaymentCancelPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center bg-card rounded-2xl border border-border p-12 max-w-md mx-auto animate-fade-in">
        <HiXCircle className="h-20 w-20 text-danger mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-foreground mb-3">Payment Cancelled</h1>
        <p className="text-muted-foreground mb-8">
          Your payment was cancelled. No charges were made.
        </p>
        <div className="flex flex-col gap-3">
          <Link href="/pricing" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary-hover transition-colors">
            Back to Pricing
          </Link>
          <Link href="/" className="text-primary hover:underline text-sm">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
