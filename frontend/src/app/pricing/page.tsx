'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import type { Plan } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { HiCheck, HiStar } from 'react-icons/hi';

export default function PricingPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get('/payments/plans');
        setPlans(res.data.data.plans);
      } catch {
        setPlans([
          { id: 'basic', name: 'Basic', price: 0, maxListings: 2, featured: false, priority: 0, duration: null },
          { id: 'standard', name: 'Standard', price: 29.99, maxListings: 10, featured: false, priority: 1, duration: 30 },
          { id: 'premium', name: 'Premium', price: 59.99, maxListings: -1, featured: true, priority: 2, duration: 30 },
        ]);
      } finally { setLoading(false); }
    };
    fetchPlans();
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user?.role !== 'advertiser') {
      toast.error('Only advertisers can purchase plans');
      return;
    }
    if (planId === 'basic') return;

    setProcessing(planId);
    try {
      const res = await api.post('/payments/checkout', { plan: planId });
      globalThis.location.assign(res.data.data.url);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to start checkout');
      setProcessing(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const planFeatures: Record<string, string[]> = {
    basic: ['Up to 2 listings', 'Basic visibility', 'Community support'],
    standard: ['Up to 10 listings', 'Priority visibility', 'Better search ranking', 'Email support'],
    premium: ['Unlimited listings', 'Featured badge', 'Top search placement', 'Highlighted styling', 'Priority support'],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-4">Choose Your Plan</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Select the best plan for your needs. Upgrade anytime to get more visibility and features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {plans.map((plan) => {
          const isPremium = plan.id === 'premium';
          const isCurrent = user?.plan === plan.id;
          return (
            <div key={plan.id}
              className={`relative bg-card rounded-2xl border-2 p-8 flex flex-col ${
                isPremium ? 'border-primary shadow-xl scale-105' : 'border-border'
              }`}>
              {isPremium && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                  <HiStar className="h-4 w-4" /> Most Popular
                </div>
              )}

              <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-foreground">{plan.price === 0 ? 'Free' : formatPrice(plan.price)}</span>
                {plan.duration && <span className="text-muted-foreground">/{plan.duration} days</span>}
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {(planFeatures[plan.id] || []).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                    <HiCheck className="h-5 w-5 text-success shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={isCurrent || processing === plan.id || plan.id === 'basic'}
                className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                  isPremium
                    ? 'bg-primary text-primary-foreground hover:bg-primary-hover'
                    : plan.id === 'basic'
                    ? 'bg-secondary text-secondary-foreground cursor-default'
                    : 'bg-foreground text-background hover:opacity-90'
                } disabled:opacity-50`}>
                {isCurrent ? 'Current Plan' : processing === plan.id ? 'Processing...' : plan.id === 'basic' ? 'Free Plan' : 'Upgrade Now'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
