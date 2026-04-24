'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import type { Listing, Pagination } from '@/lib/types';
import ListingCard from '@/components/listings/ListingCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { HiSearch, HiFilter, HiX } from 'react-icons/hi';
import { amenityLabels, propertyTypeLabels } from '@/lib/utils';

function ListingsContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (city) params.set('city', city);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (propertyType) params.set('propertyType', propertyType);
        if (selectedAmenities.length > 0) params.set('amenities', selectedAmenities.join(','));
        params.set('sort', sort);
        params.set('page', String(page));
        params.set('limit', '12');
        const res = await api.get(`/listings?${params.toString()}`);
        if (!cancelled) {
          setListings(res.data.data.listings);
          setPagination(res.data.data.pagination);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [search, city, minPrice, maxPrice, propertyType, selectedAmenities, sort, page]);

  useEffect(() => {
    let cancelled = false;
    if (isAuthenticated && user?.role === 'student') {
      api.get('/favorites').then((res) => {
        if (cancelled) return;
        const ids = new Set<string>(res.data.data.listings.map((l: Listing) => l._id));
        setFavorites(ids);
      }).catch(() => {});
    }
    return () => { cancelled = true; };
  }, [isAuthenticated, user?.role]);

  const toggleFavorite = async (id: string) => {
    if (!isAuthenticated || user?.role !== 'student') {
      toast.error('Please login as a student to save favorites');
      return;
    }
    try {
      const res = await api.post(`/favorites/${id}`);
      setFavorites((prev) => {
        const next = new Set(prev);
        if (res.data.data.isFavorited) next.add(id);
        else next.delete(id);
        return next;
      });
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setPropertyType('');
    setSelectedAmenities([]);
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search listings..."
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          className="px-4 py-3 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </select>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-card border border-border text-foreground hover:bg-secondary transition-colors"
        >
          <HiFilter className="h-5 w-5" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="bg-card rounded-xl border border-border p-6 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Filters</h3>
            <button onClick={clearFilters} className="text-sm text-primary hover:underline flex items-center gap-1">
              <HiX className="h-4 w-4" /> Clear All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">City</label>
              <input type="text" value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }}
                placeholder="e.g. Johannesburg"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Min Price</label>
              <input type="number" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                placeholder="0"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Max Price</label>
              <input type="number" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                placeholder="10000"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-foreground mb-1">Property Type</label>
            <select value={propertyType} onChange={(e) => { setPropertyType(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">All Types</option>
              {Object.entries(propertyTypeLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(amenityLabels).map(([key, label]) => (
                <button key={key} type="button" onClick={() => toggleAmenity(key)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedAmenities.includes(key) ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner size="lg" />
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-muted-foreground">No listings found</p>
          <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">{pagination?.total || 0} listings found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                onToggleFavorite={isAuthenticated && user?.role === 'student' ? toggleFavorite : undefined}
                isFavorited={favorites.has(listing._id)}
              />
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    p === page ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:bg-secondary'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" />}>
      <ListingsContent />
    </Suspense>
  );
}
