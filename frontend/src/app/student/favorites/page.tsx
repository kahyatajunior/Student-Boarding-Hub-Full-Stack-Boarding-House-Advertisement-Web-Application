'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Listing } from '@/lib/types';
import ListingCard from '@/components/listings/ListingCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function FavoritesPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await api.get('/favorites');
        setListings(res.data.data.listings);
      } catch { toast.error('Failed to load favorites'); }
      finally { setLoading(false); }
    };
    fetchFavorites();
  }, []);

  const toggleFavorite = async (id: string) => {
    try {
      await api.post(`/favorites/${id}`);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Removed from favorites');
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">My Favorites</h1>
      {listings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-muted-foreground">No saved listings yet</p>
          <Link href="/listings" className="text-primary hover:underline mt-2 inline-block">Browse listings</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} onToggleFavorite={toggleFavorite} isFavorited />
          ))}
        </div>
      )}
    </div>
  );
}
