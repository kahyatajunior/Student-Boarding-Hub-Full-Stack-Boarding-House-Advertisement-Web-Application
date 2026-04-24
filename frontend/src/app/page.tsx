'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HiSearch, HiShieldCheck, HiCurrencyDollar, HiStar, HiArrowRight } from 'react-icons/hi';
import api from '@/lib/api';
import type { Listing } from '@/lib/types';
import ListingCard from '@/components/listings/ListingCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, recentRes] = await Promise.all([
          api.get('/listings/featured').catch(() => ({ data: { data: { listings: [] } } })),
          api.get('/listings?limit=6&sort=newest').catch(() => ({ data: { data: { listings: [] } } })),
        ]);
        setFeaturedListings(featuredRes.data.data.listings);
        setRecentListings(recentRes.data.data.listings);
      } catch {
        // API not available yet
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/30 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 animate-fade-in">
            Find Your Perfect
            <span className="text-primary block mt-2">Student Boarding House</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Browse verified listings, compare prices, and connect with landlords. Your ideal student accommodation is just a search away.
          </p>

          <div className="max-w-2xl mx-auto">
            <form
              onSubmit={(e) => { e.preventDefault(); window.location.href = `/listings?search=${searchQuery}`; }}
              className="flex gap-2"
            >
              <div className="flex-1 relative">
                <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by location, name, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary-hover transition-colors shadow-sm"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: HiShieldCheck, title: 'Verified Listings', desc: 'All properties are reviewed and approved by our admin team.' },
              { icon: HiCurrencyDollar, title: 'Best Prices', desc: 'Compare prices and find the most affordable boarding houses.' },
              { icon: HiStar, title: 'Student Reviews', desc: 'Read real reviews from students who have stayed there.' },
            ].map((feature) => (
              <div key={feature.title} className="bg-card rounded-xl p-6 border border-border text-center animate-fade-in">
                <feature.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <>
          {featuredListings.length > 0 && (
            <section className="py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground">Featured Listings</h2>
                    <p className="text-muted-foreground mt-1">Premium properties hand-picked for you</p>
                  </div>
                  <Link href="/listings" className="flex items-center gap-1 text-primary hover:underline font-medium">
                    View All <HiArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {featuredListings.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {recentListings.length > 0 && (
            <section className="py-16 bg-muted">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground">Recent Listings</h2>
                    <p className="text-muted-foreground mt-1">Newly added boarding houses</p>
                  </div>
                  <Link href="/listings" className="flex items-center gap-1 text-primary hover:underline font-medium">
                    View All <HiArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentListings.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-hover text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Have a Property to List?</h2>
          <p className="text-lg opacity-90 mb-8">Join hundreds of landlords already listing on Student Boarding Hub</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register?role=advertiser" className="px-8 py-3 bg-white text-primary rounded-xl font-semibold hover:bg-gray-100 transition-colors">
              List Your Property
            </Link>
            <Link href="/pricing" className="px-8 py-3 border-2 border-white text-white rounded-xl font-semibold hover:bg-white/10 transition-colors">
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
